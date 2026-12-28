import * as THREE from "three";
import type { Business, Person } from "../engine/types";
import type { Place, Scene } from "../engine/words";
import { COLORS, skyAt, tableAt } from "./hours";

/**
 * A scale model of the business, built from its description: one figure per person, a sign with
 * its name, and rooms for the places a robbery can happen. The model only acts out scenes the
 * engine recorded. Everything it shows is also written on the page, so it can be missing entirely.
 */
export interface Stage {
  setHour(hour: number, seconds?: number): void;
  /** Moves the camera to a place, or to the whole model. */
  look(place: Place | "all" | "bench", seconds?: number): void;
  play(scene: Scene): void;
  /** Little red attempts bouncing off the building while the crew works. */
  swarm(on: boolean): void;
  /** Shifts the model so text can sit beside it. x and y are fractions of the canvas. */
  frame(x: number, y: number, zoom?: number): void;
  tilt(x: number, y: number): void;
  resize(): void;
  still(): void;
  /** Starts moving again after `still`. */
  wake(): void;
  dispose(): void;
}

type V3 = [number, number, number];
const v = (a: V3) => new THREE.Vector3(...a);
const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

const DEN: V3 = [-9, 0, 5.2];
const BANK: V3 = [9.2, 0, -3];
const SPOTS: Record<Place, V3> = { front: [-3.4, 0, 2.2], inbox: [2.6, 0, 2], office: [-2.8, 0, -2.1], chat: [6.1, 0, 4.6], bank: BANK, outside: [-6.5, 0, 5.6] };
const VIEWS: Record<Place | "all" | "bench", { at: V3; from: V3 }> = {
  all: { at: [0, -0.6, 0.6], from: [16, 25, 36] },
  bench: { at: [0, 0, 0], from: [2, 30, 13] },
  front: { at: [-3.6, 0.7, 2.4], from: [1.5, 8.5, 14] },
  inbox: { at: [2.4, 0.7, 1.8], from: [8, 8.5, 13] },
  office: { at: [-2.8, 0.6, -2], from: [4.5, 9.5, 9] },
  chat: { at: [5.6, 0.9, 4.2], from: [10.5, 6, 14] },
  bank: { at: [7.6, 0.9, -2.2], from: [13.5, 9.5, 11.5] },
  outside: { at: [-6.8, 0.6, 4.6], from: [-1.5, 8.5, 17] },
};
const SHIRTS = ["#2f6fed", "#12b886", "#8a5cf6", "#f08c00", "#0b7285", "#d6336c"];

