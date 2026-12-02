// SWINGS, CHECKED FOR CLIPPING (2026-12-02). The owner: "the attack that is supposed to knock people up he like stabs
// his sword straight into the ground which doesn't make any sense, the sword shouldn't be clipping through stuff like
// that." Every swing he has (the combo, the heavy chop, the launcher, and the launcher's crouch held as long as the
// heavy button is), played on the real model, whole sword and broken: neither end of the blade goes into the floor.
import './../src/core/colorSetup';
import * as THREE from 'three';
import { RatModel } from '../src/player/ratModel';
import { ATTACK_CLIPS, LAUNCH_CLIP, type Clip } from '../src/player/animations';
import { TUNING } from '../src/data/tuning';

let failures = 0;
function check(name: string, ok: boolean, detail = ''): void {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
  if (!ok) failures++;
}
const DT = 1 / 60;
const base = {
  state: 'idle' as const, planarSpeed: 0, comboStep: 0, attackTime: 0, dodgeKind: 'roll' as const, dodgeProgress: 0,
  verticalSpeed: 0, flipProgress: 0, armed: true, stowProgress: -1, plungeStage: 0,
};
/** How low the blade goes through a swing (and, for the launcher, its crouch held first), and when. */
function lowest(clip: Clip, step: number, launch: boolean, broken: boolean, hold = 0): { low: number; at: string } {
  const rat = new RatModel();
  rat.setKit({ broken, bare: false });
  rat.setTransform(new THREE.Vector3(0, 0, 0), 0);
  for (let i = 0; i < 60; i++) rat.update(DT, { ...base });
  const b = new THREE.Vector3();
  const t = new THREE.Vector3();
  let low = Infinity;
  let at = '';
  const frames: number[] = [];
  for (let s = 0; s <= clip.duration + 1e-9; s += DT) frames.push(s);
  if (hold > 0) {
    const crouch = TUNING.heavy.crouch;
    const pre = frames.filter((s) => s < crouch);
    const held = Array.from({ length: Math.round(hold / DT) }, () => crouch);
    frames.splice(0, frames.length, ...pre, ...held, ...frames.filter((s) => s >= crouch));
  }
  for (const s of frames) {
    rat.update(DT, { ...base, state: 'attack', comboStep: step, attackTime: s, launch } as never);
    rat.getBlade(b, t);
    const y = Math.min(b.y, t.y);
    if (y < low) {
      low = y;
      at = `${s.toFixed(2)} s`;
    }
  }
  return { low, at };
}
for (const broken of [false, true]) {
  const which = broken ? 'the broken sword' : 'a whole sword';
  ATTACK_CLIPS.forEach((c, i) => {
    const r = lowest(c, i, false, broken);
    check(`${which}: swing ${i + 1}${i === 2 ? ' (also the heavy chop)' : ''} keeps the blade well clear of the floor`, r.low > 0.2, `lowest ${r.low.toFixed(3)} at ${r.at}`);
  });
  const r = lowest(LAUNCH_CLIP, 0, true, broken, TUNING.heavy.hold);
  check(`${which}: the launcher, its crouch held as long as the heavy button is, keeps the blade well clear of the floor`, r.low > 0.2, `lowest ${r.low.toFixed(3)} at ${r.at}`);
}
console.log(failures ? `${failures} FAILED` : 'all passed');
if (failures) process.exit(1);
