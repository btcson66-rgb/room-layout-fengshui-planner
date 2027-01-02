import { leaves, sideTurn, cabinetSpace } from './cabinetSpace';
import type { WalkPoint } from './walkPath';
import { roomCompass } from './roomCompass';
import type { Viewpoint } from './shareCodec';
import { standingPoint, type Station } from './standingPoint';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Design, FurnitureItem } from './types';
import { footprint } from './footprint';
import { doorRotation } from './checks';

type State = { design: Design; selectedId: string | null };

// Keep the scene in centimetres. Plan y maps to world z and rotations share the SVG pivot.
export function createModel(canvas: HTMLCanvasElement, state: State, refresh: () => void, map: SVGSVGElement) {
  const compass = roomCompass(map);
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'low-power',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera();
  const shell = new T.Group(),
    sun = new T.DirectionalLight(0xffefda, 2.15);
  scene.add(shell, sun, sun.target, new T.HemisphereLight(0xfff9ed, 0xe1d3c3, 1.95));
  sun.castShadow = true;
  sun.shadow.radius = 3;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.65;
  sun.shadow.bias = -0.00015;
  const objects = new Map<string, { root: T.Group; key: string }>();
  const materials = new Map<string, T.MeshStandardMaterial>();
  // Map existing shared materials in place so changing finishes never rebuilds geometry.
  const finishes: Record<string, [string, string]> = {
    '#b78251': ['#c8ab86','#775342'], '#805532': ['#947e65','#462d23'],
    '#ba895c': ['#cbb396','#845e49'], '#c29162': ['#dfc8ab','#926953'],
    '#a67852': ['#aa9278','#65432e'], '#ce9f70': ['#d6c6ac','#956b51'],
    '#71816c': ['#748c99','#ad5d40'], '#899681': ['#98b1bc','#c77551'],
    '#84917b': ['#89a1af','#b96646'], '#89927c': ['#718fa2','#ae6043'],
    '#dbc7a9': ['#e4e4dc','#c4ad90'], '#957451': ['#688090','#784132'],
    '#d9b589': ['#dbcbb6','#a07e61'], '#dfbe96': ['#e5d6c1','#ad8a70'],
    '#e4c39b': ['#ede0ce','#b38e72'], '#dbb88e': ['#dfd2be','#a98669'],
    '#faf1df': ['#f1f5f5','#ede2cf'], '#aa5c39': ['#436b7b','#934735'],
  };
  let finish = 0;
  const surface = (tone: string) => finishes[tone]?.[finish - 1] ?? tone;
  // A single small, repeatable grain texture for the floorboards and cabinet faces.
  const grain = document.createElement('canvas');
  grain.width = 128;
  grain.height = 256;
  const pen = grain.getContext('2d')!;
  pen.fillStyle = '#fff';
  pen.fillRect(0,0,128,256);
  for (let line = -3; line < 132; line++) {
    pen.strokeStyle = 'rgba(100,65,42,' + (0.05 + 0.04 * Math.sin(line * 12.7)) + ')';
    pen.beginPath();
    for (let y = 0; y <= 256; y += 4) {
      const wave = Math.sin(y * Math.PI / 128 + line * 0.13);
      pen.lineTo(line + 1.8 * wave + Math.cos(line * 5), y);
    }
    pen.stroke();
  }
  const wood = new T.CanvasTexture(grain);
  wood.colorSpace = T.SRGBColorSpace;
  wood.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const woodTones = new Set(['#b78251','#805532','#ba895c','#c29162','#d9b589','#dfbe96','#e4c39b','#dbb88e','#ce9f70']);
  const cube = new T.BoxGeometry(1, 1, 1),
    sphere = new T.SphereGeometry(0.5, 16, 12);
  const cylinder = new T.CylinderGeometry(0.5, 0.5, 1, 20);
  const timber = '#b78251',
    edge = '#805532',
    linen = '#f7eddb',
    sage = '#71816c',
    umber = '#aa5c39',
    dark = '#383931';
  const wall = '#faf1df';
  function part(
    root: T.Group,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    tone: string,
    shape: 'box' | 'round' | 'cyl' | 'soft' = 'box',
  ) {
    if (!materials.has(tone))
      materials.set(tone, new T.MeshStandardMaterial({ color: surface(tone), map: woodTones.has(tone) ? wood : null, roughness: 0.88 }));
    const geometry =
      shape === 'soft'
        ? new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * 0.32)
        : shape === 'round'
          ? sphere
          : shape === 'cyl'
            ? cylinder
            : cube;
    const mesh = new T.Mesh(geometry, materials.get(tone));
    if (shape !== 'soft') mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  }
  function clean(root: T.Group) {
    root.traverse((o) => {
      if (o instanceof T.Mesh && ![cube, sphere, cylinder].includes(o.geometry)) o.geometry.dispose();
    });
    root.clear();
  }
  function furniture(item: FurnitureItem) {
    const group = new T.Group(),
      g = new T.Group();
    group.add(g);
    group.userData.furniture = item.id;
    const side = item.type === 'wardrobe' && item.h > item.w;
    const w = side ? item.h : item.w,
      d = side ? item.w : item.h;
    if (side) g.rotation.y = sideTurn(item, state.design.room.w)*Math.PI/180;
    const build = part.bind(null, g);
    const legs = (h: number) => {
      for (const x of [-0.42, 0.42]) for (const z of [-0.39, 0.39]) build(x * w, h / 2, z * d, 5, h, 5, edge);
    };
    switch (item.type) {
      case 'bed': {
        legs(15);
        build(0, 19, 0, w, 13, d, timber);
        build(0, 48, -d * 0.48, w, 88, 6, edge, 'soft');
        build(0, 36, 0, w * 0.98, 24, d * 0.95, linen, 'soft');
        build(0, 49, d * 0.1, w, 12, d * 0.78, '#e3d6bf', 'soft');
        build(0, 55, d * 0.28, w * 1.015, 6, d * 0.31, sage, 'soft');
        for (let j = 0; j < 8; j++) build(((j - 3.5) * w) / 9, 58, d * 0.28, 1, 1, d * 0.28, '#89927c');
        const n = w > 125 ? 2 : 1;
        for (let j = 0; j < n; j++)
          build(
            ((j + 0.5) / n - 0.5) * w,
            56,
            -d * 0.355,
            (w * 0.86) / n,
            16,
            d * 0.205,
            '#fffcf3',
            'soft',
          ).rotation.x = 0.28;
        build(0, 63, -d * 0.23, w * 0.35, 14, d * 0.13, umber, 'soft').rotation.x = 0.32;
        break;
      }
      case 'desk':
      case 'diningTable': {
        legs(73);
        build(0, 75, 0, w, 5, d, timber, 'soft');
        if (item.type === 'desk') {
          build(0, 91, -d * 0.24, w * 0.38, 26, 3, dark);
          build(0, 91, -d * 0.24 + 1.7, w * 0.35, 23, 1, '#899b9b');
          build(0, 78, 0, w * 0.32, 1.6, d * 0.19, dark);
          build(-w * 0.34, 83, d * 0.08, 10, 12, 10, linen, 'cyl');
          for (let j = 0; j < 3; j++)
            build(w * 0.32, 79 + j * 3, 0, w * 0.18, 3, d * 0.47, [sage, linen, umber][j]);
        } else {
          for (const x of [-0.28, 0.28])
            for (const z of [-0.26, 0.26]) build(w * x, 78, d * z, 22, 2, 22, linen, 'cyl');
          build(0, 88, 0, 12, 22, 12, umber, 'cyl');
        }
        break;
      }
      case 'wardrobe': {
        const n = leaves(w), leaf = w/n;
        build(0,104,-d*.5+1,w,208,2,edge);
        for (const sign of [-1,1]) build(sign*(w/2-1),104,0,2,208,d,timber);
        for (const y of [4,51,99,153,207]) build(0,y,0,w,3,d,edge);
        for (let i=0;i<n;i++) {
          const left = i*leaf-w/2;
          if (i>0) build(left,104,0,2,208,d,edge);
          for (let k=0;k<3;k++) build(left+leaf/2,57+k*8,0,leaf*.72,7,d*.72,k===1?sage:linen);
          build(left+leaf/2,115,0,leaf*.77,26,d*.8,'#d3bda1');
          build(left+leaf/2,117,d*.4,leaf*.26,3,1,edge);
          const pivot = new T.Group();
          pivot.name = 'cabinet-hinge';
          pivot.position.set(left,0,d/2);
          g.add(pivot);
          part(pivot,leaf/2,107,0,Math.max(1,leaf-1.4),202,3,i%2?'#ba895c':'#c29162');
          part(pivot,leaf*.83,102,3,1.8,22,2.5,dark);
          for (let j=1;j<8;j++) part(pivot,leaf*j/8,105,1.57,.32,199,.3,'#a67852');
        }
        build(0,209,0,w+1,3,d+2,timber);
        break;
      }
      case 'sofa': {
        legs(12);
        build(0, 21, 0, w, 22, d, sage, 'soft');
        build(0, 57, -d * 0.38, w, 64, d * 0.24, sage, 'soft');
        for (const s of [-1, 1]) {
          build(s * w * 0.449, 43, 0, w * 0.1, 40, d, sage, 'soft');
          build(s * w * 0.202, 39, d * 0.11, w * 0.395, 19, d * 0.72, '#899681', 'soft');
          build(s * w * 0.202, 66, -d * 0.18, w * 0.395, 43, 18, '#84917b', 'soft').rotation.x = -0.12;
          build(s * w * 0.3, 62, d * 0.02, 30, 32, 13, s > 0 ? umber : linen, 'soft').rotation.z = s * 0.17;
        }
        break;
      }
      case 'window': {
        build(0, 141, 0, w, 111, 4, '#bbd5d8');
        for (const x of [-0.49, 0, 0.49]) build(w * x, 141, 0, 3, 114, 7, dark);
        for (const y of [85, 197]) build(0, y, 0, w, 4, 7, dark);
        build(0, 82, 0, w + 8, 5, 18, timber);
        break;
      }
      case 'door': {
        build(0, 103, 0, w, 206, 5, timber);
        build(0, 101, 3, w - 7, 194, 2, '#ce9f70');
        build(w * 0.34, 95, 6, 11, 3, 5, dark);
        break;
      }
      case 'mirror':
        build(0, 96, 0, w, 172, 6, timber);
        build(0, 96, 4, w * 0.92, 164, 3, '#b6ccd1');
        break;
      default:
        build(0, 30, 0, w, 60, d, timber, 'soft');
    }
    if (item.type === 'bed') {
      for (const sign of [-1, 1]) build(sign * w * 0.39, 52, d * 0.02, 1, 1, d * 0.37, '#cfbeaa');
      for (let j = 0; j < 9; j++) build(w * (j / 10 - 0.4), 80, -d * 0.48 + 3.1, 1.2, 19, 1, '#ae7648');
    }
    if (item.type === 'desk') {
      build(w * 0.34, 97, -d * 0.25, 14, 15, 14, '#e9dcc4', 'cyl');
      for (let i = 0; i < 14; i++) {
        const a = i * 2.4;
        const leaf = build(
          w * 0.34 + Math.cos(a) * 7,
          109 + (i % 6),
          -d * 0.25 + Math.sin(a) * 7,
          8,
          19,
          5,
          i % 2 ? '#54704b' : '#758b55',
          'round',
        );
        leaf.rotation.set(Math.sin(a), 0, -Math.cos(a));
      }
    }
    const rim = new T.Mesh(
      new T.BoxGeometry(item.w + 5, 1.2, item.h + 5),
      new T.MeshBasicMaterial({ color: 0x007767 }),
    );
    rim.name = 'selection';
    rim.position.y = 0.75;
    group.add(rim);
    return group;
  }
  let shape = '',
    azimuth = -0.447,
    elevation = 0.73,
    zoom = 1;
  if (
    state.design.items.some((i) => i.type === 'diningTable') &&
    !state.design.items.some((i) => i.type === 'bed')
  )
    azimuth = 0.6;
  const initialAngle = azimuth;
  const sides: T.Group[] = [];
  function envelope(w: number, d: number) {
    clean(shell);
    sides.length = 0;
    part(shell, w / 2, -6, d / 2, w + 14, 11, d + 14, edge);
    const n = Math.max(4, Math.min(36, Math.round(w / 17)));
    for (let i = 0; i < n; i++) {
      const start = ((i % 3) + 1) / 5;
      for (const [a, b] of [
        [0, start],
        [start, 1],
      ]) {
        part(
          shell,
          ((i + 0.5) * w) / n,
          -1.2,
          (d * (a + b)) / 2,
          w / n - 0.45,
          2.4,
          d * (b - a) - 0.4,
          ['#d9b589', '#dfbe96', '#e4c39b', '#dbb88e'][(i + Math.round(a * 5)) % 4],
        );
      }
    }
    // A thin rug is decorative only, never part of a clearance calculation.
    if (w > 200 && d > 230) {
      const x = w * 0.46,
        z = d * 0.61;
      part(shell, x, 0.17, z, w * 0.54, 0.32, d * 0.39, '#dbc7a9');
      for (const sign of [-1, 1]) {
        for (const offset of [0.16, 0.17, 0.186])
          part(shell, x, 0.39, z + d * sign * offset, w * 0.54, 0.15, 1, '#957451');
        for (let i = 0; i < 40; i++)
          part(shell, x + w * 0.53 * (i / 40 - 0.5), 0.21, z + d * 0.196 * sign, 1, 0.25, 5, '#ddc9ad');
      }
    }
    for (let i = 0; i < 4; i++) {
      const group = new T.Group(),
        length = i % 2 ? d : w;
      group.position.set([w / 2, w + 4, w / 2, -4][i], 0, [-4, d / 2, d + 4, d / 2][i]);
      group.rotation.y = (-i * Math.PI) / 2;
      part(group, 0, 112, 0, length + 8, 224, 8, wall);
      part(group, 0, 5, 4.5, length, 10, 2, '#c9ac8b');
      part(group, 0, 224, 0, length + 8, 2, 8, '#e1d1b9');
      sides.push(group);
      shell.add(group);
    }
    const radius = Math.max(w, d, 300);
    sun.position.set(w / 2 - radius * 0.55, radius * 1.9, d / 2 + radius * 0.78);
    sun.target.position.set(w / 2, 0, d / 2);
    Object.assign(sun.shadow.camera, {
      left: -radius,
      right: radius,
      top: radius,
      bottom: -radius,
      far: radius * 5,
    });
    sun.shadow.camera.updateProjectionMatrix();
  }
  const eye = new T.PerspectiveCamera(72, 1, 1, 10000);
  const ceiling = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: 0xf6f2eb }));
  ceiling.rotation.x = Math.PI / 2;
  scene.add(ceiling);
  let spot: ReturnType<typeof standingPoint>;
  let yaw = 0, pitch = -.3, station: Station = 0;
  function stand(index: Station) {
    station = index;
    spot = standingPoint(state.design, index);
    yaw = spot?.yaw ?? 0;
    pitch = -.3;
    eye.fov = 72;
    return !!spot;
  }
  function look(horizontal: number, vertical: number) {
    yaw += horizontal;
    pitch = T.MathUtils.clamp(pitch + vertical, -1.48, 1.48);
    paint();
  }
  function paint() {
    if (!canvas.clientWidth || canvas.hidden) return;
    const { w, h } = state.design.room;
    const aspect = canvas.clientWidth / canvas.clientHeight;
    ceiling.visible = !!spot;
    if (spot) {
      ceiling.position.set(w / 2, 224, h / 2);
      ceiling.scale.set(w, h, 1);
      sides.forEach(side => side.visible = true);
      eye.aspect = aspect;
      eye.position.set(spot.x, 155, spot.z);
      eye.lookAt(spot.x + Math.sin(yaw), 155 + Math.tan(pitch), spot.z + Math.cos(yaw));
      eye.updateProjectionMatrix();
      compass.point(spot.x, spot.z, yaw);
      renderer.render(scene, eye);
      return;
    }
    const x = Math.sin(azimuth),
      z = Math.cos(azimuth),
      r = Math.hypot(w, h, 240);
    const vertical = (Math.abs(w * x) + Math.abs(h * z)) * Math.sin(elevation) + 236 * Math.cos(elevation);
    const horizontal = Math.abs(w * z) + Math.abs(h * x);
    const ext = (Math.max(vertical, horizontal / aspect) * 0.558) / zoom;
    Object.assign(camera, {
      left: -ext * aspect,
      right: ext * aspect,
      top: ext,
      bottom: -ext,
      near: 1,
      far: r * 6,
    });
    camera.position.set(
      w / 2 + 3 * r * x * Math.cos(elevation),
      105 + 3 * r * Math.sin(elevation),
      h / 2 + 3 * r * z * Math.cos(elevation),
    );
    camera.lookAt(w / 2, 105, h / 2);
    camera.updateProjectionMatrix();
    sides.forEach((s, i) => (s.visible = [z, -x, -z, x][i] > 0.025));
    renderer.render(scene, camera);
  }
  let cabinetAngle = 0;
  function swing() {
    const all = state.design.items.filter(item=>item.type==='wardrobe');
    const active = all.find(i=>i.id===state.selectedId) ?? all[0];
    if (!active) return null;
    const space = cabinetSpace(state.design,active);
    const angle = space ? Math.min(cabinetAngle,Math.asin(Math.min(1,space.free/space.leaf))) : 0;
    for (const item of all) {
      objects.get(item.id)?.root.traverse(node=>{
        if (node.name==='cabinet-hinge') node.rotation.y = item===active ? -angle : 0;
      });
    }
    return space && {...space,angle};
  }
  function update() {
    if (canvas.hidden) return;
    if (spot) compass.update(state.design);
    const { room, items } = state.design;
    const spec = room.w + ':' + room.h;
    if (shape !== spec) {
      envelope(room.w, room.h);
      shape = spec;
    }
    for (const [id, entry] of objects) {
      const it = items.find((i) => i.id === id);
      if (!it || entry.key !== modelKey(it)) {
        const rim = entry.root.getObjectByName('selection') as T.Mesh;
        (rim.material as T.Material).dispose();
        clean(entry.root);
        scene.remove(entry.root);
        objects.delete(id);
      }
    }
    for (const it of items) {
      if (!objects.has(it.id)) {
        const root = furniture(it);
        objects.set(it.id, { root, key: modelKey(it) });
        scene.add(root);
      }
      const { root } = objects.get(it.id)!;
      root.position.set(it.x + it.w / 2, 0, it.y + it.h / 2);
      const rotation = it.type === 'door' ? doorRotation(it, state.design.room) : it.rotation;
      root.rotation.y = (-rotation * Math.PI) / 180;
      root.getObjectByName('selection')!.visible = !spot && state.selectedId === it.id;
    }
    if (cabinetAngle) swing();
    paint();
  }
  function modelKey(it: FurnitureItem) {
    return [it.type, it.w, it.h, it.type === 'wardrobe' && it.x > state.design.room.w / 2].join(':');
  }
  function resize() {
    if (canvas.clientWidth && !canvas.hidden)
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    update();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const ray = new T.Raycaster(),
    ground = new T.Plane(new T.Vector3(0, 1, 0), 0);
  function point(e: PointerEvent) {
    const b = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2((2 * (e.clientX - b.left)) / b.width - 1, 1 - (2 * (e.clientY - b.top)) / b.height),
      camera,
    );
    return ray.ray.intersectPlane(ground, new T.Vector3());
  }
  let drag:
    { pointer: number; x: number; y: number; item?: FurnitureItem; dx: number; dz: number } | undefined;
  canvas.onpointerdown = (e) => {
    if (drag || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    if (spot) {
      drag = { pointer: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dz: 0 };
      return;
    }
    const p = point(e);
    let hit: T.Object3D | undefined = ray.intersectObjects(
      [...objects.values()].map((o) => o.root),
      true,
    )[0]?.object;
    while (hit && !hit.userData.furniture) hit = hit.parent ?? undefined;
    const item = state.design.items.find((it) => it.id === hit?.userData.furniture);
    state.selectedId = item?.id ?? null;
    drag = {
      pointer: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      item,
      dx: (p?.x ?? 0) - (item?.x ?? 0),
      dz: (p?.z ?? 0) - (item?.y ?? 0),
    };
    refresh();
  };
  canvas.onpointermove = (e) => {
    if (!drag || drag.pointer !== e.pointerId) return;
    if (spot) {
      look((e.clientX - drag.x) * .006, (e.clientY - drag.y) * .005);
      drag.x = e.clientX;
      drag.y = e.clientY;
      return;
    }
    const item = drag.item;
    if (item) {
      const p = point(e);
      if (!p) return;
      const box = footprint(item),
        offX = box.x - item.x,
        offY = box.y - item.y;
      item.x = Math.max(0, Math.min(state.design.room.w - box.w, Math.round(p.x - drag.dx + offX))) - offX;
      item.y = Math.max(0, Math.min(state.design.room.h - box.h, Math.round(p.z - drag.dz + offY))) - offY;
      refresh();
    } else {
      azimuth -= (e.clientX - drag.x) * 0.012;
      elevation = T.MathUtils.clamp(elevation + (e.clientY - drag.y) * 0.009, 0.27, 1.52);
      drag.x = e.clientX;
      drag.y = e.clientY;
      paint();
    }
  };
  canvas.onlostpointercapture = () => {
    drag = undefined;
  };
  resize();
  return {
    resize,
    update,
    look,
    cabinet(degrees: number) {
      cabinetAngle = degrees*Math.PI/180;
      const result=swing();
      paint();
      return result;
    },
    viewpoint(): Viewpoint | undefined {
      if (spot) return { x: spot.x, z: spot.z, yaw, pitch, fov: eye.fov };
    },
    restoreView(view: Viewpoint) {
      if (!spot) return false;
      const { x, z } = view;
      const { room, items } = state.design;
      // Ignore a stale or obstructed camera while keeping the usable room.
      if (items.some(item => {
        if (item.type === 'window' || item.type === 'door') return false;
        const box = footprint(item);
        return x > box.x - 1 && x < box.x + box.w + 1 && z > box.y - 1 && z < box.y + box.h + 1;
      })) return false;
      station = { left: x / room.w, top: z / room.h };
      spot = { x, z, yaw: view.yaw };
      yaw = view.yaw;
      pitch = view.pitch;
      eye.fov = view.fov;
      paint();
      return true;
    },
    walkTo(point: WalkPoint, target: WalkPoint) {
      if (!spot) return;
      yaw = Math.atan2(target.x - point.x, target.z - point.z);
      spot = { ...point, yaw };
      paint();
    },
    interior(index: Station) {
      drag = undefined;
      if (typeof index === 'number' && index < 0) spot = undefined;
      else stand(index);
      update();
      return !!spot;
    },
    // Re-evaluate the viewpoint when switching layouts or changing furniture.
    validatePosition() {
      if (!spot) return false;
      const next = standingPoint(state.design, station);
      if (!next || next.x !== spot.x || next.z !== spot.z) stand(station);
      return !!spot;
    },
    setFinish(index: number) {
      finish = index;
      materials.forEach((material, tone) => material.color.set(surface(tone)));
      paint();
    },
    command(action: string) {
      if (spot) {
        if (action === 'reset') stand(station);
        if (action === 'left') yaw += Math.PI / 6;
        if (action === 'right') yaw -= Math.PI / 6;
        if (action === 'in') eye.fov = Math.max(40, eye.fov - 8);
        if (action === 'out') eye.fov = Math.min(96, eye.fov + 8);
        paint();
        return;
      }
      if (action === 'left') azimuth -= Math.PI / 6;
      if (action === 'right') azimuth += Math.PI / 6;
      if (action === 'in') zoom = Math.min(2, zoom * 1.18);
      if (action === 'out') zoom = Math.max(0.65, zoom / 1.18);
      if (action === 'reset') {
        azimuth = initialAngle;
        elevation = 0.73;
        zoom = 1;
      }
      paint();
    },
  };
}
