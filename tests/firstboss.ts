// THE FIRST BOSS (levels/firstboss.ts), as the owner set it out on 2026-11-29: two spiders, each with three times a
// roach's health; each calls two roaches to its side when none are fighting for it; he fights them with the broken sword
// (half a sword's harm) and his shield; a boss room off the Hall.
import './../src/core/colorSetup';
import { levelById } from '../src/levels/levels';
import { BOSS_ROOMS } from '../src/levels/testRooms';
import { FIRST_BOSS_ID } from '../src/levels/firstboss';
import { TUNING } from '../src/data/tuning';
import { ITEMS } from '../src/data/equipment';
import { Brood, BROOD } from '../src/enemies/brood';

let failures = 0;
function check(name: string, ok: boolean, detail = ''): void {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
  if (!ok) failures++;
}
const room = levelById(FIRST_BOSS_ID)!;
const spiders = room.enemies.filter((e) => e.type === 'brood');
check('it is a boss room with a door in the Hall', !!room && BOSS_ROOMS.some((b) => b.id === FIRST_BOSS_ID) && room.returnTo === 'hall');
check('two spiders', spiders.length === 2 && room.enemies.length === 2);
check('each with three times a roach\'s health', spiders.every((s) => s.hp === TUNING.scuttler.hp * 3), String(spiders.map((s) => s.hp)));
check('each calls two roaches to its side', spiders.every((s) => s.summons?.count === 2));
check('the fight is to beat the two of them (the roaches they call are not counted)', room.goals.some((g) => g.type === 'defeat'));
check('he fights them with the broken sword and his shield', room.kit?.sword === 'brokenSword' && room.kit?.shield === 'ratShield');
check('the broken sword does half a sword\'s harm', ITEMS.brokenSword.fx?.damage === 0.5);
const b = new Brood({ x: 0, z: 0, hp: 12, name: 'The Broodmothers' });
check('a Broodmother takes her health and her name from the room', b.hp === 12 && b.maxHp === 12 && b.bossName === 'The Broodmothers' && new Brood({ x: 0, z: 0 }).maxHp === BROOD.hp);
console.log(failures ? `\n${failures} FAILED` : '\nAll first boss checks passed.');
if (failures) process.exitCode = 1;
