import { TUNING } from '../data/tuning';
import type { HitResult, PlayerController } from '../player/controller';
import type { BodyPart, Foe } from '../enemies/foe';
import type { Glob } from '../enemies/toad';
import type { Flames } from '../world/embers';
import { TOAD } from '../enemies/toad';
import type { Crate } from '../world/crates';

/** What happened this tick, for effects: hit-stop, flashes, camera shake. */
export interface CombatEvents {
  /** The shield bash struck this one. */
  bashed?: Foe | null;
  /** An air slash this one parried (it knocked him out of the air). */
  airParried?: Foe | null;
  /** The launcher threw this one up. */
  launched?: Foe | null;
  enemyHit: Foe | null;
  enemyKilled: boolean;
  playerResult: HitResult | null;
  /** True on the tick a plunge lands: the blast all round. */
  shockwave: boolean;
  /** His dive landed on a creature and threw him back up (the platform room's stomp). */
  stomped?: boolean;
  /** His sword's blow this tick was a riposte (after a perfect guard, in the sewers). */
  riposte?: boolean;
  /** Crates broken this tick. */
  cratesBroken: Crate[];
  /** An iron-bound crate was struck by something too light to break it. */
  crateRang?: Crate | null;
  /** A sword that glanced off armour this tick (the ironback's shell): a clank and sparks, no harm. */
  glanced?: Foe | null;
}

function angleBetween(a: number, b: number): number {
  return Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
}

/**
 * Settles all hits for one simulation tick.
 *  - An air attack hits what it dives onto, and its landing hits everything around the rat.
 *  - The rat's sword hits each enemy inside the swing's reach and arc, once per swing.
 *  - An enemy's bite hits the rat if he is in front of it and in reach. A dodge avoids it; a guard facing it blocks it.
 *  - Bodies are kept from overlapping.
 */
/** THE STOMP: how far over a creature's feet his own may be for his dive to have landed on it. */
export const STOMP_REACH = 1.5;

/** Which bash last struck each creature (a bash strikes each once). */
const bashedBy = new WeakMap<Foe, number>();

