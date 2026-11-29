/**
 * THE INTRO: the game's opening scene, in a sewer tunnel (levels/intro.ts). It ends in black, and he wakes in the Deep
 * Drain.
 *
 * The owner, 2026-11-27: "the opening scene could be him already in the sewers walking through a tunnel ... a light
 * flickers ... skittering ... two cockroaches ... like Final Fantasy 8 ... sword clashing or sparking against the wall
 * ... jump up and stab one ... the big Beetle guy we have with the hammer ... slamming it and then it like goes to
 * Black". And: "three hits: he gets hit once and his shield flies off, he gets hit a second time and his sword breaks,
 * and when he gets hit a third time then it fades to black". No words, no narration.
 *
 * North is -z: he walks up the tunnel from the south, along its west side (the wall is at x -4.5, the slime water east
 * of x 1.2). The roaches come out of the dark ahead; the Stag Knight out of the dark behind.
 */
import { SET, SPARK_PILLAR } from '../levels/intro';
import type { CutsceneDef, V3 } from './cutscene';

const NORTH = Math.PI;
/** Where he stops (the fight is here, in the chamber, by the pillar), and where he is after each part of it. */
const STOP: V3 = [-4.0, 0, 3.0];
const AFTER_STAB: V3 = [-4.6, 0, 1.4];
const AFTER_ROLL: V3 = [-3.8, 0, 4.4];
const KNOCKED: V3 = [-3.9, 0, 3.6];
const KNOCKED2: V3 = [-3.9, 0, 3.2];
/** Where the Stag Knight stands to swing at him, and where it steps in to for the second blow and the third. */
const STAG_AT: V3 = [-3.65, 0, 6.15];
const STAG_AT2: V3 = [-3.55, 0, 5.4];
const STAG_AT3: V3 = [-3.6, 0, 5.0];
/** The water the shield falls into (the channel). */
const IN_WATER: V3 = [1.7, SET.WATER, 0.6];
/** The last blow lands here: the picture goes black on it. */
export const INTRO_LAST_BLOW = 26.08;

