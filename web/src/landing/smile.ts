// A click on the landing penguin makes it smile (2026-12-05 — user: "펭귄 캐릭터 클릭하면 ^^ 모양으로 흰색 눈
// 웃음 생기게"; then "가로 폭을 조금 줄이고, 위에 각진 ^^로, 두께 좀 얇게. 너무 흰색보다는 몸통 색이랑 비슷하게"):
// an angular ^ over each eye, in a lighter body colour, drawn as a thin tube on the head bone, grows in, holds, and
// goes. The ^s are measured from the penguin's own eyes (the `penguin.eye` material, split left/right)
// at rest, so a redesigned face gets its own. Part of the lazily loaded 3D chunk.
import * as THREE from 'three';
import { PENGUIN_2D } from '../characters/colors';

/** How long a smile lasts (ms) and how long it takes to come and go. */
export const SMILE_MS = 1600;
const EASE_MS = 160;

/** How far the smile is at `ms` after the click: 0 → 1, held, → 0. */
export function smileAt(ms: number): number {
  if (ms < 0 || ms >= SMILE_MS) return 0;
  const inn = Math.min(1, ms / EASE_MS);
  const out = Math.min(1, (SMILE_MS - ms) / EASE_MS);
  const v = Math.min(inn, out);
  return v * v * (3 - 2 * v);
}

/** The ^s wear the body's colour, a little lighter so they read on the black eye ("몸통 색이랑 비슷하게"). */
export function smileColour(body: string): THREE.Color {
  return new THREE.Color(body).lerp(new THREE.Color(PENGUIN_2D.face), 0.22);
}

/** The cheeks' * : pink — the cheek's own, only a touch lighter so it reads on it ("분홍색이어야 함"). */
export function blushColour(): THREE.Color {
  return new THREE.Color(PENGUIN_2D.cheek).lerp(new THREE.Color('#ffffff'), 0.16);
}

export interface Smile {
  /** 0 = gone, 1 = full ^^. */
  set(v: number): void;
  /** Follow the theme's body colour. */
  recolor(body: string): void;
  dispose(): void;
}

/** Build the two ^s on `head` (call at rest, after the penguin is placed — world matrices current). */
export function makeSmile(penguin: THREE.Object3D, head: THREE.Object3D | null | undefined, colour: string): Smile | null {
  if (!head) return null;
  penguin.updateMatrixWorld(true);
  // the rest-pose points of a material (bones applied), in the world, split into the left and right one
  const pointsOf = (name: string) => {
    const pts: THREE.Vector3[] = [];
    penguin.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (!m.isSkinnedMesh || m.userData.landingFront) return;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      if (!mats.some((x) => x.name.startsWith(name))) return;
      const pos = m.geometry.getAttribute('position');
      for (let i = 0; i < pos.count; i++) pts.push(m.applyBoneTransform(i, new THREE.Vector3().fromBufferAttribute(pos, i)).applyMatrix4(m.matrixWorld));
    });
    if (pts.length < 6) return null;
    const midX = pts.reduce((a, p) => a + p.x, 0) / pts.length;
    return ([-1, 1] as const).map((side) => {
      const box = new THREE.Box3().setFromPoints(pts.filter((p) => (p.x - midX) * side > 0));
      const c = box.getCenter(new THREE.Vector3());
      return { side, c, r: Math.min(box.max.x - box.min.x, box.max.y - box.min.y) / 2, front: box.max.z, midX };
    });
  };
  const eyes = pointsOf('penguin.eye');
  if (!eyes) return null;
  const cheeks = pointsOf('penguin.cheek');
  const toHead = new THREE.Matrix4().copy(head.matrixWorld).invert();
  const material = new THREE.MeshBasicMaterial({ color: smileColour(colour), toneMapped: false, transparent: true, opacity: 0 });
  const blush = new THREE.MeshBasicMaterial({ color: blushColour(), toneMapped: false, transparent: true, opacity: 0 });
  const group = new THREE.Group();
  group.name = 'landing-smile';
  const geometries: THREE.BufferGeometry[] = [];
  /** A stroke (straight segments through `pts`, eye- or cheek-local units) as a thin tube, centred on itself. */
  const stroke = (paths: [number, number][][], o: { c: THREE.Vector3; r: number; front: number }, width: number, mat: THREE.Material) => {
    const at = (x: number, y: number) => new THREE.Vector3(o.c.x + x * o.r, o.c.y + y * o.r, o.front + o.r * 0.04).applyMatrix4(toHead);
    for (const pts of paths) {
      const path = new THREE.CurvePath<THREE.Vector3>();
      for (let i = 1; i < pts.length; i++) path.add(new THREE.LineCurve3(at(...pts[i - 1]), at(...pts[i])));
      const geometry = new THREE.TubeGeometry(path, 16 * (pts.length - 1), o.r * width, 8, false);
      geometries.push(geometry);
      // centred on itself, so it grows in place
      geometry.computeBoundingBox();
      const mid = geometry.boundingBox!.getCenter(new THREE.Vector3());
      geometry.translate(-mid.x, -mid.y, -mid.z);
      const mesh = new THREE.Mesh(geometry, mat);
      mesh.position.copy(mid);
      mesh.renderOrder = 30;
      group.add(mesh);
    }
  };
  for (const eye of eyes) {
    // an angular ^ (2026-12-05 — user: "가로 폭을 조금 줄이고, 위에 각진 ^^로, 두께 좀 얇게"), set a little in
    // toward the other eye ("검정색 눈에서 약간 서로 가깝게")
    const inward = -eye.side * 0.16;
    stroke([[[inward - 0.42, -0.22], [inward, 0.24], [inward + 0.42, -0.22]]], eye, 0.065, material);
  }
  // a * on each pink cheek, light pink (2026-12-05 — user: "눈웃음할 때 분홍 각 볼에도 * 문자 아키톤 표기.
  // light 분홍 컬러로"): three strokes crossing, on the part of the cheek the eye leaves showing
  for (const cheek of cheeks ?? []) {
    // toward the other cheek, inside its pink ("볼 안에서 서로 가까운 곳으로")
    const o = { ...cheek, c: cheek.c.clone().add(new THREE.Vector3(-cheek.side * cheek.r * 0.1, -cheek.r * 0.14, 0)) };
    const arm = 0.42;
    stroke(
      [0, 60, 120].map((deg) => {
        const a = (deg * Math.PI) / 180;
        return [
          [-Math.sin(a) * arm, -Math.cos(a) * arm],
          [Math.sin(a) * arm, Math.cos(a) * arm],
        ] as [number, number][];
      }),
      o,
      0.05,
      blush,
    );
  }
  group.visible = false;
  head.add(group);
  return {
    set(v) {
      group.visible = v > 0.001;
      for (const m of group.children) m.scale.setScalar(Math.max(0.001, 0.6 + 0.4 * v));
      material.opacity = v;
      blush.opacity = v;
    },
    recolor(body) {
      material.color.copy(smileColour(body));
    },
    dispose() {
      group.removeFromParent();
      for (const g of geometries) g.dispose();
      material.dispose();
      blush.dispose();
    },
  };
}
