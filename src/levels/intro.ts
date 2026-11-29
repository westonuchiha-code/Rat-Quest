/**
 * THE INTRO'S SET (2026-11-29): where the game's opening scene is played. Nobody plays in it: the scene runs, the
 * picture goes black, and he wakes in the Deep Drain (wake.ts).
 *
 * The owner: "the opening scene could be him already in the sewers walking through a tunnel ... slime water ... a
 * light flickers ... two cockroaches ...". And on the first version (2026-11-29): "it just kind of looks like a long
 * hallway and it's also a little too narrow when he's fighting the Cockroaches ... give him more space and make it
 * darker ... bring in the view distance a little bit so you don't see like all the way back ... torches or some
 * glowing Moss ... fill out the environment a little more so it feels like an actual scene."
 *
 * So: he comes up a narrow tunnel from the south (a walkway along its west side, slime water down its east), and it
 * opens into a wide chamber where the sewers meet: pillars holding up the roof, an outfall pouring into the channel,
 * torches, glowing moss, rubble, chains, webs. Beyond it the tunnel goes on north into the dark, where the roaches
 * come from. The fog is close and the light low, so the far ends are lost.
 *
 * North is -z.
 */
import { NO_GOALS, compileCustom, type CustomLevel, type Piece } from './custom';
import type { LevelDef } from './types';

export const INTRO_ID = 'intro';
/**
 * The set's measures. The tunnels are TUNNEL_HX either side of x 0; the chamber CHAMBER_HX, from z CHAMBER_Z0 (its
 * north wall) to CHAMBER_Z1 (its south). The floor is west of WALK_EDGE and east of WATER_X1; the slime water between.
 */
export const SET = { TUNNEL_HX: 3.5, CHAMBER_HX: 9, CHAMBER_Z0: -12, CHAMBER_Z1: 9, HZ: 30, WALK_EDGE: 0.8, WATER_X1: 3.5, WATER: -0.45, height: 6 } as const;
/** The pillar his sword strikes sparks from (its east face at x -5.9). */
export const SPARK_PILLAR = { x0: -6.9, x1: -5.9, z0: 1.4, z1: 3.4 } as const;

const at = (t: Piece['t'], x: number, z: number, top = 0, extra: Partial<Piece> = {}): Piece => ({ t, x0: x, z0: z, x1: x, z1: z, top, ...extra });
const box = (t: Piece['t'], x0: number, z0: number, x1: number, z1: number, top: number, extra: Partial<Piece> = {}): Piece => ({ t, x0, z0, x1, z1, top, ...extra });
const { TUNNEL_HX: T, CHAMBER_HX: C, CHAMBER_Z0: CZ0, CHAMBER_Z1: CZ1, HZ, WALK_EDGE, WATER_X1, WATER, height: H } = SET;

const set: CustomLevel = {
  name: 'A Sewer Tunnel',
  blurb: 'Where the game opens.',
  theme: 'sewer',
  music: 'drift',
  width: C * 2, depth: HZ * 2, wallHeight: H,
  pieces: [
    // The floor either side of the channel, and the channel.
    box('floor', -C, -HZ, WALK_EDGE, HZ, 0),
    box('floor', WATER_X1, -HZ, C, HZ, 0),
    box('water', WALK_EDGE, -HZ, WATER_X1, HZ, WATER),
    // The rock either side of the two tunnels: the room is the chamber's width, filled in where the tunnels are narrow.
    box('wall', -C, CZ1, -T, HZ, H, { bottom: 0 }), box('wall', T, CZ1, C, HZ, H, { bottom: 0 }),
    box('wall', -C, -HZ, -T, CZ0, H, { bottom: 0 }), box('wall', T, -HZ, C, CZ0, H, { bottom: 0 }),
    // Pillars holding up the chamber's roof; the one by the fight is the one his sword strikes.
    box('pillar', SPARK_PILLAR.x0, SPARK_PILLAR.z0, SPARK_PILLAR.x1, SPARK_PILLAR.z1, H, { bottom: 0 }),
    box('pillar', -7, -8, -6, -7, H, { bottom: 0 }), box('pillar', 6, 2, 7, 3, H, { bottom: 0 }), box('pillar', 6, -8, 7, -7, H, { bottom: 0 }),
    // Grates in the floor.
    box('grate', -2.6, 11, -1.4, 12.2, 0.02), box('grate', -4.6, -4.5, -3.4, -3.3, 0.02), box('grate', 5.2, -2, 6.4, -0.8, 0.02),
    // The outfall: a pipe in the chamber's east wall pouring into the channel; another into it from the west, farther up.
    at('fall', C - 0.2, -3, 0.8, { dir: 'e' }),
    // Torches: along the tunnel he comes up (on its west wall, over his walkway), and round the chamber.
    at('torch', -T, 22, 2.2, { dir: 'w' }), at('torch', -T, 14, 2.2, { dir: 'w' }), at('torch', T, 18, 2.2, { dir: 'e' }),
    at('torch', -C, -4, 2.4, { dir: 'w' }), at('torch', -C, 6, 2.4, { dir: 'w' }), at('torch', C, 5, 2.4, { dir: 'e' }), at('torch', C, -9, 2.4, { dir: 'e' }),
    at('torch', -2, CZ0, 2.4, { dir: 'n' }),
    // (A torch on the pillar by the fight: warm light on him, against the moss.)
    at('torch', (SPARK_PILLAR.x0 + SPARK_PILLAR.x1) / 2, SPARK_PILLAR.z1, 2.2, { dir: 'n' }),
    // Rubble, a barrel gone over, crates rotting against the walls.
    at('rock', -8.1, 7.4, 0), at('rock', -7.5, 8.2, 0), at('rock', 8.2, -10.8, 0), at('rock', 4.6, 7.6, 0), at('rock', -3.0, 26, 0),
    at('barrel', 8.1, 7.6, 0), at('crate', -8.2, -10.6, 0), at('crate', -8.1, -9.4, 0), at('crate', 7.9, -0.5, 0),
    // Chains hanging from the roof, roots through it, webs in the corners.
    at('chain', -3.2, -6, 2.6), at('chain', 4.6, 4.2, 3.2), at('chain', -1.0, 6.5, 3.6),
    at('roots', -5.2, -10, 0), at('roots', 7.6, 7.4, 0), at('roots', -2.8, 17, 0),
    at('web', -C + 0.2, CZ0 + 0.2, 3.6, { dir: 'n' }), at('web', C - 0.2, CZ1 - 0.2, 3.8, { dir: 's' }), at('web', -T + 0.2, 25, 2.8, { dir: 'w' }),
    at('spawn', -1.6, 22, 0),
  ],
};

