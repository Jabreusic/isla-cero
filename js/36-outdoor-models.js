// Modelos 3D exteriores: UBOX (caja de servicios), props callejeros (0-14) e hitos estáticos.
(function (models) {
  const faces = (front, side = front, top = side, back = side) => ({
    front, back, left: side, right: side, top, bottom: '#1e293b'
  });
  const part = (id, x, y, z, w, h, d, front, side = front, top = side, extra) => ({
    id, name: id, position: { x, y, z }, size: { x: w, y: h, z: d },
    faces: faces(front, side, top),
    ...extra
  });
  const add = (fullKey, x, y, z, parts) => {
    if (models[fullKey]) return;
    models[fullKey] = {
      bounds: { x, y, z },
      parts,
      colliders: [{ id: 'main', name: fullKey.split(':')[1], position: { x: 0, y: y / 2, z: 0 }, size: { x, y, z } }]
    };
  };

  // --- 1. UBOX (Caja de servicios públicos: medidor eléctrico + tubería de agua + llave) ---
  add('furniture:ubox', .72, 2.95, .52, [
    part('conduit-elec', .08, .48, 0, .09, .96, .09, '#475569', '#334155', '#64748b', { shape: 'cylinder', segments: 8 }),
    part('service-tube', .08, 2.12, 0, .11, 1.55, .11, '#64748b', '#475569', '#94a3b8', { shape: 'cylinder', segments: 10, layer: 2 }),
    part('service-head', .08, 2.82, 0, .38, .14, .38, '#334155', '#1e293b', '#64748b', { shape: 'cylinder', segments: 10, layer: 3 }),
    part('service-anchor', .08, 2.69, 0, .18, .12, .18, '#94a3b8', '#64748b', '#cbd5e1', { shape: 'cylinder', segments: 10, layer: 3 }),
    part('water-pipe', -.24, .56, -.04, .1, 1.12, .1, '#0284c7', '#0369a1', '#38bdf8', { shape: 'cylinder', segments: 8 }),
    part('water-valve', -.24, .76, .06, .14, .04, .14, '#dc2626', '#991b1b', '#ef4444', { shape: 'cylinder', tiltX: Math.PI / 2, segments: 8, layer: 2 }),
    part('meter-box', .08, 1.32, 0, .44, .76, .34, '#64748b', '#475569', '#94a3b8'),
    part('meter-door', .08, 1.32, .18, .38, .66, .025, '#94a3b8', '#64748b', '#cbd5e1', { layer: 1 }),
    part('meter-glass', .08, 1.44, .205, .2, .03, .2, '#e0f2fe', '#7dd3fc', '#bae6fd', { shape: 'cylinder', tiltX: Math.PI / 2, segments: 10, layer: 2 }),
    part('bolt-badge', .08, 1.14, .2, .14, .12, .015, '#facc15', '#eab308', '#fef08a', { layer: 2 }),
    part('rain-hood', .08, 1.72, .03, .48, .06, .4, '#475569', '#334155', '#64748b', { shape: 'wedge', slope: .35, layer: 2 })
  ]);

  add('sanitation:street-bin', .9, 1.3, .85, [
    part('bin-body', 0, .53, 0, .7, 1.02, .7, '@body', '@body-dark', '@body-light',
      { shape: 'cylinder', segments: 12 }),
    part('bin-rim', 0, 1.03, 0, .76, .12, .76, '#14532d', '#166534', '#22c55e',
      { shape: 'cylinder', segments: 12, layer: 1 }),
    part('bin-lid', 0, 1.12, 0, .9, .12, .85, '#14532d', '#166534', '#22c55e',
      { shape: 'cylinder', segments: 12, layer: 2 }),
    part('bin-handle', 0, 1.2, .18, .24, .05, .12, '#334155', '#1e293b', '#475569',
      { layer: 3 }),
    part('bin-label', 0, .66, .356, .28, .2, .02, '#bbf7d0', '#86efac', '#dcfce7',
      { layer: 2 })
  ]);

  // --- 2. PROPS EXTERIORES (prop:0 .. prop:14) ---

  // prop:0 Bolsa de basura
  add('prop:0', .9, .7, .8, [
    part('bag-main', 0, .26, 0, .74, .52, .68, '#1e293b', '#0f172a', '#334155', { shape: 'cylinder', segments: 10 }),
    part('bag-side', .22, .18, .12, .4, .36, .38, '#334155', '#1e293b', '#475569', { shape: 'cylinder', segments: 8, layer: 1 }),
    part('bag-tie', 0, .56, 0, .2, .12, .2, '#475569', '#334155', '#64748b', { shape: 'cylinder', segments: 8, layer: 2 }),
    part('bag-knot', 0, .65, 0, .28, .08, .22, '#1e293b', '#0f172a', '#334155', { layer: 2 })
  ]);

  // prop:1 Neumático / goma usada
  add('prop:1', .84, .8, .84, [
    part('tire-outer', 0, .4, 0, .78, .28, .78, '#1e293b', '#0f172a', '#334155', { shape: 'cylinder', tiltX: Math.PI / 2, segments: 12 }),
    part('tire-rim', 0, .4, .01, .42, .3, .42, '#94a3b8', '#64748b', '#cbd5e1', { shape: 'cylinder', tiltX: Math.PI / 2, segments: 10, layer: 1 }),
    part('tire-hub', 0, .4, .01, .16, .32, .16, '#475569', '#334155', '#64748b', { shape: 'cylinder', tiltX: Math.PI / 2, segments: 8, layer: 2 })
  ]);

  // prop:2 Caja de madera
  add('prop:2', .8, .7, .8, [
    part('crate-core', 0, .35, 0, .74, .66, .74, '#b45309', '#92400e', '#d97706'),
    part('rim-top', 0, .67, 0, .8, .07, .8, '#92400e', '#78350f', '#b45309', { layer: 1 }),
    part('rim-bot', 0, .035, 0, .8, .07, .8, '#92400e', '#78350f', '#b45309', { layer: 1 }),
    part('slat-mid', 0, .35, .38, .66, .1, .025, '#78350f', '#5b2d0b', '#92400e', { layer: 2 }),
    part('label', .16, .46, .385, .22, .14, .015, '#fef3c7', '#fde68a', '#ffffff', { layer: 3 })
  ]);

  // prop:3 Barril / tanque metálico
  add('prop:3', .6, .9, .6, [
    part('drum-body', 0, .45, 0, .54, .88, .54, '#1d4ed8', '#1e40af', '#3b82f6', { shape: 'cylinder', segments: 12 }),
    part('rib-low', 0, .28, 0, .58, .05, .58, '#1e3a8a', '#172554', '#1d4ed8', { shape: 'cylinder', segments: 12, layer: 1 }),
    part('rib-high', 0, .62, 0, .58, .05, .58, '#1e3a8a', '#172554', '#1d4ed8', { shape: 'cylinder', segments: 12, layer: 1 }),
    part('lid-rim', 0, .89, 0, .57, .04, .57, '#cbd5e1', '#94a3b8', '#e2e8f0', { shape: 'cylinder', segments: 12, layer: 2 })
  ]);

  // prop:4 Silla plástica / hielera de acera
  add('prop:4', .6, .95, .52, [
    part('seat', 0, .46, 0, .56, .08, .5, '#f8fafc', '#cbd5e1', '#ffffff'),
    part('backrest', 0, .72, -.22, .54, .46, .07, '#f1f5f9', '#cbd5e1', '#ffffff', { layer: 1 }),
    ...[-1, 1].flatMap(sx => [-1, 1].map(sz =>
      part(`leg-${sx}-${sz}`, sx * .23, .21, sz * .2, .06, .42, .06, '#e2e8f0', '#cbd5e1', '#f8fafc')))
  ]);

  // prop:5 Banca callejera
  add('prop:5', 1.4, .8, .55, [
    part('leg-l', -.54, .21, 0, .1, .42, .42, '#334155', '#1e293b', '#475569'),
    part('leg-r', .54, .21, 0, .1, .42, .42, '#334155', '#1e293b', '#475569'),
    part('seat', 0, .45, .04, 1.4, .08, .44, '#92400e', '#78350f', '#b45309', { layer: 1 }),
    part('back', 0, .68, -.2, 1.38, .22, .07, '#92400e', '#78350f', '#b45309', { layer: 1 })
  ]);

  // prop:6 Barrera vial amarilla y negra
  add('prop:6', 3.6, 1.05, .55, [
    part('leg-l', -1.4, .34, 0, .16, .68, .48, '#475569', '#334155', '#64748b'),
    part('leg-r', 1.4, .34, 0, .16, .68, .48, '#475569', '#334155', '#64748b'),
    part('board', 0, .82, 0, 3.6, .42, .12, '#facc15', '#eab308', '#fef08a', { layer: 1 }),
    ...[-1.2, -.4, .4, 1.2].map((x, i) =>
      part(`stripe-${i}`, x, .82, .07, .32, .4, .02, '#0f172a', '#020617', '#1e293b', { layer: 2 }))
  ]);

  // prop:7 Sombrilla de playa / puesto
  add('prop:7', 2.4, 2.2, 2.4, [
    part('base', 0, .06, 0, .5, .12, .5, '#475569', '#334155', '#64748b', { shape: 'cylinder', segments: 10 }),
    part('pole', 0, 1.02, 0, .1, 1.9, .1, '#92400e', '#78350f', '#b45309', { shape: 'cylinder', segments: 8 }),
    part('canopy-low', 0, 1.94, 0, 2.35, .24, 2.35, '#06b6d4', '#0891b2', '#22d3ee', { shape: 'cylinder', segments: 12, layer: 1 }),
    part('canopy-top', 0, 2.11, 0, 1.35, .16, 1.35, '#f59e0b', '#d97706', '#fbbf24', { shape: 'cylinder', segments: 12, layer: 2 })
  ]);

  // prop:8 Jardinera urbana 2041 con LED cian
  add('prop:8', 1.7, .92, .65, [
    part('planter', 0, .24, 0, 1.7, .48, .64, '#e2e8f0', '#cbd5e1', '#f8fafc'),
    part('led-bar', 0, .14, .33, 1.54, .07, .02, '#38bdf8', '#0284c7', '#7dd3fc', { layer: 2 }),
    part('bush-l', -.46, .66, 0, .54, .44, .46, '#15803d', '#166534', '#22c55e', { shape: 'cylinder', segments: 10, layer: 1 }),
    part('bush-c', 0, .74, 0, .62, .52, .5, '#16a34a', '#15803d', '#4ade80', { shape: 'cylinder', segments: 10, layer: 2 }),
    part('bush-r', .46, .66, 0, .54, .44, .46, '#15803d', '#166534', '#22c55e', { shape: 'cylinder', segments: 10, layer: 1 })
  ]);

  // prop:9 Tumbona de playa + tabla de surf
  add('prop:9', 1.8, 1.25, .75, [
    part('frame', -.15, .18, 0, 1.45, .16, .66, '#f8fafc', '#cbd5e1', '#ffffff'),
    part('cushion', -.15, .3, 0, 1.35, .1, .58, '#38bdf8', '#0284c7', '#7dd3fc', { layer: 1 }),
    part('headrest', -.72, .42, 0, .34, .18, .58, '#38bdf8', '#0284c7', '#7dd3fc', { shape: 'wedge', slope: .5, layer: 2 }),
    part('surfboard', .72, .62, -.05, .36, 1.22, .08, '#fbbf24', '#d97706', '#fde047', { tiltX: .12, layer: 2 })
  ]);

  // prop:10 Tanque de agua azul callejero
  add('prop:10', .92, 1.22, .92, [
    part('body', 0, .56, 0, .86, 1.1, .86, '#0284c7', '#0369a1', '#38bdf8', { shape: 'cylinder', segments: 12 }),
    part('rim', 0, 1.14, 0, .92, .12, .92, '#0369a1', '#075985', '#0284c7', { shape: 'cylinder', segments: 12, layer: 1 }),
    part('cap', 0, 1.21, 0, .5, .04, .5, '#1e293b', '#0f172a', '#334155', { shape: 'cylinder', segments: 10, layer: 2 })
  ]);

  // prop:11 Tendedero de ropa
  add('prop:11', 2.2, 1.9, .35, [
    part('post-l', -1.04, .95, 0, .1, 1.9, .1, '#78350f', '#5b2d0b', '#92400e'),
    part('post-r', 1.04, .95, 0, .1, 1.9, .1, '#78350f', '#5b2d0b', '#92400e'),
    part('line', 0, 1.76, 0, 2.08, .04, .04, '#cbd5e1', '#94a3b8', '#f8fafc', { layer: 1 }),
    part('shirt-0', -.66, 1.44, 0, .34, .54, .06, '#ef4444', '#dc2626', '#f87171', { layer: 2 }),
    part('shirt-1', -.22, 1.42, 0, .34, .56, .06, '#f8fafc', '#cbd5e1', '#ffffff', { layer: 2 }),
    part('shirt-2', .22, 1.44, 0, .34, .52, .06, '#38bdf8', '#0284c7', '#7dd3fc', { layer: 2 }),
    part('shirt-3', .66, 1.43, 0, .34, .54, .06, '#facc15', '#eab308', '#fef08a', { layer: 2 })
  ]);

  // prop:12 Farola LED urbana moderna
  add('prop:12', 1.45, 3.6, .35, [
    part('base', 0, .18, 0, .32, .36, .32, '#1e293b', '#0f172a', '#334155', { shape: 'cylinder', segments: 8 }),
    part('pole', 0, 1.85, 0, .16, 3.3, .16, '#cbd5e1', '#94a3b8', '#f1f5f9', { shape: 'cylinder', segments: 8 }),
    part('led-strip', 0, 1.85, .09, .05, 2.2, .02, '#38bdf8', '#0284c7', '#7dd3fc', { layer: 2 }),
    part('crossbar', 0, 3.52, 0, 1.42, .14, .2, '#1e293b', '#0f172a', '#334155', { layer: 1 }),
    part('lamp-l', -.58, 3.4, 0, .28, .12, .22, '#e0f2fe', '#7dd3fc', '#ffffff', { layer: 2 }),
    part('lamp-r', .58, 3.4, 0, .28, .12, .22, '#e0f2fe', '#7dd3fc', '#ffffff', { layer: 2 })
  ]);

  // prop:13 Cono vial + caja eléctrica baja
  add('prop:13', .95, .95, .55, [
    part('cone-pad', -.26, .025, .06, .38, .05, .38, '#1f2937', '#111827', '#334155'),
    part('cone-base', -.26, .065, .06, .32, .03, .32, '#ea580c', '#c2410c', '#fb923c', { layer: 1 }),
    part('cone-body', -.26, .37, .06, .30, .58, .30, '#f97316', '#ea580c', '#fb923c', { shape: 'cone', topRadius: .14, segments: 12, layer: 1 }),
    part('cone-stripe', -.26, .34, .06, .235, .11, .235, '#f8fafc', '#e2e8f0', '#ffffff', { shape: 'cone', topRadius: .39, segments: 12, layer: 2 }),
    part('cone-stripe-top', -.26, .51, .06, .165, .085, .165, '#f8fafc', '#e2e8f0', '#ffffff', { shape: 'cone', topRadius: .38, segments: 12, layer: 2 }),
    part('elec-box', .24, .47, -.04, .48, .92, .42, '#475569', '#334155', '#64748b'),
    part('elec-door', .24, .47, .18, .38, .76, .02, '#64748b', '#475569', '#94a3b8', { layer: 2 })
  ]);

  // prop:14 Árbol urbano en maceta
  add('prop:14', 1.0, 1.35, 1.0, [
    part('pot', 0, .32, 0, .92, .64, .92, '#f8fafc', '#cbd5e1', '#ffffff'),
    part('soil', 0, .63, 0, .82, .04, .82, '#5b3a29', '#451a03', '#78350f', { layer: 1 }),
    part('trunk', 0, .84, 0, .14, .42, .14, '#78350f', '#5b2d0b', '#92400e', { shape: 'cylinder', segments: 8 }),
    part('crown', 0, 1.12, 0, .84, .48, .84, '#10b981', '#059669', '#34d399', { shape: 'cylinder', segments: 10, layer: 2 })
  ]);

  // prop:15 Tótem holográfico del Consorcio Cero
  add('prop:15', .8, 2.5, .6, [
    part('base', 0, .08, 0, .68, .16, .5, '#334155', '#1e293b', '#475569'),
    part('frame', 0, 1.3, 0, .62, 2.28, .42, '#0f172a', '#020617', '#1e293b'),
    part('screen', 0, 1.47, .23, .48, 1.38, .025, '#0c4a6e', '#075985', '#0e7490', { layer: 1 }),
    part('status', 0, 2.12, .25, .38, .12, .02, '#38bdf8', '#0284c7', '#7dd3fc', { layer: 2 }),
    part('line-0', -.04, 1.76, .25, .3, .06, .02, '#7dd3fc', '#38bdf8', '#bae6fd', { layer: 2 }),
    part('line-1', .02, 1.58, .25, .36, .05, .02, '#7dd3fc', '#38bdf8', '#bae6fd', { layer: 2 }),
    part('scan', 0, 1.22, .25, .4, .035, .02, '#22d3ee', '#06b6d4', '#67e8f9', { layer: 2 })
  ]);

  // --- 3. HITOS EXTERIORES ESTÁTICOS (landmarks) ---

  // landmark:watertower (Torre de agua CERO-AGUA)
  add('landmark:watertower', 3.4, 7.8, 3.4, [
    ...[-1, 1].flatMap(sx => [-1, 1].map(sz =>
      part(`leg-${sx}-${sz}`, sx * 1.0, 2.4, sz * 1.0, .28, 4.8, .28, '#475569', '#334155', '#64748b'))),
    part('brace-front', 0, 2.5, 1.0, 2.0, .18, .18, '#64748b', '#475569', '#94a3b8', { layer: 1 }),
    part('brace-back', 0, 2.5, -1.0, 2.0, .18, .18, '#64748b', '#475569', '#94a3b8', { layer: 1 }),
    part('platform', 0, 4.85, 0, 3.3, .22, 3.3, '#334155', '#1e293b', '#475569', { layer: 1 }),
    part('tank', 0, 6.2, 0, 2.9, 2.5, 2.9, '#0284c7', '#0369a1', '#38bdf8', { shape: 'cylinder', segments: 12, layer: 1 }),
    part('tank-band', 0, 6.2, 0, 2.96, .32, 2.96, '#f8fafc', '#e2e8f0', '#ffffff', { shape: 'cylinder', segments: 12, layer: 2 }),
    part('roof', 0, 7.6, 0, 3.15, .36, 3.15, '#1e293b', '#0f172a', '#334155', { shape: 'cylinder', segments: 12, layer: 2 })
  ]);

  // landmark:hoop (Cancha de baloncesto)
  add('landmark:hoop', 1.6, 4.0, 1.3, [
    part('base', 0, .14, -.3, .65, .28, .65, '#334155', '#1e293b', '#475569'),
    part('post', 0, 1.85, -.3, .22, 3.4, .22, '#475569', '#334155', '#64748b'),
    part('arm', 0, 3.32, -.05, .22, .22, .65, '#475569', '#334155', '#64748b', { layer: 1 }),
    part('backboard', 0, 3.45, .26, 1.6, 1.05, .1, '#f8fafc', '#cbd5e1', '#ffffff', { layer: 2 }),
    part('shooter-box', 0, 3.32, .32, .56, .42, .02, '#dc2626', '#991b1b', '#ef4444', { layer: 3 }),
    part('rim', 0, 3.08, .54, .52, .06, .52, '#f97316', '#ea580c', '#fb923c', { shape: 'cylinder', segments: 10, layer: 3 })
  ]);

  const customBillboard=!!models['landmark:billboard'];
  add('landmark:billboard', 5.6, 5.3, 1.2, [
    ...[-1, 1].map(side =>
      part(`post-${side}`, side * 1.8, 1.6, 0, .35, 3.2, .35, '#94a3b8', '#64748b', '#cbd5e1')),
    part('screen-frame', 0, 4.05, 0, 5.6, 2.5, .4, '#0f172a', '#1e293b', '#334155'),
    part('display', 0, 4.05, .22, 5.0, 1.8, .035, '#0c4a6e', '#075985', '#0e7490', { layer: 1 }),
    part('display-line-0', 0, 4.48, .245, 3.8, .1, .02, '#38bdf8', '#0284c7', '#7dd3fc', { layer: 2 }),
    part('display-line-1', -.3, 4.2, .245, 3.2, .08, .02, '#fde047', '#eab308', '#fef08a', { layer: 2 }),
    part('display-line-2', .2, 3.92, .245, 3.6, .08, .02, '#7dd3fc', '#38bdf8', '#bae6fd', { layer: 2 })
  ]);

  const customKiosk=!!models['landmark:kiosk'];
  add('landmark:kiosk', 2.8, 2.65, 1.8, [
    part('counter-body', 0, .525, 0, 2.6, 1.05, 1.6, '#dc2626', '#991b1b', '#ef4444'),
    part('service-window', 0, 1.22, .82, 1.45, .45, .035, '#38bdf8', '#0284c7', '#7dd3fc', { layer: 1 }),
    part('counter-lip', 0, 1.02, .91, 2.72, .12, .12, '#f8fafc', '#cbd5e1', '#ffffff', { layer: 2 }),
    part('roof', 0, 2.475, 0, 2.8, .35, 1.8, '#facc15', '#ca8a04', '#fde047', { layer: 1 }),
    part('roof-trim', 0, 2.28, 0, 2.72, .08, 1.72, '#b45309', '#92400e', '#d97706', { layer: 2 }),
    ...[-1, 1].map(side =>
      part(`front-post-${side}`, side * 1.1, 1.675, .6, .14, 1.25, .14, '#cbd5e1', '#94a3b8', '#ffffff', { layer: 2 }))
  ]);
  if(!customBillboard)models['landmark:billboard'].pilotOnly=true;
  if(!customKiosk)models['landmark:kiosk'].pilotOnly=true;

  // landmark:cont (Contenedores portuarios apilados)
  add('landmark:cont', 3.2, 4.9, 6.2, [
    part('bottom-cont', 0, 1.25, 0, 3.2, 2.5, 6.2, '#b91c1c', '#991b1b', '#dc2626'),
    part('top-cont', 0, 3.7, -.1, 3.08, 2.4, 5.8, '#1d4ed8', '#1e40af', '#2563eb', { layer: 1 }),
    ...[-1.8, 0, 1.8].map((z, i) =>
      part(`rib-bot-${i}`, 0, 1.25, z, 3.26, 2.3, .18, '#991b1b', '#7f1d1d', '#b91c1c', { layer: 2 })),
    ...[-1.6, 0, 1.6].map((z, i) =>
      part(`rib-top-${i}`, 0, 3.7, z, 3.14, 2.2, .18, '#1e40af', '#1e3a8a', '#1d4ed8', { layer: 2 }))
  ]);

  // landmark:crane (Grúa pórtico portuaria)
  add('landmark:crane', 9.5, 8.6, 3.0, [
    part('leg-back', -1.8, 3.6, -1.0, 1.0, 7.2, 1.0, '#eab308', '#ca8a04', '#fde047'),
    part('leg-front', -1.8, 3.6, 1.0, 1.0, 7.2, 1.0, '#eab308', '#ca8a04', '#fde047'),
    part('cross-tie', -1.8, 3.8, 0, .6, .4, 1.8, '#ca8a04', '#a16207', '#eab308', { layer: 1 }),
    part('boom', .8, 7.8, 0, 9.5, 1.15, 1.5, '#facc15', '#ca8a04', '#fef08a', { layer: 1 }),
    part('cab', -1.2, 6.1, 0, 2.0, 1.7, 1.7, '#1e293b', '#0f172a', '#334155', { layer: 2 }),
    part('cab-glass', -.18, 6.2, 0, .06, .95, 1.3, '#38bdf8', '#7dd3fc', '#bae6fd', { layer: 3 }),
    part('trolley', 2.8, 7.05, 0, 1.2, .45, 1.1, '#334155', '#1e293b', '#475569', { layer: 2 })
  ]);

  add('landmark:fountain', 4.4, 2.2, 4.4, [
    part('basin-base', 0, .27, 0, 4.2, .54, 4.2, '#1e293b', '#334155', '#0f172a', { shape: 'cylinder', segments: 12 }),
    part('basin-rim', 0, .62, 0, 3.8, .16, 3.8, '#0284c7', '#38bdf8', '#0369a1', { shape: 'cylinder', segments: 12, layer: 1 }),
    part('water-surface', 0, .66, 0, 3.3, .08, 3.3, '#0284c7', '#38bdf8', '#0369a1', { shape: 'cylinder', segments: 12, layer: 2 }),
    part('jet-pedestal', 0, 1.15, 0, .9, .92, .9, '#cbd5e1', '#f8fafc', '#94a3b8', { shape: 'cylinder', segments: 10, layer: 2 }),
    part('hologram-core', 0, 1.76, 0, .2, .42, .2, '#38bdf8', '#7dd3fc', '#bae6fd', { layer: 3 }),
    part('hologram-ring-x', 0, 1.8, 0, 1.1, .06, .18, '#7dd3fc', '#38bdf8', '#bae6fd', { layer: 3 }),
    part('hologram-ring-z', 0, 1.8, 0, .18, .06, 1.1, '#7dd3fc', '#38bdf8', '#bae6fd', { layer: 3 })
  ]);

  add('landmark:ship', 7.0, 7.2, 18.0, [
    part('keel', 0, .3, -.2, 5.4, .55, 14.8, '#334155', '#475569', '#1e293b'),
    part('hull', 0, 1.38, 0, 6.8, 2.2, 17.5, '#991b1b', '#b91c1c', '#7f1d1d', { shape: 'wedge', slope: .42 }),
    part('main-deck', 0, 2.48, -.1, 6.5, .28, 16.7, '#334155', '#475569', '#1e293b', { layer: 1 }),
    part('container-blue', -1.45, 3.68, 2.25, 2.35, 2.1, 5.2, '#2563eb', '#3b82f6', '#1d4ed8', { layer: 2 }),
    part('container-green', 1.25, 3.68, 2.25, 2.35, 2.1, 5.2, '#059669', '#10b981', '#047857', { layer: 2 }),
    part('container-orange', 0, 4.72, 2.25, 2.55, 1.85, 4.8, '#d97706', '#f59e0b', '#b45309', { layer: 3 }),
    part('bridge-lower', 0, 3.68, -5.25, 5.6, 2.15, 4.2, '#f8fafc', '#ffffff', '#cbd5e1', { layer: 2 }),
    part('bridge-upper', 0, 5.46, -5.55, 3.6, 1.25, 2.6, '#f8fafc', '#ffffff', '#cbd5e1', { layer: 3 }),
    part('bridge-windows', 0, 5.42, -4.2, 2.9, .52, .06, '#38bdf8', '#7dd3fc', '#bae6fd', { layer: 4 }),
    part('funnel', 0, 6.48, -5.8, .9, .75, .9, '#dc2626', '#ef4444', '#991b1b', { layer: 4 }),
    part('bow-marker', 0, 2.65, 7.6, .18, .25, .18, '#facc15', '#fde047', '#ca8a04', { layer: 4 })
  ]);

  add('landmark:yacht', 4.8, 3.2, 11.0, [
    part('hull', 0, .72, 0, 4.2, 1.3, 10.5, '#f8fafc', '#ffffff', '#cbd5e1', { shape: 'wedge', slope: .48 }),
    part('waterline', 0, .45, 0, 4.25, .2, 10.2, '#06b6d4', '#22d3ee', '#0891b2', { layer: 1 }),
    part('deck', 0, 1.35, -.15, 4.0, .22, 8.8, '#f8fafc', '#ffffff', '#cbd5e1', { layer: 1 }),
    part('cabin', 0, 2.02, -.8, 3.2, 1.25, 5.2, '#ffffff', '#f8fafc', '#cbd5e1', { layer: 2 }),
    part('cabin-window', 0, 2.1, 1.85, 2.65, .52, .06, '#0284c7', '#38bdf8', '#0369a1', { layer: 3 }),
    part('upper-deck', 0, 2.78, -1.0, 2.5, .22, 3.4, '#ffffff', '#f8fafc', '#cbd5e1', { layer: 3 }),
    part('mast', 0, 3.0, -3.2, .08, .5, .08, '#94a3b8', '#64748b', '#cbd5e1', { layer: 3 })
  ]);

  add('landmark:statue', 2.4, 4.4, 2.4, [
    part('plinth', 0, .55, 0, 2.4, 1.1, 2.4, '#0f172a', '#334155', '#020617'),
    part('monument', 0, 2.25, 0, 1.05, 2.3, 1.05, '#eab308', '#fde047', '#ca8a04', { layer: 1 }),
    part('crown', 0, 3.55, 0, .72, .42, .72, '#facc15', '#fde047', '#ca8a04', { layer: 2 }),
    part('led-ring-front', 0, 3.28, .68, 1.55, .08, .08, '#38bdf8', '#7dd3fc', '#bae6fd', { layer: 3 }),
    part('led-ring-back', 0, 3.28, -.68, 1.55, .08, .08, '#38bdf8', '#7dd3fc', '#bae6fd', { layer: 3 }),
    part('led-ring-left', -.68, 3.28, 0, .08, .08, 1.35, '#38bdf8', '#7dd3fc', '#bae6fd', { layer: 3 }),
    part('led-ring-right', .68, 3.28, 0, .08, .08, 1.35, '#38bdf8', '#7dd3fc', '#bae6fd', { layer: 3 })
  ]);

  add('landmark:busstop', 1.8, 2.8, 3.8, [
    part('glass-panel', -.58, 1.28, 0, .14, 2.56, 3.6, '#0284c7', '#7dd3fc', '#0369a1'),
    part('roof', .35, 2.55, 0, 1.65, .22, 3.8, '#0f172a', '#334155', '#020617', { layer: 1 }),
    part('roof-sign', .35, 2.34, 1.4, .85, .12, .48, '#38bdf8', '#7dd3fc', '#bae6fd', { layer: 2 }),
    part('bench-seat', .35, .48, -.15, 1.3, .12, 1.75, '#92400e', '#78350f', '#b45309', { layer: 1 }),
    part('bench-back', .35, .88, -.95, 1.3, .68, .12, '#92400e', '#78350f', '#b45309', { layer: 1 }),
    part('light-bar', .35, 2.2, -.2, 1.2, .06, .12, '#bae6fd', '#7dd3fc', '#ffffff', { layer: 2 })
  ]);

  add('landmark:silo', 5.4, 8.2, 3.4, [
    part('silo-left', -1.25, 3.1, 0, 2.1, 6.2, 2.1, '#64748b', '#94a3b8', '#475569', { shape: 'cylinder', segments: 12 }),
    part('silo-right', 1.3, 3.9, 0, 1.7, 7.8, 1.7, '#475569', '#64748b', '#334155', { shape: 'cylinder', segments: 12 }),
    part('roof-left', -1.25, 6.35, 0, 2.1, .35, 2.1, '#94a3b8', '#cbd5e1', '#64748b', { shape: 'cylinder', segments: 12, layer: 1 }),
    part('roof-right', 1.3, 7.9, 0, 1.7, .3, 1.7, '#64748b', '#94a3b8', '#475569', { shape: 'cylinder', segments: 12, layer: 1 }),
    part('pipe-left', -.15, 1.55, 1.05, .18, 3.1, .18, '#94a3b8', '#64748b', '#cbd5e1', { layer: 2 }),
    part('pipe-top', .55, 2.95, 1.05, 1.25, .18, .18, '#94a3b8', '#64748b', '#cbd5e1', { layer: 2 }),
    part('warning-band', 1.3, 5.9, .86, 1.74, .28, .08, '#facc15', '#eab308', '#fef08a', { layer: 2 })
  ]);

  add('landmark:lifeguard', 2.4, 4.5, 2.4, [
    ...[-1, 1].flatMap(x => [-1, 1].map(z =>
      part(`leg-${x}-${z}`, x * .8, 1.2, z * .8, .2, 2.4, .2, '#8d5524', '#a47148', '#6b4a2e'))),
    part('platform', 0, 2.42, 0, 2.25, .18, 2.25, '#b45309', '#92400e', '#d97706', { layer: 1 }),
    part('hut', 0, 3.12, 0, 2.2, 1.3, 2.2, '#f8fafc', '#ffffff', '#cbd5e1', { layer: 2 }),
    part('window-front', 0, 3.25, 1.12, 1.25, .55, .05, '#38bdf8', '#7dd3fc', '#bae6fd', { layer: 3 }),
    part('roof', 0, 4.05, 0, 2.5, .35, 2.5, '#ef4444', '#f87171', '#dc2626', { layer: 3 }),
    part('ladder', -.9, 1.2, 1.14, .55, 2.3, .08, '#cbd5e1', '#94a3b8', '#ffffff', { layer: 2 })
  ]);

  add('landmark:stage', 5.2, 3.4, 3.6, [
    part('platform', 0, .35, 0, 5.0, .7, 3.4, '#7c3aed', '#a855f7', '#5b21b6'),
    part('back-wall', 0, 2.05, -1.45, 5.0, 2.7, .25, '#1e1b4b', '#312e81', '#0f172a', { layer: 1 }),
    part('front-lip', 0, .76, 1.65, 5.2, .12, .18, '#c4b5fd', '#a78bfa', '#ddd6fe', { layer: 2 }),
    part('speaker-left', -2.05, 1.25, .75, .7, 1.5, .65, '#0f172a', '#1e293b', '#020617', { layer: 2 }),
    part('speaker-right', 2.05, 1.25, .75, .7, 1.5, .65, '#0f172a', '#1e293b', '#020617', { layer: 2 }),
    part('light-truss', 0, 3.1, -.95, 4.7, .12, .12, '#94a3b8', '#64748b', '#cbd5e1', { layer: 2 }),
    part('spotlight-pink', -1.55, 2.95, -.7, .28, .24, .28, '#f472b6', '#ec4899', '#fbcfe8', { layer: 3 }),
    part('spotlight-blue', 0, 2.95, -.7, .28, .24, .28, '#38bdf8', '#0284c7', '#bae6fd', { layer: 3 }),
    part('spotlight-yellow', 1.55, 2.95, -.7, .28, .24, .28, '#facc15', '#eab308', '#fef08a', { layer: 3 })
  ]);

  for (const type of ['fountain', 'ship', 'yacht', 'statue', 'busstop', 'silo', 'lifeguard', 'stage'])
    models[`landmark:${type}`].pilotOnly = true;
})(window.ISLA_MODEL_DATA.models);
