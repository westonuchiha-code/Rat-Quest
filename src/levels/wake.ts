/**
 * LEVEL 1: THE UNDERCROFT (2026-11-29). The game's first level, the Dark Souls opening: he wakes in the Deep Drain
 * with half a sword, finds his way out through a short dark run of places, gets his shield back, beats the
 * Broodmother, and opens a shortcut home. (It ends at a sealed way up: the Cistern, Level 2, comes next.)
 *
 * The owner, 2026-11-27: "where he wakes up right now is just going to be an empty room ... that room will eventually
 * be the whole first level". 2026-11-29: "I want a Dark Souls type of introduction level that leads into a Mario 64
 * style big open level", the first boss as set out then, and: "the first level now seems to be what we need to really
 * work on". The plan it follows is docs/first-level-mockups.html, "Level 1 · The Undercroft".
 *
 * BLOCKED OUT: the shapes and the heights, with only light enough to see by. It is laid out on a grid of 2-unit cells
 * (`PLAN` below: each cell is rock, or a floor at a height, with or without a roof over it, or water), turned into
 * boxes here. North is -z; row 0 is the north edge.
 *
 *   1 the Deep Drain, where he wakes            2 the low drain (one roach; a niche with crumbs)
 *   3 the step well (jumps, a ledge to catch)   4 the crawl (a fallen pipe, two roaches; a cracked wall, a relic)
 *   5 the washout (swim; his shield on a ledge, a roach by it)
 *   6 the chimney (wall kick) up to a high walkway that looks down into
 *   7 the lair (the Broodmother and the roaches she calls)
 *   8 a lever by the lair's west way out: it opens the barred gate in the Deep Drain, the shortcut home
 *   9 the way up: it opens when the Broodmother is beaten. A low passage east, into
 *  10 THE CLIMB OUT (2026-12-01): a tall shaft with a waterfall pouring down it into a pool, and ledges up its walls,
 *     each a jump or a double jump higher than the last, to a high ledge under the roof where a lit grate looks out
 *     toward the Cistern (Level 2: not built yet, so the grate stays shut). "A long climb up out of the dark, toward
 *     the sound of falling water" (the plan).
 *
 * THE DEEP DRAIN, DRESSED (2026-12-01): he was washed down here, so the water that brought him is here: an outfall in
 * the south wall pours into a channel along the east side, which runs north to a grate. Pillars hold the roof; moss on
 * them and the walls is most of the light ("darker than anything after it"); rubble, rotten crates, chains and roots.
 * Nothing in it to do but get up, look about, and find the way north (and a crumb in a crate, for the curious).
 */
import { compileCustom, type CustomLevel, type Piece } from './custom';
import type { EnemySpec, LevelDef } from './types';
import { FIRST_BOSS } from './firstboss';
import { WASHED_UP_GEAR } from '../data/equipment';

export const WAKE_ID = 'wake';
/** The grid: COLS by ROWS cells of CELL units, centred on the origin. */
const CELL = 2;
const COLS = 35;
const ROWS = 60;
const W = (COLS * CELL) / 2;
const D = (ROWS * CELL) / 2;
/** The roof over everything that has no lower roof of its own. */
const H = 16;
/**
 * A lid under the rock's top, over everywhere he can get high enough to clear it (2026-12-01): from the high walkway, the
 * perch, the chimney and the climb a double jump went over the top of the rock (16), and he could walk about up there
 * and drop into the climb past the Broodmother's gate. Under a lid he cannot.
 */
const LID = 15.6;
/** A cell's west and north edges, and its middle. */
const cx0 = (c: number): number => -W + c * CELL;
const cz0 = (r: number): number => -D + r * CELL;
export const cellMid = (c: number, r: number): { x: number; z: number } => ({ x: cx0(c) + CELL / 2, z: cz0(r) + CELL / 2 });