export function resolveCombat(player: PlayerController, enemies: Foe[], events: CombatEvents, crates: Crate[] = []): void {
  events.cratesBroken.length = 0;
  events.crateRang = null;
  events.enemyHit = null;
  events.enemyKilled = false;
  events.playerResult = null;
  events.shockwave = false;
  events.stomped = false;
  events.riposte = false;
  events.glanced = null;
  events.airParried = null;
  events.launched = null;
  events.bashed = null;
  const p = player.position;

  events.shockwave = player.plungeImpact;
  resolveCrates(player, crates, events);
  for (const e of enemies) {
    if (!e.alive) continue;
    const dx = e.x - p.x;
    const dz = e.z - p.z;
    const dist = Math.hypot(dx, dz);
    const sameLevel = Math.abs(p.y - e.y) < 0.9;
    const parts = e.parts ?? NO_PARTS;

    // THE SHIELD BASH (TUNING.bash): what is in front of him and in reach, once a bash. By its level: a shove and a little
    // harm; at 2, it breaks a guard (bashed); at 3, a small creature is knocked flat, up into the air.
    if (player.bashActive && bashedBy.get(e) !== player.bashId && sameLevel) {
      const B = TUNING.bash;
      const inArc = angleBetween(Math.atan2(e.x - p.x, e.z - p.z), player.facing) <= B.arc;
      if (inArc && dist - e.radius <= B.reach) {
        bashedBy.set(e, player.bashId);
        const level = player.bashNow;
        events.bashed = e;
        if (level >= 2) e.bashed?.(level, p.x, p.z);
        if (level >= 3) e.launchUp?.(TUNING.launcher.height);
        if (!e.deflects?.(p.x, p.z, 'shock', -1) && e.takeHit(B.damage[level - 1] * player.feel.fight.dealt, p.x, p.z, 'shock')) events.enemyKilled = true;
      }
    }

    // Sword against enemy: its own circle first (for a long body, that is its head), then the rest of it, nearest first.
    if (player.attackActive && e.lastSwing !== player.swingId && sameLevel) {
      const clip = player.attackClip;
      const reached = (cx: number, cz: number, r: number): number => {
        const d = Math.hypot(cx - p.x, cz - p.z);
        // (GRINDING A RAIL, his swing takes whatever is in reach all round him: he is going by it at sixteen a second,
        // and what is ahead of him as the swing begins is beside him or behind before it ends. Measured: with the
        // swing's own arc a bat beside the rail could be hit for one frame in sixty.)
        const inArc = player.grinding || d < r + 0.25 || angleBetween(Math.atan2(cx - p.x, cz - p.z), player.facing) <= clip.arc;
        return inArc && d - r <= clip.reach * player.gear.reach ? d - r : Infinity;
      };
      let part = -1;
      let best = reached(e.x, e.z, e.radius);
      if (best === Infinity) {
        for (let k = 0; k < parts.length; k++) {
          const d = reached(parts[k].x, parts[k].z, parts[k].r);
          if (d < best) {
            best = d;
            part = k;
          }
        }
      }
      if (best < Infinity) {
        e.lastSwing = player.swingId;
        if (player.airSlash && e.parriesAir?.(p.x, p.z)) {
          // AN AIR SLASH, PARRIED (the Mantis): no harm to it, and he is knocked out of the air.
          events.airParried = e;
          events.playerResult = player.takeHit(e.x, e.z, TUNING.airSlash.parried, true);
        } else if (e.deflects?.(p.x, p.z, 'sword', part)) {
          // Off the shell: no harm, and his arm bounces back. (In the air: he is thrown back off it.)
          events.glanced = e;
          const at = part >= 0 ? parts[part] : e;
          // (The Ironback's shell and the Keep Guard's shield: that is what the bounce is for.)
          if (player.airSlash && (e.kind === 'ironback' || e.kind === 'guard')) player.bounceOff(at.x, at.z);
          else player.recoil(at.x, at.z);
        } else {
          events.enemyHit = e;
          // (THE RIPOSTE: on the creature he has just turned with a perfect guard, where the place has it.)
          const rip = Math.min(player.takeRiposte(e), e.riposteMax ?? Infinity);
          if (rip > 1) events.riposte = true;
          // (THE LAUNCHER: a light creature goes up, before the blow lands, so a blow that kills it leaves it to fall.)
          if (player.launching && e.launchUp?.(TUNING.launcher.height)) events.launched = e;
          if (e.takeHit(clip.damage * player.swingScale * player.gear.damage * player.feel.fight.dealt * rip, p.x, p.z, 'sword', part)) events.enemyKilled = true;
        }
      }
    }

    // Air attack: the dive strikes whatever is right below, and the landing blasts everything near, all the way round.
    if (e.alive && e.lastSwing !== player.swingId) {
      const P = TUNING.plunge;
      let damage = 0;
      let how: 'plunge' | 'shock' = 'plunge';
      let part = -1;
      // How near the nearest piece of it is (its own circle, or any part), edge to middle.
      let near = dist - e.radius;
      for (let k = 0; k < parts.length; k++) {
        const d = Math.hypot(parts[k].x - p.x, parts[k].z - p.z) - parts[k].r;
        if (d < near) {
          near = d;
          part = k;
        }
      }
      // (Where a dive landed on a creature BOUNCES him, the stomp, it must reach the creature first: elsewhere the
      // dive strikes whatever is under him however far down, and a bounce off that would be a bounce off the air.)
      const dived = player.plungeStage === 2 && near <= P.diveRadius && e.y <= p.y + 0.3 && (!player.feel.fight.bounce || p.y - e.y <= STOMP_REACH);
      if (dived) damage = P.diveDamage;
      else if (player.plungeImpact && sameLevel && near <= P.shockRadius) {
        damage = P.shockDamage;
        how = 'shock';
      }
      // (A ground pound from a short height, guard held, is for floors and crates: creatures take little of it.)
      if (!player.plungeHigh) damage *= P.low;
      if (damage > 0) {
        e.lastSwing = player.swingId;
        if (e.deflects?.(p.x, p.z, how, part)) events.glanced = e;
        else {
          events.enemyHit = e;
          // (This is the ground pound: the dive, or its blast.)
          if (e.takeHit(damage * player.feel.fight.dealt * player.feel.fight.plunge, p.x, p.z, how, part)) events.enemyKilled = true;
          // (THE STOMP: where the place has it, a dive landed on a creature throws him back up off it.)
          if (dived && player.stomp()) events.stomped = true;
        }
      }
    }

    // Bite against the rat. (A blow may come from a place on its body other than its middle: a tail.)
    if (e.attackActive && sameLevel && !player.dead) {
      const S = TUNING.scuttler;
      const B = e.bite ?? { reach: S.biteReach, arc: S.biteArc, damage: S.damage };
      const from = B.at ?? { x: e.x, z: e.z, r: e.radius };
      const bx = from.x - p.x;
      const bz = from.z - p.z;
      const inFront = angleBetween(Math.atan2(-bx, -bz), e.biteDir ?? e.facing) <= B.arc;
      if (inFront && Math.hypot(bx, bz) <= from.r + B.reach + TUNING.rat.radius && !(B.ground && !player.grounded)) {
        // (Which way it comes from, for his shield and for where it throws him: the blow's own place, unless it says.)
        const origin = B.from ?? from;
        const result = player.takeHit(origin.x, origin.z, B.damage, !!B.heavy, !!B.breaks, !!B.venom);
        events.playerResult = result;
        if (result !== 'dodged') e.lungeLanded(result === 'blocked', result === 'parried');
        if (result === 'parried') player.openRiposte(e);
      }
    }

    // Keep the two bodies apart. The roach gives way, except in the middle of its lunge.
    const minDist = e.radius + TUNING.rat.radius;
    if (e.alive && e.immovable && sameLevel) {
      // Against something too heavy to shove, it is the rat who is moved: out of its middle, and out of every other part of it.
      if (dist < minDist && dist > 1e-4) {
        const push = minDist - dist;
        p.x -= (dx / dist) * push;
        p.z -= (dz / dist) * push;
      }
      for (const q of parts) {
        const qx = q.x - p.x;
        const qz = q.z - p.z;
        const d = Math.hypot(qx, qz);
        const min = q.r + TUNING.rat.radius;
        if (d < min && d > 1e-4) {
          p.x -= (qx / d) * (min - d);
          p.z -= (qz / d) * (min - d);
        }
      }
    } else
    if (e.alive && e.state !== 'lunge' && e.state !== 'hop' && e.state !== 'pounce' && e.state !== 'swoop' && e.state !== 'ram' && e.state !== 'thrust' && e.state !== 'slash' && e.state !== 'leap' && sameLevel && dist < minDist && dist > 1e-4) {
      const push = minDist - dist;
      e.nudge((dx / dist) * push, (dz / dist) * push);
    }
  }
}