export function createStage(canvas: HTMLCanvasElement, biz: Business, opts: { still?: boolean } = {}): Stage | null {
  let renderer: THREE.WebGLRenderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); } catch { return null; }
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.8;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.5, 140);
  const model = new THREE.Group();
  scene.add(model);
  const trash: { dispose(): void }[] = [];
  const mat = (color: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => { const m = new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, ...o }); trash.push(m); return m; };
  const plaster = mat("#f6f7fb"), floor = mat("#dfe5f2"), dark = mat("#232a52"), wood = mat("#c9d2e8"), glass = mat("#a9d4ff", { transparent: true, opacity: 0.34, roughness: 0.1 });
  const red = mat(COLORS.crew, { roughness: 0.5 }), gold = mat(COLORS.money, { roughness: 0.4, metalness: 0, emissive: COLORS.money, emissiveIntensity: 0.45 });
  const screen = mat("#bfe4ff", { emissive: "#7cc4ff", emissiveIntensity: 0.9 });

  const add = (geo: THREE.BufferGeometry, m: THREE.Material, p: V3, parent: THREE.Object3D = model, r: V3 = [0, 0, 0]) => {
    trash.push(geo);
    const mesh = new THREE.Mesh(geo, m); mesh.position.set(...p); mesh.rotation.set(...r); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
  };
  const box = (w: number, h: number, d: number, m: THREE.Material, p: V3, parent?: THREE.Object3D, r?: V3) => add(new THREE.BoxGeometry(w, h, d), m, [p[0], p[1] + h / 2, p[2]], parent, r);

  // ---- the ground: one round slab, like a model on a turntable
  const table = mat("#ffffff"), tarmac = mat("#ffffff");
  const slab = add(new THREE.CylinderGeometry(14, 14, 0.7, 128), table, [0, -0.52, 0.6]); slab.castShadow = false;
  add(new THREE.CylinderGeometry(14.3, 14.3, 0.22, 128), dark, [0, -0.95, 0.6]);
  const road = add(new THREE.BoxGeometry(23.4, 0.02, 2.5), tarmac, [0, -0.155, 7.4]); road.castShadow = false;
  for (let x = -10; x <= 10.1; x += 2.5) { const d = add(new THREE.BoxGeometry(1.1, 0.02, 0.1), plaster, [x, -0.14, 7.4]); d.castShadow = false; }

  // ---- the building: open at the top, low at the front, so you can see in
  const f = box(11, 0.16, 7.6, floor, [0, -0.16, 0]); f.castShadow = false;
  const H = 2, L = 0.55, T = 0.2;
  box(11, H, T, plaster, [0, 0, -3.8]); box(T, H, 7.6, plaster, [-5.5, 0, 0]);
  box(T, L, 7.6, plaster, [5.5, 0, 0]);
  box(3.6, L, T, plaster, [-3.7, 0, 3.8]); box(4.9, L, T, plaster, [3.05, 0, 3.8]);
  box(3.1, 1.25, T, plaster, [-3.95, 0, -0.1]); box(3.7, 1.25, T, plaster, [3.65, 0, -0.1]); box(T, 1.25, 2.6, plaster, [0.2, 0, -2.5]);
  // shop window and door posts
  box(3.4, 1.1, 0.06, glass, [-3.7, L, 3.8]).castShadow = false;
  box(0.16, H, 0.24, dark, [-1.9, 0, 3.8]); box(0.16, H, 0.24, dark, [0.6, 0, 3.8]); box(2.66, 0.2, 0.24, dark, [-0.65, H, 3.8]);

  // ---- sign with the real name
  const sign = document.createElement("canvas"); sign.width = 1024; sign.height = 160;
  const signTex = new THREE.CanvasTexture(sign); signTex.colorSpace = THREE.SRGBColorSpace; signTex.anisotropy = 8; trash.push(signTex);
  const paintSign = () => {
    const c = sign.getContext("2d")!; c.fillStyle = "#232a52"; c.fillRect(0, 0, 1024, 160); c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle";
    let size = 104; do { c.font = `700 ${size}px "Bricolage Grotesque Variable", system-ui, sans-serif`; size -= 4; } while (c.measureText(biz.name).width > 960 && size > 30);
    c.fillText(biz.name, 512, 86); signTex.needsUpdate = true; dirty = true;
  };
  const signMat = new THREE.MeshStandardMaterial({ map: signTex, emissive: "#ffffff", emissiveMap: signTex, emissiveIntensity: 0.25, roughness: 0.6 }); trash.push(signMat);
  const board = add(new THREE.BoxGeometry(5.8, 0.9, 0.12), [dark, dark, dark, dark, signMat, dark] as unknown as THREE.Material, [-2.4, 2.62, 3.86]); board.castShadow = true;
  box(0.1, 0.5, 0.1, dark, [-4.9, 2, 3.84]); box(0.1, 0.5, 0.1, dark, [0.1, 2, 3.84]);

  // ---- furniture
  const desk = (p: V3, w = 1.7) => { box(w, 0.72, 0.8, wood, p); box(0.62, 0.42, 0.05, dark, [p[0] + 0.32, 0.8, p[2] - 0.12]); box(0.54, 0.34, 0.02, screen, [p[0] + 0.32, 0.84, p[2] - 0.085]).castShadow = false; };
  box(3, 0.95, 0.7, wood, [-3.4, 0, 1.6]); box(3.08, 0.07, 0.8, dark, [-3.4, 0.95, 1.6]);
  desk([2.6, 0, 1.4], 2); desk([-3.2, 0, -2.4], 2); desk([-0.9, 0, -2.4], 1.2);
  // a phone on every desk that takes calls
  for (const p of [[-2.5, 1.02, 1.62], [1.9, 0.72, 1.5], [-3.9, 0.72, -2.2]] as V3[]) { box(0.3, 0.1, 0.24, dark, p); }
  props(biz.kind);

  function props(kind: string) {
    if (/bak|food|caf|rest/i.test(kind)) {
      box(2, 1.5, 0.9, wood, [3.9, 0, -3.1]); const glow = box(1.3, 0.5, 0.04, mat("#ff9a3c", { emissive: "#ff7a1a", emissiveIntensity: 1.4 }), [3.9, 0.55, -2.63]); glow.castShadow = false;
      box(1.8, 0.75, 0.8, wood, [1.7, 0, -2.2]);
      for (let i = 0; i < 5; i++) add(new THREE.CapsuleGeometry(0.11, 0.24, 4, 10), mat("#e0a15a"), [-4.5 + i * 0.36, 1.12, 1.62], model, [0, 0, Math.PI / 2 + 0.3]);
      for (let i = 0; i < 3; i++) add(new THREE.CapsuleGeometry(0.13, 0.3, 4, 10), mat("#d9914a"), [1.2 + i * 0.45, 0.86, -2.2], model, [Math.PI / 2, 0, 0.4]);
    } else if (/plumb|elec|hvac|repair|build/i.test(kind)) {
      const van = new THREE.Group(); van.position.set(3.6, -0.14, 6.9); model.add(van);
      box(2.6, 1.15, 1.2, plaster, [0, 0.28, 0], van); box(0.9, 0.8, 1.16, glass, [1.6, 0.3, 0], van); for (const x of [-0.8, 1.2]) for (const z of [-0.6, 0.6]) add(new THREE.CylinderGeometry(0.28, 0.28, 0.14, 20), dark, [x, 0.28, z], van, [Math.PI / 2, 0, 0]);
      for (let i = 0; i < 6; i++) add(new THREE.CylinderGeometry(0.09, 0.09, 2.2, 12), mat("#f08c00"), [3.2 + (i % 3) * 0.24, 0.15 + Math.floor(i / 3) * 0.2, -2.6], model, [Math.PI / 2, 0, 0]);
      box(1.5, 1.4, 0.5, wood, [1.4, 0, -3.4]);
    } else if (/dent|med|clinic|vet|health/i.test(kind)) {
      box(1.2, 0.5, 0.7, wood, [3.2, 0, -2]); add(new THREE.BoxGeometry(1.3, 0.16, 0.7), mat("#12b886"), [2.6, 0.72, -2], model, [0, 0, -0.5]); box(1.1, 0.16, 0.7, mat("#12b886"), [3.6, 0.5, -2]);
      add(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 8), dark, [4.5, 0.8, -2.6]); add(new THREE.SphereGeometry(0.2, 16, 12), screen, [4.1, 1.65, -2.3]);
    } else { for (let i = 0; i < 3; i++) box(1, 1.2 + i * 0.15, 0.45, wood, [1.6 + i * 1.3, 0, -3.4]); box(1.8, 0.75, 0.8, wood, [3, 0, -1.7]); }
  }

  // ---- the chatbot: a tall phone standing on the pavement
  const kiosk = new THREE.Group(); kiosk.position.set(6.6, -0.16, 4.4); kiosk.rotation.y = 0.5; if (biz.chatbot.on) model.add(kiosk);
  box(1.15, 2.1, 0.16, dark, [0, 0.12, 0], kiosk); const face = box(0.98, 1.84, 0.02, screen, [0, 0.25, 0.09], kiosk); face.castShadow = false;
  const bubbles = [[0.12, 1.55, 0.6], [-0.12, 1.15, 0.7], [0.12, 0.75, 0.5]].map(([x, y, w]) => { const m = box(w!, 0.24, 0.03, plaster, [x!, y!, 0.11], kiosk); m.castShadow = false; return m; });

  // ---- the bank
  const bank = new THREE.Group(); bank.position.set(...BANK); bank.rotation.y = -0.45; model.add(bank);
  box(3.4, 0.24, 2.6, plaster, [0, -0.16, 0], bank); box(2.8, 1.7, 1.8, plaster, [0, 0.08, -0.2], bank); box(3.2, 0.2, 2.4, plaster, [0, 1.78, 0], bank);
  const roof = new THREE.Shape(); roof.moveTo(-1.6, 0); roof.lineTo(1.6, 0); roof.lineTo(0, 0.75); add(new THREE.ExtrudeGeometry(roof, { depth: 2.4, bevelEnabled: false }), plaster, [0, 1.98, -1.2], bank);
  for (const x of [-1.2, -0.4, 0.4, 1.2]) add(new THREE.CylinderGeometry(0.12, 0.14, 1.7, 16), plaster, [x, 0.93, 0.95], bank);
  add(new THREE.CylinderGeometry(0.46, 0.46, 0.12, 32), gold, [0, 0.85, 0.72], bank, [Math.PI / 2, 0, 0]);

  // ---- the crew's van
  const den = new THREE.Group(); den.position.set(DEN[0] - 1.6, -0.14, DEN[2] + 0.4); den.rotation.y = 0.35; model.add(den);
  box(2.9, 1.3, 1.3, dark, [0, 0.28, 0], den); box(0.8, 0.85, 1.26, dark, [1.8, 0.28, 0], den); box(0.5, 0.4, 1.28, glass, [1.95, 0.66, 0], den);
  for (const x of [-0.9, 1.5]) for (const z of [-0.64, 0.64]) add(new THREE.CylinderGeometry(0.3, 0.3, 0.16, 20), mat("#0b0f2b"), [x, 0.28, z], den, [Math.PI / 2, 0, 0]);
  add(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8), dark, [-0.9, 2, 0], den); add(new THREE.SphereGeometry(0.1, 12, 10), red, [-0.9, 2.5, 0], den);

  // ---- people
  const person = (color: THREE.Material, p: V3, turn: number, parent: THREE.Object3D = model) => {
    const g = new THREE.Group(); g.position.set(...p); g.rotation.y = turn; g.scale.setScalar(1.4); parent.add(g);
    add(new THREE.CylinderGeometry(0.17, 0.3, 0.86, 20), color, [0, 0.43, 0], g); add(new THREE.SphereGeometry(0.2, 20, 16), color, [0, 1.06, 0], g);
    return g;
  };
  const where: Record<string, V3> = { front: [-3.4, 0, 0.75], inbox: [1.95, 0, 0.72], books: [-3.9, 0, -3.1], boss: [-1.1, 0, -3.1] };
  const figures = new Map<string, THREE.Group>(); const taken = new Set<string>(); let spare = 0;
  const standAt = (p: Person): V3 => { for (const r of ["front", "inbox", "books", "boss"] as const) if (p.roles.includes(r) && !taken.has(r)) { taken.add(r); return where[r]!; } return [1.4 + spare++ * 1.1, 0, -1.2]; };
  biz.people.forEach((p, i) => figures.set(p.id, person(mat(SHIRTS[i % SHIRTS.length]!), standAt(p), 0)));
  const crew = [person(red, [DEN[0] + 1.1, -0.14, DEN[2] + 0.3], 1.4), person(red, [DEN[0] + 1.9, -0.14, DEN[2] - 0.6], 1.1), person(red, [DEN[0] + 0.7, -0.14, DEN[2] + 1.5], 1.7)];

  // ---- light
  const hemi = new THREE.HemisphereLight("#ffffff", "#8d9bd0", 1); scene.add(hemi);
  const sun = new THREE.DirectionalLight("#ffffff", 2); sun.position.set(-9, 17, 11); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 50 }); scene.add(sun);
  const lamp = (p: V3, color = "#ffd9a0", reach = 7) => { const l = new THREE.PointLight(color, 0, reach, 1.6); l.position.set(...p); model.add(l); return l; };
  const lamps: Partial<Record<Place, THREE.PointLight>> = { front: lamp([-3.2, 2.1, 1.9]), inbox: lamp([2.7, 2.1, 1.6]), office: lamp([-2.2, 2.1, -2]), chat: lamp([7, 1.6, 5.3], "#9fd2ff", 5), bank: lamp([10.2, 1.9, -1], "#ffe08a", 7), outside: lamp([-9, 2.4, 6.4], "#ff6a4d", 6) };
  const back = lamp([3, 2.1, -2.2], "#ffc98a");

  // ---- moving pieces, pooled
  const threadGeo = { value: null as THREE.TubeGeometry | null };
  const threadMat = new THREE.MeshBasicMaterial({ color: COLORS.crew, transparent: true, opacity: 0 }); trash.push(threadMat);
  const thread = new THREE.Mesh(new THREE.BufferGeometry(), threadMat); model.add(thread);
  const pulse = add(new THREE.SphereGeometry(0.17, 16, 12), new THREE.MeshBasicMaterial({ color: "#ffffff" }), [0, -5, 0]); pulse.castShadow = false;
  const envelope = new THREE.Group(); model.add(envelope); box(0.95, 0.06, 0.62, plaster, [0, 0, 0], envelope); add(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 16), red, [0, 0.07, 0], envelope); envelope.visible = false;
  const parcel = box(0.55, 0.45, 0.55, mat("#c98f55"), [0, 0, 0]); parcel.visible = false;
  const coinGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.07, 20); trash.push(coinGeo);
  const coins = new THREE.InstancedMesh(coinGeo, gold, 46); coins.castShadow = true; coins.frustumCulled = false; model.add(coins);
  const paperGeo = new THREE.BoxGeometry(0.36, 0.02, 0.48); trash.push(paperGeo);
  const papers = new THREE.InstancedMesh(paperGeo, plaster, 46); papers.castShadow = true; papers.frustumCulled = false; model.add(papers);
  const motes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshBasicMaterial({ color: COLORS.crew }), 70); motes.frustumCulled = false; model.add(motes);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 8, 64), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0 })); ring.rotation.x = Math.PI / 2; model.add(ring);
  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  const hideAll = (m: THREE.InstancedMesh) => { for (let i = 0; i < m.count; i++) m.setMatrixAt(i, ZERO); m.instanceMatrix.needsUpdate = true; };
  hideAll(coins); hideAll(papers); hideAll(motes);

  // ---- animation: a short list of tweens and one loop that sleeps when nothing moves
  let still = !!opts.still, dirty = true, raf = 0, last = 0, clock = 0, gone = false, swarming = false, swarmFade = 0;
  type Tween = { t: number; dur: number; wait: number; run: (k: number) => void; end?: () => void; tag: string };
  let tweens: Tween[] = [], quality = 1.75, slow = 0;
  const tween = (tag: string, dur: number, run: (k: number) => void, o: { wait?: number; end?: () => void } = {}) => {
    if (still || dur <= 0) { run(1); o.end?.(); dirty = true; return; }
    tweens.push({ t: 0, dur, wait: o.wait ?? 0, run, end: o.end, tag });
  };
  const drop = (tag: string) => { tweens = tweens.filter((x) => x.tag !== tag); };

  let hour = 17; let focus: Place | "all" | "bench" = "all";
  const camAt = v(VIEWS.all.at), camFrom = v(VIEWS.all.from);
  const offset = { x: 0, y: 0, z: 1 }; const lean = { x: 0, y: 0, tx: 0, ty: 0 };
  const applyHour = () => {
    const s = skyAt(hour);
    hemi.intensity = s.fill; sun.intensity = s.key; sun.color.set(s.sun); hemi.color.set(s.sun);
    table.color.set(tableAt(s)); tarmac.color.set(s.ground).multiplyScalar(0.92);
    for (const k in lamps) { const on = focus === k; lamps[k as Place]!.intensity = s.lamps * (k === "outside" ? 2.4 : 5) * (focus === "all" || focus === "bench" ? 1 : on ? 1.9 : 0.35); }
    back.intensity = s.lamps * 5 * (focus === "all" || focus === "bench" ? 1 : 0.35);
    signMat.emissiveIntensity = 0.2 + s.lamps * 0.2;
    dirty = true;
  };

  const curve = (a: V3, b: V3, lift: number) => new THREE.QuadraticBezierCurve3(v(a), new THREE.Vector3((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + lift, (a[2] + b[2]) / 2), v(b));
  const DEN_TOP: V3 = [DEN[0] - 2.4, 2.3, DEN[2] + 0.8];

  const drawThread = (to: V3) => {
    const c = curve(DEN_TOP, to, 4.2);
    drop("thread");
    threadGeo.value?.dispose(); threadGeo.value = new THREE.TubeGeometry(c, 80, 0.055, 8); thread.geometry = threadGeo.value;
    const n = threadGeo.value.index!.count; threadMat.opacity = 1;
    tween("thread", 0.8, (k) => { threadGeo.value?.setDrawRange(0, Math.floor((n * ease(k)) / 3) * 3); });
    for (let i = 0; i < 3; i++) tween("thread", 0.9, (k) => { pulse.position.copy(c.getPoint(k)); if (k >= 1) pulse.position.y = -5; }, { wait: 0.7 + i * 0.95 });
  };
  const clearThread = () => { drop("thread"); threadMat.opacity = 0; pulse.position.y = -5; };
  const hop = (id: string | undefined, how: Scene["outcome"]) => {
    const g = id && figures.get(id); if (!g) return;
    drop("hop"); figures.forEach((x) => { x.position.y = 0; x.rotation.z = 0; });
    tween("hop", 1, (k) => { g.position.y = how === "yes" ? Math.abs(Math.sin(k * Math.PI * 2)) * 0.22 : 0; g.rotation.z = how === "yes" ? 0 : Math.sin(k * Math.PI * 5) * 0.16 * (1 - k); }, { wait: 0.9 });
  };
  const M = new THREE.Object3D();
  const stream = (mesh: THREE.InstancedMesh, from: V3, n: number, seconds: number) => {
    drop("stream"); hideAll(coins); hideAll(papers);
    const c = curve([from[0], from[1] + 1, from[2]], [DEN[0] - 1.2, 1.2, DEN[2] + 0.6], 5.5);
    tween("stream", seconds, (k) => {
      for (let i = 0; i < mesh.count; i++) {
        const p = Math.max(0, Math.min(1, k * 1.7 - (i / n) * 0.7));
        if (i >= n || p <= 0 || p >= 1) { mesh.setMatrixAt(i, ZERO); continue; }
        const q = c.getPoint(p); const w = Math.sin(p * Math.PI);
        M.position.set(q.x + Math.sin(i * 2.4) * 0.6 * w, q.y + Math.cos(i * 1.7) * 0.5 * w, q.z + Math.cos(i * 2.9) * 0.6 * w); M.rotation.set(p * 9 + i, i, p * 7); M.scale.setScalar(1.25); M.updateMatrix(); mesh.setMatrixAt(i, M.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    });
  };
  const flash = (at: V3, color: string) => { const m = ring.material as THREE.MeshBasicMaterial; m.color.set(color); ring.position.set(at[0], 0.12, at[2]); drop("ring"); tween("ring", 1.5, (k) => { ring.scale.setScalar(0.6 + ease(k) * 4); m.opacity = (1 - k) * 0.95; }); };
  const deskOf = (sc: Scene): V3 => { const g = sc.person && figures.get(sc.person.id); return g ? [g.position.x, 1.1, g.position.z + 0.45] : [...SPOTS[sc.place]]; };

  const stage: Stage = {
    setHour(h, seconds = 1.2) { const from = hour; drop("hour"); tween("hour", seconds, (k) => { hour = from + (h - from) * k; applyHour(); }); },
    look(place, seconds = 1.5) {
      focus = place; applyHour();
      const view = VIEWS[place], a = camAt.clone(), b = camFrom.clone(), a2 = v(view.at), b2 = v(view.from);
      drop("cam"); tween("cam", seconds, (k) => { const e = ease(k); camAt.lerpVectors(a, a2, e); camFrom.lerpVectors(b, b2, e); });
    },
    play(sc) {
      clearThread(); drop("mail"); envelope.visible = false; parcel.visible = false; drop("stream"); hideAll(coins); hideAll(papers);
      crew.forEach((c, i) => { c.position.set(DEN[0] + [1.1, 1.9, 0.7][i]!, -0.14, DEN[2] + [0.3, -0.6, 1.5][i]!); });
      stage.look(sc.kind === "money" ? "all" : sc.place);
      if (sc.kind === "money") { stream(coins, BANK, Math.min(46, 10 + Math.round(Math.log10(Math.max(10, sc.amount ?? 10)) * 8)), 3.4); flash(BANK, COLORS.money); return; }
      if (sc.kind === "alarm") { flash(sc.person ? deskOf(sc) : SPOTS[sc.place], "#ffffff"); hop(sc.person?.id, "no"); return; }
      if (sc.kind === "ordinary") { flash(BANK, "#7cc4ff"); return; }
      switch (sc.channel) {
        case "look": { const c = crew[1]!, a = c.position.clone(), b = new THREE.Vector3(-5, -0.14, 5.3); tween("walk", 1.6, (k) => { c.position.lerpVectors(a, b, ease(k)); c.position.y = -0.14 + Math.abs(Math.sin(k * 18)) * 0.07; }); break; }
        case "call": drawThread(deskOf(sc)); hop(sc.person?.id, sc.outcome); break;
        case "read": drawThread(deskOf(sc)); break;
        case "chat": drawThread([6.5, 1.7, 4.6]); bubbles.forEach((b, i) => tween("chat", 0.45, (k) => { b.scale.setScalar(Math.max(0.001, ease(k))); }, { wait: 0.7 + i * 0.6 })); break;
        case "email": {
          const c = curve(DEN_TOP, deskOf(sc), 4.4); envelope.visible = true;
          tween("mail", 1.8, (k) => { const e = ease(k); envelope.position.copy(c.getPoint(e)); envelope.rotation.set(0.5 * (1 - e), e * 6.28, 0.2 * Math.sin(e * 9)); envelope.scale.setScalar(1.7 - e * 0.6); }); hop(sc.person?.id, sc.outcome); break;
        }
        case "order": { const c = curve([-0.6, 0.4, 4.2], [DEN[0] + 1.4, 0.3, DEN[2] + 0.2], 2.2); parcel.visible = true; tween("mail", 1.8, (k) => { parcel.position.copy(c.getPoint(ease(k))); }); break; }
      }
      if (sc.outcome === "yes" && sc.learned.length === 0 && /list/i.test(sc.answer ?? "") ) stream(papers, deskOf(sc), 40, 3.4);
      if (/Sending it over/.test(sc.answer ?? "")) stream(papers, deskOf(sc), 40, 3.6);
      if (sc.outcome === "caught") flash(deskOf(sc), "#ffffff");
    },
    swarm(on) { swarming = on; dirty = true; if (still) { swarmFade = on ? 1 : 0; } },
    frame(x, y, zoom = 1) { drop("frame"); const a = { ...offset }; tween("frame", 0.9, (k) => { const e = ease(k); offset.x = a.x + (x - a.x) * e; offset.y = a.y + (y - a.y) * e; offset.z = a.z + (zoom - a.z) * e; stage.resize(); }); },
    tilt(x, y) { lean.tx = x; lean.ty = y; dirty = true; },
    resize() {
      const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1, dpr = Math.min(quality, globalThis.devicePixelRatio || 1);
      const size = renderer.getSize(new THREE.Vector2());
      if (size.x !== w || size.y !== h || renderer.getPixelRatio() !== dpr) { renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); }
      camera.aspect = w / h;
      // Narrow screens step back so the whole model still fits.
      camera.zoom = offset.z * Math.min(1, Math.max(0.42, camera.aspect / 1.16));
      camera.setViewOffset(w, h, -offset.x * w, -offset.y * h, w, h); camera.updateProjectionMatrix(); dirty = true;
    },
    still() { still = true; tweens.forEach((t) => { t.run(1); t.end?.(); }); tweens = []; dirty = true; },
    wake() { still = false; },
    dispose() { gone = true; cancelAnimationFrame(raf); threadGeo.value?.dispose(); trash.forEach((t) => t.dispose()); coins.dispose(); papers.dispose(); motes.dispose(); renderer.dispose(); },
  };

  const swarmStep = () => {
    for (let i = 0; i < motes.count; i++) {
      // Each one runs at the building, and bounces off, at its own pace.
      const speed = 0.35 + (i % 7) * 0.05, k = (clock * speed + i * 0.137) % 1, side = i % 4, n = Math.floor(clock * speed + i * 0.137);
      const aim = [-5.7 + ((i * 1.7 + n * 2.3) % 11.4), 0.6 + ((i + n) % 5) * 0.3] as const;
      const start: V3 = [DEN[0] + 0.5 + (i % 5) * 0.4, 0.5, DEN[2] + (i % 3) * 0.6];
      const hit: V3 = side === 0 ? [-5.8, aim[1], -3 + ((i * 1.1 + n) % 6.4)] : side === 3 && biz.chatbot.on ? [6.2, 1.2, 4.7] : [aim[0], aim[1], 4.1];
      const p = k < 0.62 ? k / 0.62 : 1; const q = curve(start, hit, 2.2 + (i % 4)).getPoint(p); const b = k < 0.62 ? 0 : (k - 0.62) / 0.38;
      M.position.set(q.x - b * (side === 0 ? 2.2 : 0.4), Math.max(0.02, q.y + b * 1.2 - b * b * 3.4), q.z + b * (side === 0 ? 0.4 : 2)); M.rotation.set(0, 0, 0); M.scale.setScalar(swarmFade * (1 - b * 0.75)); M.updateMatrix(); motes.setMatrixAt(i, M.matrix);
    }
    motes.instanceMatrix.needsUpdate = true;
  };

  const tick = (now: number) => {
    if (gone) return;
    raf = requestAnimationFrame(tick);
    const gap = last ? (now - last) / 1000 : 0.016, dt = Math.min(0.4, gap); last = now;
    // An old computer keeps the right speed and gives up sharpness instead.
    if (tweens.length || swarming) {
      slow = gap > 0.045 && gap < 1 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 14 && quality > 0.8) { quality = quality > 1 ? 1 : 0.8; slow = 0; if (quality === 0.8) sun.castShadow = false; stage.resize(); }
    }
    if (tweens.length) {
      dirty = true;
      for (const t of tweens.slice()) { if (t.wait > 0) { t.wait -= dt; continue; } t.t += dt; const k = Math.min(1, t.t / t.dur); t.run(k); if (k >= 1) { tweens = tweens.filter((x) => x !== t); t.end?.(); } }
    }
    if (swarming || swarmFade > 0.01) { clock += dt; swarmFade += ((swarming ? 1 : 0) - swarmFade) * Math.min(1, dt * 4); if (!swarming && swarmFade <= 0.01) { swarmFade = 0; hideAll(motes); } else swarmStep(); dirty = true; }
    const dx = lean.tx - lean.x, dy = lean.ty - lean.y;
    if (!still && Math.abs(dx) + Math.abs(dy) > 0.0008) { lean.x += dx * Math.min(1, dt * 3.5); lean.y += dy * Math.min(1, dt * 3.5); dirty = true; }
    if (!dirty) return;
    dirty = false;
    const rel = camFrom.clone().sub(camAt).applyAxisAngle(new THREE.Vector3(0, 1, 0), -lean.x * 0.32); rel.y += lean.y * 2.4;
    camera.position.copy(camAt).add(rel); camera.lookAt(camAt);
    renderer.render(scene, camera);
  };
  stage.resize(); applyHour(); paintSign();
  document.fonts?.load?.('700 80px "Bricolage Grotesque Variable"').then(paintSign, () => {});
  raf = requestAnimationFrame(tick);
  return stage;
}