/** What each kind of cell is: its floor (null: rock), the roof over it if lower than the room's, water over it. */
export const KINDS: Record<string, { floor: number | null; roof?: number; water?: number; beam?: number }> = {
  '#': { floor: null },
  '.': { floor: 0, roof: LID }, //       the Deep Drain (its pillars stand near enough the walls to kick up between)
  t: { floor: 0, roof: 4 }, //            the low drain
  n: { floor: 0, roof: 3 }, //            its niche
  ',': { floor: 0 }, //                   the step well's floor
  '1': { floor: 1.6 }, //                 ...its broken steps
  '2': { floor: 3.0 },
  '3': { floor: 5.6 }, //                 (from 2 to 3 is more than a jump: the double jump, or catch the ledge)
  '4': { floor: 6 }, //                   ...and the ledge at its top
  c: { floor: 6, roof: 9.5 }, //          the crawl
  p: { floor: 6.9, roof: 9.5 }, //        ...the fallen pipe across it (hop over)
  x: { floor: 6, roof: 9.5 }, //          the room behind the cracked wall
  X: { floor: 6, roof: 9.5 }, //          ...the cracked wall's own cell (the crack wall stands in it)
  L: { floor: 6 }, //                     the ledge out over the washout
  '~': { floor: 1.5, water: 3.4 }, //     the washout's water
  w: { floor: 3.9 }, //                   ...the ledge his shield lies on
  k: { floor: 3.9, roof: LID }, //                   the chimney's foot (its walls are the rock either side)
  T: { floor: 12, roof: LID }, //                    the chimney's top and the high walkway over the lair
  l: { floor: 4, roof: LID }, //                     the lair
  B: { floor: 4, beam: 12, roof: LID }, //           ...a broken stone beam high across it, from the walkway to the perch over her
  h: { floor: 4, roof: 8 }, //            the lair's west way out, to the lever
  S: { floor: 0, roof: 8.5 }, //          the steps down from it (the stairs stand in these)
  s: { floor: 0, roof: 4 }, //            the long way back, to the shortcut gate
  u: { floor: 4, roof: 7.5 }, //          the sealed way up, north of the lair, and the low passage east from it (its roof
  //                                       is the gate's top: with more room over the gate he could jump it from the lair)
  r: { floor: 0, water: -0.45, roof: LID }, //       the Deep Drain's channel (the water that washed him down here)
  v: { floor: 4, roof: LID }, //                     the climb's shaft: its floor
  q: { floor: 4, water: 3.5, roof: LID }, //         ...the pool the waterfall pours into
  a: { floor: 5.6, roof: LID }, //                     ...its ledges, up the walls: a jump each, or a double jump across a gap
  b: { floor: 7.2, roof: LID },
  d: { floor: 8.6, roof: LID },
  e: { floor: 10, roof: LID },
  f: { floor: 10, roof: LID }, //    ...and the top: the high ledge by the grate (no higher: from 10, nothing he does
  //                                       reaches the rock's top, 16)
};

/** The plan, painted onto rock: [kind, first column, first row, last column, last row]. Later paint goes over earlier. */
const PAINT: Array<[string, number, number, number, number]> = [
  ['.', 6, 46, 17, 57], //                1 the Deep Drain
  ['t', 11, 34, 12, 45], //               2 the low drain
  ['n', 13, 39, 14, 40], //                 its niche
  [',', 4, 24, 13, 33], //                3 the step well
  ['1', 5, 30, 6, 31], ['2', 4, 27, 5, 28], ['3', 7, 24, 8, 25], ['4', 9, 24, 13, 25],
  ['c', 14, 24, 25, 25], //               4 the crawl
  ['p', 17, 24, 17, 25],
  ['x', 20, 27, 22, 29], ['X', 21, 26, 21, 26],
  ['~', 26, 18, 33, 29], //               5 the washout
  ['L', 26, 22, 27, 27], ['w', 31, 27, 33, 29],
  ['k', 31, 15, 32, 17], //               6 the chimney
  ['T', 31, 11, 32, 14], ['T', 22, 11, 30, 12],
  ['l', 8, 2, 21, 15], //                 7 the lair
  ['#', 10, 4, 11, 5], ['#', 18, 4, 19, 5], ['#', 10, 12, 11, 13], ['#', 18, 12, 19, 13],
  // The beam out from the walkway, broken in two places (jump the gaps), to the perch right over where she waits.
  ['B', 19, 11, 21, 11], ['B', 15, 11, 17, 11], ['B', 12, 10, 13, 12],
  ['h', 2, 8, 7, 9], //                   8 the way to the lever, and back
  ['S', 0, 8, 1, 13], ['s', 0, 14, 1, 51], ['s', 2, 50, 5, 51],
  ['u', 13, 0, 16, 1], //                 9 the way up, sealed
  ['r', 14, 48, 15, 57], //               1 the Deep Drain's channel, from the outfall in its south wall north to a grate
  ['u', 17, 0, 23, 0], //                10 the low passage east, past the lair's north wall
  ['v', 24, 0, 34, 9], //                   the shaft
  ['q', 27, 2, 31, 6], ['q', 30, 0, 31, 1], //  the pool, and where the waterfall comes down into it
  ['a', 32, 6, 34, 7], ['b', 33, 3, 34, 4], ['d', 32, 0, 34, 1], ['e', 27, 0, 29, 0], ['f', 24, 1, 25, 3],
];