const NO_PARTS: ReadonlyArray<BodyPart> = [];

/** How much harder than a plain sword a blade must hit to break an iron-bound crate (the Cleaver's is 2). */
export const HEAVY_BLADE = 2;

/** Crates break from a sword swing, a plunge dive, or a plunge landing near them. */
function resolveCrates(player: PlayerController, crates: Crate[], events: CombatEvents): void {
  const p = player.position;
  const P = TUNING.plunge;
  for (const c of crates) {
    if (!c.alive) continue;
    const dx = c.x - p.x;
    const dz = c.z - p.z;
    const dist = Math.hypot(dx, dz);
    // (Measured from the crate's own top and bottom, so a crate taller than one unit can still be struck from the floor.)
    const sameLevel = p.y > c.aabb.min.y - 0.5 && p.y < c.aabb.max.y + 0.5;
    let broken = false;
    let bySword = false;
    // A sword swing never breaks the crate he is standing on: its top must be above his feet.
    const standingOn = c.y + c.half <= p.y + 0.15;
    if (player.attackActive && c.lastSwing !== player.swingId && sameLevel && !standingOn) {
      const clip = player.attackClip;
      const inArc = dist < c.half + 0.25 || angleBetween(Math.atan2(dx, dz), player.facing) <= clip.arc;
      if (inArc && dist - c.half * 1.2 <= clip.reach * player.gear.reach) broken = bySword = true;
    }
    if (player.plungeStage === 2 && dist <= c.half + P.diveRadius && c.y + c.half <= p.y + 0.3) broken = true;
    if (player.plungeImpact && sameLevel && dist - c.half <= P.shockRadius) broken = true;
    if (c.type === 'rock' || c.type === 'key') {
      // A rock does not break, whatever hits it: it rings (once per blow). (Nor does a key.)
      if (broken && c.lastSwing !== player.swingId) {
        c.lastSwing = player.swingId;
        events.crateRang = c;
      }
      broken = false;
    }
    if (c.tough) {
      // Iron-bound: only a sword that hits twice as hard goes through. Anything else rings off it (once per blow).
      const struck = broken;
      broken = bySword && player.gear.damage >= HEAVY_BLADE;
      if (struck && !broken && c.lastSwing !== player.swingId) {
        c.lastSwing = player.swingId;
        events.crateRang = c;
      }
    }
    if (broken) {
      c.alive = false;
      c.lastSwing = player.swingId;
      events.cratesBroken.push(c);
    }
  }
}

