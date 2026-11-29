// THE INTRO (src/cutscene/intro.ts, its tunnel levels/intro.ts), checked: its data is sound; the three blows do what
// the owner asked (the shield off, the sword snapped, black); and, played frame by frame with the real models, nobody
// goes into the floor or the walls and the snapped blade comes to rest ON the walkway. ("Be extra careful for clipping
// cuz clipping ruins cut scenes like this.")
import './../src/core/colorSetup';
import * as THREE from 'three';
import { INTRO, INTRO_LAST_BLOW } from '../src/cutscene/intro';
import { checkCutscene, compileCutscene, sampleCutscene } from '../src/cutscene/cutscene';
import { CutStage } from '../src/cutscene/stage';
import { SET, SPARK_PILLAR, INTRO_ID } from '../src/levels/intro';
import { levelById } from '../src/levels/levels';

let failures = 0;
function check(name: string, ok: boolean, detail = ''): void {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
  if (!ok) failures++;
}

const problems = checkCutscene(INTRO);
check('the intro\'s data is sound', problems.length === 0, problems.join('; '));
const room = levelById(INTRO_ID);
check('its tunnel is a room of the game, with no way out, nothing to fight and nothing to find', !!room && !!room.noExit && room.enemies.length === 0 && room.collectibles.length === 0);
check('it is played in that tunnel', INTRO.level === INTRO_ID);

const sc = compileCutscene(INTRO);
const at = (t: number) => sampleCutscene(sc, t);
check('it comes up out of black', at(0).black > 0.99 && at(3).black < 0.01);
check('he walks in with his shield on his back and his sword sheathed', !at(1).cast.knight.kit.armed && at(1).cast.knight.kit.shield && !at(1).cast.knight.kit.broken);
check('he draws before the fight', at(11.3).cast.knight.kit.armed);
check('both roaches are dead before the Stag Knight comes (it sets off, far back in the fog, a moment before)', at(15.5).cast.roachA.act === 'dead' && at(15.5).cast.roachB.act === 'dead' && !at(14.5).cast.stag.visible);
check('THE FIRST BLOW takes his shield', at(20.4).cast.knight.kit.shield && !at(20.6).cast.knight.kit.shield && at(20.7).props.shield.visible);
check('THE SECOND snaps his sword', !at(23.2).cast.knight.kit.broken && at(23.4).cast.knight.kit.broken && at(23.5).props.blade.visible);
check('THE THIRD: black', at(INTRO_LAST_BLOW - 0.05).black < 0.01 && at(INTRO_LAST_BLOW + 0.05).black > 0.99 && at(INTRO.length).black > 0.99);
check('the Stag Knight is swinging at each blow', ['slam', 'sweep', 'slam'].every((a, i) => at([20.4, 23.2, 26.0][i]).cast.stag.act === a));

// Played through, frame by frame, with the real models.
const stage = new CutStage(sc);
const scene = new THREE.Scene();
scene.add(stage.group);
const DT = 1 / 30;
const pts = (root: THREE.Object3D, skip: (name: string) => boolean = () => false): THREE.Vector3[] => {
  root.updateMatrixWorld(true);
  const out: THREE.Vector3[] = [];
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !(m.material instanceof THREE.ShaderMaterial)) return;
    for (let q: THREE.Object3D | null = o; q; q = q.parent) if (!q.visible) return;
    let name = '';
    for (let q: THREE.Object3D | null = o; q && !name; q = q.parent) name = q.name;
    if (skip(name)) return;
    const pos = m.geometry.attributes.position;
    for (let i = 0; i < pos.count; i += 2) out.push(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld));
  });
  return out;
};
const worst: Record<string, { v: number; t: number }> = {};
const note = (what: string, v: number, t: number, low = true): void => {
  const w = worst[what];
  if (!w || (low ? v < w.v : v > w.v)) worst[what] = { v, t };
};
const sword = (n: string): boolean => /blade|sword|bladeTip/i.test(n);
const inPillar = (v: THREE.Vector3): boolean => v.x > SPARK_PILLAR.x0 + 0.04 && v.x < SPARK_PILLAR.x1 - 0.04 && v.z > SPARK_PILLAR.z0 + 0.04 && v.z < SPARK_PILLAR.z1 - 0.04 && v.y < SET.height;
let inside = '';
for (let i = 0; i <= Math.round(INTRO.length / DT); i++) {
  const t = i * DT;
  const f = sampleCutscene(sc, t);
  stage.apply(f, i ? DT : 0);
  if (f.black > 0.99) continue;
  for (const [name, p] of Object.entries(stage.cast)) {
    if (!f.cast[name].visible) continue;
    // (A roach dying rolls over and shrinks into the floor, as in the game: not checked once it is dead.)
    if (name.startsWith('roach') && f.cast[name].act === 'dead') continue;
    for (const v of pts(p.root)) {
      note(`${name} lowest`, v.y, t);
      note(`${name} nearest the west wall`, v.x, t);
    }
    if (name === 'knight') for (const v of pts(p.root, sword)) note('knight (not his sword) east-most', v.x, t, false);
    if (!inside && pts(p.root).some(inPillar)) inside = `${name} at ${t.toFixed(2)} s`;
  }
}
const blade = stage.props.blade;
const rest = pts(blade);
const restLow = Math.min(...rest.map((v) => v.y));
const fmt = (w: { v: number; t: number }): string => `${w.v.toFixed(3)} at ${w.t.toFixed(2)} s`;
check('the knight never goes into the floor (a toe planted as he walks, as in the game, a hair)', worst['knight lowest'].v > -0.04, fmt(worst['knight lowest']));
check('the roaches never go into the floor while alive (their feet stand a hair in it, as in the game)', worst['roachA lowest'].v > -0.05 && worst['roachB lowest'].v > -0.05, `${fmt(worst['roachA lowest'])}, ${fmt(worst['roachB lowest'])}`);
check('the Stag Knight never goes further into the floor than its own feet stand in the game (0.15) and its hammer strikes', worst['stag lowest'].v > -0.18, fmt(worst['stag lowest']));
check('nobody goes into the chamber\'s west wall', ['knight', 'roachA', 'roachB', 'stag'].every((n) => worst[`${n} nearest the west wall`].v > -SET.CHAMBER_HX - 0.06), ['knight', 'roachA', 'roachB', 'stag'].map((n) => `${n} ${fmt(worst[`${n} nearest the west wall`])}`).join(', '));
check('the knight stays on the walkway, out of the water', worst['knight (not his sword) east-most'].v < SET.WALK_EDGE, fmt(worst['knight (not his sword) east-most']));
check('nobody goes into the pillar his sword strikes sparks from', !inside, inside);
check('the snapped blade comes to rest ON the walkway', restLow > -0.02 && restLow < 0.12 && Math.max(...rest.map((v) => v.x)) < SET.WALK_EDGE, restLow.toFixed(3));

console.log(failures ? `\n${failures} FAILED` : '\nAll intro checks passed.');
if (failures) process.exitCode = 1;
