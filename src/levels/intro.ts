/**
 * THE INTRO'S SET (2026-11-29): a sewer tunnel, where the game's opening scene is played. Nobody plays in it: the scene
 * runs, the picture goes black, and he wakes in the Deep Drain (wake.ts).
 *
 * The owner: "the opening scene could be him already in the sewers walking through a tunnel ... slime water ... a
 * light flickers ... two cockroaches ... the big Beetle guy we have with the hammer ... it goes to Black and then we can
 * have him wake up like deep deep deep in the sewers."
 *
 * The tunnel runs north and south: a walkway along its west side, a channel of slime water down its east side, lamps
 * hung along it. He comes up it from the south.
 */
import { NO_GOALS, compileCustom, type CustomLevel, type Piece } from './custom';
import type { LevelDef } from './types';

export const INTRO_ID = 'intro';
/** The tunnel: x from -HX to HX, z from -HZ to HZ. The walkway is west of WALK_EDGE, the water east of it. */
export const TUNNEL = { HX: 4.5, HZ: 30, WALK_EDGE: 1.2, WATER: -0.45, height: 5 } as const;

const at = (t: Piece['t'], x: number, z: number, top = 0, extra: Partial<Piece> = {}): Piece => ({ t, x0: x, z0: z, x1: x, z1: z, top, ...extra });
const { HX, HZ, WALK_EDGE, WATER } = TUNNEL;

const lamps: Piece[] = [];
for (let z = -24; z <= 24; z += 8) lamps.push(at('lamp', -1.2, z, 4.2));

const tunnel: CustomLevel = {
  name: 'A Sewer Tunnel',
  blurb: 'Where the game opens.',
  theme: 'sewer',
  music: 'drift',
  width: HX * 2, depth: HZ * 2, wallHeight: TUNNEL.height,
  pieces: [
    { t: 'floor', x0: -HX, z0: -HZ, x1: WALK_EDGE, z1: HZ, top: 0 },
    { t: 'water', x0: WALK_EDGE, z0: -HZ, x1: HX, z1: HZ, top: WATER },
    at('spawn', -1.5, 22, 0),
    ...lamps,
  ],
};

export function intro(): LevelDef {
  const def = compileCustom(tunnel, INTRO_ID);
  return { ...def, goals: NO_GOALS, feel: 'sewers', sound: 'sluice', noExit: true };
}