export const PLAN: string[] = (() => {
  const g = Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => '#'));
  for (const [k, c0, r0, c1, r1] of PAINT) for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) g[r][c] = k;
  return g.map((row) => row.join(''));
})();

/** Where he lies when he comes to (the middle of the Deep Drain), and which way he faces as he gets up: north, up the drain. */
export const WAKE = { at: { x: cellMid(11, 51).x + CELL / 2, z: cellMid(11, 51).z }, facing: Math.PI } as const;
/** The lair's middle, and its floor. */
export const LAIR = { x: cx0(8) + 14 * CELL / 2, z: cz0(2) + 14 * CELL / 2, floor: 4 } as const;
/** The perch at the end of the beam, and where she waits: under it, so he can drop on her with a jump-stab to open the fight. */
export const PERCH = { x: cx0(12) + CELL, z: cz0(10) + 1.5 * CELL, y: 12 } as const;
export const BROOD_AT = { x: PERCH.x + 0.4, z: PERCH.z - 0.6 } as const;

/** Boxes for the plan: runs of one kind along a row, then runs of the same along the rows below, merged. */
function boxes(): Piece[] {
  const runs: Array<{ k: string; c0: number; c1: number; r0: number; r1: number }> = [];
  const open: typeof runs = [];
  for (let r = 0; r < ROWS; r++) {
    const row: typeof runs = [];
    for (let c = 0; c < COLS; ) {
      const k = PLAN[r][c];
      let e = c;
      while (e + 1 < COLS && PLAN[r][e + 1] === k) e++;
      row.push({ k, c0: c, c1: e, r0: r, r1: r });
      c = e + 1;
    }
    // A run just like one in the row above makes that one longer.
    for (const run of row) {
      const above = open.find((o) => o.k === run.k && o.c0 === run.c0 && o.c1 === run.c1 && o.r1 === r - 1);
      if (above) above.r1 = r;
      else open.push(run);
    }
    for (let i = open.length - 1; i >= 0; i--) if (open[i].r1 < r) runs.push(...open.splice(i, 1));
  }
  runs.push(...open);
  const out: Piece[] = [];
  for (const run of runs) {
    const kind = KINDS[run.k];
    const x0 = cx0(run.c0), x1 = cx0(run.c1 + 1), z0 = cz0(run.r0), z1 = cz0(run.r1 + 1);
    if (kind.floor === null) {
      out.push({ t: 'wall', x0, z0, x1, z1, top: H, bottom: 0 });
      continue;
    }
    // Raised ground is solid to the bottom, so nothing is seen under it.
    if (kind.water !== undefined) out.push({ t: 'water', x0, z0, x1, z1, top: kind.water });
    else if (kind.floor > 0) out.push({ t: 'stone', x0, z0, x1, z1, top: kind.floor, bottom: 0 });
    else out.push({ t: 'floor', x0, z0, x1, z1, top: 0 });
    if (kind.roof !== undefined) out.push({ t: 'stone', x0, z0, x1, z1, top: H, bottom: kind.roof });
    if (kind.beam !== undefined) out.push({ t: 'stone', x0, z0, x1, z1, top: kind.beam, bottom: kind.beam - 0.7 });
  }
  return out;
}

