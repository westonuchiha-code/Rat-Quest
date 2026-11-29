// THE FIRST BOSS (levels/firstboss.ts), as the owner set it out on 2026-11-29: one Broodmother with three times a
// roach's health, who calls four roaches to her side when none are fighting for her; he fights them with the broken
// sword (half a sword's harm) and his shield; a boss room off the Hall. And CHOREOGRAPHED: "they can't just all pile on
// the main character immediately": one at him at a time, the rest waiting in a ring (enemies/director.ts).
import './../src/core/colorSetup';
import { levelById } from '../src/levels/levels';
import { BOSS_ROOMS } from '../src/levels/testRooms';
import { FIRST_BOSS_ID } from '../src/levels/firstboss';
import { TUNING } from '../src/data/tuning';
import { ITEMS } from '../src/data/equipment';
import { Brood, BROOD } from '../src/enemies/brood';
import { Director } from '../src/enemies/director';
import type { Foe } from '../src/enemies/foe';

let failures = 0;
function check(name: string, ok: boolean, detail = ''): void {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
  if (!ok) failures++;
}
const room = levelById(FIRST_BOSS_ID)!;
const spiders = room.enemies.filter((e) => e.type === 'brood');
check('it is a boss room with a door in the Hall', !!room && BOSS_ROOMS.some((b) => b.id === FIRST_BOSS_ID) && room.returnTo === 'hall');
check('one Broodmother', spiders.length === 1 && room.enemies.length === 1);
check('with three times a roach\'s health', spiders[0].hp === TUNING.scuttler.hp * 3, String(spiders[0].hp));
check('she calls four roaches to her side', spiders[0].summons?.count === 4);
check('the fight is to beat her (the roaches she calls are not counted)', room.goals.some((g) => g.type === 'defeat'));
check('the fight is choreographed: one at him at a time, a breath between, the rest in a ring', room.fight?.most === 1 && (room.fight?.gap ?? 0) >= 1 && (room.fight?.ring ?? 0) >= 4);
check('he fights them with the broken sword and his shield', room.kit?.sword === 'brokenSword' && room.kit?.shield === 'ratShield');
check('the broken sword does half a sword\'s harm', ITEMS.brokenSword.fx?.damage === 0.5);
const b = new Brood({ x: 0, z: 0, hp: 12, name: 'The Broodmothers' });
check('a Broodmother takes her health and her name from the room', b.hp === 12 && b.maxHp === 12 && b.bossName === 'The Broodmothers' && new Brood({ x: 0, z: 0 }).maxHp === BROOD.hp);
// The director, given the room's rules, with her and four roaches all round him and all wanting to go.
{
  const mk = (x: number, z: number, boss = false): Foe => ({ alive: true, ready: true, attacking: false, mayAttack: true, x, z, ...(boss ? { immovable: true } : { flank: null, standOff: null }) }) as unknown as Foe;
  const her = mk(0, -3, true);
  const roaches = [mk(2, 1), mk(-2, 1), mk(1.5, -1.5), mk(-1.5, -1.5)];
  const all = [her, ...roaches];
  const d = new Director();
  d.update(0.1, all, 0, 0, null, false, room.fight!);
  check('with five at him and every one wanting to go, only one may', all.filter((e) => e.mayAttack).length === 1);
  check('the rest are told to wait out at the ring, spread round him', roaches.filter((e) => !e.mayAttack).every((e) => e.standOff === room.fight!.ring && typeof e.flank === 'number') && new Set(roaches.map((e) => e.flank?.toFixed(2))).size >= 3);
  // One goes; while it is at him nobody else may start, and after it, nobody until the breath has passed.
  const goer = all.find((e) => e.mayAttack)!;
  (goer as { attacking: boolean }).attacking = true;
  (goer as { ready: boolean }).ready = false;
  d.update(0.1, all, 0, 0, null, false, room.fight!);
  check('while one is at him, nobody else may start', all.every((e) => !e.mayAttack || e === goer));
  (goer as { attacking: boolean }).attacking = false;
  d.update(0.3, all, 0, 0, null, false, room.fight!);
  const early = all.some((e) => e.mayAttack);
  for (let i = 0; i < 10; i++) d.update(0.1, all, 0, 0, null, false, room.fight!);
  check('after it, the next waits out the breath, then goes', !early && all.filter((e) => e.mayAttack).length === 1);
  // (Elsewhere, without a room's rules, as before.)
  const fresh = [mk(0, -3, true), mk(2, 1), mk(-2, 1), mk(1.5, -1.5), mk(-1.5, -1.5)];
  new Director().update(0.1, fresh, 0, 0, null, false, null);
  check('(elsewhere, without a room\'s rules, nobody is sent out to a ring)', fresh.every((e) => !e.standOff));
}
console.log(failures ? `\n${failures} FAILED` : '\nAll first boss checks passed.');
if (failures) process.exitCode = 1;
