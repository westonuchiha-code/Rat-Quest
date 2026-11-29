// LEVEL 1, THE UNDERCROFT (levels/wake.ts): the Dark Souls opening, blocked out (2026-11-29). Checked with the game's
// own jump checker (levels/reach.ts) that the way through is a way a player can take, with the shortcut gate SHUT:
// up the step well, along the crawl, across the washout to the shield, up the chimney (only by wall kick), down into
// the lair, to the lever; and that nowhere in it is a trap. And that what is in it is what the plan says.
import './../src/core/colorSetup';
import { wake, WAKE, LAIR, PERCH, BROOD_AT, cellMid, PLAN } from '../src/levels/wake';
import { WASHED_UP_GEAR } from '../src/data/equipment';
import { Equipment } from '../src/player/equipment';
import { computeReach } from '../src/levels/reach';
import { FIRST_BOSS } from '../src/levels/firstboss';

let failures = 0;
function check(name: string, ok: boolean, detail = ''): void {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
  if (!ok) failures++;
}
const def = wake();
check('the plan is a whole grid', PLAN.length === 60 && PLAN.every((r) => r.length === 35));
check('he wakes in the Deep Drain, facing up the drain', PLAN[Math.floor((WAKE.at.z + 60) / 2)][Math.floor((WAKE.at.x + 35) / 2)] === '.' && WAKE.facing === Math.PI);

const shut = computeReach(def, { gatesShut: true });
const can = (x: number, y: number, z: number): boolean => shut.near(x, y, z, 1.5, 0.6, 0.6);
const m = cellMid;
const shield = def.gear.find((g) => g.itemId === 'ratShield');
check('his shield lies in the level, on the ledge across the washout', !!shield && PLAN[Math.floor((shield.z + 60) / 2)][Math.floor((shield.x + 35) / 2)] === 'w');
const way: Array<[string, number, number, number]> = [
  ['the top of the step well', m(11, 24).x, 6, m(11, 24).z],
  ['the crawl, past the fallen pipe', m(22, 24).x, 6, m(22, 24).z],
  ['the room behind the cracked wall', m(21, 28).x, 6, m(21, 28).z],
  ['the shield\'s ledge', shield!.x, 3.9, shield!.z],
  ['the chimney\'s foot', m(31, 16).x, 3.9, m(31, 16).z],
  ['the chimney\'s top', m(31, 13).x, 12, m(31, 13).z],
  ['the lair', LAIR.x, LAIR.floor, LAIR.z],
  ['the lever', m(7, 9).x, 4, m(7, 9).z],
  ['the perch over her, along the broken beam', PERCH.x, PERCH.y, PERCH.z],
  ['the long way back to the shortcut', m(0, 40).x, 0, m(0, 40).z],
];
const missed = way.filter(([, x, y, z]) => !can(x, y, z)).map(([n]) => n);
check('with the shortcut gate shut, every part of the way through can be reached from where he wakes', missed.length === 0, missed.join(', '));
const noKick = computeReach(def, { gatesShut: true, chimney: 0.5 });
check('the chimney can only be climbed by wall kick (that is what it teaches)', !noKick.near(m(31, 13).x, 12, m(31, 13).z, 1.5, 0.6, 0.6));
const traps = computeReach(def, { traps: true }).traps ?? [];
check('nowhere he can get to that he cannot get back out of', traps.length === 0, `${traps.length}`);

const brood = def.enemies.filter((e) => e.type === 'brood');
check('the Broodmother waits in the lair, as tuned in her boss room', brood.length === 1 && brood[0].hp === FIRST_BOSS.hp() && brood[0].summons?.count === FIRST_BOSS.calls && Math.abs(brood[0].x - LAIR.x) < 14 && Math.abs(brood[0].z - LAIR.z) < 14);
check('...right under the perch at the end of the beam, so he can drop on her with a jump-stab', Math.hypot(brood[0].x - PERCH.x, brood[0].z - PERCH.z) < 1.2 && BROOD_AT.x === brood[0].x);
check('the high walkway is used: a roach on it, a cap on the perch', def.enemies.some((e) => e.type === 'scuttler' && (e.y ?? 0) === 12) && def.collectibles.some((c) => c.kind === 'cap' && Math.hypot(c.x - PERCH.x, c.z - PERCH.z) < 0.5));
// The outfall: its curtain ends in the water it pours into (2026-11-29: it ended "way above the water").
const fall = def.decor.find((d) => d.kind === 'fall') as { y: number; bottom: number } | undefined;
const water = (def.water ?? []).find((w) => w.y > 3);
check('the outfall pours INTO the washout\'s water, not short of it', !!fall && !!water && fall.bottom <= water.y + 0.05 && fall.bottom > water.y - 1.2, `${fall?.bottom} vs ${water?.y}`);
// Come into from outside the game (the Hall): half a sword, no shield, the shield lying there to be found; his own put back after.
{
  check('come into from the Hall, he has what the game gives him here: half a sword, no shield', JSON.stringify(def.startWith) === JSON.stringify(WASHED_UP_GEAR));
  const mem: Record<string, string> = {};
  const eq = new Equipment({ getItem: (k) => mem[k] ?? null, setItem: (k, v) => void (mem[k] = v) });
  const before = JSON.stringify(mem);
  eq.borrow(WASHED_UP_GEAR);
  const borrowed = eq.equipped('sword') === 'brokenSword' && eq.equipped('shield') === 'noShield' && !eq.owns('ratShield');
  const unsaved = JSON.stringify(mem) === before;
  eq.endBorrowed();
  check('...so his shield lies there to be found, nothing borrowed is saved over his own, and his own comes back as he leaves', borrowed && unsaved && eq.equipped('sword') === 'ratSword' && eq.owns('ratShield'));
}
check('the fights are choreographed as hers is', def.fight?.most === 1);
check('five roaches on the way, none of them asked for by the goal', def.enemies.filter((e) => e.type === 'scuttler').length === 5 && def.enemies.filter((e) => e.type === 'scuttler').every((e) => e.uncounted));
check('the goal is to beat her; the sealed way up opens when she is beaten', def.goals.some((g) => g.type === 'defeat') && (def.gates ?? []).length === 2);
check('a lever opens the shortcut gate in the Deep Drain', (def.gates ?? []).some((g) => (g.levers ?? []).length === 1) && def.decor.some((d) => d.kind === 'lever'));
check('crumbs in the niche, a relic behind the cracked wall', def.collectibles.filter((c) => c.kind === 'crumb').length === 3 && def.collectibles.some((c) => c.kind === 'relic') && def.decor.some((d) => d.kind === 'crackwall'));
check('lit by torches and glowing moss; dark, the fog close', def.decor.filter((d) => d.kind === 'torch').length >= 12 && def.decor.filter((d) => d.kind === 'moss').length >= 12 && (def.ambient ?? 1) < 0.8 && (def.fogRange?.[1] ?? 99) < 30);
console.log(failures ? `\n${failures} FAILED` : '\nAll Level 1 checks passed.');
if (failures) process.exitCode = 1;
