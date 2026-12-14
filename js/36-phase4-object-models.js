// Fase 4: infraestructura eléctrica y equipo de taller.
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

  model('diesel-generator', 1.2, 1.05, .8, [
    part('skid', 0, .08, 0, 1.17, .16, .77, '#334155', '#1e293b'),
    part('engine-case', 0, .52, 0, 1.05, .7, .69, '#eab308', '#a16207', '#facc15'),
    part('top-cover', 0, .91, 0, 1.08, .15, .72, '#475569', '#334155'),
    part('front-vent', -.19, .55, .355, .45, .37, .02, '#1e293b'),
    ...[-.18, -.09, 0, .09, .18].map((x, i) =>
      part(`vent-slat-${i}`, -.19 + x, .55, .371, .018, .3, .009, '#64748b')),
    part('control-panel', .37, .58, .356, .22, .35, .018, '#334155'),
    part('display', .37, .67, .369, .15, .075, .009, '#4ade80'),
    part('fuel-cap', -.35, 1.005, -.16, .15, .04, .15, '#1e293b', '#0f172a', '#475569',
      { shape: 'cylinder' }),
    part('exhaust', .43, 1.0, -.21, .09, .1, .09, '#475569', '#334155', '#94a3b8',
      { shape: 'cylinder' })
  ]);

  model('sector-transformer', 1.1, 1.8, .9, [
    part('plinth', 0, .12, 0, 1.06, .24, .86, '#334155', '#1e293b'),
    part('tank', 0, .96, 0, .94, 1.43, .76, '#475569', '#334155', '#64748b'),
    ...[-.36, -.18, 0, .18, .36].map((x, i) =>
      part(`cooling-fin-${i}`, x, .95, .397, .055, 1.13, .08, '#64748b', '#475569')),
    part('warning-plate', 0, .82, .448, .3, .27, .012, '#facc15'),
    part('warning-mark', 0, .82, .459, .08, .16, .009, '#0f172a'),
    part('top-beam', 0, 1.69, 0, 1.02, .09, .82, '#334155'),
    ...[-.28, .28].map((x, i) =>
      part(`insulator-${i}`, x, 1.77, -.14, .13, .06, .13, '#e2e8f0', '#94a3b8', '#ffffff',
        { shape: 'cylinder' }))
  ]);

  model('solar-array', 1.5, .9, 1, [
    part('left-foot', -.5, .055, .16, .22, .11, .23, '#475569'),
    part('right-foot', .5, .055, .16, .22, .11, .23, '#475569'),
    part('left-stand', -.5, .36, 0, .08, .58, .08, '#64748b'),
    part('right-stand', .5, .36, 0, .08, .58, .08, '#64748b'),
    part('panel-frame', 0, .67, 0, 1.47, .08, .96, '#334155', '#1e293b', '#64748b',
      { tiltX: .32 }),
    part('cells', 0, .717, .08, 1.36, .012, .84, '#1e3a8a', '#1e40af', '#2563eb',
      { tiltX: .32 }),
    ...[-.44, 0, .44].map((x, i) =>
      part(`cell-divider-${i}`, x, .727, .08, .012, .015, .82, '#93c5fd', '#60a5fa', '#bfdbfe',
        { tiltX: .32 })),
    part('center-divider', 0, .729, .08, 1.36, .015, .013, '#93c5fd', '#60a5fa', '#bfdbfe',
      { tiltX: .32 })
  ]);

  model('battery-inverter', .9, 1.2, .6, [
    part('base', 0, .075, 0, .87, .15, .57, '#334155', '#1e293b'),
    ...[-.22, .22].map((x, i) =>
      part(`battery-${i}`, x, .48, .04, .36, .63, .46, '#0f766e', '#115e59', '#14b8a6')),
    ...[-.22, .22].flatMap((x, i) => [-.1, .13].map((z, j) =>
      part(`battery-terminal-${i}-${j}`, x, .82, z, .075, .07, .07, '#eab308', '#a16207', '#fde68a', { layer: 1 }))),
    part('cable-bridge', 0, .87, -.08, .5, .045, .045, '#0f172a', '#020617', '#334155', { layer: 2 }),
    part('terminal-rail', 0, .82, .04, .8, .07, .48, '#1e293b', '#0f172a'),
    part('inverter-box', 0, 1.0, -.08, .72, .36, .38, '#e2e8f0', '#64748b', '#f8fafc'),
    part('front-bezel', 0, 1.0, .118, .61, .27, .02, '#475569', '#334155', '#94a3b8', { layer: 2 }),
    part('inverter-screen', 0, 1.06, .135, .25, .1, .009, '#4ade80', '#16a34a', '#86efac', { layer: 3 }),
    ...[-.2, -.1, 0, .1, .2].map((x, i) =>
      part(`vent-${i}`, x, .94, .133, .035, .055, .012, '#0f172a', '#020617', '#334155', { layer: 3 })),
    ...[-.2, .2].map((x, i) =>
      part(`indicator-${i}`, x, .93, .135, .04, .04, .009,
        i ? '#facc15' : '#22c55e'))
  ]);

  model('breaker-panel', .65, 1.1, .3, [
    part('housing', 0, .56, 0, .64, 1.08, .29, '#64748b', '#475569', '#94a3b8'),
    part('door', 0, .58, .154, .56, .92, .012, '#e2e8f0', '#94a3b8'),
    part('window', 0, .72, .164, .37, .44, .009, '#334155', '#1e293b'),
    ...[-.11, 0, .11].flatMap((x, col) => [.62, .73, .84].map((y, row) =>
      part(`breaker-${col}-${row}`, x, y, .172, .07, .06, .013,
        row === 0 ? '#ef4444' : '#e2e8f0'))),
    part('hazard-label', 0, .24, .165, .25, .12, .009, '#facc15'),
    part('latch', .23, .48, .168, .025, .15, .015, '#475569')
  ]);

  model('air-compressor', .95, .95, .65, [
    part('feet', 0, .075, 0, .83, .15, .55, '#334155', '#1e293b'),
    part('pressure-tank', 0, .39, 0, .57, .5, .56, '#dc2626', '#991b1b', '#ef4444',
      { shape: 'cylinder', tiltX: Math.PI / 2, segments: 12 }),
    part('motor', 0, .73, -.1, .44, .29, .33, '#475569', '#334155', '#64748b'),
    part('motor-vent', 0, .75, .073, .33, .17, .012, '#1e293b'),
    part('pipe', .24, .72, .08, .07, .25, .07, '#94a3b8', '#64748b'),
    part('gauge', .24, .86, .09, .13, .13, .03, '#e2e8f0', '#64748b', '#ffffff',
      { shape: 'cylinder', tiltX: Math.PI / 2 }),
    part('drain', 0, .15, .29, .1, .07, .07, '#facc15', '#a16207')
  ]);

  model('arc-welder', .7, .75, .55, [
    part('case', 0, .36, 0, .67, .69, .52, '#f59e0b', '#b45309', '#fbbf24'),
    part('handle', 0, .725, 0, .29, .05, .12, '#1e293b'),
    part('front-panel', 0, .39, .268, .57, .5, .012, '#334155', '#1e293b'),
    part('power-dial', -.16, .48, .282, .12, .035, .12, '#e2e8f0', '#64748b', '#ffffff',
      { shape: 'cylinder', tiltX: Math.PI / 2 }),
    part('current-display', .15, .5, .282, .2, .09, .009, '#4ade80'),
    ...[-.18, -.09, 0, .09, .18].map((x, i) =>
      part(`vent-${i}`, x, .26, .282, .022, .14, .009, '#64748b')),
    part('cable-port', .18, .13, .285, .075, .075, .02, '#0f172a')
  ]);

  model('heavy-workbench', 2.2, .98, .95, [
    part('steel-frame', 0, .43, 0, 2.12, .17, .87, '#334155', '#1e293b'),
    part('worktop', 0, .91, 0, 2.2, .14, .95, '#64748b', '#475569', '#94a3b8'),
    ...[-1, 1].flatMap(sx => [-1, 1].map(sz =>
      part(`leg-${sx}-${sz}`, sx * .96, .4, sz * .34, .12, .8, .12,
        '#475569', '#334155'))),
    part('tool-tray', -.55, .78, -.3, .72, .09, .18, '#1e293b', '#0f172a'),
    part('vise-base', .7, .97, -.22, .32, .025, .22, '#1e293b'),
    part('vise-jaw', .7, .96, -.11, .29, .04, .055, '#94a3b8', '#64748b')
  ]);

  model('hydraulic-lift', 2.8, 1.1, 1.4, [
    part('floor-plate', 0, .06, 0, 2.78, .12, 1.38, '#263746', '#172632', '#344b5b'),
    ...[-1, 1].flatMap(sx => [
      part(`rail-${sx}`, sx * 1.04, .21, 0, .16, .18, 1.3, '#475569', '#334155'),
      part(`hydraulic-post-${sx}`, sx * 1.17, .59, -.5, .22, 1.02, .22,
        '#b91c1c', '#7f1d1d', '#ef4444'),
      part(`support-arm-${sx}`, sx * .72, .54, -.03, .65, .11, .16,
        '#64748b', '#475569'),
      part(`emitter-${sx}`, sx * 1.04, .32, .44, .12, .035, .15,
        '#5be7ef', '#0891b2')
    ])
  ]);

  model('warehouse-forklift', 1.3, 1.85, 1.9, [
    part('chassis', 0, .28, -.16, 1.22, .46, 1.5, '#facc15', '#a16207', '#fde047'),
    part('rear-counterweight', 0, .64, -.67, 1.15, .55, .42, '#f59e0b', '#b45309'),
    part('seat', 0, .75, -.28, .53, .13, .48, '#1e293b', '#0f172a'),
    part('steering-column', .27, .87, .19, .07, .47, .08, '#475569'),
    part('steering-wheel', .27, 1.14, .2, .28, .06, .12, '#1e293b'),
    ...[-1, 1].flatMap(sx => [
      part(`cage-post-${sx}`, sx * .48, 1.21, -.25, .08, 1.17, .08, '#334155'),
      part(`mast-${sx}`, sx * .43, .94, .68, .13, 1.72, .12, '#475569', '#334155'),
      part(`fork-${sx}`, sx * .39, .14, .61, .12, .09, .6, '#64748b', '#334155')
    ]),
    part('roof-guard', 0, 1.8, -.25, 1.08, .09, 1.0, '#334155', '#1e293b'),
    part('left-traction', -.58, .23, -.48, .12, .28, .35, '#0f172a'),
    part('right-traction', .58, .23, -.48, .12, .28, .35, '#0f172a')
  ]);
})(window.ISLA_MODEL_DATA.models);
