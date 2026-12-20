// Fase 7: variantes 3D contextuales (hogar vs negocio, clínica, casino, bar, oficina, boutique).
(function (models) {
  const faces = (front, side = front, top = side, back = side) => ({
    front, back, left: side, right: side, top, bottom: side
  });
  const part = (id, x, y, z, w, h, d, front, side = front, top = side, extra) => ({
    id, name: id, position: { x, y, z }, size: { x: w, y: h, z: d },
    faces: faces(front, side, top),
    ...extra
  });
  const add = (key, x, y, z, parts) => {
    if (models[`furniture:${key}`]) return;
    models[`furniture:${key}`] = {
      bounds: { x, y, z },
      parts,
      colliders: [{ id: 'main', name: key, position: { x: 0, y: y / 2, z: 0 }, size: { x, y, z } }]
    };
  };

  // Silla plástica monobloque dominicana (colmados, patios, salas de espera populares)
  add('plastic-chair', .54, .84, .54, [
    part('leg-fl', -.21, .22, .21, .055, .44, .055, '#f8fafc', '#e2e8f0', '#ffffff'),
    part('leg-fr', .21, .22, .21, .055, .44, .055, '#f8fafc', '#e2e8f0', '#ffffff'),
    part('leg-bl', -.21, .22, -.21, .055, .44, .055, '#f8fafc', '#e2e8f0', '#ffffff'),
    part('leg-br', .21, .22, -.21, .055, .44, .055, '#f8fafc', '#e2e8f0', '#ffffff'),
    part('seat', 0, .45, 0, .48, .05, .46, '@body', '@body-dark', '@body-light', { layer: 1 }),
    part('backrest', 0, .66, -.21, .46, .36, .05, '@body', '@body-dark', '@body-light', { layer: 1 }),
    part('arm-l', -.23, .57, -.02, .05, .05, .42, '@body-light', '@body', '#ffffff', { layer: 2 }),
    part('arm-r', .23, .57, -.02, .05, .05, .42, '@body-light', '@body', '#ffffff', { layer: 2 })
  ]);

  // Secadora industrial autoservicio (lavanderías)
  add('laundry-dryer', 1.25, 1.35, .95, [
    part('base', 0, .08, 0, 1.22, .16, .9, '#334155', '#1e293b', '#475569'),
    part('body', 0, .72, 0, 1.22, 1.12, .9, '#e2e8f0', '#cbd5e1', '#f8fafc'),
    part('vent-strip', 0, 1.24, .46, 1.1, .14, .03, '#f59e0b', '#d97706', '#fbbf24', { layer: 1 }),
    part('drum-ring', 0, .68, .46, .7, .7, .05, '#475569', '#334155', '#64748b', { shape: 'cylinder', tiltX: Math.PI / 2, segments: 12, layer: 2 }),
    part('drum-window', 0, .68, .48, .54, .54, .03, '#1e293b', '#0f172a', '#334155', { shape: 'cylinder', tiltX: Math.PI / 2, segments: 12, layer: 3 }),
    part('lint-drawer', 0, .22, .46, .76, .12, .03, '#94a3b8', '#64748b', '#cbd5e1', { layer: 2 })
  ]);

  // Monitor médico de signos vitales (clínicas y dispensarios)
  add('medical-monitor', .68, 1.45, .58, [
    part('caster-base', 0, .06, 0, .56, .1, .52, '#475569', '#334155', '#64748b'),
    part('pole', 0, .66, 0, .08, 1.12, .08, '#cbd5e1', '#94a3b8', '#f8fafc', { shape: 'cylinder', segments: 8 }),
    part('tray', 0, .86, .08, .48, .05, .36, '#e2e8f0', '#cbd5e1', '#ffffff', { layer: 1 }),
    part('monitor-case', 0, 1.26, 0, .52, .38, .22, '#f8fafc', '#cbd5e1', '#ffffff', { layer: 1 }),
    part('ecg-screen', 0, 1.27, .115, .42, .26, .02, '#0f172a', '#020617', '#22c55e', { layer: 2 }),
    part('ecg-trace', 0, 1.28, .128, .34, .04, .01, '#22c55e', '#16a34a', '#4ade80', { layer: 3 })
  ]);

  // Pupitre escolar / aula (institutos y escuelas)
  add('school-desk', 1.1, .78, .72, [
    part('frame-l', -.46, .36, 0, .06, .72, .54, '#475569', '#334155', '#64748b'),
    part('frame-r', .46, .36, 0, .06, .72, .54, '#475569', '#334155', '#64748b'),
    part('book-tray', 0, .58, 0, .92, .05, .46, '#94a3b8', '#64748b', '#cbd5e1', { layer: 1 }),
    part('desk-top', 0, .74, 0, 1.06, .06, .58, '#d97706', '#b45309', '#f59e0b', { layer: 1 }),
    part('notebook', -.18, .785, .02, .24, .025, .32, '#f8fafc', '#e2e8f0', '#38bdf8', { layer: 2 })
  ]);

  // Lavadora industrial autoservicio (acero inoxidable con tambor frontal grande y ranura de monedas)
  add('commercial-washer', 1.4, 1.2, .95, [
    part('plinth', 0, .08, 0, 1.36, .16, .9, '#334155', '#1e293b', '#475569'),
    part('steel-chassis', 0, .64, 0, 1.36, .98, .9, '#cbd5e1', '#94a3b8', '#e2e8f0'),
    part('control-hood', 0, 1.13, -.14, 1.34, .14, .56, '#0284c7', '#0369a1', '#38bdf8', { layer: 1 }),
    part('coin-box', .42, 1.02, .46, .24, .18, .05, '#1e293b', '#0f172a', '#475569', { layer: 2 }),
    part('coin-slot', .42, 1.03, .49, .04, .09, .015, '#facc15', '#eab308', '#fef08a', { layer: 3 }),
    part('soap-tray', -.38, 1.02, .46, .34, .12, .04, '#f8fafc', '#cbd5e1', '#ffffff', { layer: 2 }),
    part('drum-rim', 0, .54, .46, .66, .66, .06, '#475569', '#334155', '#94a3b8', { shape: 'cylinder', tiltX: Math.PI / 2, segments: 12, layer: 2 }),
    part('drum-glass', 0, .54, .48, .5, .5, .04, '#0f172a', '#020617', '#38bdf8', { shape: 'cylinder', tiltX: Math.PI / 2, segments: 12, layer: 3 }),
    part('status-led', -.08, 1.04, .465, .14, .05, .02, '#22c55e', '#16a34a', '#4ade80', { layer: 3 })
  ]);

  // Estufa comercial de acero inoxidable (negocio/restaurante, distinta a la estufa blanca de hogar)
  add('commercial-stove', 1.1, 1.15, .8, [
    part('steel-body', 0, .44, 0, 1.06, .8, .76, '#94a3b8', '#64748b', '#cbd5e1'),
    part('backsplash', 0, .99, -.345, 1.04, .32, .07, '#94a3b8', '#64748b', '#cbd5e1', { layer: 1 }),
    part('top-shelf', 0, 1.13, -.27, 1.02, .04, .2, '#cbd5e1', '#94a3b8', '#e2e8f0', { layer: 2 }),
    part('grate-deck', 0, .86, .03, 1.04, .06, .66, '#1e293b', '#0f172a', '#334155', { layer: 1 }),
    ...[-.34, 0, .34].flatMap((x, i) => [-.14, .18].map((z, j) =>
      part(`burner-${i}-${j}`, x, .905, z, .22, .03, .22, '#0f172a', '#020617', '#334155', { shape: 'cylinder', segments: 8, layer: 2 }))),
    part('oven-left', -.25, .4, .39, .46, .52, .025, '#cbd5e1', '#94a3b8', '#e2e8f0', { layer: 2 }),
    part('oven-right', .25, .4, .39, .46, .52, .025, '#cbd5e1', '#94a3b8', '#e2e8f0', { layer: 2 }),
    part('handle-left', -.25, .6, .415, .34, .03, .025, '#334155', '#1e293b', '#475569', { layer: 3 }),
    part('handle-right', .25, .6, .415, .34, .03, .025, '#334155', '#1e293b', '#475569', { layer: 3 }),
    ...[-.38, -.23, -.08, .08, .23, .38].map((x, i) =>
      part(`knob-${i}`, x, .76, .398, .055, .025, .055, '#dc2626', '#991b1b', '#ef4444', { shape: 'cylinder', tiltX: Math.PI / 2, segments: 8, layer: 3 }))
  ]);

  // Cuarto frío / Cámara frigorífica comercial (negocio)
  add('walkin-cooler', 1.2, 2.0, .9, [
    part('insulated-box', 0, 1.0, 0, 1.18, 1.98, .88, '#cbd5e1', '#94a3b8', '#e2e8f0'),
    part('door-panel', 0, .98, .45, .94, 1.78, .03, '#e2e8f0', '#94a3b8', '#f8fafc', { layer: 1 }),
    part('kickplate', 0, .24, .47, .92, .34, .016, '#64748b', '#475569', '#94a3b8', { layer: 2 }),
    part('chrome-latch', .34, 1.04, .485, .08, .38, .05, '#475569', '#334155', '#cbd5e1', { layer: 3 }),
    part('hinge-top', -.46, 1.56, .47, .07, .16, .04, '#475569', '#334155', '#94a3b8', { layer: 2 }),
    part('hinge-bot', -.46, .48, .47, .07, .16, .04, '#475569', '#334155', '#94a3b8', { layer: 2 }),
    part('temp-gauge', -.24, 1.66, .475, .24, .1, .02, '#0f172a', '#020617', '#1e293b', { layer: 2 }),
    part('temp-led', -.24, 1.66, .49, .16, .045, .01, '#38bdf8', '#0284c7', '#7dd3fc', { layer: 3 }),
    part('condenser-top', 0, 1.94, -.12, .72, .12, .48, '#475569', '#334155', '#64748b', { layer: 2 })
  ]);

  // Mesa de preparación / mesa comercial de acero inoxidable (distinta a mesa de comedor de madera)
  add('prep-table', 1.3, .88, .75, [
    part('steel-top', 0, .82, 0, 1.3, .09, .75, '#cbd5e1', '#94a3b8', '#f1f5f9', { layer: 1 }),
    part('rear-lip', 0, .895, -.34, 1.28, .08, .05, '#94a3b8', '#64748b', '#cbd5e1', { layer: 2 }),
    part('undershelf', 0, .26, 0, 1.18, .05, .64, '#94a3b8', '#64748b', '#cbd5e1', { layer: 1 }),
    ...[-1, 1].flatMap(sx => [-1, 1].map(sz =>
      part(`leg-${sx}-${sz}`, sx * .58, .4, sz * .31, .065, .8, .065, '#64748b', '#475569', '#94a3b8', { shape: 'cylinder', segments: 8 }))),
    part('cutting-board', -.25, .88, .05, .44, .03, .34, '#f8fafc', '#cbd5e1', '#ffffff', { layer: 2 })
  ]);

  // Barra de bar / club / cantina (distinta al mostrador de colmado)
  add('bar-counter', 2.4, 1.1, .95, [
    part('bar-body', 0, .5, 0, 2.34, .96, .76, '@body', '@body-dark', '@body-light'),
    part('bar-top', 0, 1.03, .04, 2.4, .1, .92, '#1e293b', '#0f172a', '#334155', { layer: 1 }),
    part('front-inlay', 0, .54, .395, 2.1, .68, .025, '@body-dark', '#0f172a', '@body', { layer: 2 }),
    part('led-strip', 0, .94, .41, 2.16, .04, .02, '#38bdf8', '#0284c7', '#7dd3fc', { layer: 3 }),
    part('footrail', 0, .14, .44, 2.24, .05, .05, '#eab308', '#a16207', '#facc15', { shape: 'cylinder', segments: 8, layer: 3 }),
    part('bottle-1', -.68, 1.2, -.16, .09, .24, .09, '#22c55e', '#16a34a', '#4ade80', { shape: 'cylinder', segments: 8, layer: 2 }),
    part('bottle-2', -.52, 1.21, -.18, .09, .26, .09, '#f59e0b', '#d97706', '#fbbf24', { shape: 'cylinder', segments: 8, layer: 2 }),
    part('bottle-3', -.36, 1.19, -.15, .09, .22, .09, '#ef4444', '#dc2626', '#f87171', { shape: 'cylinder', segments: 8, layer: 2 }),
    part('tap-tower', .58, 1.22, -.1, .16, .28, .12, '#cbd5e1', '#94a3b8', '#f8fafc', { layer: 2 })
  ]);

  // Mostrador de recepción / admisión / ventanilla (oficinas, clínica, hotel, policía)
  add('reception-desk', 2.4, 1.1, 1.0, [
    part('base-desk', 0, .42, -.04, 2.34, .82, .86, '#e2e8f0', '#cbd5e1', '#f8fafc'),
    part('front-accent', 0, .5, .41, 2.18, .78, .04, '@body', '@body-dark', '@body-light', { layer: 1 }),
    part('transaction-top', 0, 1.03, .28, 2.38, .09, .38, '#f8fafc', '#cbd5e1', '#ffffff', { layer: 2 }),
    part('privacy-riser', 0, .92, .38, 2.32, .22, .06, '@body-dark', '#1e293b', '@body', { layer: 1 }),
    part('monitor-stand', -.45, .88, -.16, .12, .12, .12, '#334155', '#1e293b', '#475569', { layer: 2 }),
    part('monitor-screen', -.45, 1.03, -.14, .44, .26, .035, '#1e293b', '#0f172a', '#38bdf8', { layer: 3 }),
    part('desk-lamp', .68, .96, -.1, .14, .22, .14, '#cbd5e1', '#94a3b8', '#fef08a', { layer: 2 })
  ]);

  // Camilla clínica de observación (distinta a cama de hogar)
  add('clinic-gurney', 2.3, .85, 1.25, [
    part('frame-rail', 0, .44, 0, 2.18, .09, 1.12, '#cbd5e1', '#94a3b8', '#e2e8f0'),
    ...[-1, 1].flatMap(sx => [-1, 1].map(sz =>
      part(`leg-${sx}-${sz}`, sx * .94, .22, sz * .48, .07, .44, .07, '#94a3b8', '#64748b', '#cbd5e1', { shape: 'cylinder', segments: 8 }))),
    part('mattress', 0, .56, 0, 2.14, .16, 1.08, '#f8fafc', '#e2e8f0', '#ffffff', { layer: 1 }),
    part('teal-sheet', .22, .65, 0, 1.46, .05, 1.06, '#0d9488', '#0f766e', '#14b8a6', { layer: 2 }),
    part('pillow', -.76, .68, 0, .42, .09, .72, '#e0f2fe', '#bae6fd', '#f0f9ff', { layer: 2 }),
    part('rail-front', 0, .7, .56, 1.45, .14, .04, '#94a3b8', '#64748b', '#cbd5e1', { layer: 3 }),
    part('head-rail', -1.08, .68, 0, .05, .36, 1.06, '#94a3b8', '#64748b', '#cbd5e1', { layer: 2 }),
    part('iv-pole', -.98, .72, -.52, .045, .96, .045, '#cbd5e1', '#94a3b8', '#f8fafc', { shape: 'cylinder', segments: 8, layer: 2 })
  ]);

  // Camastro de celda (comisaría, distinto a cama de hogar)
  add('prison-cot', 2.1, .62, 1.2, [
    part('steel-frame', 0, .28, 0, 2.06, .08, 1.16, '#475569', '#334155', '#64748b'),
    ...[-1, 1].flatMap(sx => [-1, 1].map(sz =>
      part(`leg-${sx}-${sz}`, sx * .94, .14, sz * .5, .07, .28, .07, '#334155', '#1e293b', '#475569'))),
    part('head-bars', -1.03, .42, 0, .06, .38, 1.14, '#334155', '#1e293b', '#475569'),
    part('thin-pad', 0, .38, 0, 1.98, .12, 1.08, '#94a3b8', '#64748b', '#cbd5e1', { layer: 1 }),
    part('grey-blanket', .24, .46, 0, 1.38, .05, 1.06, '#475569', '#334155', '#64748b', { layer: 2 }),
    part('flat-pillow', -.72, .47, 0, .38, .07, .74, '#cbd5e1', '#94a3b8', '#e2e8f0', { layer: 2 })
  ]);

  // Cama King VIP / Suite Presidencial (hotel y apartamento VIP)
  add('vip-bed', 2.6, .82, 1.8, [
    part('plinth-base', 0, .18, 0, 2.54, .32, 1.74, '#1e293b', '#0f172a', '#334155'),
    part('tufted-headboard', 0, .5, -.82, 2.58, .64, .14, '#d97706', '#b45309', '#f59e0b', { layer: 1 }),
    part('gold-trim', 0, .8, -.82, 2.6, .05, .15, '#facc15', '#eab308', '#fef08a', { layer: 2 }),
    part('plush-mattress', 0, .43, .04, 2.42, .22, 1.58, '#ffffff', '#e2e8f0', '#f8fafc', { layer: 1 }),
    part('luxury-runner', 0, .56, .34, 2.44, .06, .82, '@body', '@body-dark', '@body-light', { layer: 2 }),
    part('pillow-left', -.58, .58, -.54, .88, .1, .34, '#f8fafc', '#e2e8f0', '#ffffff', { layer: 2 }),
    part('pillow-right', .58, .58, -.54, .88, .1, .34, '#f8fafc', '#e2e8f0', '#ffffff', { layer: 2 }),
    part('bolster-gold', 0, .61, -.32, 1.1, .08, .16, '#f59e0b', '#d97706', '#fbbf24', { layer: 3 })
  ]);

  // Sofá ejecutivo / sala de espera / VIP (cuero con color @body y patas metálicas)
  add('lounge-sofa', 2.2, .62, 1.0, [
    part('chrome-legs-l', -.96, .05, 0, .08, .1, .84, '#cbd5e1', '#94a3b8', '#f8fafc'),
    part('chrome-legs-r', .96, .05, 0, .08, .1, .84, '#cbd5e1', '#94a3b8', '#f8fafc'),
    part('seat-frame', 0, .2, .04, 1.78, .22, .9, '@body-dark', '#0f172a', '@body'),
    part('backrest', 0, .46, -.36, 1.78, .34, .2, '@body', '@body-dark', '@body-light', { layer: 1 }),
    part('arm-left', -.98, .36, .06, .18, .32, .84, '@body', '@body-dark', '@body-light', { layer: 1 }),
    part('arm-right', .98, .36, .06, .18, .32, .84, '@body', '@body-dark', '@body-light', { layer: 1 }),
    part('cushion-l', -.46, .35, .1, .84, .1, .64, '@body-light', '@body', '@body-light', { layer: 2 }),
    part('cushion-r', .46, .35, .1, .84, .1, .64, '@body-light', '@body', '@body-light', { layer: 2 })
  ]);

  // Mesa de café / bistró redonda con pedestal central (distinta a mesa de comedor)
  add('cafe-table', .95, .74, .95, [
    part('pedestal-base', 0, .04, 0, .52, .08, .52, '#1e293b', '#0f172a', '#334155', { shape: 'cylinder', segments: 10 }),
    part('pedestal-stem', 0, .38, 0, .1, .62, .1, '#334155', '#1e293b', '#475569', { shape: 'cylinder', segments: 8 }),
    part('round-top', 0, .71, 0, .94, .07, .94, '#e2e8f0', '#cbd5e1', '#f8fafc', { shape: 'cylinder', segments: 12, layer: 1 }),
    part('coffee-cup', .16, .78, .1, .1, .09, .1, '#f8fafc', '#cbd5e1', '#78350f', { shape: 'cylinder', segments: 8, layer: 2 })
  ]);

  // Sillón de Barbería clásico (en lugar de escritorio)
  add('barber-chair', 1.0, 1.15, 1.0, [
    part('chrome-base', 0, .05, 0, .68, .1, .68, '#cbd5e1', '#94a3b8', '#f8fafc', { shape: 'cylinder', segments: 12 }),
    part('hydraulic-post', 0, .24, 0, .16, .3, .16, '#94a3b8', '#64748b', '#cbd5e1', { shape: 'cylinder', segments: 10 }),
    part('seat-cushion', 0, .44, .02, .72, .16, .66, '@body', '@body-dark', '@body-light', { layer: 1 }),
    part('back-cushion', 0, .78, -.28, .7, .54, .16, '@body', '@body-dark', '@body-light', { tiltX: -.12, layer: 1 }),
    part('headrest', 0, 1.08, -.34, .34, .14, .12, '@body-dark', '#1e293b', '@body', { layer: 2 }),
    part('arm-left', -.4, .6, .04, .1, .12, .58, '#cbd5e1', '#94a3b8', '#f8fafc', { layer: 2 }),
    part('arm-right', .4, .6, .04, .1, .12, .58, '#cbd5e1', '#94a3b8', '#f8fafc', { layer: 2 }),
    part('footrest', 0, .22, .44, .46, .06, .18, '#cbd5e1', '#94a3b8', '#f8fafc', { layer: 2 })
  ]);

  // Mesa de Blackjack 21 (Casino)
  add('blackjack-table', 2.0, .92, 1.25, [
    part('pedestal-l', -.58, .38, 0, .26, .76, .62, '#451a03', '#3b1502', '#78350f'),
    part('pedestal-r', .58, .38, 0, .26, .76, .62, '#451a03', '#3b1502', '#78350f'),
    part('padded-rail', 0, .84, 0, 2.0, .14, 1.24, '#78350f', '#451a03', '#92400e', { layer: 1 }),
    part('green-felt', 0, .86, -.02, 1.74, .12, 1.0, '#15803d', '#166534', '#16a34a', { layer: 2 }),
    part('chip-tray', 0, .93, -.32, .56, .05, .2, '#1e293b', '#0f172a', '#eab308', { layer: 3 }),
    part('card-shoe', -.56, .94, -.26, .16, .08, .26, '#0f172a', '#020617', '#334155', { layer: 3 })
  ]);

  // Mesa de Ruleta Sol Dorado (Casino)
  add('roulette-table', 2.2, .95, 1.25, [
    part('base-l', -.68, .38, 0, .28, .76, .68, '#451a03', '#3b1502', '#78350f'),
    part('base-r', .68, .38, 0, .28, .76, .68, '#451a03', '#3b1502', '#78350f'),
    part('mahogany-rim', 0, .84, 0, 2.2, .16, 1.24, '#7f1d1d', '#450a0a', '#991b1b', { layer: 1 }),
    part('betting-felt', .34, .87, 0, 1.22, .12, .96, '#15803d', '#166534', '#16a34a', { layer: 2 }),
    part('wheel-bowl', -.62, .88, 0, .74, .14, .74, '#78350f', '#451a03', '#92400e', { shape: 'cylinder', segments: 12, layer: 2 }),
    part('wheel-ring', -.62, .93, 0, .54, .06, .54, '#dc2626', '#0f172a', '#eab308', { shape: 'cylinder', segments: 12, layer: 3 }),
    part('wheel-turret', -.62, .97, 0, .14, .08, .14, '#facc15', '#eab308', '#fef08a', { shape: 'cylinder', segments: 8, layer: 4 })
  ]);

  // Perchero de Ropa (Boutique, distinto a baúl)
  add('clothing-rack', 1.4, 1.45, .6, [
    part('base-l', -.64, .04, 0, .08, .08, .56, '#334155', '#1e293b', '#475569'),
    part('base-r', .64, .04, 0, .08, .08, .56, '#334155', '#1e293b', '#475569'),
    part('upright-l', -.64, .72, 0, .06, 1.36, .06, '#94a3b8', '#64748b', '#cbd5e1', { shape: 'cylinder', segments: 8 }),
    part('upright-r', .64, .72, 0, .06, 1.36, .06, '#94a3b8', '#64748b', '#cbd5e1', { shape: 'cylinder', segments: 8 }),
    part('top-bar', 0, 1.4, 0, 1.36, .06, .06, '#cbd5e1', '#94a3b8', '#f8fafc', { layer: 1 }),
    part('garment-1', -.4, .98, 0, .2, .72, .36, '#ec4899', '#be185d', '#f472b6', { layer: 2 }),
    part('garment-2', -.14, 1.0, 0, .2, .68, .36, '#38bdf8', '#0284c7', '#7dd3fc', { layer: 2 }),
    part('garment-3', .14, .97, 0, .2, .74, .36, '#eab308', '#ca8a04', '#facc15', { layer: 2 }),
    part('garment-4', .4, .99, 0, .2, .7, .36, '#8b5cf6', '#6d28d9', '#a78bfa', { layer: 2 })
  ]);

  // Archivador Confidencial metálico de 4 gavetas (Consorcio y Ayuntamiento)
  add('filing-cabinet', .9, 1.75, .7, [
    part('steel-shell', 0, .875, 0, .88, 1.75, .68, '#334155', '#1e293b', '#475569'),
    ...[0, 1, 2, 3].map(i =>
      part(`drawer-${i}`, 0, .26 + i * .41, .35, .78, .35, .025, '#475569', '#334155', '#64748b', { layer: 1 })),
    ...[0, 1, 2, 3].map(i =>
      part(`pull-${i}`, 0, .3 + i * .41, .372, .22, .04, .02, '#cbd5e1', '#94a3b8', '#f8fafc', { layer: 2 })),
    ...[0, 1, 2, 3].map(i =>
      part(`tag-${i}`, 0, .38 + i * .41, .37, .16, .06, .01, '#f8fafc', '#e2e8f0', '#ffffff', { layer: 2 }))
  ]);

  // Estante de Hierbas / Botica (en lugar de nevera)
  add('herb-shelf', 1.2, 1.9, .65, [
    part('back-board', 0, .95, -.28, 1.18, 1.88, .06, '#78350f', '#5b2d0b', '#92400e'),
    part('side-l', -.56, .95, .03, .06, 1.88, .54, '#78350f', '#5b2d0b', '#92400e'),
    part('side-r', .56, .95, .03, .06, 1.88, .54, '#78350f', '#5b2d0b', '#92400e'),
    ...[.14, .62, 1.1, 1.58].map((y, i) =>
      part(`tier-${i}`, 0, y, .03, 1.04, .07, .54, '#92400e', '#78350f', '#b45309', { layer: 1 })),
    part('jar-1', -.32, .32, .05, .18, .26, .18, '#10b981', '#059669', '#34d399', { shape: 'cylinder', segments: 8, layer: 2 }),
    part('jar-2', .0, .32, .05, .18, .26, .18, '#f59e0b', '#d97706', '#fbbf24', { shape: 'cylinder', segments: 8, layer: 2 }),
    part('jar-3', .32, .8, .05, .18, .26, .18, '#22c55e', '#16a34a', '#4ade80', { shape: 'cylinder', segments: 8, layer: 2 }),
    part('jar-4', -.24, 1.28, .05, .2, .26, .2, '#0d9488', '#0f766e', '#14b8a6', { shape: 'cylinder', segments: 8, layer: 2 }),
    part('jar-5', .24, 1.28, .05, .2, .26, .2, '#84cc16', '#65a30d', '#a3e635', { shape: 'cylinder', segments: 8, layer: 2 })
  ]);

  // Cabina DJ Neón (Club / Discoteca)
  add('dj-booth', 1.8, 1.35, .85, [
    part('console-body', 0, .52, 0, 1.76, 1.04, .78, '#0f172a', '#020617', '#1e293b'),
    part('neon-front', 0, .54, .4, 1.56, .74, .025, '#38bdf8', '#0284c7', '#7dd3fc', { layer: 1 }),
    part('neon-accent', 0, .54, .42, 1.2, .16, .015, '#ec4899', '#be185d', '#f472b6', { layer: 2 }),
    part('deck-top', 0, 1.08, 0, 1.8, .08, .84, '#1e293b', '#0f172a', '#334155', { layer: 1 }),
    part('turntable-l', -.52, 1.15, .04, .44, .05, .44, '#334155', '#1e293b', '#0f172a', { shape: 'cylinder', segments: 12, layer: 2 }),
    part('turntable-r', .52, 1.15, .04, .44, .05, .44, '#334155', '#1e293b', '#0f172a', { shape: 'cylinder', segments: 12, layer: 2 }),
    part('mixer', 0, 1.15, .06, .42, .06, .38, '#1e293b', '#0f172a', '#38bdf8', { layer: 2 }),
    part('led-bar', 0, 1.29, -.34, 1.66, .1, .08, '#ec4899', '#be185d', '#f472b6', { layer: 2 })
  ]);
})(window.ISLA_MODEL_DATA.models);
