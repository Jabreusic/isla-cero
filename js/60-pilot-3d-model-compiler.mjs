import * as THREE from '../vendor/three/package/build/three.module.js';

const MAX_CACHED_GEOMETRIES = 512;
const geometryCache = new Map();
const compiledMaterials = new Map();
let cacheHits = 0;
let cacheMisses = 0;
let sourceMeshesCompiled = 0;
let batchesCompiled = 0;

function colorKey(color) {
  return [color.r, color.g, color.b].map(value => value.toFixed(6)).join(',');
}

function styleKey(material, mesh) {
  return [
    material.type, material.side, material.specular && colorKey(material.specular),
    material.shininess, material.flatShading, material.wireframe, material.toneMapped,
    material.fog, material.depthTest, material.depthWrite,
    material.userData && material.userData.buildingSurface || '',
    mesh.renderOrder, mesh.layers.mask, mesh.castShadow, mesh.receiveShadow
  ].join('|');
}

function materialCompatible(material) {
  return material && material.isMeshPhongMaterial && material.color
    && !material.map && !material.alphaMap && !material.transparent
    && material.opacity === 1 && !material.alphaTest && !material.vertexColors;
}

function makeMergedMaterial(source) {
  const bldSurface = source.userData && source.userData.buildingSurface || '';
  const key = [
    source.type, source.side, source.specular && colorKey(source.specular),
    source.shininess, source.flatShading, source.wireframe, source.toneMapped,
    source.fog, source.depthTest, source.depthWrite, bldSurface
  ].join('|');
  if (!compiledMaterials.has(key)) {
    const merged = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      vertexColors: true,
      specular: source.specular,
      shininess: source.shininess,
      side: source.side,
      flatShading: source.flatShading,
      wireframe: source.wireframe,
      toneMapped: source.toneMapped,
      fog: source.fog,
      depthTest: source.depthTest,
      depthWrite: source.depthWrite
    });
    if (bldSurface && typeof source.userData.applyBuildingShader === 'function') {
      merged.userData.buildingSurface = bldSurface;
      merged.userData.applyBuildingShader = source.userData.applyBuildingShader;
      merged.onBeforeCompile = source.userData.applyBuildingShader;
      merged.customProgramCacheKey = () => `isla-building-3d-${bldSurface}-v1`;
    }
    compiledMaterials.set(key, merged);
  }
  return compiledMaterials.get(key);
}

function transformKey(matrix) {
  return matrix.elements.map(value => value.toFixed(6)).join(',');
}

function geometryByteLength(geometry) {
  let bytes = 0;
  for (const attribute of Object.values(geometry.attributes)) {
    bytes += attribute.array.byteLength;
  }
  if (geometry.index) bytes += geometry.index.array.byteLength;
  return bytes;
}

function trimCache() {
  if (geometryCache.size <= MAX_CACHED_GEOMETRIES) return;
  for (const [key, entry] of geometryCache) {
    if (entry.references !== 0) continue;
    geometryCache.delete(key);
    entry.geometry.dispose();
    if (geometryCache.size <= MAX_CACHED_GEOMETRIES) break;
  }
}

function acquireGeometry(key, build) {
  let entry = geometryCache.get(key);
  if (entry) {
    cacheHits++;
    entry.references++;
    geometryCache.delete(key);
    geometryCache.set(key, entry);
    return entry;
  }
  const geometry = build();
  if (!geometry) return null;
  entry = { geometry, references: 1, bytes: geometryByteLength(geometry) };
  geometryCache.set(key, entry);
  cacheMisses++;
  trimCache();
  return entry;
}

function releaseGeometry(key) {
  const entry = geometryCache.get(key);
  if (!entry || entry.references === 0) return;
  entry.references--;
  trimCache();
}

const _scratchNormalMatrix = new THREE.Matrix3();
const _scratchPoint = new THREE.Vector3();
const _scratchDirection = new THREE.Vector3();
const _scratchRootInverse = new THREE.Matrix4();

function countRecordVertices(record) {
  const geometry = record.mesh.geometry;
  const position = geometry.getAttribute('position');
  const index = geometry.getIndex();
  const start = Math.max(0, record.group.start);
  const end = Math.min(record.group.start + record.group.count, index ? index.count : position.count);
  const triangles = Math.floor(Math.max(0, end - start) / 3);
  return triangles * 3;
}

