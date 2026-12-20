(() => {
  const $ = id => document.getElementById(id);
  const canvas = $('viewport');
  const ctx = canvas.getContext('2d');
  const family = $('family');
  const modelSelect = $('model');
  const shapeList = $('shapeList');
  const status = $('status');
  const catalogFrame = $('catalog');
  const data = window.ISLA_MODEL_DATA || { version: 1, models: {} };
  if (!data.characters) data.characters = {};
  const query = new URLSearchParams(window.location.search);
  const requestedFamily = query.get('family');
  const requestedModel = query.get('model');
  let requestedAppearance = null;
  if (query.has('appearance')) {
    try {
      requestedAppearance = JSON.parse(query.get('appearance'));
    } catch (error) {
      setStatus(`Apariencia del enlace inválida: ${error.message}`, true);
    }
  }
  let requestedAppearancePending = !!requestedAppearance;
  let catalog = {
    vehicle: ['car', 'truck', 'platanera', 'bus', 'moto', 'bici'],
    building: ['barrio', 'ciudad', 'puerto', 'playa'],
    furniture: ['bench', 'bed', 'counter', 'fridge', 'table'],
    prop: Array.from({ length: 15 }, (_, index) => String(index)),
    landmark: ['fountain', 'cont', 'crane', 'ship', 'yacht', 'watertower', 'hoop', 'billboard', 'kiosk', 'statue'],
    character: []
  };
  let samples = {};
  let currentKey = '';
  let currentModel = null;
  let selectedKind = 'part';
  let selectedIndex = 0;
  let yaw = -.62;
  let pitch = .42;
  let zoom = 1;
  let drag = null;
  let viewMode = 'native';
  let viewWidth = 0;
  let viewHeight = 0;
  let faceHitRegions = [];
  let currentCharacter = null;

  const faceNames = {
    front: 'FRENTE +Z',
    back: 'TRASERA -Z',
    left: 'LATERAL -X',
    right: 'LATERAL +X',
    top: 'SUPERIOR +Y',
    bottom: 'INFERIOR -Y'
  };

  function setStatus(message, error) {
    status.textContent = message;
    status.classList.toggle('error', !!error);
  }

  function deepCopy(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function modelKey() {
    return `${family.value}:${modelSelect.value}`;
  }

  function modelOrientation() {
    const facing = family.value === 'vehicle' ? $('modelFacing').value : 'z+';
    const [axis, direction] = facing;
    return { ax: axis, dir: direction === '+' ? 1 : -1 };
  }

  function orientPoint(x, z) {
    const orientation = modelOrientation();
    if (orientation.ax === 'x') return { x: z * orientation.dir, z: -x * orientation.dir };
    return { x, z: z * orientation.dir };
  }

  function faceWorldDirection(face) {
    const normals = {
      front: [0, 1], back: [0, -1], left: [-1, 0],
      right: [1, 0], top: [0, 0], bottom: [0, 0]
    };
    const [x, z] = normals[face] || [0, 0];
    if (face === 'top' || face === 'bottom') return face === 'top' ? '+Y' : '-Y';
    const world = orientPoint(x, z);
    if (Math.abs(world.x) > Math.abs(world.z)) return world.x > 0 ? '+X' : '-X';
    return world.z > 0 ? '+Z' : '-Z';
  }

  function updateViewControls() {
    const heading = $('modelFacing');
    const characterMode = family.value === 'character';
    heading.disabled = family.value !== 'vehicle' || characterMode;
    $('previewMode').disabled = characterMode;
    $('showColliders').disabled = characterMode || viewMode === 'native';
    $('showFaceLabels').disabled = characterMode || viewMode === 'native';
    $('geometryControls').querySelectorAll('input, select, button').forEach(control => {
      control.disabled = characterMode || viewMode === 'native';
    });
    $('viewHint').textContent = characterMode
      ? 'Sprite articulado original del juego · cambia pose y orientación desde el inspector'
      : viewMode === 'native'
      ? 'Dibujo original del juego · vista de referencia no editable'
      : viewMode === 'game'
      ? 'Geometría personalizada en perspectiva del juego · clic en una cara para inspeccionarla'
      : 'Arrastra para orbitar · rueda para zoom · clic en una cara para seleccionarla';
    if (!characterMode) {
      updateFaceInfo();
      if (currentModel) fillShapeFields();
    }
  }

  function updateEditorMode() {
    const characterMode = family.value === 'character';
    $('characterControls').hidden = !characterMode;
    $('geometryControls').hidden = characterMode;
    $('geometryPreviewTools').hidden = characterMode;
    $('editorWarning').hidden = characterMode;
    $('editorTitle').textContent = characterMode ? 'Editor de personajes' : 'Editor visual 3D';
    document.title = `ISLA CERO · ${characterMode ? 'Editor de personajes' : 'Editor 3D'}`;
    canvas.setAttribute('aria-label', characterMode ? 'Previsualización del sprite articulado del personaje' : 'Vista tridimensional editable');
    $('editorSubtitle').textContent = characterMode
      ? 'Apariencia, proporciones y poses con el sprite articulado original del juego'
      : 'Geometría por piezas, caras y colisionadores · cambios guardados como fuente del juego';
    $('newModel').textContent = characterMode ? 'Reiniciar apariencia' : 'Crear plantilla';
    $('save').textContent = characterMode ? 'Guardar apariencia' : 'Guardar en código fuente';
    $('export').textContent = characterMode ? 'Exportar apariencia' : 'Exportar JSON';
    updateViewControls();
  }

  function updateFaceInfo() {
    const face = $('faceName').value;
    const worldDirection = faceWorldDirection(face);
    $('faceInfo').textContent = `${faceNames[face]} local · en juego mira hacia ${worldDirection}.`;
  }

  function sampleFor(key) {
    return samples[key] || {};
  }

  function defaultModel(key) {
    const category = key.split(':')[0];
    const sample = sampleFor(key);
    let bounds;
    if (category === 'vehicle') {
      const length = sample.length || (key.endsWith(':moto') ? 1.9 : key.endsWith(':bici') ? 1.8 : key.endsWith(':bus') ? 7 : key.endsWith(':truck') ? 6 : 3.8);
      const width = sample.width || (key.endsWith(':moto') ? .65 : key.endsWith(':bici') ? .8 : key.endsWith(':truck') ? 2.1 : key.endsWith(':bus') ? 2.3 : 1.7);
      const height = sample.height || (key.endsWith(':bus') ? 2.9 : key.endsWith(':truck') ? 2.8 : key.endsWith(':moto') ? 1.25 : key.endsWith(':bici') ? 1.6 : 1.45);
      bounds = { x: width, y: height, z: length };
    } else {
      bounds = {
        x: sample.width || 2,
        y: sample.height || 1.6,
        z: sample.length || 1.6
      };
    }

    const color = sample.color && /^#[0-9a-f]{6}$/i.test(sample.color) ? sample.color : '#64748b';
    const makePart = (id, name, position, size, faceColors) => ({
      id,
      name,
      position,
      size,
      faces: faceColors
    });
    const solidFaces = value => ({
      front: value, back: value, left: value,
      right: value, top: value, bottom: value
    });
    let parts = [makePart('body', 'Cuerpo', { x: 0, y: bounds.y / 2, z: 0 }, { ...bounds }, solidFaces(color))];
    if (key === 'vehicle:bus') {
      const length = bounds.z;
      const width = bounds.x;
      const halfWidth = width / 2;
      const shade = (hex, amount) => {
        const value = parseInt(hex.slice(1), 16);
        const channel = shift => Math.max(0, Math.min(255, Math.round(((value >> shift) & 255) * amount)));
        return `#${[channel(16), channel(8), channel(0)].map(value => value.toString(16).padStart(2, '0')).join('')}`;
      };
      const panel = (id, name, position, size, faceColor, sideColor, topColor) => makePart(
        id,
        name,
        position,
        size,
        {
          front: faceColor, back: faceColor,
          left: sideColor, right: sideColor,
          top: topColor, bottom: shade(faceColor, .65)
        }
      );
      const busParts = [
        panel('body-lower', 'Carrocería', { x: 0, y: 1.65, z: 0 }, { x: width, y: 2.5, z: length }, color, shade(color, .82), shade(color, 1.12)),
        panel('roof', 'Techo', { x: 0, y: 3, z: 0 }, { x: width * .54, y: .2, z: 3 }, '#cbd5e1', '#94a3b8', '#f8fafc'),
        panel('underbody', 'Chasis', { x: 0, y: .32, z: 0 }, { x: width * .82, y: .24, z: length * .82 }, '#334155', '#1e293b', '#475569'),
        panel('front-windshield', 'Parabrisas', { x: 0, y: 2.05, z: length / 2 + .035 }, { x: width * .72, y: .78, z: .07 }, '#1e293b', '#334155', '#475569'),
        panel('rear-window', 'Ventana trasera', { x: 0, y: 2.02, z: -length / 2 - .025 }, { x: width * .65, y: .68, z: .06 }, '#1e293b', '#334155', '#475569'),
        panel('front-bumper', 'Parachoques delantero', { x: 0, y: .39, z: length / 2 + .035 }, { x: width * .9, y: .22, z: .11 }, '#444444', '#292929', '#666666'),
        panel('rear-bumper', 'Parachoques trasero', { x: 0, y: .39, z: -length / 2 - .035 }, { x: width * .9, y: .22, z: .11 }, '#444444', '#292929', '#666666')
      ];
      for (const side of [-1, 1]) {
        const sideName = side < 0 ? 'izquierdo' : 'derecho';
        for (let index = 0; index < 5; index++) {
          const start = -length * .38 + index * length * .15;
          busParts.push(panel(
            `window-${sideName}-${index + 1}`,
            `Ventana ${side < 0 ? 'izquierda' : 'derecha'} ${index + 1}`,
            { x: side * (halfWidth + .035), y: 1.95, z: start + length * .05 },
            { x: .07, y: .8, z: length * .1 },
            '#1e293b', '#0f172a', '#334155'
          ));
        }
        busParts.push(panel(
          `door-${sideName}`,
          `Puerta ${side < 0 ? 'izquierda' : 'derecha'}`,
          { x: side * (halfWidth + .045), y: .915, z: -length * .04 },
          { x: .08, y: .87, z: length * .16 },
          '#facc15', '#ca8a04', '#fde047'
        ));
        for (const axle of [-1, 1]) {
          busParts.push(panel(
            `wheel-${sideName}-${axle < 0 ? 'rear' : 'front'}`,
            `Rueda ${side < 0 ? 'izquierda' : 'derecha'} ${axle < 0 ? 'trasera' : 'delantera'}`,
            { x: side * (halfWidth + .04), y: .45, z: axle * (length / 2 - .85) },
            { x: .12, y: .9, z: .7 },
            '#111827', '#030712', '#374151'
          ));
        }
      }
      for (const side of [-1, 1]) {
        busParts.push(panel(
          `headlight-${side < 0 ? 'left' : 'right'}`,
          `Faro ${side < 0 ? 'izquierdo' : 'derecho'}`,
          { x: side * width * .34, y: .6, z: length / 2 + .09 },
          { x: .25, y: .22, z: .08 },
          '#fff6b0', '#facc15', '#fef3c7'
        ));
        busParts.push(panel(
          `taillight-${side < 0 ? 'left' : 'right'}`,
          `Luz trasera ${side < 0 ? 'izquierda' : 'derecha'}`,
          { x: side * width * .34, y: .6, z: -length / 2 - .08 },
          { x: .2, y: .3, z: .08 },
          '#e63946', '#991b1b', '#f87171'
        ));
      }
      busParts.push(panel(
        'destination-display',
        'Letrero frontal',
        { x: 0, y: 2.63, z: length / 2 + .04 },
        { x: width * .45, y: .22, z: .08 },
        '#111827', '#030712', '#334155'
      ));
      bounds.y = 3.1;
      parts = busParts;
    }
    return {
      bounds,
      parts,
      colliders: [{
        id: 'main',
        name: 'Colisión principal',
        position: { x: 0, y: bounds.y / 2, z: 0 },
        size: { ...bounds }
      }]
    };
  }

  function colorValue(value, fallback) {
    if (typeof value !== 'string' || !/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(value)) return fallback;
    if (value.length === 4) return `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`;
    return value;
  }

  function defaultCharacter(key) {
    const sample = sampleFor(key);
    const look = sample.look || {};
    return {
      name: sample.name || `NPC ${key.split(':')[1]}`,
      shirt: colorValue(sample.shirt, '#3a86ff'),
      look: {
        hs: look.hs || 'short',
        hc: colorValue(look.hc, '#1a1410'),
        bd: look.bd || 'none',
        sk: colorValue(look.sk, '#c68642'),
        pt: colorValue(look.pt, '#33415c'),
        sh: colorValue(look.sh, '#f8fafc'),
        pants: look.pants || 'regular',
        shoes: look.shoes || 'sneakers',
        ot: look.ot || 'casual',
        ac: look.ac || 'none',
        eye: look.eye || 'normal',
        nose: look.nose || 'normal',
        mouth: look.mouth || 'normal',
        cc: colorValue(look.cc, '#e63946')
      },
      body: { width: 1, height: 1 }
    };
  }

  function normalizeCharacter(value, fallback) {
    const base = fallback || defaultCharacter(modelKey());
    const input = value && typeof value === 'object' ? value : {};
    const inputLook = input.look && typeof input.look === 'object' ? input.look : {};
    const hairStyles = ['bald', 'short', 'afro', 'afro_short', 'afro_big', 'afro_puff', 'buzz_coily', 'mohawk', 'bun', 'long', 'long_wavy', 'braids', 'cornrows', 'twists', 'cap', 'ponytail', 'twintails', 'fade', 'undercut', 'med', 'bob', 'curly', 'curly_med', 'curly_long', 'dreads', 'waves', 'pixie', 'sideswept', 'mullet'];
    const beards = ['none', 'stubble', 'full', 'goatee', 'mustache', 'long'];
    const accessories = ['none', 'glasses', 'shades', 'hoops', 'roundglasses', 'visor', 'studs', 'bandana', 'headband'];
    const outfits = ['casual', 'hoodie', 'guayabera', 'denim', 'sport', 'tank', 'apron', 'overalls', 'chain', 'vest', 'suit', 'press', 'hivis', 'hawaii', 'police', 'captain', 'doctor', 'dress', 'linen', 'polo', 'leather', 'windbreaker', 'blouse', 'striped', 'travelvest', 'floral', 'coat', 'workshirt', 'crop_top', 'sundress', 'blazer_fem', 'offshoulder', 'cardigan', 'corset_top', 'kimono', 'tracksuit', 'jersey', 'bomber', 'turtleneck', 'biker_vest'];
    const body = input.body && typeof input.body === 'object' ? input.body : {};
    const bounded = (number, defaultValue) => {
      const parsed = typeof number === 'string' && !number.trim() ? NaN : Number(number);
      return Number.isFinite(parsed) ? Math.max(.65, Math.min(1.45, parsed)) : defaultValue;
    };
    return {
      name: typeof input.name === 'string' ? input.name.slice(0, 60) : base.name,
      shirt: colorValue(input.shirt, base.shirt),
      look: {
        hs: hairStyles.includes(inputLook.hs) ? inputLook.hs : base.look.hs,
        hc: colorValue(inputLook.hc, base.look.hc),
        bd: beards.includes(inputLook.bd) ? inputLook.bd : base.look.bd,
        sk: colorValue(inputLook.sk, base.look.sk),
        pt: colorValue(inputLook.pt, base.look.pt),
        sh: colorValue(inputLook.sh, base.look.sh),
        pants: ['regular', 'jeans', 'chinos', 'cargo', 'joggers', 'shorts', 'skirt'].includes(inputLook.pants) ? inputLook.pants : base.look.pants,
        shoes: ['sneakers', 'boots', 'sandals', 'loafers'].includes(inputLook.shoes) ? inputLook.shoes : base.look.shoes,
        ot: outfits.includes(inputLook.ot) ? inputLook.ot : base.look.ot,
        ac: accessories.includes(inputLook.ac) ? inputLook.ac : base.look.ac,
        eye: ['normal', 'wide', 'narrow', 'sleepy', 'sparkle'].includes(inputLook.eye) ? inputLook.eye : base.look.eye,
        nose: ['normal', 'small', 'round', 'broad', 'sharp'].includes(inputLook.nose) ? inputLook.nose : base.look.nose,
        mouth: ['normal', 'smile', 'soft', 'wide', 'freckles'].includes(inputLook.mouth) ? inputLook.mouth : base.look.mouth,
        gender: inputLook.gender === 'female' ? 'female' : 'male',
        hairType: ['liso', 'rizo', 'crespo'].includes(inputLook.hairType) ? inputLook.hairType : (base.look.hairType || 'liso'),
        cc: colorValue(inputLook.cc, base.look.cc)
      },
      body: {
        width: bounded(body.width, base.body.width),
        height: bounded(body.height, base.body.height)
      }
    };
  }

  function refreshModelOptions() {
    const values = Array.from(new Set(catalog[family.value] || []));
    if(family.value==='building')values.push(...(window.ISLA_DOM_CATALOG||[]).map(item=>item.code));
    for (const key of Object.keys(data.models || {})) {
      const prefix = `${family.value}:`;
      if (key.startsWith(prefix)) values.push(key.slice(prefix.length));
    }
    if (family.value === 'character') values.push(...Object.keys(data.characters || {}));
    if (requestedFamily === family.value && requestedModel) values.push(requestedModel);
    values.sort((a, b) => a.localeCompare(b, 'es'));
    modelSelect.replaceChildren();
    for (const value of new Set(values)) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = family.value === 'character'
        ? (data.characters[value] && data.characters[value].name) || sampleFor(`character:${value}`).name || `NPC ${value}`
        : value;
      modelSelect.append(option);
    }
    if (!modelSelect.options.length) {
      const option = document.createElement('option');
      option.value = 'custom';
      option.textContent = 'custom';
      modelSelect.append(option);
    }
    if (requestedFamily === family.value && requestedModel) modelSelect.value = requestedModel;
    loadModel();
  }

  function discoverCatalog() {
    try {
      const win = catalogFrame.contentWindow;
      const found = win.eval(`({
        vehicle: Array.from(new Set((TR.concat(VH)).map(v => v.t).filter(Boolean))),
        building: Array.from(new Set(B.map(b => b.sty).filter(Boolean))),
        furniture: Array.from(new Set(ST.map(s => s.k).filter(Boolean))),
        prop: Array.from(new Set(PR.map(p => String(p.t)))),
        landmark: Array.from(new Set(LM.map(m => m.t).filter(Boolean))),
        character: Array.from(new Set(AM.concat(NP,PD).map(n => String(n.k)).filter(Boolean)))
      })`);
      for (const [familyName, types] of Object.entries(found)) {
        if (Array.isArray(types) && types.length) {
          catalog[familyName] = familyName === 'vehicle'
            ? Array.from(new Set(types.concat(['platanera'])))
            : types;
        }
      }
      const sampleData = win.eval(`(() => {
        const out = {};
        for (const v of TR.concat(VH)) if (!out['vehicle:' + v.t]) out['vehicle:' + v.t] = {width:v.wd,length:v.len||(v.t==='moto'?1.9:v.t==='bici'?1.8:v.t==='truck'?6:v.t==='bus'?7:3.8),height:v.t==='bus'?2.9:v.t==='truck'?2.8:v.t==='moto'?1.25:v.t==='bici'?1.6:1.45,color:v.c};
        if (!out['vehicle:platanera']) out['vehicle:platanera'] = {width:1.9,length:4.5,height:2.86,color:'#16a34a'};
        for (const b of B) if (!out['building:' + b.sty]) out['building:' + b.sty] = {width:b.w,height:b.h,length:b.d,color:b.col};
        for (const o of ST) if (!out['furniture:' + o.k]) out['furniture:' + o.k] = {width:o.w,height:o.h,length:o.d,color:o.c};
        const propSizes = [[.9,.7,.8],[.84,.8,.84],[.8,.7,.8],[.6,.9,.3],[.6,.95,.3],[1.4,.8,.2],[4.4,1.05,.45],[2.6,2.1,.2],[1.7,.82,.45],[1.7,1.1,.3],[.92,1.22,.3],[2.2,1.9,.2],[1.3,3.6,.18],[.83,.95,.55],[1,1.3,1]];
        for (const p of PR) if (!out['prop:' + p.t]) {const d=propSizes[p.t]||[1,1,1];out['prop:' + p.t]={width:d[0],height:d[1],length:d[2],color:'#64748b'};}
        const sizes = {fountain:[4.2,1.9,4.2],cont:[3.2,4.9,6.2],crane:[9.5,9,1.8],ship:[6.8,9.2,17.5],yacht:[4.3,2.7,10.5],watertower:[5.8,7.75,5.8],hoop:[1.6,4,1.3],billboard:[5.4,5.2,.4],kiosk:[2.8,2.65,1.8],statue:[2.2,4.3,2.2]};
        for (const m of LM) if (!out['landmark:' + m.t]) {const d=sizes[m.t]||[m.w||2,m.h||3,m.d||2];out['landmark:' + m.t] = {width:d[0],height:d[1],length:d[2],color:m.c1};}
        for (const n of AM.concat(NP,PD)) if (!out['character:' + n.k]) out['character:' + n.k] = {name:n.n||('NPC '+n.k),shirt:n.c||'#3a86ff',look:look(n.k),body:{width:1,height:1}};
        return out;
      })()`);
      samples = sampleData;
      refreshModelOptions();
      $('sourceNote').textContent = 'Catálogo del juego cargado. Los personajes guardan su apariencia en js/36-model-editor-data.js y conservan sus animaciones.';
    } catch (error) {
      setStatus(`No se pudo leer el catálogo del juego: ${error.message}`, true);
    }
  }

  function loadModel() {
    currentKey = modelKey();
    if (family.value === 'character') {
      const characterId = String(modelSelect.value);
      const fallback = defaultCharacter(currentKey);
      const useRequested = requestedAppearancePending
        && requestedFamily === 'character'
        && requestedModel === characterId;
      currentCharacter = normalizeCharacter(
        data.characters[characterId] || (useRequested ? requestedAppearance : null),
        fallback
      );
      if (useRequested) requestedAppearancePending = false;
      updateEditorMode();
      fillCharacterFields();
      draw();
      setStatus(data.characters[characterId]
        ? `Apariencia guardada: ${currentCharacter.name} · ID ${characterId}`
        : `Apariencia de prueba: ${currentCharacter.name} · ID ${characterId}`);
      return;
    }
    const saved = data.models[currentKey];
    currentModel = deepCopy(saved || defaultModel(currentKey));
    if (saved && viewMode === 'native') {
      viewMode = 'orbit';
      $('previewMode').value = 'orbit';
    }
    selectedKind = 'part';
    selectedIndex = 0;
    updateEditorMode();
    fillBounds();
    fillShapeList();
    fillShapeFields();
    draw();
    setStatus(saved ? `Cargado ${currentKey}` : `Plantilla sin guardar: ${currentKey}`);
  }

  function fillCharacterFields() {
    if (!currentCharacter) return;
    const fields = {
      characterName: currentCharacter.name,
      characterShirt: currentCharacter.shirt,
      characterSkin: currentCharacter.look.sk,
      characterHairColor: currentCharacter.look.hc,
      characterPants: currentCharacter.look.pt,
      characterShoes: currentCharacter.look.sh,
      characterPantsStyle: currentCharacter.look.pants,
      characterShoesStyle: currentCharacter.look.shoes,
      characterCap: currentCharacter.look.cc,
      characterHair: currentCharacter.look.hs,
      characterEyes: currentCharacter.look.eye,
      characterNose: currentCharacter.look.nose,
      characterMouth: currentCharacter.look.mouth,
      characterBeard: currentCharacter.look.bd,
      characterAccessory: currentCharacter.look.ac,
      characterOutfit: currentCharacter.look.ot,
      characterWidth: currentCharacter.body.width,
      characterHeight: currentCharacter.body.height
    };
    for (const [id, value] of Object.entries(fields)) $(id).value = value;
  }

  function updateCharacterFromFields() {
    if (!currentCharacter || family.value !== 'character') return;
    currentCharacter = normalizeCharacter({
      name: $('characterName').value,
      shirt: $('characterShirt').value,
      look: {
        hs: $('characterHair').value,
        eye: $('characterEyes').value,
        nose: $('characterNose').value,
        mouth: $('characterMouth').value,
        hc: $('characterHairColor').value,
        bd: $('characterBeard').value,
        sk: $('characterSkin').value,
        pt: $('characterPants').value,
        sh: $('characterShoes').value,
        pants: $('characterPantsStyle').value,
        shoes: $('characterShoesStyle').value,
        cc: $('characterCap').value,
        ac: $('characterAccessory').value,
        ot: $('characterOutfit').value
      },
      body: {
        width: Number($('characterWidth').value),
        height: Number($('characterHeight').value)
      }
    }, currentCharacter);
    $('characterWidth').value = currentCharacter.body.width;
    $('characterHeight').value = currentCharacter.body.height;
    draw();
  }

  function fillBounds() {
    for (const axis of ['x', 'y', 'z']) $(`bound${axis.toUpperCase()}`).value = currentModel.bounds[axis];
  }

  function activeShapes() {
    return selectedKind === 'part' ? currentModel.parts : currentModel.colliders;
  }

  function fillShapeList() {
    shapeList.replaceChildren();
    const kinds = [
      ...currentModel.parts.map((shape, index) => ({ kind: 'part', index, shape })),
      ...currentModel.colliders.map((shape, index) => ({ kind: 'collider', index, shape }))
    ];
    for (const item of kinds) {
      const option = document.createElement('option');
      option.value = `${item.kind}:${item.index}`;
      option.textContent = `${item.kind === 'part' ? 'Pieza' : 'Colisión'} · ${item.shape.name || item.shape.id}`;
      shapeList.append(option);
    }
    const selected = shapeList.querySelector(`option[value="${selectedKind}:${selectedIndex}"]`);
    if (selected) shapeList.value = selected.value;
  }

  function fillShapeFields() {
    const shapes = activeShapes();
    const shape = shapes[selectedIndex];
    const isPart = selectedKind === 'part';
    $('facesPanel').hidden = !isPart;
    $('primitivePanel').hidden = !isPart;
    $('shapeName').value = shape ? shape.name || '' : '';
    for (const [inputAxis, axis] of [['X', 'x'], ['Y', 'y'], ['Z', 'z']]) {
      $(`pos${inputAxis}`).value = shape ? shape.position[axis] : '';
      $(`size${inputAxis}`).value = shape ? shape.size[axis] : '';
    }
    if (isPart && shape) $('faceColor').value = resolvedFaceColor(shape.faces[$('faceName').value]);
    $('primitiveShape').value = isPart && shape ? shape.shape || 'box' : 'box';
    $('primitiveSlope').value = isPart && shape ? shape.slope ?? 0 : 0;
    $('primitiveSegments').value = isPart && shape ? shape.segments ?? 8 : 8;
    $('primitiveTilt').value = isPart && shape ? Math.round((shape.tiltX || 0) * 180 / Math.PI) : 0;
    $('primitiveSlope').disabled = viewMode === 'native' || !isPart || !shape || shape.shape !== 'wedge';
    $('primitiveSegments').disabled = viewMode === 'native' || !isPart || !shape || shape.shape !== 'cylinder';
    $('primitiveTilt').disabled = viewMode === 'native' || !isPart || !shape;
    for (const id of ['deletePart', 'deleteCollider']) $(id).disabled = !shape;
  }

  function updateSelectedShape() {
    const shape = activeShapes()[selectedIndex];
    if (!shape) return;
    shape.name = $('shapeName').value;
    for (const [inputAxis, axis] of [['X', 'x'], ['Y', 'y'], ['Z', 'z']]) {
      shape.position[axis] = Number($(`pos${inputAxis}`).value);
      shape.size[axis] = Number($(`size${inputAxis}`).value);
    }
    fillShapeList();
    draw();
  }

  function addShape(kind) {
    const bounds = currentModel.bounds;
    const item = {
      id: `${kind}-${Date.now().toString(36)}`,
      name: kind === 'part' ? 'Nueva pieza' : 'Nuevo colisionador',
      position: { x: 0, y: bounds.y / 2, z: 0 },
      size: { x: bounds.x * .5, y: bounds.y * .5, z: bounds.z * .5 }
    };
    if (kind === 'part') item.faces = { front: '#64748b', back: '#64748b', left: '#64748b', right: '#64748b', top: '#94a3b8', bottom: '#475569' };
    const list = kind === 'part' ? currentModel.parts : currentModel.colliders;
    list.push(item);
    selectedKind = kind;
    selectedIndex = list.length - 1;
    fillShapeList();
    fillShapeFields();
    draw();
  }

  function deleteShape(kind) {
    const list = kind === 'part' ? currentModel.parts : currentModel.colliders;
    if (list.length <= 1) {
      setStatus('Debe quedar al menos una pieza y un colisionador.', true);
      return;
    }
    list.splice(selectedIndex, 1);
    selectedIndex = Math.max(0, Math.min(selectedIndex, list.length - 1));
    fillShapeList();
    fillShapeFields();
    draw();
  }

  function fitCanvas() {
    const bounds = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.floor(bounds.width * ratio));
    canvas.height = Math.max(1, Math.floor(bounds.height * ratio));
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }

  function transformPoint(x, y, z, scale, centerX, centerY) {
    const world = orientPoint(x, z);
    if (viewMode === 'game') {
      const orientation = modelOrientation();
      const depthExtent = orientation.ax === 'x' ? currentModel.bounds.x : currentModel.bounds.z;
      const horizontalExtent = orientation.ax === 'x' ? currentModel.bounds.z : currentModel.bounds.x;
      const focalLength = Math.min(viewHeight * .78, viewWidth * .72) * zoom;
      const cameraDistance = Math.max(
        7.1,
        depthExtent * .82 + 4.2,
        depthExtent / 2 + focalLength * horizontalExtent / (viewWidth * .72)
      );
      const denominator = cameraDistance - world.z;
      if (denominator <= .6) return { x: NaN, y: NaN, depth: Infinity };
      const factor = focalLength / denominator;
      return {
        x: viewWidth / 2 + world.x * factor,
        y: viewHeight * .21 + (4.95 - y) * factor,
        depth: world.z
      };
    }
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const rx = world.x * cy - world.z * sy;
    const rz = world.x * sy + world.z * cy;
    const ry = y * cp - rz * sp;
    const depth = y * sp + rz * cp;
    return { x: centerX + rx * scale, y: centerY - ry * scale, depth };
  }

  function resolvedFaceColor(color) {
    const base = sampleFor(modelKey()).color || '#64748b';
    if (color === '@body') return base;
    if (color === '@body-dark') return colorTint(base, .72, true);
    if (color === '@body-light') return colorTint(base, 1.16, true);
    const transparent = /^rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*(?:0?\.\d+|1(?:\.0+)?)\s*\)$/i.exec(color || '');
    if (transparent) return `#${transparent.slice(1, 4).map(value => Math.min(255, Number(value)).toString(16).padStart(2, '0')).join('')}`;
    return /^#[0-9a-f]{6}$/i.test(color || '') ? color : '#64748b';
  }

  function colorTint(color, amount, hex) {
    if (/^rgba\(/i.test(color || '')) return color;
    color = resolvedFaceColor(color);
    const value = parseInt(color.slice(1), 16);
    const r = Math.max(0, Math.min(255, ((value >> 16) & 255) * amount));
    const g = Math.max(0, Math.min(255, ((value >> 8) & 255) * amount));
    const b = Math.max(0, Math.min(255, (value & 255) * amount));
    return hex ? `#${[r,g,b].map(value => (value|0).toString(16).padStart(2, '0')).join('')}` : `rgb(${r|0},${g|0},${b|0})`;
  }

  function boxFaces(shape, scale, centerX, centerY, collider) {
    const { x, y, z } = shape.position;
    const hx = shape.size.x / 2, hy = shape.size.y / 2, hz = shape.size.z / 2;
    const point = (px, py, pz) => transformPoint(x + px, y + py, z + pz, scale, centerX, centerY);
    const definitions = [
      ['front', [[-hx,-hy,hz],[hx,-hy,hz],[hx,hy,hz],[-hx,hy,hz]]],
      ['back', [[hx,-hy,-hz],[-hx,-hy,-hz],[-hx,hy,-hz],[hx,hy,-hz]]],
      ['right', [[hx,-hy,hz],[hx,-hy,-hz],[hx,hy,-hz],[hx,hy,hz]]],
      ['left', [[-hx,-hy,-hz],[-hx,-hy,hz],[-hx,hy,hz],[-hx,hy,-hz]]],
      ['top', [[-hx,hy,hz],[hx,hy,hz],[hx,hy,-hz],[-hx,hy,-hz]]],
      ['bottom', [[-hx,-hy,-hz],[hx,-hy,-hz],[hx,-hy,hz],[-hx,-hy,hz]]]
    ];
    return definitions.map(([name, vertices]) => ({
      name,
      points: vertices.map(vertex => point(...vertex)),
      color: collider ? null : shape.faces[name] || '#64748b'
    }));
  }

  function primitiveFaces(shape, scale, centerX, centerY) {
    const { x, y, z } = shape.position;
    const hx = shape.size.x / 2, hy = shape.size.y / 2, hz = shape.size.z / 2;
    const definitions = [];
    if (shape.shape === 'cylinder') {
      const count = Math.max(6, Math.min(16, Math.round(shape.segments || 8)));
      for (let i = 0; i < count; i++) {
        const a = i * 2 * Math.PI / count, b = (i + 1) * 2 * Math.PI / count;
        const va = [hx * Math.cos(a), hz * Math.sin(a)];
        const vb = [hx * Math.cos(b), hz * Math.sin(b)];
        definitions.push(['front', [[vb[0],-hy,vb[1]],[va[0],-hy,va[1]],[va[0],hy,va[1]],[vb[0],hy,vb[1]]]]);
        definitions.push(['top', [[0,hy,0],[vb[0],hy,vb[1]],[va[0],hy,va[1]],[0,hy,0]]]);
        definitions.push(['bottom', [[0,-hy,0],[va[0],-hy,va[1]],[vb[0],-hy,vb[1]],[0,-hy,0]]]);
      }
    } else {
      const frontTop = shape.shape === 'wedge' ? hy - Math.max(0, Math.min(1, Number(shape.slope) || 0)) * 2 * hy : hy;
      definitions.push(
        ['front', [[-hx,-hy,hz],[hx,-hy,hz],[hx,frontTop,hz],[-hx,frontTop,hz]]],
        ['back', [[hx,-hy,-hz],[-hx,-hy,-hz],[-hx,hy,-hz],[hx,hy,-hz]]],
        ['right', [[hx,-hy,hz],[hx,-hy,-hz],[hx,hy,-hz],[hx,frontTop,hz]]],
        ['left', [[-hx,-hy,-hz],[-hx,-hy,hz],[-hx,frontTop,hz],[-hx,hy,-hz]]],
        ['top', [[-hx,frontTop,hz],[hx,frontTop,hz],[hx,hy,-hz],[-hx,hy,-hz]]],
        ['bottom', [[-hx,-hy,-hz],[hx,-hy,-hz],[hx,-hy,hz],[-hx,-hy,hz]]]
      );
    }
    const tilt = Number(shape.tiltX) || 0;
    const cosine = Math.cos(tilt), sine = Math.sin(tilt);
    const camera = viewMode === 'game'
      ? { x: 0, y: .35, z: 1 }
      : { x: Math.sin(yaw) * Math.cos(pitch), y: Math.sin(pitch), z: Math.cos(yaw) * Math.cos(pitch) };
    return definitions.map(([name, vertices]) => {
      const local = vertices.map(([vx, vy, vz]) => [x + vx, y + vy * cosine - vz * sine, z + vy * sine + vz * cosine]);
      const world = local.map(([vx, vy, vz]) => { const point = orientPoint(vx, vz); return [point.x, vy, point.z]; });
      const [a, b, c] = world;
      const u = [b[0]-a[0], b[1]-a[1], b[2]-a[2]];
      const v = [c[0]-a[0], c[1]-a[1], c[2]-a[2]];
      const normal = [u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]];
      const orientation = modelOrientation();
      const winding = orientation.ax !== 'x' && orientation.dir < 0 ? -1 : 1;
      const visible = (normal[0]*camera.x + normal[1]*camera.y + normal[2]*camera.z) * winding > .0001;
      return {
        name, visible,
        points: local.map(vertex => transformPoint(...vertex, scale, centerX, centerY)),
        color: shape.faces[name] || shape.faces.front || '#64748b'
      };
    });
  }

  function faceFacesCamera(face) {
    if (face === 'top') return viewMode === 'game' || pitch > .001;
    if (face === 'bottom') return viewMode === 'orbit' && pitch < -.001;
    const normals = {
      front: [0, 1], back: [0, -1], left: [-1, 0], right: [1, 0]
    };
    const [x, z] = normals[face];
    const world = orientPoint(x, z);
    if (viewMode === 'game') {
      if (world.z > .001) return true;
      if (Math.abs(world.z) <= .001) {
        const orientation = modelOrientation();
        if (orientation.ax === 'x' && (face === 'front' || face === 'back')) return face === 'front';
        return orientation.ax === 'z'
          ? face === 'right'
          : orientation.dir > 0 ? face === 'left' : face === 'right';
      }
      return false;
    }
    return world.x * Math.sin(yaw) + world.z * Math.cos(yaw) > .001;
  }

  function polygonArea(points) {
    let area = 0;
    for (let i = 0; i < points.length; i++) {
      const current = points[i], next = points[(i + 1) % points.length];
      area += current.x * next.y - next.x * current.y;
    }
    return Math.abs(area / 2);
  }

  function polygonCenter(points) {
    return points.reduce((center, point) => ({
      x: center.x + point.x / points.length,
      y: center.y + point.y / points.length
    }), { x: 0, y: 0 });
  }

  function pointInPolygon(x, y, points) {
    let inside = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const current = points[i], previous = points[j];
      const crosses = (current.y > y) !== (previous.y > y)
        && x < (previous.x - current.x) * (y - current.y) / (previous.y - current.y) + current.x;
      if (crosses) inside = !inside;
    }
    return inside;
  }

  function paintPolygon(points, fill, stroke, lineWidth) {
    if (points.some(point => !Number.isFinite(point.x) || !Number.isFinite(point.y))) return false;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
    return true;
  }

  function drawFrontIndicator(scale, centerX, centerY) {
    const halfLength = currentModel.bounds.z / 2;
    const arrowStart = transformPoint(0, .04, halfLength + .04, scale, centerX, centerY);
    const arrowEnd = transformPoint(0, .04, halfLength + Math.max(.75, currentModel.bounds.z * .18), scale, centerX, centerY);
    if (![arrowStart, arrowEnd].every(point => Number.isFinite(point.x) && Number.isFinite(point.y))) return;
    const angle = Math.atan2(arrowEnd.y - arrowStart.y, arrowEnd.x - arrowStart.x);
    ctx.save();
    ctx.strokeStyle = '#22c55e';
    ctx.fillStyle = '#22c55e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(arrowStart.x, arrowStart.y);
    ctx.lineTo(arrowEnd.x, arrowEnd.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(arrowEnd.x, arrowEnd.y);
    ctx.lineTo(arrowEnd.x - 10 * Math.cos(angle - .48), arrowEnd.y - 10 * Math.sin(angle - .48));
    ctx.lineTo(arrowEnd.x - 10 * Math.cos(angle + .48), arrowEnd.y - 10 * Math.sin(angle + .48));
    ctx.closePath();
    ctx.fill();
    ctx.font = 'bold 11px system-ui';
    ctx.textAlign = 'left';
    ctx.fillText(`FRENTE +Z → ${faceWorldDirection('front')}`, arrowEnd.x + 7, arrowEnd.y - 5);
    ctx.restore();
  }

  function drawCharacterPreview(width, height) {
    ctx.strokeStyle = '#29384a';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, height * .78);
      ctx.lineTo(width / 2 + (x - width / 2) * 1.4, height);
      ctx.stroke();
    }
    ctx.strokeStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(0, height * .78);
    ctx.lineTo(width, height * .78);
    ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '12px system-ui';
    ctx.textAlign = 'left';
    ctx.fillText(currentCharacter ? currentCharacter.name : 'Personaje', 14, 22);

    const win = catalogFrame.contentWindow;
    const source = win && win.document.getElementById('cv');
    if (!currentCharacter || !source || typeof win.sprite !== 'function' || typeof win.sh !== 'function') {
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'center';
      ctx.fillText('Cargando el sprite original del juego…', width / 2, height * .52);
      return;
    }
    const id = Number(modelSelect.value);
    if (!Number.isInteger(id)) return;
    const sourceContext = source.getContext('2d');
    const gameData = win.ISLA_MODEL_DATA || (win.ISLA_MODEL_DATA = { version: 1, models: {} });
    if (!gameData.characters) gameData.characters = {};
    gameData.characters[String(id)] = currentCharacter;
    sourceContext.clearRect(0, 0, source.width, source.height);
    const unit = Math.max(20, Math.min(62, source.height * .16));
    const baseline = source.height * .77;
    const movement = $('characterPose').value;
    const facing = $('characterFacing').value;
    const fx = facing === 'side' ? 1 : 0;
    const spriteArguments=[
      currentCharacter.shirt,
      source.width / 2,
      baseline,
      unit,
      id,
      movement === 'walk' || movement === 'run',
      fx,
      0,
      movement === 'talk',
      movement === 'idle' ? null : movement,
      facing === 'back',
      facing === 'back' ? 'b' : facing === 'side' ? 's' : 'f',
      false
    ];
    win.eval(`sprite(${spriteArguments.map(value => JSON.stringify(value)).join(',')})`);
    const cropWidth = unit * 3.2;
    const cropHeight = unit * 3.65;
    const destHeight = Math.min(height * .76, width * .82);
    const destWidth = destHeight * cropWidth / cropHeight;
    ctx.drawImage(
      source,
      source.width / 2 - cropWidth / 2,
      baseline - cropHeight + unit * .2,
      cropWidth,
      cropHeight,
      width / 2 - destWidth / 2,
      height * .18,
      destWidth,
      destHeight
    );
    ctx.fillStyle = '#7dd3fc';
    ctx.textAlign = 'center';
    ctx.font = '11px system-ui';
    ctx.fillText(`${movement.toUpperCase()} · ${facing.toUpperCase()}`, width / 2, height - 14);
  }

  function drawNativePreview(width, height) {
    const win = catalogFrame.contentWindow;
    const source = win && win.document.getElementById('cv');
    if (!source || typeof win.ISLA_MODEL_DRAW_REFERENCE !== 'function') {
      ctx.fillStyle = '#cbd5e1';
      ctx.textAlign = 'center';
      ctx.fillText('Cargando el renderizador original del juego…', width / 2, height / 2);
      return;
    }
    if (!win.ISLA_MODEL_DRAW_REFERENCE(family.value, modelSelect.value, modelOrientation(), width, height)) {
      ctx.fillStyle = '#fca5a5';
      ctx.textAlign = 'center';
      ctx.fillText(`No se encontró el dibujo original para ${currentKey}.`, width / 2, height / 2);
      return;
    }
    ctx.drawImage(source, 0, 0, source.width, source.height, 0, 0, width, height);
    ctx.fillStyle = 'rgba(2,6,23,.78)';
    ctx.fillRect(10, height - 31, 218, 21);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '11px system-ui';
    ctx.textAlign = 'left';
    ctx.fillText('RENDER ORIGINAL DEL JUEGO', 18, height - 17);
  }

  function draw() {
    if (!ctx || (family.value !== 'character' && !currentModel)) return;
    const rect = canvas.getBoundingClientRect();
    const width = rect.width, height = rect.height;
    viewWidth = width;
    viewHeight = height;
    faceHitRegions = [];
    ctx.clearRect(0, 0, width, height);
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, '#0b1525');
    gradient.addColorStop(1, '#101e30');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    if (family.value === 'character') {
      drawCharacterPreview(width, height);
      return;
    }
    if (viewMode === 'native') {
      drawNativePreview(width, height);
      return;
    }

    const maxDimension = Math.max(currentModel.bounds.x, currentModel.bounds.y, currentModel.bounds.z, 1);
    const scale = Math.min(width, height) * .64 / maxDimension * zoom;
    const centerX = width / 2, centerY = height * .59;
    ctx.strokeStyle = '#29384a';
    ctx.lineWidth = 1;
    for (let i = -5; i <= 5; i++) {
      const a = transformPoint(i * maxDimension / 5, 0, -maxDimension, scale, centerX, centerY);
      const b = transformPoint(i * maxDimension / 5, 0, maxDimension, scale, centerX, centerY);
      const c = transformPoint(-maxDimension, 0, i * maxDimension / 5, scale, centerX, centerY);
      const d = transformPoint(maxDimension, 0, i * maxDimension / 5, scale, centerX, centerY);
      if ([a, b].every(point => Number.isFinite(point.x) && Number.isFinite(point.y))) {
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      if ([c, d].every(point => Number.isFinite(point.x) && Number.isFinite(point.y))) {
        ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.stroke();
      }
    }

    const faces = [];
    for (const [partIndex, part] of currentModel.parts.entries()) {
      const standardBox = (!part.shape || part.shape === 'box') && !part.tiltX;
      for (const face of standardBox
        ? boxFaces(part, scale, centerX, centerY, false)
        : primitiveFaces(part, scale, centerX, centerY)) {
        if (standardBox ? !faceFacesCamera(face.name) : !face.visible) continue;
        if (face.points.some(point => !Number.isFinite(point.x) || !Number.isFinite(point.y))) continue;
        const averageDepth = face.points.reduce((sum, point) => sum + point.depth, 0) / 4;
        const tint = face.name === 'top' ? 1.14 : face.name === 'front' ? 1 : .78;
        faces.push({ ...face, partIndex, averageDepth, fill: colorTint(face.color, tint) });
      }
    }
    faces.sort((a, b) => a.averageDepth - b.averageDepth);
    for (const face of faces) {
      const selected = selectedKind === 'part' && selectedIndex === face.partIndex && $('faceName').value === face.name;
      paintPolygon(face.points, face.fill, selected ? '#facc15' : '#020617', selected ? 3 : 1.1);
      if (faceFacesCamera(face.name)) {
        faceHitRegions.push({ points: face.points, partIndex: face.partIndex, name: face.name, depth: face.averageDepth });
      }
    }

    if ($('showColliders').checked) {
      const colliderFaces = [];
      for (const [index, collider] of currentModel.colliders.entries()) {
        for (const face of boxFaces(collider, scale, centerX, centerY, true)) {
          if (face.points.some(point => !Number.isFinite(point.x) || !Number.isFinite(point.y))) continue;
          colliderFaces.push({ index, collider, face, depth: face.points.reduce((sum, point) => sum + point.depth, 0) / 4 });
        }
      }
      colliderFaces.sort((a, b) => a.depth - b.depth);
      for (const item of colliderFaces) {
        const selected = selectedKind === 'collider' && selectedIndex === item.index;
        const color = selected ? '#38bdf8' : '#fb7185';
        if (faceFacesCamera(item.face.name)) {
          paintPolygon(item.face.points, selected ? 'rgba(56,189,248,.13)' : 'rgba(251,113,133,.07)', color, selected ? 2.8 : 1.8);
        }
      }
      for (const [index, collider] of currentModel.colliders.entries()) {
        if (selectedKind !== 'collider' || selectedIndex !== index) continue;
        ctx.save();
        ctx.font = 'bold 10px system-ui';
        ctx.textAlign = 'left';
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(2,6,23,.95)';
        ctx.fillStyle = '#7dd3fc';
        const label = `COLISIÓN ${index + 1}: ${collider.name || collider.id}`;
        ctx.strokeText(label, 14, 42);
        ctx.fillText(label, 14, 42);
        ctx.restore();
      }
    }

    if ($('showFaceLabels').checked && selectedKind === 'part') {
      const selectedFace = faces.find(face =>
        face.partIndex === selectedIndex &&
        face.name === $('faceName').value &&
        polygonArea(face.points) > 700
      );
      if (selectedFace) {
        const center = polygonCenter(selectedFace.points);
        ctx.save();
        ctx.font = 'bold 10px system-ui';
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(2,6,23,.9)';
        ctx.fillStyle = '#fde047';
        ctx.strokeText(faceNames[selectedFace.name], center.x, center.y);
        ctx.fillText(faceNames[selectedFace.name], center.x, center.y);
        ctx.restore();
      }
    }

    drawFrontIndicator(scale, centerX, centerY);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '12px system-ui';
    ctx.fillText(currentKey, 14, 22);
    if (viewMode === 'game') {
      ctx.fillStyle = 'rgba(2,6,23,.78)';
      ctx.fillRect(10, height - 31, 188, 21);
      ctx.fillStyle = '#7dd3fc';
      ctx.font = '11px system-ui';
      ctx.fillText('PROYECCIÓN EN JUEGO · PJ', 18, height - 17);
    }
  }

  function validateBeforeSave() {
    if (!currentModel.parts.length || !currentModel.colliders.length) return 'Se requiere al menos una pieza y un colisionador.';
    for (const axis of ['x', 'y', 'z']) {
      if (!Number.isFinite(currentModel.bounds[axis]) || currentModel.bounds[axis] <= 0) return `Dimensión inválida: ${axis.toUpperCase()}.`;
    }
    return '';
  }

  async function saveModel() {
    if (family.value === 'character' && !currentCharacter) {
      setStatus('No hay un personaje cargado para guardar.', true);
      return;
    }
    if (family.value !== 'character' && viewMode === 'native') {
      setStatus('Cambia a una vista de geometría editable antes de guardar.', true);
      return;
    }
    const invalid = family.value === 'character' ? '' : validateBeforeSave();
    if (invalid) {
      setStatus(invalid, true);
      return;
    }
    const payload = deepCopy(data);
    const characterId = String(modelSelect.value);
    if (family.value === 'character') payload.characters[characterId] = deepCopy(currentCharacter);
    else payload.models[currentKey] = deepCopy(currentModel);
    setStatus(family.value === 'character' ? 'Guardando apariencia…' : 'Guardando en el código fuente…');
    try {
      const response = await fetch('/__model-editor/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || `HTTP ${response.status}`);
      if (family.value === 'character') data.characters[characterId] = deepCopy(currentCharacter);
      else data.models[currentKey] = deepCopy(currentModel);
      window.ISLA_MODEL_DATA = data;
      setStatus(family.value === 'character'
        ? `Apariencia guardada para ${currentCharacter.name} (ID ${characterId}). Recarga el juego para aplicar.`
        : `Guardado ${currentKey}. Recarga el juego para aplicar.`);
    } catch (error) {
      setStatus(`No se guardó: ${error.message}. Abre el editor desde serve.mjs local.`, true);
    }
  }

  function exportModel() {
    if (family.value !== 'character' && viewMode === 'native') {
      setStatus('Cambia a una vista de geometría editable antes de exportar.', true);
      return;
    }
    const exported = family.value === 'character'
      ? { version: 1, key: currentKey, character: currentCharacter }
      : { version: 1, key: currentKey, model: currentModel };
    const blob = new Blob([JSON.stringify(exported, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${currentKey.replace(':', '-')}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  if (requestedFamily && Array.from(family.options).some(option => option.value === requestedFamily)) {
    family.value = requestedFamily;
  }
  family.addEventListener('change', () => {
    refreshModelOptions();
    updateViewControls();
  });
  modelSelect.addEventListener('change', loadModel);
  $('previewMode').addEventListener('change', () => {
    viewMode = $('previewMode').value;
    updateViewControls();
    draw();
  });
  $('modelFacing').addEventListener('change', () => {
    updateViewControls();
    draw();
  });
  $('showColliders').addEventListener('change', draw);
  $('showFaceLabels').addEventListener('change', draw);
  $('newModel').addEventListener('click', () => {
    if (family.value === 'character') {
      currentKey = modelKey();
      currentCharacter = defaultCharacter(currentKey);
      fillCharacterFields();
      draw();
      setStatus(`Apariencia nueva de ${currentCharacter.name}; aún no guardada.`);
      return;
    }
    currentModel = defaultModel(modelKey());
    currentKey = modelKey();
    selectedKind = 'part';
    selectedIndex = 0;
    fillBounds();
    fillShapeList();
    fillShapeFields();
    draw();
    setStatus(`Plantilla nueva de ${currentKey}; aún no guardada.`);
  });
  shapeList.addEventListener('change', () => {
    const [kind, index] = shapeList.value.split(':');
    selectedKind = kind;
    selectedIndex = Number(index);
    fillShapeFields();
    draw();
  });
  $('addPart').addEventListener('click', () => addShape('part'));
  $('addCollider').addEventListener('click', () => addShape('collider'));
  $('deletePart').addEventListener('click', () => deleteShape('part'));
  $('deleteCollider').addEventListener('click', () => deleteShape('collider'));
  $('shapeName').addEventListener('input', updateSelectedShape);
  for (const id of ['posX','posY','posZ','sizeX','sizeY','sizeZ']) $(id).addEventListener('input', updateSelectedShape);
  $('primitiveShape').addEventListener('change', () => {
    const part = currentModel.parts[selectedIndex];
    if (selectedKind !== 'part' || !part) return;
    const type = $('primitiveShape').value;
    if (type === 'box') delete part.shape;
    else part.shape = type;
    fillShapeFields();
    draw();
  });
  for (const id of ['primitiveSlope', 'primitiveSegments', 'primitiveTilt']) $(id).addEventListener('input', () => {
    const part = currentModel.parts[selectedIndex];
    if (selectedKind !== 'part' || !part) return;
    const slope = Number($('primitiveSlope').value);
    const segments = Number($('primitiveSegments').value);
    const tilt = Number($('primitiveTilt').value);
    if (part.shape === 'wedge' && Number.isFinite(slope)) part.slope = Math.max(0, Math.min(1, slope));
    if (part.shape === 'cylinder' && Number.isFinite(segments)) part.segments = Math.max(6, Math.min(16, Math.round(segments)));
    if (Number.isFinite(tilt)) part.tiltX = Math.max(-180, Math.min(180, tilt)) * Math.PI / 180;
    draw();
  });
  $('faceName').addEventListener('change', () => {
    fillShapeFields();
    updateFaceInfo();
    draw();
  });
  $('faceColor').addEventListener('input', () => {
    const part = currentModel.parts[selectedIndex];
    if (selectedKind !== 'part' || !part) return;
    part.faces[$('faceName').value] = $('faceColor').value;
    draw();
  });
  for (const [id, axis] of [['boundX','x'],['boundY','y'],['boundZ','z']]) {
    $(id).addEventListener('input', () => {
      currentModel.bounds[axis] = Number($(id).value);
      draw();
    });
  }
  $('save').addEventListener('click', saveModel);
  $('export').addEventListener('click', exportModel);
  $('revert').addEventListener('click', loadModel);
  for (const id of ['characterName', 'characterShirt', 'characterSkin', 'characterHairColor', 'characterPants', 'characterShoes', 'characterCap', 'characterWidth', 'characterHeight']) {
    $(id).addEventListener('input', updateCharacterFromFields);
  }
  for (const id of ['characterHair', 'characterEyes', 'characterNose', 'characterMouth', 'characterPantsStyle', 'characterShoesStyle', 'characterBeard', 'characterAccessory', 'characterOutfit', 'characterPose', 'characterFacing']) {
    $(id).addEventListener('change', () => {
      if (id !== 'characterPose' && id !== 'characterFacing') {
        updateCharacterFromFields();
      } else {
        draw();
      }
    });
  }
  function selectFaceAt(x, y) {
    const hit = faceHitRegions.slice().sort((a, b) => b.depth - a.depth)
      .find(region => pointInPolygon(x, y, region.points));
    if (!hit) return;
    selectedKind = 'part';
    selectedIndex = hit.partIndex;
    $('faceName').value = hit.name;
    fillShapeList();
    fillShapeFields();
    updateFaceInfo();
    draw();
  }

  canvas.addEventListener('pointerdown', event => {
    drag = {
      x: event.clientX, y: event.clientY, yaw, pitch,
      moved: false
    };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (!drag) return;
    if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 4) drag.moved = true;
    if (viewMode === 'game') return;
    yaw = drag.yaw + (event.clientX - drag.x) * .009;
    pitch = Math.max(-1.35, Math.min(1.35, drag.pitch + (event.clientY - drag.y) * .009));
    draw();
  });
  canvas.addEventListener('pointerup', event => {
    if (drag && !drag.moved) {
      const rect = canvas.getBoundingClientRect();
      selectFaceAt(event.clientX - rect.left, event.clientY - rect.top);
    }
    drag = null;
  });
  canvas.addEventListener('pointercancel', () => { drag = null; });
  canvas.addEventListener('wheel', event => {
    event.preventDefault();
    zoom = Math.max(.4, Math.min(2.5, zoom * (event.deltaY < 0 ? 1.08 : .92)));
    draw();
  }, { passive: false });
  window.addEventListener('resize', fitCanvas);
  if ('ResizeObserver' in window) new ResizeObserver(fitCanvas).observe(canvas);
  catalogFrame.addEventListener('load', discoverCatalog);
  updateViewControls();
  refreshModelOptions();
  fitCanvas();
  function animateCharacterPreview() {
    if (family.value === 'character') draw();
    window.requestAnimationFrame(animateCharacterPreview);
  }
  window.requestAnimationFrame(animateCharacterPreview);
})();
