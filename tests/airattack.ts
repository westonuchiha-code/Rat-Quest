// THE AIR ATTACKS AND THE LAUNCHER (2026-11-30). The owner: "the ground pound style downward jump thing kind of
// trivializes basically every enemy ... no one seems to be able to block it and it seems to always do a lot of damage
// and no one seems to really be able to hit you when you're up in the air like that" ... "a forward slashing ... as the
// attack he does while in the air and maybe it kind of freezes him in the air middle a little bit Kingdom Hearts Style,
// we also give him a move that knocks characters up in the air to about a single jump height so he could knock a
// cockroach up in the air jump once and then attack him in the air a couple of times". Checked with the real
// controller, the real roach and the real hit resolver.
import './../src/core/colorSetup';
import * as THREE from 'three';
import { PlayerController, PlayerInput } from '../src/player/controller';
import { Scuttler } from '../src/enemies/scuttler';
import { CombatEvents, resolveCombat } from '../src/combat/combat';
import { buildChamber } from '../src/world/chamber';
import { TUNING } from '../src/data/tuning';
import { ATTACK_CLIPS } from '../src/player/animations';
import { buildLayout, extent } from '../src/world/layout';
import { Mantis } from '../src/enemies/mantis';
import { Ironback } from '../src/enemies/ironback';
import { Guard } from '../src/enemies/guard';
import { ITEMS } from '../src/data/equipment';

const flat = buildChamber();
// A ledge well above the floor, to drop off: what a plunge is for now.
const base = buildLayout();
const high = buildChamber({ ...base, solids: [...base.solids, extent('stone', -2, 2, 0, 6, -2, 2)] });
const DT = 1 / 60;
/** A spot on solid floor in the test room (the roach's home), and the floor's height there. */
const H0 = TUNING.scuttler.home;
let failures = 0;
function check(name: string, ok: boolean, detail = ''): void {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
  if (!ok) failures++;
}
const input = (o: Partial<PlayerInput> = {}): PlayerInput => ({ move: new THREE.Vector3(), run: false, jumpPressed: false, jumpHeld: false, attackPressed: false, dodgePressed: false, guardHeld: false, stowPressed: false, ...o });
const settle = (p: PlayerController, cs = flat.colliders): void => {
  for (let i = 0; i < 30; i++) p.update(DT, input(), cs);
};
/** Jumps, and presses attack (or the heavy button: the ground pound) the frame he is this far up. */
function jumpAndAttack(heavy = false, at = 1.2): PlayerController {
  const p = new PlayerController(new THREE.Vector3(H0.x, 0, H0.z));
  settle(p);
  p.update(DT, input({ jumpPressed: true, jumpHeld: true }), flat.colliders);
  for (let i = 0; i < 120 && p.position.y < at; i++) p.update(DT, input({ jumpHeld: true }), flat.colliders);
  p.update(DT, input(heavy ? { heavyPressed: true, heavyHeld: true } : { attackPressed: true }), flat.colliders);
  return p;
}