function buildGeometry(records) {
  let totalVertices = 0;
  for (let i = 0; i < records.length; i++) {
    totalVertices += countRecordVertices(records[i]);
  }
  if (!totalVertices) return null;

  const positions = new Float32Array(totalVertices * 3);
  const normals = new Float32Array(totalVertices * 3);
  const colors = new Float32Array(totalVertices * 3);
  let writeOffset = 0;

  for (let r = 0; r < records.length; r++) {
    const { mesh, group, material, matrix } = records[r];
    const geometry = mesh.geometry;
    const position = geometry.getAttribute('position');
    const normal = geometry.getAttribute('normal');
    const index = geometry.getIndex();
    const start = Math.max(0, group.start);
    const end = Math.min(group.start + group.count, index ? index.count : position.count);
    _scratchNormalMatrix.getNormalMatrix(matrix);
    const color = material.color;
    const cr = color.r;
    const cg = color.g;
    const cb = color.b;
    for (let offset = start; offset + 2 < end; offset += 3) {
      for (let vertex = 0; vertex < 3; vertex++) {
        const sourceIndex = index ? index.getX(offset + vertex) : offset + vertex;
        _scratchPoint.fromBufferAttribute(position, sourceIndex).applyMatrix4(matrix);
        _scratchDirection.fromBufferAttribute(normal, sourceIndex).applyNormalMatrix(_scratchNormalMatrix);
        positions[writeOffset] = _scratchPoint.x;
        positions[writeOffset + 1] = _scratchPoint.y;
        positions[writeOffset + 2] = _scratchPoint.z;
        normals[writeOffset] = _scratchDirection.x;
        normals[writeOffset + 1] = _scratchDirection.y;
        normals[writeOffset + 2] = _scratchDirection.z;
        colors[writeOffset] = cr;
        colors[writeOffset + 1] = cg;
        colors[writeOffset + 2] = cb;
        writeOffset += 3;
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.computeBoundingSphere();
  return geometry;
}

export function compileStaticMeshes(root, exclude = () => false, facade = false) {
  root.updateMatrixWorld(true);
  _scratchRootInverse.copy(root.matrixWorld).invert();
  const rootInverse = _scratchRootInverse;
  const batches = new Map();
  const sourceMeshes = new Set();
  const transforms = new WeakMap();

  root.traverse(mesh => {
    if (!mesh.isMesh || mesh.isInstancedMesh || mesh.isSkinnedMesh || !mesh.visible
      || mesh.morphTargetInfluences || Object.hasOwn(mesh, 'onBeforeRender') || exclude(mesh)) return;
    const position = mesh.geometry && mesh.geometry.getAttribute('position');
    const normal = mesh.geometry && mesh.geometry.getAttribute('normal');
    if (!position || !normal || mesh.geometry.getAttribute('color')) return;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    if (!materials.length || materials.some(material => !materialCompatible(material))) return;
    if (!transforms.has(mesh)) {
      transforms.set(mesh, new THREE.Matrix4().multiplyMatrices(rootInverse, mesh.matrixWorld));
    }
    const matrix = transforms.get(mesh);
    // Three draws the entire geometry when the mesh has a single material.
    const groups = Array.isArray(mesh.material) && mesh.geometry.groups.length ? mesh.geometry.groups : [{
      start: 0,
      count: mesh.geometry.getIndex() ? mesh.geometry.getIndex().count : position.count,
      materialIndex: 0
    }];
    const data = mesh.userData;
    const side = facade && (data.exteriorShellSide || (data.exteriorRoof ? 'roof' : data.exteriorFacadeSide));
    const transform = transformKey(matrix);
    for (const group of groups) {
      const material = materials[group.materialIndex];
      if (!material) continue;
      const key = `${side || ''}|${styleKey(material, mesh)}`;
      let batch = batches.get(key);
      if (!batch) {
        batch = { records: [], style: material, side, renderOrder: mesh.renderOrder, signature: [] };
        batches.set(key, batch);
      }
      batch.records.push({ mesh, group, material, matrix });
      batch.signature.push([
        mesh.geometry.uuid, group.start, group.count, group.materialIndex,
        colorKey(material.color), transform
      ].join(':'));
      sourceMeshes.add(mesh);
    }
  });

  const compiled = [];
  for (const batch of batches.values()) {
    const key = `${batch.renderOrder}|${styleKey(batch.style, batch.records[0].mesh)}|${batch.signature.join(';')}`;
    const entry = acquireGeometry(key, () => buildGeometry(batch.records));
    if (!entry) continue;
    const compiledMesh = new THREE.Mesh(entry.geometry, makeMergedMaterial(batch.style));
    compiledMesh.renderOrder = batch.renderOrder;
    compiledMesh.layers.mask = batch.records[0].mesh.layers.mask;
    compiledMesh.castShadow = batch.records[0].mesh.castShadow;
    compiledMesh.receiveShadow = batch.records[0].mesh.receiveShadow;
    compiledMesh.userData.modelCompilerCacheKey = key;
    if (batch.side === 'roof') compiledMesh.userData.exteriorRoof = true;
    else if (batch.side) compiledMesh.userData.exteriorShellSide = batch.side;
    root.add(compiledMesh);
    compiled.push(compiledMesh);
    batchesCompiled++;
  }

  for (const mesh of sourceMeshes) mesh.parent.remove(mesh);
  sourceMeshesCompiled += sourceMeshes.size;
  trimCache();
  return { sourceMeshCount: sourceMeshes.size, batchCount: compiled.length };
}

export function releaseCompiledMeshes(root) {
  root.traverse(object => {
    const key = object.userData && object.userData.modelCompilerCacheKey;
    if (key) releaseGeometry(key);
  });
}

export function getModelCompilerStats() {
  let cachedBytes = 0;
  let activeReferences = 0;
  for (const entry of geometryCache.values()) {
    cachedBytes += entry.bytes;
    activeReferences += entry.references;
  }
  return {
    cachedGeometries: geometryCache.size,
    cachedBytes,
    activeReferences,
    cacheHits,
    cacheMisses,
    sourceMeshesCompiled,
    batchesCompiled
  };
}
