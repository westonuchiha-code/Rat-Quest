/**
 * THE FIRST BOSS (2026-11-29), by itself in a boss room off the Hall, to be fought and tuned before the first level is
 * built round it.
 *
 * The owner: "it's just going to be a mini boss ... we already have a little spider boss, we can use that alongside a
 * few cockroaches as a pretty moderate difficulty battle. Make the spider three times stronger than a cockroach and
 * there should be two of them and each one of them can summon two cockroaches to its side if it doesn't currently have
 * any fighting for it ... He should have to find his shield and fight with the broken sword during this first boss
 * battle, the Broken Sword does half the damage of a normal sword."
 *
 * Then (the same day): "let's only use one brood mother because that two of them seems excessive and make her be able
 * to spawn four cockroaches ... these enemies sort of have to work together a little bit they can't just all pile on
 * the main character immediately".
 *
 * So: one Broodmother, with a roach's health three times over, who calls four roaches to her side whenever none she
 * called are left (EnemySpec.summons); he fights them with the broken sword and his shield (LevelDef.kit); and the
 * fight is choreographed (LevelDef.fight): one at him at a time, a breath between, the rest waiting in a ring round him
 * out of reach until it is their turn. Her lair: a dark round chamber of the sewers, webbed, lit by torches and moss.
 */
import { compileCustom, type CustomLevel, type Piece } from './custom';
import type { EnemySpec, LevelDef } from './types';
import { TUNING } from '../data/tuning';

export const FIRST_BOSS_ID = 'broodpit';
const H = 12;
/**
 * Where she waits (facing the way in), her health, the roaches she calls, and how the fight is choreographed: one at
 * him at a time, a breath between, the rest waiting in a ring round him (enemies/director.ts FightRules).
 */
export const FIRST_BOSS = { at: { x: 0, z: -5 }, hp: () => TUNING.scuttler.hp * 3, name: 'The Broodmother', calls: 4, fight: { most: 1, gap: 1.1, ring: 4.4 } } as const;

const at = (t: Piece['t'], x: number, z: number, top = 0, extra: Partial<Piece> = {}): Piece => ({ t, x0: x, z0: z, x1: x, z1: z, top, ...extra });
const box = (t: Piece['t'], x0: number, z0: number, x1: number, z1: number, top: number, extra: Partial<Piece> = {}): Piece => ({ t, x0, z0, x1, z1, top, ...extra });

const lair: CustomLevel = {
  name: 'Boss Room: The Broodmother',
  blurb: 'The first boss by itself: the Broodmother and the four roaches she calls, fought with the broken sword and the shield.',
  theme: 'sewer',
  music: 'pump',
  width: H * 2, depth: H * 2, wallHeight: 8,
  pieces: [
    box('floor', -H, -H, H, H, 0),
    // Pillars at the corners of the floor they fight on.
    ...[[-8, -8], [8, -8], [-8, 6], [8, 6]].map(([x, z]) => box('pillar', x - 0.7, z - 0.7, x + 0.7, z + 0.7, 8, { bottom: 0 })),
    box('grate', -1, -1, 1, 1, 0.02),
    // Webs: in every corner, between the pillars and the walls, high on the far wall.
    at('web', -H + 0.2, -H + 0.2, 3.2, { dir: 'n' }), at('web', H - 0.2, -H + 0.2, 3.6, { dir: 'n' }), at('web', -H + 0.2, H - 0.2, 3.0, { dir: 's' }), at('web', H - 0.2, H - 0.2, 3.4, { dir: 's' }),
    at('web', -4, -H + 0.2, 5.2, { dir: 'n' }), at('web', 4, -H + 0.2, 4.6, { dir: 'n' }), at('web', -H + 0.2, -2, 4.4, { dir: 'w' }), at('web', H - 0.2, 1, 4.8, { dir: 'e' }),
    // Torches round the walls; roots and chains from the roof.
    at('torch', -H, -4, 2.6, { dir: 'w' }), at('torch', H, -4, 2.6, { dir: 'e' }), at('torch', -H, 6, 2.6, { dir: 'w' }), at('torch', H, 6, 2.6, { dir: 'e' }),
    at('torch', -5, -H, 2.6, { dir: 'n' }), at('torch', 5, -H, 2.6, { dir: 'n' }),
    at('roots', -2.5, -9, 0), at('roots', 6, 2, 0), at('chain', 2.5, 7, 3.4), at('chain', -6.2, -1.5, 3.0),
    // Rubble about the edges.
    at('rock', -10.6, 9.8, 0), at('rock', 10.4, -10.2, 0), at('rock', 9.8, 10.4, 0), at('rock', -10.2, -10.6, 0),
    at('spawn', 0, 9.5, 0),
    at('exit', 0, H, 0),
  ],
};

const MOSS = 0x2fd0a0;
const LICHEN = 0x1fa070;
const CLUMPS: Array<[number, number, number, number, number, number, boolean]> = [
  [-H, 1.3, 1.5, Math.PI / 2, 1.1, 5, true], [H, 1.6, -1, -Math.PI / 2, 1.0, 4, true], [0, 3.6, -H, 0, 1.2, 6, false], [-8.7, 1.2, 6, -Math.PI / 2, 0.6, 3, false], [8.7, 2.0, -8, Math.PI / 2, 0.6, 3, false],
];
const LICHENS: Array<[number, number, number, number, number]> = [[-6, 0, 3, 0.4, 1.0], [5.5, 0, -2.5, 1.6, 1.1], [-2, 0, -8, 2.3, 0.9], [9, 0, 8.5, 0.8, 0.8]];

export function firstBoss(): LevelDef {
  const def = compileCustom(lair, FIRST_BOSS_ID);
  const whole = { x0: -H + 1.2, x1: H - 1.2, z0: -H + 1.2, z1: H - 1.2 };
  const enemies: EnemySpec[] = [{ type: 'brood', x: FIRST_BOSS.at.x, z: FIRST_BOSS.at.z, y: 0, facing: 0, hp: FIRST_BOSS.hp(), name: FIRST_BOSS.name, summons: { count: FIRST_BOSS.calls }, arena: whole, respawn: false }];
  const decor = [...def.decor];
  for (const [x, y, z, yaw, size, threads, light] of CLUMPS) decor.push({ kind: 'moss', x, y, z, yaw, size, color: MOSS, threads, light });
  for (const [x, y, z, yaw, size] of LICHENS) decor.push({ kind: 'moss', x, y, z, yaw, size, color: LICHEN, flat: true });
  return {
    ...def,
    decor,
    enemies,
    goals: [{ type: 'defeat', label: 'Beat the Broodmother' }],
    fight: { ...FIRST_BOSS.fight },
    kit: { sword: 'brokenSword', shield: 'ratShield' },
    ambient: 0.66,
    fog: 0x050807,
    fogRange: [9, 28],
    returnTo: 'hall',
  };
}