export const INTRO: CutsceneDef = {
  id: 'intro',
  name: 'THE INTRO',
  level: 'intro',
  length: 28.5,
  cast: {
    knight: {
      who: { is: 'knight' },
      keys: [
        // He walks up the tunnel, shield on his back, sword sheathed.
        { t: 0, at: [-1.6, 0, 20], face: NORTH, kit: { armed: false, shield: true, broken: false } },
        { t: 6.2, at: [-1.7, 0, 10.0], ease: 'line' },
        // Out of the tunnel into the chamber, and he slows.
        { t: 9, at: STOP, ease: 'out' },
        // The light stutters. He stops; listens; looks about.
        { t: 9.2, head: [0, 0] },
        { t: 9.6, head: [0.5, -0.05], doing: 'hesitate' },
        { t: 10.1, head: [-0.45, 0] },
        { t: 10.5, head: [0, 0.05] },
        // They come. He draws.
        { t: 10.6, act: 'draw', actFor: 0.6, doing: 'stand' },
        { t: 11.2, act: 'none', kit: { armed: true } },
        // The first one: a cut that it skips back from, and his sword strikes sparks off the wall.
        { t: 11.6, face: -2.2 },
        { t: 11.9, act: 'swing1', actFor: 0.46 },
        { t: 12.5, act: 'none' },
        // It comes again: he jumps, and stabs down into it.
        { t: 13.0, at: STOP, act: 'stab', actFor: 0.8 },
        { t: 13.8, at: AFTER_STAB, hop: 0.95, ease: 'line' },
        { t: 14.3, act: 'none', faceAt: [-2.6, 1.8] },
        // The second from his right: he rolls clear of it, turns, and cuts it down.
        // (Where the stab left him until the roll starts, then about three of his lengths in half a second: the owner,
        // "he needs to roll further when he rolls right now he's like rolling in place".)
        { t: 14.45, at: AFTER_STAB, face: 0.16 },
        { t: 14.5, act: 'roll', actFor: 0.55 },
        { t: 15.05, at: AFTER_ROLL, slide: true, ease: 'line', act: 'none' },
        { t: 15.2, faceAt: [-3.4, 3.4] },
        { t: 15.25, act: 'swing2', actFor: 0.46 },
        { t: 15.9, act: 'none', lean: [0, 0] },
        // Done. He gets his breath.
        { t: 16.6, lean: [0.12, 0] },
        { t: 17.6, lean: [0.02, 0] },
        // A shadow over him. He turns, and looks up.
        { t: 18.3, faceAt: [-3.4, 3.4], head: [0, 0] },
        { t: 18.65, faceAt: [STAG_AT[0], STAG_AT[2]], lean: [-0.14, 0], head: [0, -0.4], doing: 'hesitate' },
        // THE FIRST BLOW: his shield up; it is torn off his arm.
        { t: 19.7, act: 'guard', doing: 'stand', lean: [0, 0] },
        { t: 20.48, act: 'hurt', actFor: 0.5, kit: { shield: false } },
        { t: 20.9, at: KNOCKED, slide: true, ease: 'out' },
        { t: 21.0, act: 'none', head: [0, -0.3] },
        // THE SECOND: he meets it with his sword, and the sword snaps.
        { t: 23.1, act: 'swing1', actFor: 0.46 },
        { t: 23.3, act: 'hurt', actFor: 0.45, kit: { broken: true } },
        { t: 23.7, at: KNOCKED2, slide: true, ease: 'out' },
        // He looks at what is left of it.
        { t: 23.8, act: 'none', head: [0.15, 0.35], lean: [0.08, 0] },
        { t: 24.9, head: [0.15, 0.4] },
        // And up.
        { t: 25.6, head: [0, -0.45], lean: [-0.1, 0] },
      ],
    },
    roachA: {
      who: { is: 'foe', type: 'scuttler' },
      keys: [
        { t: 0, at: [-2.4, 0, -14], hide: true },
        // (Out of the tunnel beyond, from the dark: the fog hides where they start.)
        { t: 9.4, at: [-2.4, 0, -9], hide: false },
        { t: 11.0, at: [-4.6, 0, 1.6], ease: 'out' },
        { t: 11.1, faceAt: [STOP[0], STOP[2]] },
        { t: 11.5, act: 'windup' },
        { t: 11.9, act: 'lunge' },
        { t: 12.0, at: [-4.6, 0, 2.0], slide: true },
        // It skips back from his cut.
        { t: 12.05, act: 'recover' },
        { t: 12.3, at: [-4.7, 0, 1.2], slide: true, hop: 0.25, ease: 'out' },
        { t: 12.9, act: 'windup' },
        { t: 13.75, act: 'dead' },
        // (Gone as the picture cuts away, as the dead go in the game.)
        { t: 15.9, hide: true },
      ],
    },
    roachB: {
      who: { is: 'foe', type: 'scuttler' },
      keys: [
        { t: 0, at: [-1.2, 0, -14], hide: true },
        { t: 9.5, at: [-1.2, 0, -9.5], hide: false },
        { t: 11.3, at: [-2.3, 0, -0.2], ease: 'out' },
        { t: 13.0, at: [-1.6, 0, 1.2] },
        { t: 13.1, faceAt: [AFTER_STAB[0], AFTER_STAB[2]] },
        { t: 14.1, act: 'windup' },
        { t: 14.5, act: 'lunge' },
        { t: 14.75, at: [-3.4, 0, 3.4], slide: true },
        { t: 14.8, act: 'recover' },
        { t: 15.4, act: 'dead' },
        { t: 15.9, hide: true },
      ],
    },
    stag: {
      who: { is: 'foe', type: 'stag' },
      keys: [
        { t: 0, at: [-1.8, 0, 16], hide: true },
        { t: 14.6, at: [-1.8, 0, 12.5], hide: false },
        { t: 18.4, at: STAG_AT, ease: 'out' },
        { t: 18.5, faceAt: [AFTER_ROLL[0], AFTER_ROLL[2]] },
        // The first blow.
        { t: 19.4, act: 'windup' },
        { t: 20.3, act: 'slam' },
        { t: 20.48, act: 'stuck' },
        { t: 20.9, faceAt: [KNOCKED[0], KNOCKED[2]] },
        { t: 21.9, act: 'recover' },
        { t: 21.95, at: STAG_AT, faceAt: [KNOCKED[0], KNOCKED[2]] },
        { t: 22.45, at: STAG_AT2, ease: 'smooth' },
        // The second.
        { t: 22.45, act: 'sweepWind' },
        { t: 23.1, act: 'sweep' },
        { t: 23.32, act: 'recover' },
        { t: 23.9, faceAt: [KNOCKED2[0], KNOCKED2[2]], act: 'none', at: STAG_AT2 },
        { t: 24.8, at: STAG_AT3 },
        // The third.
        { t: 25.0, act: 'windup' },
        { t: 25.9, act: 'slam' },
        { t: 26.08, act: 'stuck' },
      ],
    },
  },
  props: {
    // His shield, torn off his arm by the first blow: up over the walkway and into the water.
    shield: {
      kind: 'shield',
      keys: [
        { t: 0, at: [-3.65, 0.7, 4.9], hide: true },
        { t: 20.48, at: [-3.65, 0.7, 4.9], hide: false, tip: 0, roll: 0 },
        { t: 20.95, at: [-1.2, 2.8, 3.2], ease: 'out', tip: 4, roll: 1 },
        { t: 21.45, at: IN_WATER, ease: 'in', tip: 8, roll: 2 },
        { t: 21.9, at: [IN_WATER[0], IN_WATER[1] - 0.35, IN_WATER[2]], hide: false },
        { t: 22.0, hide: true },
      ],
    },
    // The end of his blade, snapped off by the second: up, turning over, and down onto the walkway behind him.
    blade: {
      kind: 'blade',
      size: 1.2,
      keys: [
        { t: 0, at: [-3.6, 1.0, 4.4], hide: true },
        { t: 23.3, at: [-3.6, 1.0, 4.4], hide: false, tip: 0, yaw: 0.6 },
        { t: 23.8, at: [-2.5, 3.4, 5.8], ease: 'out', tip: 7, yaw: 1.4 },
        { t: 24.45, at: [-1.5, 0.03, 7.6], ease: 'in', tip: 12.4, yaw: 2 },
        // (Lying flat: turned over a whole number of times.)
        { t: 24.6, at: [-1.4, 0.03, 7.8], tip: Math.PI * 4 },
      ],
    },
  },
  cam: [
    // Out of black: down on the walkway in the tunnel, low, as he comes up it out of the dark.
    { t: 0, pos: [-0.8, 0.35, 12.0], watch: 'knight', watchUp: 0.5, fov: 40 },
    { t: 3.8, pos: [-0.9, 0.4, 11.0], watch: 'knight', watchUp: 0.55, fov: 36 },
    // Beside him, from over the water, going with him.
    { t: 3.81, pos: [1.4, 0.9, 15.6], watch: 'knight', cut: true, fov: 40 },
    { t: 6.4, pos: [1.4, 0.95, 10.4], watch: 'knight', fov: 40 },
    // The chamber opens up: from high in its far corner, coming down, as he walks out into it.
    { t: 6.41, pos: [2.2, 3.6, -1.8], look: [-1.8, 0.4, 8.0], cut: true, fov: 50 },
    { t: 9.0, pos: [1.2, 2.2, -0.6], watch: 'knight', watchUp: 0.5, fov: 44 },
    // Close on him as the light stutters and he listens.
    { t: 9.01, pos: [-3.25, 0.95, 1.55], watch: 'knight', watchUp: 0.72, cut: true, fov: 30 },
    { t: 10.15, pos: [-3.3, 0.95, 1.65], watch: 'knight', watchUp: 0.72, fov: 26 },
    // Over his shoulder, to the tunnel beyond: out of the dark, they come.
    { t: 10.16, pos: [-3.4, 1.15, 5.4], look: [-2.2, 0.4, -10], cut: true, fov: 40 },
    { t: 11.3, pos: [-3.45, 1.1, 5.2], look: [-3.6, 0.4, -1.5], fov: 40 },
    // In close and low: the cut, and his sword strikes sparks off the pillar.
    { t: 11.31, pos: [-3.0, 0.55, -0.1], look: [-5.3, 0.75, 2.6], cut: true, fov: 50 },
    { t: 12.6, pos: [-3.05, 0.55, 0.0], look: [-5.2, 0.8, 2.4], fov: 48 },
    // From the floor as he jumps and drives his sword down.
    { t: 12.61, pos: [-5.2, 0.3, 3.95], watch: 'knight', watchUp: 0.9, cut: true, fov: 54 },
    { t: 13.99, pos: [-5.1, 0.3, 3.85], watch: 'knight', watchUp: 0.6, fov: 54 },
    // Round them, as he rolls clear of the second and cuts it down.
    { t: 14.0, orbit: { centre: [-3.5, 0.55, 3.4], r: 3.4, h: 0.9, angle: 0.55 }, cut: true, fov: 46 },
    { t: 15.9, orbit: { centre: [-3.6, 0.6, 3.6], r: 3.2, h: 0.95, angle: -0.15 }, fov: 46 },
    // He gets his breath; the light goes; behind him, out of the tunnel he came up, something comes.
    { t: 15.91, pos: [-2.5, 1.0, 1.6], watch: 'knight', watchUp: 0.6, cut: true, fov: 38 },
    { t: 18.3, pos: [-2.6, 1.0, 1.8], watch: 'knight', watchUp: 0.6, fov: 32 },
    // Low behind him, looking up at it.
    { t: 18.31, pos: [-5.1, 0.45, 2.1], look: [-3.65, 1.6, 6.15], cut: true, fov: 50 },
    { t: 19.6, pos: [-5.1, 0.43, 1.9], look: [-3.65, 1.8, 6.15], fov: 46 },
    // The first blow, from the side.
    { t: 19.61, pos: [0.1, 1.6, 5.0], look: [-3.5, 1.0, 5.1], cut: true, fov: 52 },
    { t: 22.2, pos: [0.1, 1.5, 4.6], look: [-3.3, 0.9, 4.4], fov: 52 },
    // The second, closer.
    { t: 22.21, pos: [-1.3, 1.2, 2.2], look: [-3.8, 0.9, 4.2], cut: true, fov: 48 },
    { t: 23.9, pos: [-1.3, 1.2, 2.3], look: [-3.8, 0.9, 4.0], fov: 48 },
    // He looks at what is left of his sword.
    { t: 23.91, pos: [-5.25, 0.95, 4.25], look: [-3.9, 0.62, 3.2], cut: true, fov: 38 },
    { t: 25.2, pos: [-5.25, 0.95, 4.15], look: [-3.9, 0.66, 3.2], fov: 34 },
    // From beside him, looking up: the hammer goes up.
    { t: 25.21, pos: [-5.0, 0.5, 2.6], look: [-3.5, 2.0, 6.6], cut: true, fov: 50 },
    { t: INTRO_LAST_BLOW, pos: [-5.0, 0.5, 2.7], look: [-3.5, 1.9, 6.4], fov: 42 },
  ],
  fx: [
    { t: 12.05, kind: 'sparks', at: [SPARK_PILLAR.x1 + 0.06, 0.8, 2.4], power: 20 },
    { t: 12.05, kind: 'shake', power: 0.06 },
    { t: 13.8, kind: 'dust', at: [AFTER_STAB[0], 0.05, AFTER_STAB[2]], power: 8 },
    { t: 13.8, kind: 'shake', power: 0.12 },
    { t: 20.48, kind: 'sparks', at: [-3.7, 0.9, 4.9], power: 26 },
    { t: 20.48, kind: 'shake', power: 0.32 },
    { t: 21.45, kind: 'dust', at: [IN_WATER[0], IN_WATER[1] + 0.1, IN_WATER[2]], power: 6 },
    { t: 23.3, kind: 'sparks', at: [-3.6, 1.0, 4.4], power: 32 },
    { t: 23.3, kind: 'shake', power: 0.25 },
    { t: INTRO_LAST_BLOW, kind: 'shake', power: 0.45 },
  ],
  fade: [
    { t: 0, black: 1 },
    { t: 2.2, black: 0, ease: 'out' },
    { t: INTRO_LAST_BLOW - 0.01, black: 0 },
    { t: INTRO_LAST_BLOW + 0.02, black: 1, ease: 'line' },
  ],
  roomLight: [
    { t: 0, v: 1 },
    // A lamp failing: the light stutters as he walks, and as they come.
    { t: 8.4, v: 1, flicker: 0.8 },
    { t: 11.4, v: 1, flicker: 0 },
    // The shadow.
    { t: 16.9, v: 1 },
    { t: 18.2, v: 0.62 },
  ],
  sounds: [
    { t: 9.3, name: 'pebbles' },
    { t: 10.2, name: 'roachScreech' },
    { t: 10.7, name: 'clank' },
    { t: 11.95, name: 'swing' },
    { t: 12.05, name: 'block' },
    { t: 13.0, name: 'ratAttack' },
    { t: 13.75, name: 'plunge' },
    { t: 13.8, name: 'roachDie' },
    { t: 14.5, name: 'dodge' },
    { t: 15.25, name: 'swing' },
    { t: 15.4, name: 'kill' },
    { t: 17.0, name: 'rumble' },
    { t: 20.3, name: 'swing' },
    { t: 20.48, name: 'block' },
    { t: 20.5, name: 'ratHurt' },
    { t: 21.45, name: 'splash' },
    { t: 23.3, name: 'clank' },
    { t: 23.32, name: 'ratHurt' },
    { t: 24.45, name: 'flipClang' },
    { t: INTRO_LAST_BLOW, name: 'hit' },
    { t: INTRO_LAST_BLOW, name: 'rumble' },
  ],
};