// 1. On flat ground, attacking in a jump is the AIR SLASH, not the plunge.
{
  const p = jumpAndAttack();
  check('attacking in a jump over flat ground is an air slash, not a plunge', p.plungeStage === 0 && p.airSlash && p.state === 'attack', `plunge ${p.plungeStage}, air slash ${p.airSlash}, state ${p.state}`);
  // He hangs while it lands: no falling for the hang.
  let fell = 0;
  const y0 = p.position.y;
  for (let i = 0; i < Math.floor(TUNING.airSlash.hang / DT) - 2; i++) {
    p.update(DT, input(), flat.colliders);
    fell = Math.max(fell, y0 - p.position.y);
  }
  check('...and he hangs in the air while it lands (Kingdom Hearts)', fell < 0.05, `fell ${fell.toFixed(3)}`);
  check('...and it does less harm than a swing on the ground', p.swingScale === TUNING.airSlash.damage && TUNING.airSlash.damage < 1);
}
// 2. Two at most in one jump; on the ground again, two more.
{
  const p = jumpAndAttack();
  let made = 1;
  let wasSlash = true;
  for (let i = 0; i < 120 && !p.grounded; i++) {
    p.update(DT, input({ attackPressed: i % 6 === 0 }), flat.colliders);
    if (p.airSlash && !wasSlash) made++;
    if (p.airSlashes > made) made = p.airSlashes;
    wasSlash = p.airSlash;
  }
  check('at most two air slashes in one jump', p.airSlashes <= TUNING.airSlash.most && made <= TUNING.airSlash.most, `${made}`);
  settle(p);
  check('...and the count starts again when he lands', p.airSlashes === 0);
}
// 3. Over a real drop, the plunge, at full strength.
{
  const p = new PlayerController(new THREE.Vector3(0, 6, 0));
  settle(p, high.colliders);
  // Off the ledge's edge, and attack once he is well clear of it with the floor six below.
  for (let i = 0; i < 90 && p.position.y > 5.5; i++) p.update(DT, input({ move: new THREE.Vector3(0, 0, 1), run: true }), high.colliders);
  p.update(DT, input({ attackPressed: true }), high.colliders);
  check('off a ledge, with a real drop under him, it is the PLUNGE, at full strength', p.plungeStage === 1 && p.plungeHigh, `stage ${p.plungeStage}, y ${p.position.y.toFixed(2)}`);
}
// 4. The heavy button in a jump over flat ground: a ground pound, for floors and crates; creatures take little of it.
{
  const p = jumpAndAttack(true);
  check('the heavy button in a jump is a ground pound (for cracked floors and crates)', p.plungeStage === 1 && !p.plungeHigh);
  const e = new Scuttler({ x: H0.x, z: H0.z + 0.9 });
  const ev: CombatEvents = { enemyHit: null, enemyKilled: false, playerResult: null, shockwave: false, cratesBroken: [] };
  for (let i = 0; i < 90 && p.plungeStage !== 3; i++) {
    p.update(DT, input(), flat.colliders);
    resolveCombat(p, [e], ev);
  }
  const lost = TUNING.scuttler.hp - e.hp;
  check('...which does a creature beside it only a quarter of the plunge\'s harm', lost > 0 && lost <= Math.max(TUNING.plunge.shockDamage, TUNING.plunge.diveDamage) * TUNING.plunge.low + 1e-9, `${lost}`);
}
// 5. The heavy button on the ground: a tap is the heavy swing; held, the launcher.
{
  const p = new PlayerController(new THREE.Vector3(H0.x, 0, H0.z));
  settle(p);
  p.update(DT, input({ heavyPressed: true, heavyHeld: true }), flat.colliders);
  for (let i = 0; i < 4; i++) p.update(DT, input({ heavyHeld: true }), flat.colliders);
  p.update(DT, input(), flat.colliders);
  check('a TAP of the heavy button is the heavy swing: the overhead chop on its own, slower and stronger than the first swing', p.heavy && !p.launching && p.attackClip === ATTACK_CLIPS[2] && ATTACK_CLIPS[2].damage > ATTACK_CLIPS[0].damage && ATTACK_CLIPS[2].duration > ATTACK_CLIPS[0].duration);
  let chained = false;
  for (let i = 0; i < 60; i++) {
    p.update(DT, input({ attackPressed: i === 20 }), flat.colliders);
    if (p.attackClip !== ATTACK_CLIPS[2] && p.state === 'attack') chained = true;
  }
  check('...with no combo after it', !chained);
  // Guard + attack: nothing. He cannot swing while he guards.
  const q = new PlayerController(new THREE.Vector3(H0.x, 0, H0.z));
  settle(q);
  q.update(DT, input({ guardHeld: true }), flat.colliders);
  q.update(DT, input({ guardHeld: true, attackPressed: true }), flat.colliders);
  check('guard + attack does nothing: he cannot swing while he guards', q.guarding && q.state !== 'attack');
}
{
  const p = new PlayerController(new THREE.Vector3(H0.x, 0, H0.z));
  settle(p);
  const e = new Scuttler({ x: H0.x, z: H0.z + 1.2 });
  e.update(DT, p.position.x, p.position.y, p.position.z, true);
  p.facing = 0;
  const ev: CombatEvents = { enemyHit: null, enemyKilled: false, playerResult: null, shockwave: false, cratesBroken: [] };
  p.update(DT, input({ heavyPressed: true, heavyHeld: true }), flat.colliders);
  let crouched = true;
  for (let i = 0; i < Math.round(TUNING.heavy.hold / DT) - 2; i++) {
    p.update(DT, input({ heavyHeld: true }), flat.colliders);
    if (p.attackTime > TUNING.heavy.crouch + 1e-6 || !p.launching) crouched = false;
  }
  check('HELD, the heavy button keeps him in the crouch until a moment has gone by', crouched);
  let top = 0;
  let launchedAt = -1;
  for (let i = 0; i < 120; i++) {
    p.update(DT, input({ heavyHeld: true }), flat.colliders);
    resolveCombat(p, [e], ev);
    e.update(DT, p.position.x, p.position.y, p.position.z, true);
    if (e.air > 0 && launchedAt < 0) launchedAt = i;
    top = Math.max(top, e.air);
  }
  check('...then it is the LAUNCHER, and it throws a roach up about a jump\'s height', launchedAt >= 0 && Math.abs(top - TUNING.launcher.height) < 0.25, `top ${top.toFixed(2)}`);
  check('...it comes down, and lies on its back a moment', e.air === 0 && (e.down || e.state === 'recover' || e.state === 'chase'), `${e.state}`);
}
// 6. In the air it can do nothing, it cannot be thrown higher, and an air slash reaches it.
{
  const e = new Scuttler({ x: 0, z: 0 });
  const ok = e.launchUp(TUNING.launcher.height);
  for (let i = 0; i < 12; i++) e.update(DT, 0, 0, 3, true);
  const again = e.launchUp(TUNING.launcher.height);
  check('thrown up, it cannot be thrown again until it is down (no juggling it higher)', ok && !again && e.air > 0.5);
  check('...and in the air it cannot bite', !e.attacking && !e.attackActive);
  // Jump to it and slash.
  const p = new PlayerController(new THREE.Vector3(H0.x, 0, H0.z + 1.1));
  settle(p);
  p.facing = Math.PI;
  const ev: CombatEvents = { enemyHit: null, enemyKilled: false, playerResult: null, shockwave: false, cratesBroken: [] };
  const e2 = new Scuttler({ x: H0.x, z: H0.z });
  e2.launchUp(TUNING.launcher.height);
  p.update(DT, input({ jumpPressed: true, jumpHeld: true }), flat.colliders);
  let hit = false;
  for (let i = 0; i < 60; i++) {
    const near = Math.abs(p.position.y - e2.y) < 0.6;
    p.update(DT, input({ jumpHeld: true, attackPressed: near && !p.airSlash, move: new THREE.Vector3(0, 0, -0.01) }), flat.colliders);
    e2.update(DT, p.position.x, p.position.y, p.position.z, true);
    resolveCombat(p, [e2], ev);
    if (e2.hp < TUNING.scuttler.hp) hit = true;
  }
  check('jump to it and an air slash cuts it, for three quarters of a blow', hit && Math.abs(TUNING.scuttler.hp - e2.hp - 1 * TUNING.airSlash.damage) < 1e-6, `hp ${e2.hp}`);
}
// 7. The counters. A low air slash at a Mantis's front: it parries, and knocks him out of the air.
function slashAt(e: { x: number; z: number; facing: number }): { p: PlayerController; ev: CombatEvents } {
  const p = new PlayerController(new THREE.Vector3(e.x, 0, e.z + 1.4));
  settle(p);
  p.facing = Math.PI;
  e.facing = 0;
  const ev: CombatEvents = { enemyHit: null, enemyKilled: false, playerResult: null, shockwave: false, cratesBroken: [] };
  p.update(DT, input({ jumpPressed: true, jumpHeld: true }), flat.colliders);
  p.update(DT, input({ jumpHeld: true }), flat.colliders);
  p.update(DT, input({ jumpHeld: true, attackPressed: true, move: new THREE.Vector3(0, 0, -0.01) }), flat.colliders);
  return { p, ev };
}
{
  const m = new Mantis({ x: H0.x, z: H0.z });
  m.state = 'stalk';
  const { p, ev } = slashAt(m);
  const hp0 = m.hp;
  const php0 = p.hp;
  let parried = false;
  for (let i = 0; i < 30 && !parried; i++) {
    resolveCombat(p, [m], ev);
    if (ev.airParried) parried = true;
    p.update(DT, input(), flat.colliders);
  }
  check('a MANTIS parries an air slash at its front: no harm to it, and he is knocked out of the air', parried && m.hp === hp0 && p.hp < php0, `parried ${parried}, its hp ${m.hp}/${hp0}, his ${p.hp}/${php0}`);
}
// ...and an IRONBACK's shell throws him back off it.
{
  const b = new Ironback({ x: H0.x, z: H0.z });
  const { p, ev } = slashAt(b);
  const hp0 = b.hp;
  let bounced = false;
  for (let i = 0; i < 30 && !bounced; i++) {
    resolveCombat(p, [b], ev);
    if (ev.glanced && p.velocity.z > 2.5) bounced = true;
    p.update(DT, input(), flat.colliders);
  }
  check('an IRONBACK\'s shell throws an air slash back off it, unharmed', bounced && b.hp === hp0 && !p.airSlash, `bounced ${bounced}`);
}
// 9. THE SHIELD BASH: guarding charges it, level by level; let go, and he bashes.
{
  const p = new PlayerController(new THREE.Vector3(H0.x, 0, H0.z));
  settle(p);
  const levels: number[] = [];
  for (let i = 0; i < Math.round(3.5 / DT); i++) {
    p.update(DT, input({ guardHeld: true }), flat.colliders);
    if (levels[levels.length - 1] !== p.bashLevel) levels.push(p.bashLevel);
  }
  check('guarding charges the shield, level by level, to the first shield\'s most (two)', levels.join() === '0,1,2' && p.bashMax === 2, levels.join());
  // A quick block: let go before the first level, and no bash.
  const q = new PlayerController(new THREE.Vector3(H0.x, 0, H0.z));
  settle(q);
  for (let i = 0; i < 10; i++) q.update(DT, input({ guardHeld: true }), flat.colliders);
  q.update(DT, input(), flat.colliders);
  check('a quick block, let go before the first level, does not bash', q.bashTimer < 0);
  // Charged, a dodge cancels it.
  const r = new PlayerController(new THREE.Vector3(H0.x, 0, H0.z));
  settle(r);
  for (let i = 0; i < 60; i++) r.update(DT, input({ guardHeld: true }), flat.colliders);
  r.update(DT, input({ dodgePressed: true, move: new THREE.Vector3(1, 0, 0) }), flat.colliders);
  check('a dodge cancels a charged bash', r.bashTimer < 0);
}
function bashAt(e: { x: number; z: number }, secs: number, shield?: string): { p: PlayerController; ev: CombatEvents } {
  const p = new PlayerController(new THREE.Vector3(e.x, 0, e.z - 1.3));
  settle(p);
  if (shield) p.gear = { ...p.gear, bashPlus: 1 };
  p.facing = 0;
  for (let i = 0; i < Math.round(secs / DT); i++) {
    p.facing = 0;
    p.update(DT, input({ guardHeld: true }), flat.colliders);
  }
  p.update(DT, input(), flat.colliders);
  return { p, ev: { enemyHit: null, enemyKilled: false, playerResult: null, shockwave: false, cratesBroken: [] } };
}
{
  const e = new Scuttler({ x: H0.x, z: H0.z });
  const { p, ev } = bashAt(e, 0.7);
  let hit = false;
  for (let i = 0; i < 20; i++) {
    resolveCombat(p, [e], ev);
    if (ev.bashed) hit = true;
    p.update(DT, input(), flat.colliders);
  }
  check('let go at level 1: he bashes, and the roach is shoved and hurt a little', hit && p.bashNow === 1 && e.hp === TUNING.scuttler.hp - TUNING.bash.damage[0] && e.air === 0);
}
{
  const g = new Guard({ x: H0.x, z: H0.z, facing: Math.PI });
  const { p, ev } = bashAt(g, 1.7);
  for (let i = 0; i < 20; i++) {
    resolveCombat(p, [g], ev);
    p.update(DT, input(), flat.colliders);
  }
  check('at level 2 it breaks a guard: the Keep Guard\'s shield knocked open', p.bashNow === 2 && (g.state as string) === 'broken', `${g.state}`);
  const b = new Ironback({ x: H0.x, z: H0.z });
  const r = bashAt(b, 1.7);
  for (let i = 0; i < 20; i++) {
    resolveCombat(r.p, [b], r.ev);
    r.p.update(DT, input(), flat.colliders);
  }
  check('...and turns an Ironback onto its back, from the front', b.flipped);
}
{
  const e = new Scuttler({ x: H0.x, z: H0.z });
  const { p, ev } = bashAt(e, 3.2, 'buckler');
  for (let i = 0; i < 20; i++) {
    resolveCombat(p, [e], ev);
    p.update(DT, input(), flat.colliders);
    e.update(DT, p.position.x, p.position.y, p.position.z, true);
  }
  check('a better shield goes to level 3 (the Buckler), and at 3 a roach is knocked up into the air', p.bashNow === 3 && (e.air > 0 || e.down || e.state === 'recover'), `level ${p.bashNow}, air ${e.air.toFixed(2)}`);
  check('(the Buckler is that better shield)', ITEMS.buckler.fx?.bashPlus === 1);
}

// 8. Thrown up by a blow is not a jump of his own: struck, he has no air slash until he lands.
{
  const p = jumpAndAttack(false, 0.6);
  p.takeHit(p.position.x + 1, p.position.z, 1);
  for (let i = 0; i < 40; i++) p.update(DT, input({ attackPressed: true }), flat.colliders);
  check('struck, he has no air slash left until his feet are on the ground (a blow that throws him up gives him no attack)', !p.airSlash || p.grounded, `air slash ${p.airSlash}, grounded ${p.grounded}`);
}
console.log(failures ? `\n${failures} FAILED` : '\nAll air attack checks passed.');
if (failures) process.exitCode = 1;