const at = (t: Piece['t'], x: number, z: number, top = 0, extra: Partial<Piece> = {}): Piece => ({ t, x0: x, z0: z, x1: x, z1: z, top, ...extra });
const mid = cellMid;

/** Light to see by: torches on the walls (the wall they are on), and glowing moss. */
const TORCHES: Array<[number, number, number, 'n' | 's' | 'e' | 'w']> = [
  // [x, z, height, wall]
  [cx0(6), mid(6, 49).z, 2.6, 'w'], [cx0(18), mid(17, 54).z, 2.6, 'e'], //                         the Deep Drain
  [cx0(11), mid(11, 40).z, 2.2, 'w'], //                                                           the low drain
  [cx0(4), mid(4, 30).z, 2.6, 'w'], [cx0(14), mid(13, 28).z, 3.2, 'e'], //                         the step well
  [mid(15, 24).x, cz0(24), 7.8, 'n'], [mid(23, 24).x, cz0(24), 7.8, 'n'], //                       the crawl
  [mid(28, 18).x, cz0(18), 6.2, 'n'], [cx0(34), mid(33, 24).z, 5.4, 'e'], //                       the washout
  [cx0(8), mid(8, 5).z, 6.6, 'w'], [cx0(22), mid(21, 6).z, 6.6, 'e'], [cx0(8), mid(8, 13).z, 6.6, 'w'], [mid(14, 2).x - 4, cz0(2), 7, 'n'], [mid(14, 2).x + 6, cz0(2), 7, 'n'], //  the lair
  [cx0(0), mid(0, 30).z, 2.2, 'w'], [cx0(0), mid(0, 44).z, 2.2, 'w'], //                           the long way back
  [mid(19, 0).x, cz0(0), 6.4, 'n'], //                                                             the low passage east
  [cx0(35), mid(34, 6).z, 7.6, 'e'], [cx0(35), mid(34, 1).z, 11.6, 'e'], [cx0(24), mid(24, 4).z, 12.0, 'w'], //  the climb
];
/** The climb's top: the high ledge, and the lit grate there (shut: the Cistern is not built yet). */
export const CLIMB_TOP = { x: mid(24, 2).x + 1, z: mid(24, 2).z, y: 10 } as const;
const MOSS = 0x2fd0a0;
const LICHEN = 0x1fa070;

