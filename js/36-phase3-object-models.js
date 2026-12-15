// Fase 3: tecnología y comercio. +Z es el frente visible.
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

  model('desktop-pc', .9, .95, .65, [
    part('desk-top', 0, .63, 0, .9, .07, .65, '#475569', '#334155', '#64748b'),
    part('left-leg', -.39, .3, .2, .065, .6, .065, '#334155'),
    part('right-leg', .39, .3, .2, .065, .6, .065, '#334155'),
    part('monitor-stand', 0, .705, -.18, .1, .12, .08, '#94a3b8', '#64748b'),
    part('monitor-frame', 0, .84, -.19, .56, .22, .045, '#0f172a', '#020617'),
    part('screen', 0, .84, -.161, .48, .16, .008, '#38bdf8', '#1d4ed8'),
    part('keyboard', 0, .69, .13, .5, .035, .19, '#1e293b', '#0f172a'),
    part('key-strip', 0, .711, .09, .43, .006, .07, '#cbd5e1'),
    part('tower', .31, .31, -.15, .18, .53, .29, '#1e293b', '#0f172a', '#334155'),
    part('tower-light', .31, .44, .002, .025, .025, .008, '#22c55e')
  ]);
  models['furniture:desktop-pc'].keepProportions = true;

  model('fiber-router', .4, .25, .3, [
    part('shell', 0, .075, .025, .39, .12, .26, '#0f172a', '#020617', '#334155'),
    part('front-bezel', 0, .075, .161, .35, .065, .009, '#1e293b'),
    ...[-.11, 0, .11].map((x, i) =>
      part(`status-${i}`, x, .086, .168, .035, .02, .007,
        ['#22c55e', '#38bdf8', '#facc15'][i])),
    part('left-antenna', -.14, .19, -.105, .025, .12, .025, '#334155'),
    part('right-antenna', .14, .19, -.105, .025, .12, .025, '#334155')
  ]);

  model('game-console', .55, .28, .4, [
    part('base', 0, .095, 0, .53, .15, .38, '#1e3a8a', '#172554', '#2563eb'),
    part('top-panel', 0, .195, 0, .45, .055, .33, '#1d4ed8', '#1e40af', '#3b82f6'),
    part('center-slit', 0, .155, .197, .38, .035, .008, '#0f172a'),
    part('power-led', .19, .155, .205, .03, .03, .009, '#38bdf8'),
    part('left-vent', -.22, .21, 0, .026, .012, .23, '#0f172a'),
    part('right-vent', .22, .21, 0, .026, .012, .23, '#0f172a'),
    part('controller', 0, .045, .13, .22, .065, .12, '#1e293b', '#0f172a'),
    part('controller-light', 0, .081, .19, .055, .007, .012, '#38bdf8')
  ]);

  model('card-terminal', .55, .5, .45, [
    part('foot', 0, .06, 0, .42, .12, .37, '#1e293b', '#0f172a'),
    part('neck', 0, .18, -.07, .13, .16, .12, '#334155', '#1e293b'),
    part('terminal', 0, .34, .025, .46, .29, .32, '#334155', '#0f172a', '#475569',
      { shape: 'wedge', slope: .45 }),
    part('display-frame', 0, .385, .19, .34, .12, .012, '#0f172a'),
    part('display', 0, .385, .198, .28, .08, .008, '#4ade80'),
    ...[-.11, 0, .11].map((x, i) =>
      part(`key-${i}`, x, .28, .198, .07, .035, .011,
        i === 2 ? '#22c55e' : '#cbd5e1')),
    part('card-slot', 0, .225, .2, .27, .018, .012, '#020617')
  ]);

  model('display-fridge', 1.1, 2.1, .85, [
    part('back-panel', 0, 1.04, -.38, 1.08, 2.08, .08, '#e0f2fe', '#075985'),
    part('left-wall', -.5, 1.04, 0, .1, 2.08, .83, '#0284c7', '#075985'),
    part('right-wall', .5, 1.04, 0, .1, 2.08, .83, '#0284c7', '#075985'),
    part('top', 0, 2.02, 0, 1.1, .16, .85, '#0284c7', '#075985', '#38bdf8'),
    part('bottom', 0, .11, 0, 1.1, .22, .85, '#0284c7', '#075985'),
    part('compressor-vent', 0, .13, .435, .76, .1, .012, '#0f3a5b'),
    part('glass', 0, 1.05, .45, .83, 1.43, .008, 'rgba(185,229,247,.28)'),
    ...[.57, 1.0, 1.43].map((y, i) =>
      part(`shelf-${i}`, 0, y, .04, .83, .035, .65, '#cbd5e1', '#94a3b8')),
    ...[.57, 1.0, 1.43].flatMap((y, row) =>
      [-.28, 0, .28].map((x, col) =>
        part(row === 0 ? `bottle-${col}` : `bottle-${row}-${col}`, x, y + .14, .25, .13, .24, .1,
          ['#ef4444', '#22c55e', '#facc15'][(row + col) % 3]))),
    part('left-door-frame', -.44, 1.05, .455, .065, 1.53, .025, '#e2e8f0', '#64748b'),
    part('right-door-frame', .44, 1.05, .455, .065, 1.53, .025, '#e2e8f0', '#64748b'),
    part('top-door-frame', 0, 1.81, .455, .94, .065, .025, '#e2e8f0', '#64748b'),
    part('bottom-door-frame', 0, .29, .455, .94, .065, .025, '#e2e8f0', '#64748b'),
    part('door-handle', .48, 1.17, .471, .045, .51, .04, '#f8fafc', '#94a3b8'),
    part('brand-panel', 0, 1.94, .438, .91, .18, .013, '#0e7490'),
    part('brand-light', 0, 1.94, .448, .7, .08, .008, '#e0f2fe'),
    part('interior-light', -.4, 1.1, .28, .018, 1.38, .018, '#f8fafc')
  ]);

  model('chest-freezer', 1.5, .95, .85, [
    part('cabinet', 0, .42, 0, 1.48, .84, .83, '#e0f2fe', '#94a3b8', '#f8fafc'),
    part('lid-gasket', 0, .84, 0, 1.49, .045, .84, '#475569'),
    part('lid', 0, .905, 0, 1.5, .09, .85, '#f8fafc', '#cbd5e1', '#ffffff'),
    part('front-handle', 0, .845, .435, .39, .055, .035, '#94a3b8', '#64748b'),
    part('temperature-dial', .55, .33, .432, .09, .09, .02, '#1e293b', '#0f172a', '#64748b',
      { shape: 'cylinder', tiltX: Math.PI / 2 }),
    part('left-foot', -.59, .035, .26, .17, .07, .17, '#334155'),
    part('right-foot', .59, .035, .26, .17, .07, .17, '#334155')
  ]);

  model('refrigerated-case', 1.8, 1.15, .85, [
    part('base', 0, .31, 0, 1.78, .62, .83, '#0369a1', '#075985', '#0284c7'),
    part('front-vent', 0, .18, .423, 1.46, .13, .015, '#1e3a5f'),
    part('display-back', 0, .86, -.34, 1.74, .48, .08, '#e2e8f0', '#94a3b8'),
    part('glass-front', 0, .84, .37, 1.72, .45, .022, 'rgba(185,229,247,.28)',
      'rgba(185,229,247,.28)', 'rgba(224,247,255,.45)',
      { shape: 'wedge', slope: .55 }),
    part('glass-top', 0, 1.105, 0, 1.8, .07, .83, '#e0f7ff', '#94a3b8', '#f8fafc'),
    part('shelf', 0, .7, 0, 1.56, .055, .58, '#cbd5e1', '#64748b'),
    ...[-.51, 0, .51].map((x, i) =>
      part(`product-${i}`, x, .79, .21, .28, .16, .19,
        ['#ef4444', '#facc15', '#22c55e'][i]))
  ]);

  model('ice-maker', .85, 1.25, .75, [
    part('cabinet', 0, .61, 0, .85, 1.22, .75, '#bae6fd', '#94a3b8', '#e0f2fe'),
    part('upper-panel', 0, 1.02, .382, .73, .3, .015, '#e2e8f0', '#cbd5e1'),
    part('status-light', .27, 1.05, .393, .035, .035, .009, '#22c55e'),
    part('ice-bin-frame', 0, .51, .383, .72, .58, .018, '#64748b', '#475569'),
    part('ice-window', 0, .51, .396, .6, .46, .009, '#7dd3fc'),
    ...[-.19, 0, .19].map((x, i) =>
      part(`ice-cube-${i}`, x, .41 + (i % 2) * .1, .408, .12, .1, .014, '#e0f7ff')),
    part('bin-handle', 0, .82, .416, .4, .04, .026, '#e2e8f0', '#94a3b8')
  ]);

  model('soda-dispenser', .85, 1.65, .75, [
    part('cabinet', 0, .825, 0, .85, 1.65, .75, '#dc2626', '#991b1b', '#ef4444'),
    part('brand', 0, 1.45, .382, .72, .2, .015, '#f8fafc'),
    part('dispense-bay', 0, .75, .385, .69, .77, .02, '#1e293b', '#0f172a'),
    ...[-.22, 0, .22].map((x, i) =>
      part(`nozzle-${i}`, x, 1.04, .412, .09, .13, .07, '#e2e8f0', '#94a3b8')),
    part('cup', 0, .53, .406, .18, .29, .16, '#f8fafc', '#e2e8f0', '#ffffff',
      { shape: 'cylinder' }),
    part('drip-tray', 0, .42, .402, .57, .055, .23, '#64748b', '#334155'),
    part('selection-panel', .31, 1.05, .388, .13, .32, .014, '#334155'),
    part('selection-light', .31, 1.15, .399, .06, .06, .009, '#facc15')
  ]);

  model('commercial-fryer', .85, .95, .75, [
    part('cabinet', 0, .41, 0, .83, .81, .73, '#94a3b8', '#64748b', '#cbd5e1'),
    part('oil-well', 0, .835, 0, .75, .035, .59, '#1e293b', '#0f172a'),
    part('oil-surface', 0, .86, 0, .65, .012, .48, '#78350f', '#451a03'),
    part('left-basket', -.18, .895, -.03, .3, .08, .41, '#64748b', '#475569', '#94a3b8'),
    part('right-basket', .18, .895, -.03, .3, .08, .41, '#64748b', '#475569', '#94a3b8'),
    part('left-handle', -.18, .9, .26, .07, .055, .23, '#1e293b'),
    part('right-handle', .18, .9, .26, .07, .055, .23, '#1e293b'),
    part('control-panel', 0, .65, .375, .67, .17, .013, '#475569', '#334155'),
    ...[-.2, .2].map((x, i) =>
      part(`dial-${i}`, x, .65, .388, .085, .03, .085, '#e2e8f0', '#94a3b8', '#ffffff',
        { shape: 'cylinder', tiltX: Math.PI / 2 }))
  ]);

  model('cola-vending', .95, 1.9, .8, [
    part('cabinet', 0, .95, 0, .95, 1.9, .8, '#dc2626', '#991b1b', '#ef4444'),
    part('brand-band', 0, 1.75, .408, .83, .18, .012, '#f8fafc'),
    part('display-frame', -.13, 1.12, .411, .58, .95, .018, '#1e293b', '#0f172a'),
    part('display-glass', -.13, 1.12, .425, .49, .86, .008, 'rgba(185,229,247,.24)'),
    ...[-.29, -.13, .03].flatMap((x, col) => [.84, 1.12, 1.4].map((y, row) =>
      part(`drink-${col}-${row}`, x, y, .432, .095, .18, .012,
        ['#facc15', '#22c55e', '#ef4444'][(row + col) % 3]))),
    part('control-panel', .32, 1.18, .411, .19, .45, .018, '#334155', '#1e293b'),
    part('price-screen', .32, 1.36, .424, .12, .075, .008, '#4ade80'),
    part('coin-slot', .32, 1.08, .425, .09, .022, .009, '#020617'),
    part('dispense-door', 0, .32, .412, .6, .31, .019, '#1e293b', '#0f172a'),
    part('dispense-handle', 0, .44, .431, .38, .035, .015, '#cbd5e1')
  ]);
})(window.ISLA_MODEL_DATA.models);
