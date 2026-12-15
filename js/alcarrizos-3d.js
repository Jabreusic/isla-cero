import * as THREE from '../vendor/three/package/build/three.module.js';
import {clipSegment, buildingSpec} from './alcarrizos-geometry.js';
import {NPCS} from './alcarrizos-world.js';
import {ZONE_COLORS} from './alcarrizos-territory.js';

export function createAlcarrizos3D(canvas, manifest) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias:false, powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.setClearColor('#a8c4c2');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#a8c4c2');
  scene.fog = new THREE.Fog('#a8c4c2', 100, 215);
  const camera = new THREE.PerspectiveCamera(68, innerWidth / Math.max(1, innerHeight), 0.15, 240);
  scene.add(new THREE.HemisphereLight('#e7f4ef', '#596745', 2.2));
  const sun = new THREE.DirectionalLight('#fff0ca', 2.4);
  sun.position.set(-30, 60, -20);
  scene.add(sun);
  const materials = new Map();
  const lineMaterials = new Map();
  const mat = (color, unlit = false) => {
    const key = `${unlit}:${color}`;
    if (!materials.has(key)) materials.set(key, unlit
      ? new THREE.MeshBasicMaterial({color, side:THREE.DoubleSide})
      : new THREE.MeshLambertMaterial({color, side:THREE.DoubleSide}));
    return materials.get(key);
  };
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const treeTrunk = new THREE.CylinderGeometry(0.16, 0.22, 2.1, 5);
  const treeCrown = new THREE.IcosahedronGeometry(1.1, 0);
  const groups = new Map();
  let cameraDistance = 1;
  let zoningVisible = false;

  function addBox(parent, x, y, z, w, h, d, color) {
    const mesh = new THREE.Mesh(boxGeo, mat(color));
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    parent.add(mesh);
    return mesh;
  }
  function addRoads(group, cell, data) {
    const buffers = new Map();
    const x0 = cell.x * manifest.sectorSize, z0 = cell.y * manifest.sectorSize;
    const x1 = Math.min(manifest.width, x0 + manifest.sectorSize);
    const z1 = Math.min(manifest.height, z0 + manifest.sectorSize);
    for (const road of data.roads) {
      const color = ['motorway','trunk'].includes(road.highway) ? '#b98b62'
        : ['primary','secondary'].includes(road.highway) ? '#858d8a' : '#747c79';
      if (!buffers.has(color)) buffers.set(color, []);
      const vertices = buffers.get(color);
      for (let i = 1; i < road.pts.length; i++) {
        const a = road.pts[i - 1], b = road.pts[i];
        const clipped = clipSegment(a[0], a[1], b[0], b[1], x0, z0, x1, z1);
        if (!clipped) continue;
        const [ax, az, bx, bz] = clipped;
        const length = Math.hypot(bx - ax, bz - az);
        if (length < 0.05) continue;
        const half = Math.max(2, road.w / 2), nx = -(bz - az) / length * half, nz = (bx - ax) / length * half;
        vertices.push(
          ax + nx, 0.035, az + nz, bx + nx, 0.035, bz + nz, bx - nx, 0.035, bz - nz,
          ax + nx, 0.035, az + nz, bx - nx, 0.035, bz - nz, ax - nx, 0.035, az - nz
        );
      }
    }
    for (const [color, vertices] of buffers) {
      if (!vertices.length) continue;
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
      geometry.computeVertexNormals();
      group.add(new THREE.Mesh(geometry, mat(color, true)));
      group.userData.disposable.push(geometry);
    }
  }
  function addBuildings(group, cell, data) {
    for (const building of data.buildings) {
      if (!building.pts || building.pts.length < 4) continue;
      const spec = buildingSpec(building);
      if (Math.floor(spec.x / manifest.sectorSize) !== cell.x || Math.floor(spec.y / manifest.sectorSize) !== cell.y) continue;
      try {
        const shape = new THREE.Shape();
        shape.moveTo(building.pts[0][0], -building.pts[0][1]);
        for (let i = 1; i < building.pts.length; i++) shape.lineTo(building.pts[i][0], -building.pts[i][1]);
        const geometry = new THREE.ExtrudeGeometry(shape, {depth:spec.height, bevelEnabled:false, curveSegments:1, steps:1});
        geometry.rotateX(-Math.PI / 2);
        const mesh = new THREE.Mesh(geometry, [mat(spec.roof), mat(spec.wall)]);
        mesh.frustumCulled = true;
        group.add(mesh);
        group.userData.disposable.push(geometry);
      } catch (_) { /* OSM puede contener un polígono defectuoso. */ }
    }
  }
  function addTrees(group, cell, data) {
    const placements = [];
    const x0 = cell.x * manifest.sectorSize, z0 = cell.y * manifest.sectorSize;
    const x1 = x0 + manifest.sectorSize, z1 = z0 + manifest.sectorSize;
    for (let i = 0; i < data.roads.length && placements.length < 30; i += 7) {
      const road = data.roads[i];
      if (road.pts.length < 2 || ['motorway','trunk'].includes(road.highway)) continue;
      const a = road.pts[0], b = road.pts[1];
      const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz);
      if (length < 2) continue;
      const sign = i % 2 ? 1 : -1, offset = (road.w / 2 + 5) * sign;
      const x = (a[0] + b[0]) / 2 - dz / length * offset;
      const z = (a[1] + b[1]) / 2 + dx / length * offset;
      if (x < x0 + 4 || x > x1 - 4 || z < z0 + 4 || z > z1 - 4) continue;
      if (data.buildings.some(bld => {
        const p = bld.pts;
        return p.some(pt => Math.hypot(pt[0] - x, pt[1] - z) < 5);
      })) continue;
      placements.push([x, z]);
    }
    if (!placements.length) return;
    const trunks = new THREE.InstancedMesh(treeTrunk, mat('#66503a'), placements.length);
    const crowns = new THREE.InstancedMesh(treeCrown, mat('#447e53'), placements.length);
    const dummy = new THREE.Object3D();
    placements.forEach(([x,z], i) => {
      dummy.position.set(x, 1.05, z); dummy.updateMatrix(); trunks.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 2.5, z); dummy.updateMatrix(); crowns.setMatrixAt(i, dummy.matrix);
    });
    group.add(trunks, crowns);
  }
  function addParcels(group, data) {
    const overlay = new THREE.Group();
    const buffers = new Map();
    for (const parcel of data.parcels || []) {
      if (!buffers.has(parcel.zoning)) buffers.set(parcel.zoning, []);
      const vertices = buffers.get(parcel.zoning);
      for (let i = 1; i < parcel.pts.length; i++) {
        const a = parcel.pts[i - 1], b = parcel.pts[i];
        vertices.push(a[0], .11, a[1], b[0], .11, b[1]);
      }
    }
    for (const [zone, vertices] of buffers) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
      if (!lineMaterials.has(zone)) lineMaterials.set(zone, new THREE.LineBasicMaterial({color:ZONE_COLORS[zone] || ZONE_COLORS.sin_zona}));
      overlay.add(new THREE.LineSegments(geometry, lineMaterials.get(zone)));
      group.userData.disposable.push(geometry);
    }
    overlay.visible = zoningVisible;
    group.userData.parcelOverlay = overlay;
    group.add(overlay);
  }
  function addSector(cell, data) {
    const id = `${cell.x}_${cell.y}`;
    if (groups.has(id)) return;
    const group = new THREE.Group();
    group.userData.disposable = [];
    const size = manifest.sectorSize;
    addBox(group, cell.x * size + size / 2, -0.09, cell.y * size + size / 2, size, 0.16, size, '#677b56');
    addRoads(group, cell, data);
    addParcels(group, data);
    addBuildings(group, cell, data);
    addTrees(group, cell, data);
    groups.set(id, group);
    scene.add(group);
  }
  function trim(center) {
    for (const [id, group] of groups) {
      const [x, y] = id.split('_').map(Number);
      if (Math.abs(x - center.x) <= 1 && Math.abs(y - center.y) <= 1) continue;
      scene.remove(group);
      for (const geometry of group.userData.disposable) geometry.dispose();
      groups.delete(id);
    }
  }
  function character(color, label) {
    const surface = document.createElement('canvas');
    surface.width = 96; surface.height = 128;
    const c = surface.getContext('2d');
    c.fillStyle = '#28272a'; c.fillRect(29, 78, 14, 41); c.fillRect(53, 78, 14, 41);
    c.fillStyle = color; c.fillRect(24, 42, 48, 44);
    c.fillStyle = '#b97954'; c.fillRect(6, 47, 16, 35); c.fillRect(74, 47, 16, 35);
    c.fillStyle = '#bc815c'; c.beginPath(); c.arc(48, 29, 19, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#29201c'; c.beginPath(); c.arc(48, 19, 19, Math.PI, Math.PI * 2); c.fill();
    c.fillStyle = '#fff'; c.font = 'bold 13px system-ui'; c.textAlign = 'center'; c.fillText(label, 48, 126);
    const texture = new THREE.CanvasTexture(surface);
    texture.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({map:texture, transparent:true, alphaTest:0.04, depthWrite:false}));
    sprite.scale.set(2.6, 3.5, 1);
    scene.add(sprite);
    return sprite;
  }
  const playerCard = character('#e25b47', 'TÚ');
  const npcCards = new Map(NPCS.map(n => [n.id, character(n.color, n.name)]));
  const vehicle = new THREE.Group();
  addBox(vehicle, 0, 0.7, 0, 1.7, 0.8, 3.3, '#3b91a4');
  addBox(vehicle, 0, 1.25, -0.25, 1.45, 0.5, 1.5, '#b8d4dc');
  scene.add(vehicle);
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / Math.max(1, innerHeight);
    camera.updateProjectionMatrix();
  }
  function render(player, world, yaw, driving, now) {
    playerCard.visible = !driving;
    playerCard.position.set(player.x, 1.65 + Math.sin(now / 160) * 0.03, player.y);
    vehicle.visible = driving;
    vehicle.position.set(player.x, 0, player.y);
    vehicle.rotation.y = yaw;
    for (const def of NPCS) {
      const npc = world.npc[def.id], card = npcCards.get(def.id);
      card.visible = Math.hypot(npc.x - player.x, npc.y - player.y) < 105;
      if (card.visible) card.position.set(npc.x, 1.65, npc.y);
    }
    const back = (driving ? 16 : 11) * cameraDistance, height = (driving ? 8.5 : 6.4) * cameraDistance;
    camera.position.set(player.x - Math.sin(yaw) * back, height, player.y - Math.cos(yaw) * back);
    camera.lookAt(player.x + Math.sin(yaw) * 5, 1.2, player.y + Math.cos(yaw) * 5);
    renderer.render(scene, camera);
  }
  return {addSector, trim, resize, render,
    setZoningVisible(value){ zoningVisible = !!value; for (const group of groups.values()) group.userData.parcelOverlay.visible = zoningVisible; },
    zoom(factor){cameraDistance = Math.max(0.65, Math.min(1.8, cameraDistance * factor));},
    get loadedCount(){return groups.size;}};
}