export function wake(): LevelDef {
  const pieces: Piece[] = [
    ...boxes(),
    at('spawn', WAKE.at.x, WAKE.at.z, 0),
    // The fallen pipe's look: a rock lying across it is the closest thing in the kit for now.
    // The cracked wall between the crawl and the room behind it, and a loose stone to throw at it.
    { t: 'crackwall', x0: cx0(21), z0: cz0(26), x1: cx0(22), z1: cz0(27), top: 9.5, bottom: 6 },
    at('rock', mid(19, 25).x, mid(19, 25).z, 6),
    // The outfall into the washout.
    // (Its `top` is where the water it falls into lies, plus what the piece hangs below it: the curtain ends IN the water.)
    at('fall', mid(29, 18).x, cz0(18) + 0.2, KINDS['~'].water! + 0.85, { dir: 'n' }),
    // The lever by the lair's west way out, and the barred gate in the Deep Drain's west wall it opens.
    at('lever', mid(7, 9).x, cz0(9) + 1.6, 4, { dir: 'w' }),
    { t: 'gate', x0: cx0(5), z0: cz0(50), x1: cx0(6), z1: cz0(52), top: 0, props: { opens: 'levers' } },
    // The steps down from the lever's way to the long way back (rising north, from 0 to the lair's floor).
    { t: 'stairs', x0: cx0(0), z0: cz0(8), x1: cx0(2), z1: cz0(14), top: 4, bottom: 0, dir: 'n' },
    // The sealed way up, north of the lair: it opens when the Broodmother is beaten. (The Cistern comes next.)
    { t: 'gate', x0: cx0(13), z0: cz0(1), x1: cx0(17), z1: cz0(2), top: 4, props: { opens: 'goals' } },
    // Crumbs in the low drain's niche; a relic behind the cracked wall.
    at('crumb', mid(13, 39).x, mid(13, 39).z, 0), at('crumb', mid(14, 40).x, mid(14, 40).z, 0), at('crumb', mid(13, 40).x, mid(13, 40).z, 0),
    at('relic', mid(21, 28).x, mid(21, 28).z, 6),
    // A cap on the perch over her.
    at('cap', PERCH.x, PERCH.z, PERCH.y),
    // Webs along the walkway and the beam; a torch over the walkway.
    at('web', cx0(30) + 0.2, cz0(11) + 0.2, 13.2, { dir: 'n' }), at('web', cx0(22) + 0.2, cz0(11) + 0.2, 13.6, { dir: 'n' }), at('web', cx0(33) - 0.2, cz0(13) + 0.2, 13.0, { dir: 'e' }),
    at('torch', mid(26, 11).x, cz0(11), 14, { dir: 'n' }),
    // Hanging roots and chains; rubble about the floors.
    at('roots', mid(12, 36).x, mid(12, 36).z, 0), at('roots', mid(9, 29).x, mid(9, 29).z, 0), at('chain', mid(29, 22).x, mid(29, 22).z, 7), at('chain', mid(14, 9).x, mid(14, 9).z, 8),
    at('rock', mid(7, 47).x, mid(7, 47).z, 0), at('rock', mid(16, 56).x, mid(16, 56).z, 0), at('rock', mid(5, 32).x, mid(5, 32).z, 0),
    at('web', cx0(8) + 0.2, cz0(2) + 0.2, 7, { dir: 'n' }), at('web', cx0(22) - 0.2, cz0(2) + 0.2, 7.5, { dir: 'n' }), at('web', cx0(8) + 0.2, cz0(16) - 0.2, 6.6, { dir: 's' }),
    // ---- THE DEEP DRAIN, dressed ----
    // The outfall that washed him down here: a pipe's flow out of the south wall, all the way down into the channel.
    at('fall', cx0(15), cz0(58) - 0.2, KINDS.r.water! + 0.85, { dir: 's' }), at('fall', cx0(15), cz0(58) - 0.2, KINDS.r.water! + 0.85 + 3.35, { dir: 's' }),
    // The grate the channel runs away through, at its north end.
    { t: 'grate', x0: cx0(14), z0: cz0(47), x1: cx0(16), z1: cz0(48), top: 0.02 },
    { t: 'grate', x0: cx0(8) + 0.4, z0: cz0(54) + 0.4, x1: cx0(9) + 0.6, z1: cz0(55) + 0.6, top: 0.02 },
    // Pillars holding up the roof, clear of where the waking camera looks from.
    ...([[7, 48], [7, 55], [16, 49], [16, 55]] as const).map(([c, r]) => ({ t: 'pillar' as const, x0: mid(c, r).x - 0.7, z0: mid(c, r).z - 0.7, x1: mid(c, r).x + 0.7, z1: mid(c, r).z + 0.7, top: H, bottom: 0 })),
    // What the water brought down with him: rotten crates on the far bank (one with a crumb in it), rubble, a barrel.
    at('crate', mid(17, 51).x, mid(17, 51).z, 0, { props: { item: 'crumb' } }), at('crate', mid(17, 52).x, mid(17, 52).z, 0), at('barrel', mid(16, 57).x, mid(16, 57).z, 0),
    at('rock', mid(13, 57).x, mid(13, 57).z, 0), at('rock', mid(12, 56).x + 0.6, mid(12, 56).z, 0), at('rock', mid(6, 52).x, mid(6, 52).z, 0), at('rock', mid(17, 47).x, mid(17, 47).z, 0),
    // Chains from the roof, roots through it, webs in its corners.
    at('chain', mid(10, 48).x, mid(10, 48).z, 5.2), at('chain', mid(13, 55).x, mid(13, 55).z, 6.4), at('chain', mid(9, 56).x, mid(9, 56).z, 4.8),
    at('roots', mid(8, 51).x, mid(8, 51).z, 0), at('roots', mid(12, 47).x, mid(12, 47).z, 0), at('roots', mid(17, 56).x, mid(17, 56).z, 0),
    at('web', cx0(6) + 0.2, cz0(46) + 0.2, 4.6, { dir: 'n' }), at('web', cx0(18) - 0.2, cz0(58) - 0.2, 5.2, { dir: 's' }), at('web', cx0(6) + 0.2, cz0(58) - 0.2, 4.2, { dir: 'w' }),
    // ---- THE CLIMB OUT ----
    // The waterfall down the shaft's north wall into the pool, from high up (three lengths of falling water, one on another).
    ...[0, 1, 2].map((i) => at('fall', cx0(31), cz0(0) + 0.2, KINDS.q.water! + 0.85 + i * 3.35, { dir: 'n' })),
    // At the top, the grate in the west wall, lit from beyond: the way on, to the Cistern (shut: not built yet).
    at('window', cx0(24) + 0.05, CLIMB_TOP.z, 11.2, { dir: 'e' }),
    at('roots', mid(28, 8).x, mid(28, 8).z, 4), at('chain', mid(26, 5).x, mid(26, 5).z, 9),
    at('web', cx0(35) - 0.2, cz0(10) - 0.2, 7, { dir: 's' }),
    at('rock', mid(24, 8).x, mid(24, 8).z, 4), at('rock', mid(25, 9).x, mid(25, 9).z, 4),
    ...TORCHES.map(([x, z, y, dir]) => at('torch', x, z, y, { dir })),
  ];
  const room: CustomLevel = {
    name: 'The Undercroft',
    blurb: 'Where he wakes, and the way out.',
    theme: 'sewer',
    music: 'drift',
    width: W * 2, depth: D * 2, wallHeight: H,
    pieces,
  };
  const def = compileCustom(room, WAKE_ID);
  // The creatures: a roach in the low drain, two in the crawl, one by the shield; the Broodmother in the lair.
  // (Each keeps to its own patch, its cells' edges: left to wander, the one by the shield walked into the water, and
  // the one on the walkway could walk off a drop of eight.)
  const patch = (c0: number, r0: number, c1: number, r1: number) => ({ x0: cx0(c0) + 0.6, x1: cx0(c1 + 1) - 0.6, z0: cz0(r0) + 0.6, z1: cz0(r1 + 1) - 0.6 });
  const roach = (c: number, r: number, y: number, facing: number, arena: ReturnType<typeof patch>): EnemySpec => ({ type: 'scuttler', ...mid(c, r), y, facing, arena, respawn: false, uncounted: true });
  const enemies: EnemySpec[] = [
    roach(11, 37, 0, 0, patch(11, 34, 12, 45)),
    roach(20, 24, 6, Math.PI / 2, patch(18, 24, 25, 25)), roach(23, 25, 6, Math.PI / 2, patch(18, 24, 25, 25)),
    roach(31, 29, 3.9, -Math.PI / 2, patch(31, 27, 33, 29)),
    // One on the high walkway, between the chimney and the beam.
    roach(27, 12, 12, -Math.PI / 2, patch(22, 11, 30, 12)),
    { type: 'brood', x: BROOD_AT.x, z: BROOD_AT.z, y: LAIR.floor, facing: Math.PI / 2, hp: FIRST_BOSS.hp(), name: FIRST_BOSS.name, summons: { count: FIRST_BOSS.calls }, arena: { x0: cx0(8) + 1, x1: cx0(22) - 1, z0: cz0(2) + 1, z1: cz0(16) - 1 }, respawn: false },
  ];
  const decor = [...def.decor];
  const clumps: Array<[number, number, number, number, number, number, boolean]> = [
    [cx0(18), 1.4, mid(17, 48).z, -Math.PI / 2, 1.0, 4, true], [cx0(13), 1.0, mid(12, 43).z, -Math.PI / 2, 0.6, 3, false],
    [cx0(4), 2.0, mid(4, 26).z, Math.PI / 2, 1.1, 5, true], [cx0(14), 4.6, mid(13, 31).z, -Math.PI / 2, 0.8, 3, false],
    [mid(19, 26).x, 7.0, cz0(26), Math.PI, 0.5, 2, false],
    [cx0(26), 4.6, mid(26, 19).z, Math.PI / 2, 1.0, 4, true], [cx0(34), 4.4, mid(33, 21).z, -Math.PI / 2, 1.2, 5, true], [mid(31, 30).x, 4.4, cz0(30), Math.PI, 0.8, 3, false],
    [cx0(31), 7.0, mid(31, 16).z, Math.PI / 2, 0.6, 3, false],
    [cx0(8), 5.2, mid(8, 9).z, Math.PI / 2, 1.2, 5, true], [cx0(22), 5.0, mid(21, 10).z, -Math.PI / 2, 1.0, 4, false], [mid(15, 16).x, 5.4, cz0(16), Math.PI, 1.2, 5, true],
    [cx0(2), 1.2, mid(2, 22).z, -Math.PI / 2, 0.6, 3, true], [cx0(0), 1.0, mid(0, 38).z, Math.PI / 2, 0.6, 2, true],
    // The Deep Drain: the pillars and the walls (most of its light).
    [mid(7, 48).x + 0.72, 1.6, mid(7, 48).z, -Math.PI / 2, 0.8, 4, true], [mid(16, 55).x - 0.72, 2.2, mid(16, 55).z, Math.PI / 2, 0.9, 4, true],
    [mid(16, 49).x, 1.2, mid(16, 49).z + 0.72, 0, 0.6, 3, false], [mid(7, 55).x + 0.72, 2.8, mid(7, 55).z, -Math.PI / 2, 0.6, 3, false],
    [mid(10, 46).x, 2.4, cz0(46), Math.PI, 0.9, 4, true], [cx0(6), 3.0, mid(6, 53).z, Math.PI / 2, 0.7, 3, false], [mid(11, 58).x, 1.4, cz0(58), 0, 0.8, 4, true],
    // The climb: up the shaft's walls, beside the ledges.
    [cx0(35), 9.0, mid(34, 3).z, -Math.PI / 2, 0.8, 4, true], [mid(28, 0).x, 9.0, cz0(0), Math.PI, 0.9, 4, true], [cx0(24), 8.0, mid(24, 6).z, Math.PI / 2, 0.9, 4, true],
  ];
  for (const [x, y, z, yaw, size, threads, light] of clumps) decor.push({ kind: 'moss', x, y, z, yaw, size, color: MOSS, threads, light });
  const lichens: Array<[number, number, number]> = [[10, 49, 0], [17, 53, 0], [8, 31, 0], [28, 25, 6], [14, 6, 4], [17, 10, 4], [0, 26, 0], [9, 53, 0], [12, 56, 0], [7, 50, 0], [25, 7, 4], [33, 7, 6]];
  for (const [c, r, y] of lichens) decor.push({ kind: 'moss', ...mid(c, r), y, yaw: c * 0.7 + r, size: 0.9, color: LICHEN, flat: true });
  return {
    ...def,
    decor,
    enemies,
    // His shield, washed down from the fight in the tunnel, on the ledge across the washout.
    gear: [...def.gear, { itemId: 'ratShield', x: mid(32, 28).x + 0.6, y: 3.9 + 0.8, z: mid(32, 28).z + 0.8 }],
    goals: [{ type: 'defeat', label: 'Beat the Broodmother' }],
    fight: { ...FIRST_BOSS.fight },
    // (Come into from the Hall or a test file: half a sword and no shield, as the game has him here; his own gear back as he leaves.)
    startWith: { ...WASHED_UP_GEAR },
    feel: 'sewers',
    sound: 'sluice',
    noExit: true,
    ambient: 0.62,
    fog: 0x050807,
    fogRange: [7, 26],
  };
}
