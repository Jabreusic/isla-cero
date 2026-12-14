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
    box('motor', 0, 1.29, -.08, .31, .26, .24, black, { shape: 'cylinder', segments: 10 }),
    box('guard', 0, 1.3, .12, .54, .08, .42, metal, { shape: 'cylinder', segments: 10 }),
    box('hub', 0, 1.3, .24, .16, .14, .09, light),
    box('blade-left', -.19, 1.3, .2, .25, .045, .09, light, { tiltX: -.4, layer: 2 }),
    box('blade-right', .19, 1.3, .2, .25, .045, .09, light, { tiltX: .4, layer: 2 })
  ]);

  add('vitrina', { x: 1.6, y: 1.25, z: .7 }, [
    box('base', 0, .2, 0, 1.6, .4, .7, darkWood),
    box('lower-trim', 0, .43, 0, 1.6, .07, .7, metal, { layer: 1 }),
    box('top', 0, 1.21, 0, 1.6, .08, .7, metal, { layer: 1 }),
    box('glass-front', 0, .83, .35, 1.48, .72, .025, glass, { layer: 3 }),
    box('glass-left', -.79, .83, 0, .025, .72, .65, glass, { layer: 3 }),
    box('glass-right', .79, .83, 0, .025, .72, .65, glass, { layer: 3 }),
    box('middle-shelf', 0, .77, 0, 1.48, .045, .62, metal, { layer: 1 })
  ]);

  add('vault', { x: 1.45, y: 2.3, z: .45 }, [
    box('frame', 0, 1.15, 0, 1.45, 2.3, .45, metal),
    box('door', 0, 1.14, .24, 1.21, 2.05, .08, black, { layer: 2 }),
    box('center-plate', 0, 1.14, .29, .46, .46, .04, metal, { shape: 'cylinder', segments: 10, layer: 3 }),
    box('hinge-top', -.66, 1.79, .3, .11, .28, .12, light, { layer: 3 }),
    box('hinge-bottom', -.66, .49, .3, .11, .28, .12, light, { layer: 3 }),
    box('handle', .28, 1.14, .34, .1, .42, .08, light, { layer: 4 })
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
