// Fase 1: objetos cuyo dibujo genérico no correspondía a su nombre.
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

  model('chair', .5, .82, .5, [
    part('seat', 0, .44, 0, .46, .09, .46, '#a16207', '#78350f', '#c0843d'),
    part('backrest', 0, .66, -.205, .46, .32, .065, '#92400e', '#78350f', '#b45309'),
    part('back-rail', 0, .79, -.205, .48, .055, .08, '#78350f'),
    ...[-1, 1].flatMap(sx => [-1, 1].map(sz =>
      part(`leg-${sx}-${sz}`, sx * .19, .2, sz * .19, .065, .4, .065, '#78350f', '#6b3410')))
  ]);

  model('mirror', .7, .9, .12, [
    part('backing', 0, .45, 0, .69, .89, .09, '#475569', '#334155'),
    part('glass', 0, .46, .052, .59, .78, .008, '#b9e5f7', '#b9e5f7'),
    part('glint', -.19, .65, .059, .06, .27, .004, '#e0f7ff'),
    part('lower-frame', 0, .045, .015, .69, .07, .09, '#94a3b8', '#64748b'),
    part('upper-frame', 0, .855, .015, .69, .07, .09, '#94a3b8', '#64748b'),
    part('left-frame', -.325, .45, .015, .05, .83, .09, '#94a3b8', '#64748b'),
    part('right-frame', .325, .45, .015, .05, .83, .09, '#94a3b8', '#64748b')
  ]);

  model('bathtub', 1.7, .65, .85, [
    part('base', 0, .1, 0, 1.65, .2, .8, '#e2e8f0', '#cbd5e1', '#f8fafc'),
    part('water', 0, .35, 0, 1.42, .012, .59, '#7dd3fc', '#38bdf8'),
    part('front-wall', 0, .38, .36, 1.68, .52, .12, '#f8fafc', '#cbd5e1'),
    part('back-wall', 0, .38, -.36, 1.68, .52, .12, '#f8fafc', '#cbd5e1'),
    part('left-wall', -.78, .38, 0, .12, .52, .72, '#f8fafc', '#cbd5e1'),
    part('right-wall', .78, .38, 0, .12, .52, .72, '#f8fafc', '#cbd5e1'),
    part('front-rim', 0, .645, .36, 1.7, .025, .15, '#ffffff', '#e2e8f0'),
    part('back-rim', 0, .645, -.36, 1.7, .025, .15, '#ffffff', '#e2e8f0'),
    part('faucet', .55, .61, -.22, .09, .08, .1, '#94a3b8', '#64748b')
  ]);

  model('microwave', .55, .38, .45, [
    part('cabinet', 0, .205, 0, .55, .34, .45, '#cbd5e1', '#94a3b8', '#f1f5f9'),
    part('door-frame', -.07, .205, .228, .37, .27, .014, '#334155', '#1e293b'),
    part('door-window', -.07, .21, .239, .29, .19, .006, '#172b3d', '#172b3d'),
    part('handle', -.235, .205, .247, .018, .19, .015, '#f8fafc', '#cbd5e1'),
    part('control-panel', .205, .205, .23, .075, .28, .013, '#475569', '#334155'),
    part('timer', .205, .27, .239, .046, .043, .006, '#4ade80'),
    part('button-1', .205, .19, .239, .025, .014, .006, '#e2e8f0'),
    part('button-2', .205, .145, .239, .025, .014, .006, '#e2e8f0'),
    part('feet', 0, .018, 0, .45, .035, .37, '#334155')
  ]);

  model('coffeemaker', .35, .4, .35, [
    part('base', 0, .045, 0, .32, .09, .33, '#1e293b', '#0f172a'),
    part('rear-reservoir', 0, .23, -.105, .27, .31, .13, '#475569', '#334155'),
    part('brewer-head', 0, .345, -.01, .28, .09, .28, '#0f172a', '#020617'),
    part('carafe', 0, .17, .065, .19, .17, .18, '#243b4a', '#1e293b', '#64748b',
      { shape: 'cylinder' }),
    part('carafe-lid', 0, .27, .065, .21, .035, .2, '#111827', '#020617', '#334155',
      { shape: 'cylinder' }),
    part('handle', .13, .17, .065, .07, .14, .05, '#0f172a'),
    part('status-light', .095, .33, .135, .035, .035, .009, '#22c55e')
  ]);

  model('printer', .55, .4, .45, [
    part('body', 0, .18, 0, .54, .29, .43, '#e2e8f0', '#94a3b8', '#f8fafc'),
    part('scanner-lid', 0, .345, -.055, .52, .07, .33, '#475569', '#334155', '#64748b'),
    part('scanner-glass', 0, .382, -.055, .41, .005, .25, '#172b3d'),
    part('control', .16, .345, .14, .13, .04, .11, '#334155', '#1e293b'),
    part('display', .16, .37, .14, .08, .006, .05, '#38bdf8'),
    part('output-slot', 0, .17, .221, .38, .045, .009, '#1e293b'),
    part('paper', 0, .15, .247, .25, .006, .09, '#ffffff'),
    part('paper-tray', 0, .045, .21, .44, .04, .06, '#64748b', '#475569')
  ]);

  model('cctv', .4, .35, .35, [
    part('dvr-base', 0, .055, -.04, .37, .11, .27, '#1e293b', '#0f172a'),
    part('dvr-led', .13, .06, .101, .025, .025, .009, '#ef4444'),
    part('mount', 0, .16, -.04, .075, .1, .075, '#64748b'),
    part('camera-body', 0, .255, 0, .27, .14, .3, '#e2e8f0', '#94a3b8', '#f8fafc',
      { tiltX: -.12 }),
    part('lens-hood', 0, .245, .155, .17, .12, .07, '#334155', '#1e293b'),
    part('lens', 0, .245, .195, .08, .08, .009, '#38bdf8', '#1d4ed8')
  ]);

  model('streetlamp', .35, 2.4, .35, [
    part('foot', 0, .06, 0, .32, .12, .32, '#334155', '#1e293b', '#475569',
      { shape: 'cylinder' }),
    part('pole', 0, 1.12, 0, .09, 2.1, .09, '#64748b', '#475569', '#94a3b8',
      { shape: 'cylinder' }),
    part('arm', 0, 2.21, .09, .08, .08, .18, '#475569'),
    part('lamp-head', 0, 2.32, .07, .34, .14, .16, '#334155', '#1e293b', '#64748b'),
    part('diffuser', 0, 2.31, .158, .29, .09, .012, '#fef08a', '#fde68a')
  ]);
})(window.ISLA_MODEL_DATA.models);
