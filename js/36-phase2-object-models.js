// Fase 2: hogar, cocina y baño. Las dimensiones siguen el catálogo funcional.
(function (models) {
  const part = (id, x, y, z, w, h, d, front, side = front, top = side, extra) => ({
    id, name: id, position: { x, y, z }, size: { x: w, y: h, z: d },
    faces: { front, back: side, left: side, right: side, top, bottom: side },
    ...extra
  });
  const model = (key, x, y, z, parts) => {
    if (models[`furniture:${key}`]) return;
    models[`furniture:${key}`] = {
      bounds: { x, y, z }, parts,
      colliders: [{ id: 'main', name: key, position: { x: 0, y: y / 2, z: 0 },
        size: { x, y, z } }]
    };
  };

  model('home-bed', 2.1, .68, 1.5, [
    part('frame', 0, .16, 0, 2.06, .25, 1.46, '#713f2a', '#5b3425', '#9a6140'),
    part('headboard', 0, .39, -.69, 2.06, .56, .1, '#6b3d29', '#542b1f', '#a16a48'),
    part('mattress', 0, .34, .03, 1.96, .19, 1.30, '#f8fafc', '#cbd5e1', '#ffffff'),
    part('blanket', 0, .46, .28, 1.96, .06, .76, '#1d4ed8', '#1e40af', '#3b82f6'),
    part('blanket-fold', 0, .495, -.12, 1.96, .025, .12, '#93c5fd', '#60a5fa'),
    part('pillow-left', -.47, .46, -.48, .77, .08, .27, '#f1f5f9', '#e2e8f0'),
    part('pillow-right', .47, .46, -.48, .77, .08, .27, '#f1f5f9', '#e2e8f0'),
    part('footboard', 0, .25, .69, 2.06, .4, .09, '#6b3d29', '#542b1f')
  ]);

  model('home-sofa', 2.1, .5, .95, [
    part('base', 0, .16, .05, 2.04, .26, .88, '#9a3412', '#7c2d12', '#c2410c'),
    part('back', 0, .36, -.36, 2.04, .28, .19, '#c2410c', '#9a3412', '#ea580c'),
    part('left-arm', -.94, .32, .08, .2, .34, .72, '#c2410c', '#9a3412'),
    part('right-arm', .94, .32, .08, .2, .34, .72, '#c2410c', '#9a3412'),
    ...[-.62, 0, .62].map((x, i) =>
      part(`seat-cushion-${i}`, x, .32, .13, .59, .09, .58, '#f97316', '#c2410c', '#fb923c')),
    part('left-foot', -.82, .04, .32, .14, .08, .14, '#451a03'),
    part('right-foot', .82, .04, .32, .14, .08, .14, '#451a03')
  ]);

  model('dining-table', 1.4, .76, .9, [
    part('top', 0, .705, 0, 1.4, .11, .9, '#8b5e3c', '#6b422d', '#b8875b'),
    part('apron-front', 0, .59, .36, 1.15, .13, .07, '#784b31', '#5b3624'),
    part('apron-back', 0, .59, -.36, 1.15, .13, .07, '#784b31', '#5b3624'),
    ...[-1, 1].flatMap(sx => [-1, 1].map(sz =>
      part(`leg-${sx}-${sz}`, sx * .57, .29, sz * .32, .11, .58, .11, '#6b422d', '#55321f')))
  ]);

  model('wardrobe', 1.3, 1.95, .65, [
    part('cabinet', 0, .99, -.015, 1.26, 1.88, .61, '#78350f', '#5b2d0b', '#92400e'),
    part('left-door', -.315, 1.0, .301, .59, 1.74, .025, '#92400e', '#78350f'),
    part('right-door', .315, 1.0, .301, .59, 1.74, .025, '#92400e', '#78350f'),
    part('center-seam', 0, 1.0, .32, .025, 1.74, .012, '#451a03'),
    part('left-handle', -.07, 1.05, .331, .025, .16, .02, '#fbbf24'),
    part('right-handle', .07, 1.05, .331, .025, .16, .02, '#fbbf24'),
    part('top-crown', 0, 1.915, 0, 1.3, .07, .65, '#5b2d0b', '#451a03', '#a16207'),
    part('plinth', 0, .07, .05, 1.2, .14, .55, '#451a03', '#3b220d')
  ]);

  model('home-fridge', .9, 1.9, .8, [
    part('cabinet', 0, .96, 0, .9, 1.86, .8, '#e0f2fe', '#94a3b8', '#f8fafc'),
    part('freezer-door', 0, 1.54, .407, .84, .57, .025, '#f1f5f9', '#cbd5e1'),
    part('fridge-door', 0, .69, .407, .84, 1.08, .025, '#e2e8f0', '#cbd5e1'),
    part('door-gap', 0, 1.235, .425, .84, .018, .01, '#64748b'),
    part('freezer-handle', .32, 1.5, .437, .035, .28, .025, '#94a3b8', '#64748b'),
    part('fridge-handle', .32, .99, .437, .035, .42, .025, '#94a3b8', '#64748b'),
    part('toe-grille', 0, .075, .417, .69, .07, .018, '#475569'),
    part('badge', -.23, 1.78, .431, .15, .06, .009, '#38bdf8')
  ]);

  model('range-oven', .9, .95, .75, [
    part('cabinet', 0, .43, 0, .88, .8, .73, '#f8fafc', '#cbd5e1', '#ffffff'),
    part('cooktop', 0, .855, 0, .9, .08, .75, '#334155', '#1e293b', '#475569'),
    ...[-1, 1].flatMap(sx => [-1, 1].map(sz =>
      part(`burner-${sx}-${sz}`, sx * .23, .906, sz * .19, .2, .022, .2,
        '#0f172a', '#0f172a', '#1e293b', { shape: 'cylinder' }))),
    part('oven-door', 0, .42, .377, .77, .54, .02, '#475569', '#334155'),
    part('oven-window', 0, .47, .391, .62, .33, .009, '#172b3d'),
    part('oven-handle', 0, .72, .405, .57, .035, .025, '#cbd5e1', '#94a3b8'),
    ...[-.28, -.09, .09, .28].map((x, i) =>
      part(`knob-${i}`, x, .79, .385, .055, .03, .055, '#94a3b8', '#64748b', '#e2e8f0',
        { shape: 'cylinder', tiltX: Math.PI / 2 }))
  ]);

  model('home-washer', .8, .95, .75, [
    part('cabinet', 0, .47, 0, .8, .91, .75, '#f1f5f9', '#cbd5e1', '#ffffff'),
    part('front-panel', 0, .5, .383, .75, .83, .015, '#e2e8f0', '#cbd5e1'),
    part('door-rim', 0, .48, .401, .48, .045, .48, '#94a3b8', '#64748b', '#e2e8f0',
      { shape: 'cylinder', tiltX: Math.PI / 2, segments: 12 }),
    part('drum-window', 0, .48, .432, .35, .012, .35, '#1e3a5f', '#0f172a', '#38bdf8',
      { shape: 'cylinder', tiltX: Math.PI / 2, segments: 12 }),
    part('control-strip', 0, .84, .386, .75, .15, .025, '#cbd5e1', '#94a3b8'),
    part('dial', -.21, .85, .409, .1, .03, .1, '#475569', '#334155', '#94a3b8',
      { shape: 'cylinder', tiltX: Math.PI / 2 }),
    part('display', .19, .85, .403, .18, .065, .009, '#38bdf8'),
    part('detergent-drawer', 0, .85, .404, .15, .045, .01, '#f8fafc')
  ]);

  model('home-toilet', .6, .85, .75, [
    part('pedestal', 0, .25, .12, .31, .45, .35, '#f8fafc', '#cbd5e1', '#ffffff',
      { shape: 'cylinder' }),
    part('bowl', 0, .43, .1, .51, .2, .58, '#f8fafc', '#cbd5e1', '#ffffff',
      { shape: 'cylinder', segments: 12 }),
    part('seat-rim', 0, .54, .1, .5, .045, .55, '#e2e8f0', '#cbd5e1', '#ffffff',
      { shape: 'cylinder', segments: 12 }),
    part('bowl-opening', 0, .566, .1, .34, .008, .38, '#7dd3fc', '#38bdf8', '#e0f2fe',
      { shape: 'cylinder', segments: 12 }),
    part('cistern', 0, .62, -.28, .56, .45, .18, '#f8fafc', '#cbd5e1', '#ffffff'),
    part('flush-button', .13, .853, -.28, .075, .012, .075, '#94a3b8', '#64748b', '#e2e8f0',
      { shape: 'cylinder' })
  ]);

  model('home-basin', .75, .9, .55, [
    part('pedestal', 0, .36, -.08, .19, .72, .2, '#e2e8f0', '#cbd5e1', '#ffffff',
      { shape: 'cylinder' }),
    part('basin', 0, .77, .02, .74, .22, .52, '#f8fafc', '#cbd5e1', '#ffffff',
      { shape: 'cylinder', segments: 12 }),
    part('rim', 0, .874, .02, .75, .045, .54, '#ffffff', '#e2e8f0', '#ffffff',
      { shape: 'cylinder', segments: 12 }),
    part('bowl', 0, .9, .02, .56, .008, .37, '#b9e5f7', '#7dd3fc', '#e0f7ff',
      { shape: 'cylinder', segments: 12 }),
    part('tap-post', 0, .82, -.22, .065, .15, .065, '#94a3b8', '#64748b'),
    part('tap-spout', 0, .89, -.13, .07, .035, .18, '#94a3b8', '#64748b')
  ]);

  model('home-shower', 1.2, 2.15, 1.1, [
    part('tray', 0, .06, 0, 1.18, .12, 1.08, '#f8fafc', '#cbd5e1', '#ffffff'),
    part('drain', 0, .125, 0, .12, .01, .12, '#64748b', '#475569'),
    ...[-1, 1].flatMap(sx => [-1, 1].map(sz =>
      part(`frame-${sx}-${sz}`, sx * .55, 1.1, sz * .5, .045, 2.08, .045,
        '#64748b', '#475569'))),
    part('back-glass', 0, 1.1, -.5, 1.09, 2.02, .016, 'rgba(186,230,253,.3)',
      'rgba(186,230,253,.3)'),
    part('left-glass', -.55, 1.1, 0, .016, 2.02, .98, 'rgba(186,230,253,.3)',
      'rgba(186,230,253,.3)'),
    part('right-glass', .55, 1.1, 0, .016, 2.02, .98, 'rgba(186,230,253,.3)',
      'rgba(186,230,253,.3)'),
    part('front-door', .27, 1.1, .5, .52, 2.02, .016, 'rgba(186,230,253,.22)',
      'rgba(186,230,253,.22)'),
    part('door-handle', .05, 1.08, .519, .035, .28, .025, '#94a3b8', '#64748b'),
    part('pipe', 0, 1.32, -.46, .05, 1.36, .05, '#94a3b8', '#64748b'),
    part('shower-head', 0, 1.99, -.27, .27, .07, .18, '#64748b', '#475569', '#94a3b8')
  ]);
})(window.ISLA_MODEL_DATA.models);