/** Moss: clumps on the walls and pillars, glowing, and lichen on the floor. [x, y, z, the way it faces, size, threads, lights the place] */
const MOSS = 0x2fd0a0;
const LICHEN = 0x1fa070;
const N = 0;
const S = Math.PI;
const E = Math.PI / 2;
const W = -Math.PI / 2;
const CLUMPS: Array<[number, number, number, number, number, number, boolean]> = [
  // The tunnel he comes up.
  [-T, 1.2, 19.5, E, 0.9, 4, true], [T, 0.9, 24, W, 0.7, 3, false], [-T, 2.6, 11.5, E, 0.6, 3, false],
  // The chamber: its walls, and the pillars.
  [-C, 1.4, 1.5, E, 1.3, 6, false], [-C, 2.8, -8, E, 0.9, 4, false], [C, 1.1, -6, W, 1.2, 5, true], [C, 2.4, 1.2, W, 0.8, 3, false],
  [SPARK_PILLAR.x0, 1.6, 2.4, W, 0.6, 3, false], [-6, 1.0, -7.5, E, 0.7, 3, false], [6, 2.0, 2.5, W, 0.6, 2, false],
  [-5, 3.4, CZ0, S, 1.0, 5, true], [5.5, 1.2, CZ0, S, 0.8, 3, false], [-6, 2.2, CZ1, N, 0.9, 4, false],
  // The tunnel beyond, where they come from: a little light in the dark.
  [-T, 1.0, -18, E, 0.8, 3, true], [T, 1.8, -24, W, 0.6, 3, false],
];
const LICHENS: Array<[number, number, number, number, number]> = [
  [-3.1, 0, 20.5, 0.4, 0.9], [-0.4, 0, 15, 1.6, 0.7], [-8, 0, 3.5, 2.2, 1.2], [-4.6, 0, 7.2, 0.8, 0.8], [-6.9, 0, -5, 1.1, 1.0],
  [7.6, 0, -3.6, 2.6, 1.1], [5.0, 0, 5.8, 0.3, 0.8], [-1.5, 0, -9.8, 1.9, 0.9], [-2.6, 0, -16, 0.6, 0.8],
];

export function intro(): LevelDef {
  const def = compileCustom(set, INTRO_ID);
  const decor = [...def.decor];
  for (const [x, y, z, yaw, size, threads, light] of CLUMPS) decor.push({ kind: 'moss', x, y, z, yaw, size, color: MOSS, threads, light });
  for (const [x, y, z, yaw, size] of LICHENS) decor.push({ kind: 'moss', x, y, z, yaw, size, color: LICHEN, flat: true });
  // Dark, and the fog close: the far ends of the tunnels are lost in it.
  return { ...def, decor, goals: NO_GOALS, feel: 'sewers', sound: 'sluice', noExit: true, ambient: 0.62, fog: 0x050807, fogRange: [6, 22] };
}
