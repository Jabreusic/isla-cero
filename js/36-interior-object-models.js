// Mobiliario común de interiores para el juego Mode 7. +Z mira al jugador.
(function (models) {
  const paint = (front, side = front, top = front, back = front) => ({
    front, back, left: side, right: side, top, bottom: side
  });
  const piece = (id, x, y, z, w, h, d, faces, extras = {}) => ({
    id, name: id, position: { x, y, z }, size: { x: w, y: h, z: d }, faces, ...extras
  });
  const box = (id, x, y, z, w, h, d, color, extras) =>
    piece(id, x, y, z, w, h, d, typeof color === 'string' ? paint(color) : color, extras);
  const wood = paint('#925f37', '#744527', '#bd8a57');
  const darkWood = paint('#5d3926', '#472b1e', '#895c39');
  const metal = paint('#475569', '#334155', '#94a3b8');
  const light = paint('#dbe4eb', '#b9c7d4', '#f8fafc');
  const glass = paint('rgba(104,194,220,.42)', 'rgba(94,182,208,.34)', 'rgba(181,232,244,.48)');
  const black = paint('#172230', '#0f172a', '#2b3e51');
  const screen = paint('#24688a', '#14394f', '#5db1c9');
  function add(name, bounds, parts) {
    const key = `furniture:${name}`;
    if (models[key]) return;
    models[key] = {
      bounds, parts,
      colliders: [{ id: 'main', name: 'Volumen', position: { x: 0, y: bounds.y / 2, z: 0 }, size: { ...bounds } }]
    };
  }

  add('desk', { x: 1.5, y: .9, z: .85 }, [
    box('desktop', 0, .77, 0, 1.5, .12, .85, wood),
    box('left-leg', -.65, .355, -.25, .1, .71, .1, darkWood),
    box('right-leg', .65, .355, -.25, .1, .71, .1, darkWood),
    box('left-front-leg', -.65, .355, .25, .1, .71, .1, darkWood),
    box('right-front-leg', .65, .355, .25, .1, .71, .1, darkWood),
    box('drawer-box', .36, .6, -.02, .48, .22, .62, darkWood, { layer: 1 }),
    box('drawer', .36, .6, .3, .44, .16, .025, wood, { layer: 2 }),
    box('drawer-handle', .36, .6, .325, .16, .025, .02, metal, { layer: 3 }),
    box('keyboard', -.2, .845, .18, .51, .025, .2, black, { layer: 2 })
  ]);

  add('counter', { x: 2.2, y: 1.05, z: .9 }, [
    box('counter-base', 0, .42, 0, 2.15, .78, .78, wood),
    box('countertop', 0, .86, 0, 2.2, .1, .9, darkWood, { layer: 1 }),
    box('front-panel', 0, .43, .405, 1.96, .64, .035, darkWood, { layer: 2 }),
    box('kickplate', 0, .09, .41, 2.03, .11, .045, metal, { layer: 3 }),
    box('display-base', -.52, .95, -.03, .72, .09, .58, metal, { layer: 2 }),
    box('display-glass', -.52, 1.02, .06, .72, .18, .04, glass, { layer: 3 }),
    box('terminal', .55, .97, -.08, .28, .15, .24, black, { layer: 2 }),
    box('terminal-screen', .55, 1.01, .05, .21, .08, .02, screen, { layer: 3 })
  ]);

  add('bench', { x: 1.25, y: .9, z: .8 }, [
    box('worktop', 0, .78, 0, 1.25, .16, .8, metal),
    box('left-leg', -.52, .36, -.28, .12, .72, .12, black),
    box('right-leg', .52, .36, -.28, .12, .72, .12, black),
    box('left-front-leg', -.52, .36, .28, .12, .72, .12, black),
    box('right-front-leg', .52, .36, .28, .12, .72, .12, black),
    box('crossbar', 0, .28, -.3, 1.05, .09, .09, metal),
    box('vise-body', .37, .88, .28, .23, .14, .19, black, { layer: 2 }),
    box('vise-jaw', .37, .97, .36, .28, .06, .045, light, { layer: 3 })
  ]);

  add('nightstand', { x: .6, y: .62, z: .5 }, [
    box('cabinet', 0, .31, 0, .57, .54, .47, wood),
    box('top', 0, .59, 0, .6, .06, .5, darkWood, { layer: 1 }),
    box('drawer-face', 0, .42, .25, .49, .19, .03, darkWood, { layer: 2 }),
    box('drawer-handle', 0, .43, .28, .15, .025, .025, metal, { layer: 3 }),
    box('lower-shelf', 0, .13, .13, .46, .045, .2, darkWood, { layer: 1 })
  ]);

  add('chest', { x: 1, y: .7, z: .75 }, [
    box('trunk', 0, .31, 0, .95, .57, .7, darkWood),
    box('lid', 0, .63, 0, 1, .13, .75, wood, { shape: 'wedge', slope: .18, layer: 1 }),
    box('front-band', 0, .31, .365, .97, .09, .035, metal, { layer: 2 }),
    box('top-band', 0, .63, .08, .12, .15, .72, metal, { layer: 2 }),
    box('latch', 0, .48, .39, .13, .19, .04, paint('#d6a846'), { layer: 3 }),
    box('left-handle', -.49, .4, 0, .04, .15, .23, metal, { layer: 2 }),
    box('right-handle', .49, .4, 0, .04, .15, .23, metal, { layer: 2 })
  ]);

  add('shelf', { x: 1, y: 1.7, z: .65 }, (() => {
    const parts = [];
    for (const side of [-1, 1]) for (const z of [-.25, .25])
      parts.push(box(`post-${side < 0 ? 'left' : 'right'}-${z < 0 ? 'back' : 'front'}`,
        side * .46, .85, z, .08, 1.7, .08, wood));
    for (let level = 0; level < 4; level++)
      parts.push(box(`shelf-${level}`, 0, .18 + level * .47, 0, .84, .08, .58, darkWood, { layer: 1 }));
    parts.push(box('jar-a', -.23, .33, -.04, .19, .23, .18, paint('#69a5b6'), { layer: 2 }));
    parts.push(box('jar-b', .22, .8, .04, .22, .25, .2, paint('#d6a24b'), { layer: 2 }));
    parts.push(box('box', 0, 1.28, -.08, .48, .31, .3, paint('#be8758'), { layer: 2 }));
    return parts;
  })());

  add('server', { x: .9, y: 2.1, z: .75 }, [
    box('rack', 0, 1.04, 0, .9, 2.06, .75, black),
    box('front-bezel', 0, 1.04, .39, .78, 1.91, .04, metal, { layer: 2 }),
    ...Array.from({ length: 5 }, (_, i) => box(`drawer-${i}`, 0, .39 + i * .33, .43,
      .69, .22, .035, black, { layer: 3 })),
    box('top-vent', 0, 2.08, 0, .66, .035, .53, metal, { layer: 2 })
  ]);

  add('tv', { x: 1.25, y: .85, z: .18 }, [
    box('frame', 0, .47, 0, 1.25, .75, .14, black),
    box('display', 0, .49, .075, 1.1, .59, .02, screen, { layer: 2 }),
    box('stand', 0, .055, 0, .43, .08, .16, metal),
    box('neck', 0, .14, -.02, .1, .13, .08, metal)
  ]);

  add('ac_unit', { x: 1.05, y: .55, z: .4 }, [
    box('case', 0, .28, 0, 1.05, .53, .4, light),
    box('vent', 0, .17, .215, .86, .15, .03, metal, { layer: 2 }),
    ...Array.from({ length: 5 }, (_, i) => box(`slat-${i}`, -.34 + i * .17, .17, .24,
      .035, .12, .025, black, { layer: 3 })),
    box('status', .4, .42, .21, .07, .04, .025, paint('#22c55e'), { layer: 3 })
  ]);

  add('fan', { x: .65, y: 1.45, z: .55 }, [
    box('base', 0, .045, 0, .46, .09, .42, black, { shape: 'cylinder', segments: 10 }),
    box('stem', 0, .64, 0, .075, 1.2, .075, metal),
    box('neck', 0, 1.25, -.08, .13, .12, .18, metal),
    box('motor', 0, 1.29, -.08, .31, .28, .25, black),
    box('blade-left', -.18, 1.3, .12, .31, .075, .045, light, { layer: 2 }),
    box('blade-right', .18, 1.3, .12, .31, .075, .045, light, { layer: 2 }),
    box('blade-top', 0, 1.47, .12, .075, .28, .045, light, { layer: 2 }),
    box('blade-bottom', 0, 1.13, .12, .075, .28, .045, light, { layer: 2 }),
    box('hub', 0, 1.3, .17, .15, .15, .05, metal, { shape: 'cylinder', segments: 10, tiltX: Math.PI / 2, layer: 3 }),
    ...[-.25, .25].map((x, i) => box(`guard-side-${i}`, x, 1.3, .2, .025, .48, .025, metal, { layer: 4 })),
    ...[1.06, 1.54].map((y, i) => box(`guard-cross-${i}`, 0, y, .2, .52, .025, .025, metal, { layer: 4 }))
  ]);

  add('ceiling-fan', { x: 1.15, y: 1.85, z: 1.15 }, [
    box('ceiling-plate', 0, 1.8, 0, .34, .08, .34, light, { shape: 'cylinder', segments: 10 }),
    box('downrod', 0, 1.62, 0, .075, .34, .075, metal),
    box('motor', 0, 1.43, 0, .32, .19, .32, black, { shape: 'cylinder', segments: 10 }),
    box('blade-left', -.38, 1.43, 0, .75, .035, .18, wood, { layer: 1 }),
    box('blade-right', .38, 1.43, 0, .75, .035, .18, wood, { layer: 1 }),
    box('blade-front', 0, 1.43, .38, .18, .035, .75, wood, { layer: 1 }),
    box('blade-back', 0, 1.43, -.38, .18, .035, .75, wood, { layer: 1 }),
    box('lamp-cup', 0, 1.29, 0, .2, .12, .2, paint('#fde68a'), { shape: 'cylinder', segments: 10, layer: 2 })
  ]);

  add('wall-fan', { x: .7, y: 1.7, z: .5 }, [
    box('wall-plate', 0, 1.26, -.21, .28, .46, .06, metal),
    box('arm', 0, 1.35, -.08, .09, .09, .28, metal, { layer: 1 }),
    box('motor', 0, 1.35, .07, .28, .27, .22, black),
    box('blade-horizontal', 0, 1.35, .19, .52, .07, .035, light, { layer: 2 }),
    box('blade-vertical', 0, 1.35, .19, .07, .52, .035, light, { layer: 2 }),
    box('hub', 0, 1.35, .23, .14, .14, .04, metal, { shape: 'cylinder', segments: 10, tiltX: Math.PI / 2, layer: 3 }),
    ...[-.28, .28].map((x, i) => box(`guard-side-${i}`, x, 1.35, .25, .025, .54, .025, metal, { layer: 4 })),
    ...[1.07, 1.63].map((y, i) => box(`guard-cross-${i}`, 0, y, .25, .56, .025, .025, metal, { layer: 4 }))
  ]);

  add('security-camera', { x: .42, y: 2.1, z: .42 }, [
    box('mount-foot', 0, .08, 0, .32, .16, .32, black),
    box('conduit', 0, 1.03, -.11, .065, 1.9, .065, metal),
    box('wall-bracket', 0, 1.84, -.04, .24, .12, .23, metal, { layer: 1 }),
    box('pivot', 0, 1.92, .06, .12, .13, .12, black, { layer: 2 }),
    box('camera-body', 0, 1.96, .14, .3, .17, .28, light, { layer: 3 }),
    box('sunshade', 0, 2.07, .14, .34, .035, .33, metal, { layer: 4 }),
    box('lens-rim', 0, 1.96, .3, .13, .13, .025, black, { layer: 4 }),
    box('lens-glass', 0, 1.96, .32, .075, .075, .012, screen, { layer: 5 }),
    box('record-led', .11, 2.0, .31, .035, .035, .012, paint('#ef4444'), { layer: 5 })
  ]);

  add('smoke-detector', { x: .38, y: 1.85, z: .38 }, [
    box('wall-conduit', 0, .91, -.07, .045, 1.75, .045, light),
    box('mount', 0, 1.75, 0, .26, .09, .26, metal, { shape: 'cylinder', segments: 10 }),
    box('sensor-housing', 0, 1.82, .03, .35, .09, .35, light, { shape: 'cylinder', segments: 12, layer: 1 }),
    box('vent-left', -.11, 1.84, .16, .07, .02, .012, black, { layer: 2 }),
    box('vent-right', .11, 1.84, .16, .07, .02, .012, black, { layer: 2 }),
    box('sensor-led', 0, 1.84, .17, .035, .035, .012, paint('#22c55e'), { layer: 2 })
  ]);

  add('security-lock', { x: .42, y: 1.4, z: .32 }, [
    box('conduit', 0, .63, -.09, .05, 1.25, .05, metal),
    box('backplate', 0, 1.03, 0, .38, .65, .23, black),
    box('lock-face', 0, 1.07, .13, .3, .55, .025, metal, { layer: 1 }),
    box('keypad', 0, 1.16, .15, .21, .23, .012, black, { layer: 2 }),
    ...[-.07, 0, .07].flatMap((x, col) => [.1, 0, -.1].map((dy, row) =>
      box(`key-${col}-${row}`, x, 1.17 + dy, .165, .035, .03, .012, light, { layer: 3 }))),
    box('lock-cylinder', 0, .87, .16, .09, .09, .035, light, { shape: 'cylinder', segments: 10, tiltX: Math.PI / 2, layer: 3 }),
    box('handle', .2, .86, .16, .26, .045, .065, light, { layer: 4 })
  ]);

  add('vitrina', { x: 1.6, y: 1.25, z: .7 }, [
    box('cabinet', 0, .2, 0, 1.6, .4, .7, darkWood),
    box('kickplate', 0, .075, .36, 1.46, .1, .025, black, { layer: 2 }),
    box('bottom-rail', 0, .43, 0, 1.6, .07, .7, metal, { layer: 1 }),
    box('middle-shelf', 0, .79, 0, 1.46, .045, .6, metal, { layer: 1 }),
    box('top-cap', 0, 1.21, 0, 1.6, .08, .7, metal, { layer: 1 }),
    ...[-.74, .74].flatMap((x, i) => [
      box(`front-post-${i}`, x, .82, .345, .055, .76, .055, light, { layer: 3 }),
      box(`back-post-${i}`, x, .82, -.345, .055, .76, .055, metal, { layer: 2 })
    ]),
    box('front-glass', 0, .82, .35, 1.43, .72, .015, glass, { layer: 4 }),
    box('left-glass', -.785, .82, 0, .015, .72, .62, glass, { layer: 4 }),
    box('right-glass', .785, .82, 0, .015, .72, .62, glass, { layer: 4 }),
    box('rear-glass', 0, .82, -.35, 1.43, .72, .015, glass, { layer: 2 }),
    ...['#eab308', '#ef4444', '#22c55e', '#fb923c'].map((c, i) =>
      box(`display-item-${i}`, -.53 + i * .35, .56, -.04, .22, .22, .24, paint(c), { shape: 'cylinder', segments: 8, layer: 2 })),
    box('upper-box', -.42, .98, -.08, .38, .24, .25, paint('#c084fc'), { layer: 2 }),
    box('upper-bottle', .33, 1.01, -.06, .16, .3, .16, paint('#38bdf8'), { shape: 'cylinder', segments: 8, layer: 2 })
  ]);

  add('safe', { x: .8, y: .82, z: .65 }, [
    box('left-foot', -.29, .045, 0, .12, .09, .5, black),
    box('right-foot', .29, .045, 0, .12, .09, .5, black),
    box('armored-shell', 0, .44, -.015, .78, .73, .61, metal),
    box('side-reinforcement-left', -.395, .44, 0, .025, .61, .51, black, { layer: 1 }),
    box('side-reinforcement-right', .395, .44, 0, .025, .61, .51, black, { layer: 1 }),
    box('door-frame', 0, .45, .305, .69, .65, .035, light, { layer: 2 }),
    box('door-recess', 0, .45, .327, .59, .55, .014, black, { layer: 3 }),
    box('armored-door', 0, .45, .348, .55, .51, .04, metal, { layer: 4 }),
    box('hinge-upper', -.31, .6, .365, .07, .13, .07, black, { layer: 5 }),
    box('hinge-lower', -.31, .3, .365, .07, .13, .07, black, { layer: 5 }),
    box('dial-rim', -.075, .51, .382, .17, .17, .022, light,
      { shape: 'cylinder', segments: 12, tiltX: Math.PI / 2, layer: 6 }),
    box('dial-face', -.075, .51, .399, .12, .12, .012, black,
      { shape: 'cylinder', segments: 12, tiltX: Math.PI / 2, layer: 7 }),
    box('dial-marker', -.075, .51, .412, .018, .075, .012, paint('#facc15'), { layer: 8 }),
    box('handle-hub', .155, .39, .386, .085, .085, .03, light, { layer: 6 }),
    box('handle-grip', .155, .39, .415, .045, .19, .045, black, { layer: 7 }),
    box('bolt-top', .265, .59, .383, .035, .035, .018, light, { layer: 6 }),
    box('bolt-bottom', .265, .29, .383, .035, .035, .018, light, { layer: 6 }),
    box('maker-plate', 0, .72, .377, .22, .045, .012, black, { layer: 6 })
  ]);

  add('vault', { x: 1.45, y: 2.3, z: .45 }, [
    box('armored-body', 0, 1.15, -.025, 1.45, 2.3, .4, black),
    box('outer-rim', 0, 1.15, .19, 1.4, 2.24, .055, metal, { layer: 1 }),
    box('door-recess', 0, 1.15, .225, 1.25, 2.08, .03, black, { layer: 2 }),
    box('armored-door', 0, 1.15, .26, 1.16, 1.98, .07, metal, { layer: 3 }),
    box('door-panel', 0, 1.15, .31, 1.04, 1.86, .025, black, { layer: 4 }),
    box('hinge-top', -.65, 1.79, .32, .1, .28, .12, light, { layer: 4 }),
    box('hinge-bottom', -.65, .51, .32, .1, .28, .12, light, { layer: 4 }),
    box('dial-rim', -.15, 1.36, .34, .34, .34, .035, light, { shape: 'cylinder', segments: 12, tiltX: Math.PI / 2, layer: 5 }),
    box('dial-face', -.15, 1.36, .37, .24, .24, .02, black, { shape: 'cylinder', segments: 12, tiltX: Math.PI / 2, layer: 6 }),
    box('dial-pointer', -.15, 1.36, .39, .025, .16, .015, paint('#facc15'), { layer: 7 }),
    box('lock-hub', .3, 1.02, .35, .12, .12, .045, light, { layer: 5 }),
    box('handle-vertical', .3, 1.02, .4, .065, .38, .065, light, { layer: 6 }),
    box('handle-horizontal', .3, 1.02, .42, .34, .065, .065, light, { layer: 7 }),
    box('bottom-plate', 0, .2, .34, .86, .11, .025, metal, { layer: 5 })
  ]);

  add('air-fryer', { x: .52, y: .82, z: .48 }, [
    box('shell', 0, .42, 0, .5, .78, .46, black),
    box('rounded-top', 0, .79, 0, .48, .07, .44, metal, { shape: 'cylinder', segments: 10, layer: 1 }),
    box('drawer', 0, .33, .24, .43, .43, .035, metal, { layer: 2 }),
    box('handle', 0, .31, .28, .22, .07, .06, black, { layer: 3 }),
    box('display', 0, .66, .24, .28, .11, .02, screen, { layer: 2 }),
    box('dial', .16, .66, .26, .07, .07, .03, light, { layer: 3 })
  ]);

  add('toaster', { x: .48, y: .42, z: .42 }, [
    box('housing', 0, .21, 0, .46, .38, .4, light),
    box('top', 0, .4, 0, .43, .035, .37, metal, { layer: 1 }),
    box('slot-left', -.11, .425, 0, .075, .015, .27, black, { layer: 2 }),
    box('slot-right', .11, .425, 0, .075, .015, .27, black, { layer: 2 }),
    box('lever', .26, .23, .1, .07, .045, .07, black, { layer: 2 }),
    box('indicator', .12, .19, .21, .045, .045, .015, paint('#f97316'), { layer: 2 }),
    ...[-.16, .16].map((x, i) => box(`foot-${i}`, x, .025, .12, .08, .05, .08, black))
  ]);

  add('extractor-hood', { x: .9, y: .7, z: .55 }, [
    box('chimney', 0, .48, -.12, .28, .43, .25, metal),
    box('canopy', 0, .2, .07, .9, .31, .55, light, { shape: 'wedge', slope: .18, layer: 1 }),
    box('lower-rim', 0, .065, .07, .9, .055, .55, metal, { layer: 2 }),
    box('mesh', 0, .032, .06, .62, .012, .3, black, { layer: 3 }),
    ...[-.3, .3].map((x, i) => box(`lamp-${i}`, x, .03, .24, .08, .015, .07, paint('#fde68a'), { layer: 4 }))
  ]);

  add('steam-iron', { x: .65, y: .38, z: .45 }, [
    box('soleplate', 0, .055, 0, .65, .08, .44, metal, { shape: 'wedge', slope: .18 }),
    box('body', .04, .17, -.02, .48, .2, .3, paint('#38bdf8'), { shape: 'wedge', slope: .25, layer: 1 }),
    box('grip', .06, .31, -.04, .3, .07, .085, black, { layer: 2 }),
    box('grip-back', .19, .25, -.04, .07, .15, .085, black, { layer: 2 }),
    box('steam-knob', -.07, .3, .015, .07, .04, .07, light, { layer: 2 })
  ]);

  add('water-purifier', { x: .52, y: 1.22, z: .52 }, [
    box('base', 0, .15, 0, .52, .3, .52, light),
    box('filter-housing', 0, .67, -.05, .42, .72, .38, light),
    box('water-tank', 0, 1.04, -.04, .37, .28, .34, glass, { layer: 1 }),
    box('cap', 0, 1.2, -.04, .36, .035, .33, metal, { layer: 2 }),
    box('control-panel', 0, .57, .15, .29, .17, .02, screen, { layer: 2 }),
    box('spout', 0, .37, .24, .14, .055, .17, metal, { layer: 3 }),
    box('drip-tray', 0, .23, .28, .3, .035, .16, metal, { layer: 2 })
  ]);

  add('vacuum-cleaner', { x: .55, y: 1.05, z: .6 }, [
    box('floor-head', 0, .09, .19, .53, .14, .32, black),
    box('brush', 0, .035, .32, .43, .04, .045, metal, { layer: 1 }),
    box('swivel', 0, .2, .04, .16, .18, .14, metal, { layer: 1 }),
    box('motor', 0, .42, -.07, .3, .42, .29, paint('#2563eb'), { shape: 'cylinder', segments: 10, layer: 2 }),
    box('dust-cup', 0, .67, -.07, .24, .32, .23, glass, { layer: 3 }),
    box('shaft', 0, .83, -.11, .07, .36, .07, metal, { layer: 2 }),
    box('grip', 0, 1.01, -.06, .29, .07, .08, black, { layer: 3 })
  ]);

  add('kitchen-sink', { x: 1.1, y: .94, z: .66 }, [
    box('cabinet', 0, .39, 0, 1.08, .78, .63, light),
    box('door-left', -.26, .39, .327, .48, .66, .025, metal, { layer: 1 }),
    box('door-right', .26, .39, .327, .48, .66, .025, metal, { layer: 1 }),
    box('countertop', 0, .82, 0, 1.1, .085, .66, metal, { layer: 2 }),
    box('basin-rim', -.22, .87, .03, .48, .035, .4, light, { layer: 3 }),
    box('basin', -.22, .89, .03, .39, .012, .32, black, { layer: 4 }),
    box('drain', -.22, .9, .02, .065, .012, .065, metal, { shape: 'cylinder', segments: 8, layer: 5 }),
    box('draining-board', .31, .88, .03, .38, .02, .4, light, { layer: 3 }),
    ...[-.1, 0, .1].map((z, i) => box(`drain-ridge-${i}`, .31, .9, z, .31, .012, .018, metal, { layer: 4 })),
    box('faucet-stem', -.22, .94, -.22, .055, .18, .055, metal, { layer: 4 }),
    box('faucet-spout', -.22, 1.03, -.13, .055, .055, .2, metal, { layer: 5 })
  ]);

  add('ceiling-light', { x: .5, y: 1.85, z: .5 }, [
    box('conduit', 0, .86, 0, .045, 1.72, .045, metal),
    box('ceiling-plate', 0, 1.8, 0, .26, .07, .26, metal, { shape: 'cylinder', segments: 10 }),
    box('lamp-rim', 0, 1.7, 0, .48, .07, .48, light, { shape: 'cylinder', segments: 12, layer: 1 }),
    box('diffuser', 0, 1.65, 0, .42, .065, .42, paint('#fef3c7'), { shape: 'cylinder', segments: 12, layer: 2 })
  ]);

  add('bluetooth-speaker', { x: .52, y: .88, z: .45 }, [
    box('foot', 0, .04, 0, .45, .08, .38, black),
    box('housing', 0, .45, 0, .46, .78, .4, black, { shape: 'cylinder', segments: 10 }),
    box('front-grille', 0, .43, .205, .38, .58, .025, metal, { layer: 2 }),
    box('woofer-rim', 0, .44, .225, .23, .23, .015, black, { shape: 'cylinder', segments: 10, tiltX: Math.PI / 2, layer: 3 }),
    box('woofer-center', 0, .44, .24, .09, .09, .012, light, { shape: 'cylinder', segments: 10, tiltX: Math.PI / 2, layer: 4 }),
    box('top-buttons', 0, .86, 0, .25, .015, .12, screen, { layer: 2 }),
    box('status-led', .16, .72, .21, .035, .035, .012, paint('#38bdf8'), { layer: 3 })
  ]);

  add('hi-fi-system', { x: 1.25, y: 1.25, z: .52 }, [
    ...[-.42, .42].flatMap((x, i) => [
      box(`speaker-${i}`, x, .62, 0, .38, 1.24, .5, black),
      box(`woofer-${i}`, x, .45, .26, .26, .26, .025, metal, { shape: 'cylinder', segments: 10, tiltX: Math.PI / 2, layer: 2 }),
      box(`tweeter-${i}`, x, .94, .26, .13, .13, .025, screen, { shape: 'cylinder', segments: 10, tiltX: Math.PI / 2, layer: 2 })
    ]),
    box('receiver', 0, .22, .09, .39, .3, .36, metal),
    box('receiver-display', 0, .24, .28, .25, .1, .02, screen, { layer: 2 }),
    box('volume-knob', .14, .12, .29, .07, .07, .025, light, { shape: 'cylinder', segments: 10, tiltX: Math.PI / 2, layer: 3 })
  ]);

  add('kids-bed', { x: 1.5, y: .82, z: 1.2 }, [
    box('bed-frame', 0, .29, 0, 1.48, .24, 1.16, wood),
    box('mattress', 0, .43, 0, 1.37, .16, 1.07, light, { layer: 1 }),
    box('blanket', 0, .52, .19, 1.34, .035, .62, paint('#a78bfa'), { layer: 2 }),
    box('pillow', 0, .54, -.38, .62, .08, .24, paint('#fef3c7'), { layer: 2 }),
    box('headboard', 0, .6, -.56, 1.48, .43, .08, paint('#7c3aed'), { layer: 1 }),
    ...[-.44, 0, .44].map((x, i) => box(`star-${i}`, x, .67, -.51, .09, .09, .02, paint('#fde047'), { layer: 2 })),
    box('footboard', 0, .4, .56, 1.48, .3, .08, paint('#7c3aed'), { layer: 1 })
  ]);

  add('drawing-table', { x: .95, y: .68, z: .7 }, [
    box('top', 0, .59, 0, .95, .09, .7, paint('#facc15')),
    ...[-.38, .38].flatMap((x, i) => [-.25, .25].map((z, j) =>
      box(`leg-${i}-${j}`, x, .28, z, .07, .56, .07, wood))),
    box('paper', 0, .65, 0, .48, .012, .38, light, { layer: 2 }),
    ...['#ef4444', '#38bdf8', '#22c55e'].map((c, i) =>
      box(`crayon-${i}`, -.24 + i * .24, .68, .18, .035, .04, .17, paint(c), { layer: 3 }))
  ]);

  add('toy-shelf', { x: 1.05, y: 1.35, z: .5 }, [
    ...[-.49, .49].map((x, i) => box(`post-${i}`, x, .67, 0, .07, 1.34, .48, wood)),
    ...[.12, .55, .99, 1.32].map((y, i) => box(`shelf-${i}`, 0, y, 0, 1.05, .06, .5, wood)),
    box('teddy-body', -.3, .32, 0, .19, .28, .2, paint('#b45309'), { shape: 'cylinder', segments: 8, layer: 2 }),
    box('teddy-head', -.3, .5, 0, .2, .18, .2, paint('#d97706'), { shape: 'cylinder', segments: 8, layer: 3 }),
    box('toy-block', .23, .34, 0, .26, .27, .24, paint('#38bdf8'), { layer: 2 }),
    box('book-a', -.25, .76, 0, .15, .32, .28, paint('#ef4444'), { layer: 2 }),
    box('book-b', -.04, .76, 0, .14, .32, .28, paint('#22c55e'), { layer: 2 }),
    box('toy-box', .27, .75, 0, .3, .28, .3, paint('#eab308'), { layer: 2 })
  ]);

  add('rainbow-rug', { x: 1.2, y: .07, z: 1.2 }, [
    box('rug-base', 0, .025, 0, 1.2, .05, 1.2, paint('#a78bfa')),
    ...['#ef4444', '#fb923c', '#facc15', '#22c55e', '#38bdf8'].map((c, i) =>
      box(`stripe-${i}`, -.38 + i * .19, .055, 0, .18, .012, 1.08, paint(c), { layer: 1 }))
  ]);

  add('play-tent', { x: 1.25, y: 1.4, z: 1.2 }, [
    box('floor-mat', 0, .04, 0, 1.24, .08, 1.18, paint('#facc15')),
    box('left-wall', -.43, .57, 0, .31, 1.05, 1.15, paint('#a78bfa'), { shape: 'wedge', slope: .5, layer: 1 }),
    box('right-wall', .43, .57, 0, .31, 1.05, 1.15, paint('#a78bfa'), { shape: 'wedge', slope: .5, layer: 1 }),
    box('roof', 0, 1.16, 0, 1.12, .47, 1.18, paint('#c084fc'), { shape: 'wedge', slope: .65, layer: 2 }),
    box('back-panel', 0, .58, -.59, 1.07, 1.04, .03, paint('#7c3aed'), { layer: 1 }),
    box('left-curtain', -.39, .54, .59, .28, .92, .035, paint('#ddd6fe'), { layer: 3 }),
    box('right-curtain', .39, .54, .59, .28, .92, .035, paint('#ddd6fe'), { layer: 3 }),
    box('doorway', 0, .51, .58, .43, .82, .02, black, { layer: 2 })
  ]);

  add('moon-lamp', { x: .5, y: 1.15, z: .4 }, [
    box('base', 0, .055, 0, .38, .11, .34, paint('#7c3aed'), { shape: 'cylinder', segments: 10 }),
    box('stem', 0, .45, 0, .06, .72, .06, metal),
    box('moon-disc', 0, .89, 0, .35, .35, .065, paint('#fde68a'), { shape: 'cylinder', segments: 12, tiltX: Math.PI / 2, layer: 1 }),
    box('crescent-cutout', .08, .96, .045, .27, .27, .025, paint('#7c3aed'), { shape: 'cylinder', segments: 12, tiltX: Math.PI / 2, layer: 2 }),
    ...[-.18, .18].map((x, i) => box(`star-${i}`, x, .64, .08, .07, .07, .02, paint('#facc15'), { layer: 2 }))
  ]);

  add('lidded-bin', { x: .45, y: .7, z: .45 }, [
    box('base', 0, .035, 0, .4, .07, .4, black, { shape: 'cylinder', segments: 10 }),
    box('can', 0, .34, 0, .42, .55, .42, metal, { shape: 'cylinder', segments: 10 }),
    box('lid', 0, .635, -.02, .46, .06, .44, black, { shape: 'cylinder', segments: 10, layer: 1 }),
    box('lid-handle', 0, .68, -.02, .17, .035, .08, light, { layer: 2 }),
    box('pedal', 0, .065, .24, .19, .035, .12, black, { layer: 2 })
  ]);

  add('bathroom-mirror-cabinet', { x: .72, y: 1.2, z: .3 }, [
    box('wall-support', 0, .53, -.09, .07, 1.04, .06, metal),
    box('cabinet', 0, .72, 0, .7, .92, .29, light),
    box('mirror-frame', 0, .72, .16, .65, .82, .035, metal, { layer: 1 }),
    box('mirror-glass', 0, .72, .185, .57, .74, .015, paint('#a5d8e8'), { layer: 2 }),
    box('reflection', -.17, .78, .2, .09, .54, .008, paint('rgba(255,255,255,.4)'), { layer: 3 }),
    box('door-handle', .26, .67, .21, .035, .18, .025, light, { layer: 3 }),
    box('bottom-shelf', 0, .2, .18, .67, .055, .24, light, { layer: 1 })
  ]);

  add('warehouse-pallet', { x: 1.25, y: .95, z: .85 }, [
    ...[-.45, 0, .45].map((x, i) => box(`pallet-slat-${i}`, x, .09, 0, .36, .1, .83, wood)),
    ...[-.43, .43].map((z, i) => box(`pallet-runner-${i}`, 0, .035, z, 1.24, .07, .09, darkWood)),
    box('crate-left', -.31, .45, -.05, .58, .62, .7, wood),
    box('crate-right', .31, .45, -.05, .58, .62, .7, paint('#b7794c')),
    box('top-carton', 0, .81, -.05, .52, .25, .55, paint('#d6a77a'), { layer: 1 }),
    ...[-.31, .31].map((x, i) => box(`shipping-strap-${i}`, x, .45, .305, .055, .63, .018, metal, { layer: 2 })),
    box('shipping-label', .31, .45, .325, .23, .14, .012, light, { layer: 3 })
  ]);

  add('tires', { x: 1.8, y: 1.2, z: 1.3 }, [
    box('pallet', 0, .08, 0, 1.8, .16, 1.3, darkWood),
    box('large-crate', -.43, .48, -.18, .84, .68, .7, paint('@body', '@body-dark', '@body-light')),
    box('small-crate', .45, .36, .25, .7, .45, .57, wood),
    box('top-crate', .44, .82, -.21, .63, .46, .56, paint('@body', '@body-dark', '@body-light')),
    box('strap-left', -.43, .48, .18, .08, .69, .035, metal, { layer: 2 }),
    box('strap-right', .44, .82, .08, .07, .46, .035, metal, { layer: 2 }),
    box('parcel-label', .45, .37, .56, .26, .15, .025, light, { layer: 3 })
  ]);

  add('hover_parts', { x: 1.3, y: 1.2, z: 1.2 }, [
    box('crate-base', 0, .21, 0, 1.3, .42, 1.2, darkWood),
    box('worktray', 0, .47, 0, 1.3, .11, 1.2, metal, { layer: 1 }),
    box('coil-left', -.33, .67, -.1, .38, .3, .53, black, { shape: 'cylinder', segments: 10, layer: 2 }),
    box('coil-right', .33, .67, -.1, .38, .3, .53, black, { shape: 'cylinder', segments: 10, layer: 2 }),
    box('emitter-left', -.33, .87, -.1, .28, .1, .38, paint('#5be7ef'), { layer: 3 }),
    box('emitter-right', .33, .87, -.1, .28, .1, .38, paint('#5be7ef'), { layer: 3 }),
    box('regulator', 0, .63, .4, .27, .22, .19, light, { layer: 2 })
  ]);
})(window.ISLA_MODEL_DATA.models);
