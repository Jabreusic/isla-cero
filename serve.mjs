import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  ".gif": "image/gif",
  ".webp": "image/webp",
  '.svg': 'image/svg+xml',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
};

const savePath = path.join(dir, 'js', '36-model-editor-data.js');
const maxSaveBytes = 1024 * 1024;
const allowedFaces = ['front', 'back', 'left', 'right', 'top', 'bottom'];

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function hasOnlyKeys(value, allowed) {
  return Object.keys(value).every(key => allowed.includes(key));
}

function validVector(value, positive) {
  return isRecord(value)
    && hasOnlyKeys(value, ['x', 'y', 'z'])
    && ['x', 'y', 'z'].every(axis => Number.isFinite(value[axis])
      && (positive ? value[axis] > 0 && value[axis] <= 100 : Math.abs(value[axis]) <= 100));
}

function validFaceColor(value) {
  if (typeof value !== 'string') return false;
  if (/^(#[0-9a-f]{6}|@body(?:-dark|-light)?)$/i.test(value)) return true;
  const rgba = /^rgba\((\d{1,3}),(\d{1,3}),(\d{1,3}),(0|1|0?\.\d+)\)$/i.exec(value);
  return !!rgba && rgba.slice(1, 4).every(channel => Number(channel) <= 255)
    && Number(rgba[4]) <= 1;
}

function validCharacter(value) {
  const outfits = ['casual', 'hoodie', 'guayabera', 'denim', 'sport', 'tank', 'apron', 'overalls', 'chain', 'vest', 'suit', 'press', 'hivis', 'hawaii', 'police', 'captain', 'doctor', 'dress'];
  return isRecord(value)
    && hasOnlyKeys(value, ['name', 'shirt', 'look', 'body'])
    && typeof value.name === 'string' && value.name.length <= 60
    && typeof value.shirt === 'string' && /^#[0-9a-f]{6}$/i.test(value.shirt)
    && isRecord(value.look) && hasOnlyKeys(value.look, ['hs', 'hc', 'bd', 'sk', 'pt', 'sh', 'ot', 'ac', 'cc'])
    && ['bald', 'short', 'afro', 'mohawk', 'bun', 'long', 'braids', 'cap', 'ponytail'].includes(value.look.hs)
    && typeof value.look.hc === 'string' && /^#[0-9a-f]{6}$/i.test(value.look.hc)
    && ['none', 'stubble', 'full', 'goatee', 'mustache', 'long'].includes(value.look.bd)
    && ['sk', 'pt', 'sh', 'cc'].every(key => typeof value.look[key] === 'string' && /^#[0-9a-f]{6}$/i.test(value.look[key]))
    && outfits.includes(value.look.ot)
    && ['none', 'glasses', 'shades', 'hoops'].includes(value.look.ac)
    && isRecord(value.body) && hasOnlyKeys(value.body, ['width', 'height'])
    && ['width', 'height'].every(axis => Number.isFinite(value.body[axis]) && value.body[axis] >= .65 && value.body[axis] <= 1.45);
}

function validateModelData(data) {
  if (!isRecord(data) || !hasOnlyKeys(data, ['version', 'models', 'characters']) || data.version !== 1 || !isRecord(data.models)) {
    return 'Formato raíz inválido.';
  }
  const keys = Object.keys(data.models);
  if (keys.length > 500) return 'Demasiados modelos.';
  for (const key of keys) {
    if (!/^(vehicle|building|furniture|prop|landmark|sanitation):[a-z0-9_-]{1,48}$/i.test(key)) return `Clave de modelo inválida: ${key}`;
    const model = data.models[key];
    if (!isRecord(model) || !hasOnlyKeys(model, ['bounds', 'parts', 'colliders', 'hoverHeight', 'pilotOnly', 'keepProportions'])
      || ['pilotOnly', 'keepProportions'].some(k => model[k] !== undefined && typeof model[k] !== 'boolean')
      || !validVector(model.bounds, true) || !Array.isArray(model.parts) || !Array.isArray(model.colliders)
      || (model.hoverHeight !== undefined && (!Number.isFinite(model.hoverHeight) || model.hoverHeight < 0 || model.hoverHeight > 2))
      || model.parts.length < 1 || model.parts.length > 128 || model.colliders.length < 1 || model.colliders.length > 64) {
      return `Modelo inválido: ${key}`;
    }
    for (const [kind, shapes] of [['parts', model.parts], ['colliders', model.colliders]]) {
      for (const shape of shapes) {
        if (!isRecord(shape) || !hasOnlyKeys(shape, kind === 'parts'
          ? ['id', 'name', 'position', 'size', 'faces', 'layer', 'shape', 'slope', 'segments', 'topRadius', 'tiltX', 'groundFloor']
          : ['id', 'name', 'position', 'size'])
          || (shape.groundFloor !== undefined && typeof shape.groundFloor !== 'boolean')
          || typeof shape.id !== 'string' || !/^[a-z0-9_-]{1,64}$/i.test(shape.id)
          || typeof shape.name !== 'string' || shape.name.length > 60
          || !validVector(shape.position, false) || !validVector(shape.size, true)
          || (kind === 'parts' && shape.layer !== undefined && (!Number.isInteger(shape.layer) || shape.layer < 0 || shape.layer > 10))
          || (kind === 'parts' && shape.shape !== undefined && !['wedge', 'cylinder', 'cone'].includes(shape.shape))
          || (kind === 'parts' && shape.slope !== undefined && (!Number.isFinite(shape.slope) || shape.slope < 0 || shape.slope > 1))
          || (kind === 'parts' && shape.segments !== undefined && (!Number.isInteger(shape.segments) || shape.segments < 6 || shape.segments > 16))
          || (kind === 'parts' && shape.topRadius !== undefined && (!Number.isFinite(shape.topRadius) || shape.topRadius <= 0 || shape.topRadius > .5))
          || (kind === 'parts' && shape.tiltX !== undefined && (!Number.isFinite(shape.tiltX) || Math.abs(shape.tiltX) > Math.PI))) {
          return `Pieza o colisionador inválido en ${key}.`;
        }
        if (kind === 'parts') {
          if (!isRecord(shape.faces) || !hasOnlyKeys(shape.faces, allowedFaces)
            || allowedFaces.some(face => !validFaceColor(shape.faces[face]))) {
            return `Colores de caras inválidos en ${key}.`;
          }
        }
      }
    }
  }
  const characters = data.characters === undefined ? {} : data.characters;
  if (!isRecord(characters) || Object.keys(characters).length > 500) return 'Catálogo de personajes inválido.';
  for (const [key, character] of Object.entries(characters)) {
    if (!/^\d{1,6}$/.test(key) || !validCharacter(character)) return `Apariencia de personaje inválida: ${key}`;
  }
  return '';
}

function jsonResponse(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

function handleSave(req, res, port) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    jsonResponse(res, 405, { error: 'Método no permitido.' });
    return;
  }
  const remoteAddress = req.socket.remoteAddress;
  const origin = req.headers.origin;
  const allowedOrigins = [`http://127.0.0.1:${port}`, `http://localhost:${port}`];
  if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(remoteAddress)
    || !allowedOrigins.includes(origin)) {
    jsonResponse(res, 403, { error: 'Guardado permitido solo desde el editor local.' });
    return;
  }
  if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
    jsonResponse(res, 415, { error: 'Se esperaba application/json.' });
    return;
  }

  let bytes = 0;
  let tooLarge = false;
  const chunks = [];
  req.on('data', chunk => {
    bytes += chunk.length;
    if (bytes > maxSaveBytes) {
      tooLarge = true;
      return;
    }
    chunks.push(chunk);
  });
  req.on('end', () => {
    if (tooLarge) {
      jsonResponse(res, 413, { error: 'El archivo supera el límite permitido.' });
      return;
    }
    let data;
    try {
      data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
      jsonResponse(res, 400, { error: 'JSON inválido.' });
      return;
    }
    const validationError = validateModelData(data);
    if (validationError) {
      jsonResponse(res, 400, { error: validationError });
      return;
    }
    const tempPath = `${savePath}.${process.pid}.tmp`;
    try {
      fs.writeFileSync(tempPath, `window.ISLA_MODEL_DATA = ${JSON.stringify(data, null, 2)};\n`, { flag: 'wx' });
      fs.renameSync(tempPath, savePath);
      jsonResponse(res, 200, { saved: true, models: Object.keys(data.models).length });
    } catch (error) {
      try {
        if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
      } catch {
        // Keep the original write error as the response.
      }
      jsonResponse(res, 500, { error: `No se pudo escribir el archivo fuente: ${error.message}` });
    }
  });
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  if (urlPath === '/__model-editor/save') {
    handleSave(req, res, port);
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    res.end('Method not allowed');
    return;
  }
  let rel;
  try {
    rel = decodeURIComponent(urlPath) === '/' ? 'index.html' : decodeURIComponent(urlPath).replace(/^\/+/, '');
  } catch {
    res.writeHead(400);
    res.end('Bad request');
    return;
  }
  const filePath = path.resolve(dir, rel);
  if ((filePath !== dir && !filePath.startsWith(`${dir}${path.sep}`))
    || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': types[ext] || 'application/octet-stream',
    ...(filePath === savePath ? { 'Cache-Control': 'no-store' }
      : urlPath.includes('?') && ['.js', '.css', '.mjs', '.png', '.svg', '.ogg', '.wav'].includes(ext)
        ? { 'Cache-Control': 'public, max-age=31536000, immutable' }
        : { 'Cache-Control': 'no-cache' })
  });
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  fs.createReadStream(filePath).pipe(res);
});

const port = Number(process.env.PORT) || 8090;
server.listen(port, '127.0.0.1', () => {
  console.log(`ISLA CERO disponible en http://127.0.0.1:${port}/`);
});