/**
 * Soft aim for a new swing: the nearest living enemy that is close and roughly where the player is pointing
 * (the stick direction if it is held, otherwise the rat's facing). Returns the yaw to face it, or null.
 */
export function pickAim(player: PlayerController, enemies: Foe[], stickX: number, stickZ: number): number | null {
  const want = stickX * stickX + stickZ * stickZ > 0.01 ? Math.atan2(stickX, stickZ) : player.facing;
  let best: number | null = null;
  let bestDist = Infinity;
  for (const e of enemies) {
    if (!e.alive || Math.abs(player.position.y - e.y) >= 0.9) continue;
    // Its middle, and every other part of a long body: he turns to whichever piece is nearest in the way he is pointing.
    for (let k = -1; k < (e.parts?.length ?? 0); k++) {
      const c = k < 0 ? { x: e.x, z: e.z, r: e.radius } : e.parts![k];
      const dx = c.x - player.position.x;
      const dz = c.z - player.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist > TUNING.attack.aimRange + c.r || dist >= bestDist) continue;
      const yaw = Math.atan2(dx, dz);
      if (angleBetween(yaw, want) > TUNING.attack.aimCone / 2 && dist > 1.0) continue;
      best = yaw;
      bestDist = dist;
    }
  }
  return best;
}

/**
 * Globs of sludge against the rat. A glob that reaches him hurts him, unless he dodges through it or blocks it with a
 * raised shield facing it. A blocked or landed glob is used up; a dodged one flies on. Returns the globs that burst on him.
 */
export function resolveGlobs(player: PlayerController, globs: Glob[], events: CombatEvents): Glob[] {
  const burst: Glob[] = [];
  if (player.dead) return burst;
  const p = player.position;
  for (const g of globs) {
    if (g.done) continue;
    const dy = g.y - (p.y + TUNING.rat.height * 0.5);
    if (Math.hypot(g.x - p.x, g.z - p.z) > TUNING.rat.radius + 0.3 || Math.abs(dy) > TUNING.rat.height * 0.6) continue;
    const from = { x: g.x - g.vx, z: g.z - g.vz }; // it hits from the way it came
    const result = player.takeHit(from.x, from.z, TOAD.globDamage);
    if (result === 'dodged') continue;
    events.playerResult = result;
    g.done = true;
    burst.push(g);
  }
  return burst;
}

/**
 * A firefly's flames against the rat. Whoever stands in a patch that is burning is burned: no roll and no shield helps
 * (it is the floor that is on fire), and he is thrown back from its middle. A jump clears them. In the Ember Helm he
 * walks through. Returns true if they burned him.
 */
export function resolveFlames(player: PlayerController, flames: Flames, damage: number, events: CombatEvents): boolean {
  if (player.dead || player.gear.fireproof || damage <= 0) return false;
  const p = player.position;
  const f = flames.burning(p.x, p.y, p.z, TUNING.rat.radius);
  if (!f) return false;
  const result = player.takeBurn(f.x, f.z, damage);
  if (result !== 'hit' && result !== 'killed') return false;
  events.playerResult = result;
  return true;
}
