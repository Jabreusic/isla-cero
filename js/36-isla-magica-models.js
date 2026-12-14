// Estructuras del parque Isla Mágica. +Z mira hacia el visitante.
(function (models) {
  const face = (front, side = front, top = side) => ({ front, back: side, left: side, right: side, top, bottom: side });
  const part = (id, x, y, z, w, h, d, color, extra = {}) => ({
    id, name: id, position: { x, y, z }, size: { x: w, y: h, z: d },
    faces: typeof color === 'string' ? face(color) : color, ...extra
  });
  const add = (key, bounds, parts) => {
    const id = `building:magic-${key}`;
    if (models[id]) return;
    models[id] = { bounds, parts, colliders: [{ id: 'main', name: key,
      position: { x: 0, y: bounds.y / 2, z: 0 }, size: { ...bounds } }] };
  };
  const pink = face('#f472b6', '#be185d', '#fbcfe8');
  const purple = face('#a855f7', '#7e22ce', '#d8b4fe');
  const yellow = face('#facc15', '#ca8a04', '#fef08a');
  const blue = face('#38bdf8', '#0284c7', '#bae6fd');
  const mint = face('#34d399', '#059669', '#a7f3d0');
  const steel = face('#64748b', '#334155', '#cbd5e1');
  const dark = face('#1e293b', '#0f172a', '#334155');

  add('entrance', { x: 8, y: 4, z: .9 }, [
    part('post-left', -3.3, 1.55, 0, .55, 3.1, .65, pink),
    part('post-right', 3.3, 1.55, 0, .55, 3.1, .65, pink),
    part('beam', 0, 3.15, 0, 7.25, .45, .75, purple, { layer: 1 }),
    part('sign-panel', 0, 3.48, .4, 4.9, .78, .12, yellow, { layer: 2 }),
    ...[-2.2,-1.1,0,1.1,2.2].map((x,i) => part(`rainbow-tile-${i}`, x, 2.93, .43, .86, .13, .07,
      [pink,yellow,mint,blue,purple][i], { layer: 3 })),
    ...[-3.3,3.3].map((x,i) => part(`star-${i}`, x, 3.63, .1, .38, .38, .12, yellow, { layer: 3 }))
  ]);

  add('wheel-support', { x: 3.7, y: 4.2, z: 2.1 }, [
    part('platform', 0, .18, 0, 3.7, .36, 2.1, purple),
    ...[-1.05,1.05].map((x,i) => part(`support-${i}`, x, 2.15, 0, .22, 4.1, .25, steel, { tiltX: i ? -.3 : .3, layer: 1 })),
    part('axle', 0, 4.03, .12, .48, .48, .35, yellow, { shape: 'cylinder', segments: 12, tiltX: Math.PI / 2, layer: 2 })
  ]);

  add('carousel', { x: 4.4, y: 3.7, z: 4.4 }, [
    part('round-platform', 0, .2, 0, 4.4, .4, 4.4, yellow, { shape: 'cylinder', segments: 12 }),
    part('center-mast', 0, 1.9, 0, .2, 3.1, .2, steel),
    part('canopy-rim', 0, 2.95, 0, 4.5, .22, 4.5, pink, { shape: 'cylinder', segments: 12, layer: 1 }),
    part('canopy-roof', 0, 3.36, 0, 4.1, .6, 4.1, purple, { shape: 'wedge', slope: .48, layer: 2 }),
    ...[-1.35,1.35].map((x,i) => part(`horse-pole-${i}`, x, 1.62, .5, .07, 2.5, .07, steel, { layer: 1 }))
  ]);

  add('coaster', { x: 6.4, y: 3.6, z: 2.4 }, [
    part('boarding-platform', 0, .2, 0, 6.4, .4, 2.4, dark),
    ...[-2.5,-1.5,-.5,.5,1.5,2.5].map((x,i) => part(`support-${i}`, x, 1.35, -.3, .12, 2.5, .12, steel)),
    ...[-2.4,-1.2,0,1.2,2.4].map((x,i) => part(`track-${i}`, x, 2.3 + Math.sin(i * 1.2) * .7, -.3,
      1.3, .16, .34, face('#ef4444','#b91c1c','#f87171'), { tiltX: i%2 ? .25 : -.25, layer: 1 })),
    part('entry-gate', -2.75, .92, 1.03, .92, 1.45, .12, yellow, { layer: 2 })
  ]);

  add('train-track', { x: 4.2, y: .35, z: 2 }, [
    ...[-.62,.62].map((z,i) => part(`rail-${i}`, 0, .19, z, 4.2, .13, .1, steel)),
    ...[-1.7,-.85,0,.85,1.7].map((x,i) => part(`sleeper-${i}`, x, .08, 0, .22, .16, 1.6, face('#92400e','#78350f','#b45309')))
  ]);

  add('waterpark', { x: 5.2, y: 2.9, z: 3.5 }, [
    part('pool-shell', 0, .25, 0, 5.2, .5, 3.5, blue),
    part('water', 0, .52, 0, 4.8, .025, 3.1, face('#0ea5e9','#0284c7','#7dd3fc'), { layer: 1 }),
    part('tower', -1.65, 1.42, -.7, .78, 2.6, .8, purple),
    part('slide', -.65, 1.55, .2, .72, .16, 2.25, face('#fb923c','#ea580c','#fed7aa'), { shape: 'wedge', slope: .7, layer: 2 }),
    ...[-1.1,.6].map((x,i) => part(`pool-step-${i}`, x, .13, 1.55, .7, .15, .32, yellow, { layer: 2 }))
  ]);

  add('cotton-stand', { x: 3, y: 2.6, z: 2 }, [
    part('counter', 0, .63, 0, 2.8, 1.2, 1.8, face('#fbcfe8','#ec4899','#fff1f2')),
    part('service-opening', 0, 1.45, 1.0, 2.35, .88, .07, dark, { layer: 1 }),
    part('awning', 0, 2.14, .15, 3, .35, 2.05, pink, { shape: 'wedge', slope: .45, layer: 2 }),
    ...[-.9,0,.9].map((x,i) => part(`candy-${i}`, x, 1.72, 1.08, .32, .42, .16,
      [pink,blue,yellow][i], { shape: 'cylinder', segments: 10, layer: 3 }))
  ]);

  add('bounce-castle', { x: 4.2, y: 2.6, z: 3.8 }, [
    part('inflated-floor', 0, .25, 0, 4.2, .5, 3.8, purple),
    part('back-wall', 0, 1.35, -1.7, 3.7, 2.2, .28, pink),
    ...[-1.75,1.75].flatMap((x,i) => [-1.5,1.5].map((z,j) =>
      part(`tower-${i}-${j}`, x, 1.25, z, .65, 2.5, .65, [yellow,blue,pink,mint][i*2+j], { shape: 'cylinder', segments: 8, layer: 1 }))),
    part('front-step', 0, .15, 2.03, 1.45, .3, .5, yellow, { layer: 2 })
  ]);

  add('bumper-arena', { x: 4.8, y: 2.4, z: 3.8 }, [
    part('arena-floor', 0, .12, 0, 4.8, .24, 3.8, dark),
    ...[-2.32,2.32].map((x,i) => part(`side-rail-${i}`, x, .55, 0, .16, .8, 3.8, blue, { layer: 1 })),
    part('rear-rail', 0, .55, -1.82, 4.8, .8, .16, blue, { layer: 1 }),
    ...[-2.2,2.2].map((x,i) => part(`roof-post-${i}`, x, 1.36, -1.65, .12, 2.05, .12, steel)),
    part('neon-header', 0, 2.28, -1.65, 4.8, .2, .2, purple, { layer: 2 })
  ]);

  add('prize-booth', { x: 3.6, y: 2.6, z: 2.2 }, [
    part('booth-base', 0, .62, 0, 3.5, 1.24, 2.1, face('#fef3c7','#d97706','#fff7ed')),
    part('prize-back', 0, 1.52, -.95, 3.4, 1.8, .12, purple),
    part('awning', 0, 2.35, 0, 3.6, .32, 2.2, pink, { shape: 'wedge', slope: .45, layer: 1 }),
    ...[-1.1,0,1.1].map((x,i) => part(`plush-${i}`, x, 1.67, -.78, .48, .54, .32,
      [yellow,mint,blue][i], { shape: 'cylinder', segments: 8, layer: 2 }))
  ]);

  add('theater', { x: 4.8, y: 3.1, z: 3 }, [
    part('stage', 0, .28, 0, 4.8, .56, 3, face('#92400e','#78350f','#b45309')),
    part('backdrop', 0, 1.7, -1.4, 4.5, 2.35, .15, dark),
    ...[-1.75,1.75].map((x,i) => part(`curtain-${i}`, x, 1.72, -.98, .72, 2.2, .15,
      face('#dc2626','#991b1b','#ef4444'), { layer: 1 })),
    part('proscenium', 0, 2.98, -.95, 4.65, .25, .28, yellow, { layer: 2 }),
    part('footlights', 0, .58, 1.4, 3.8, .11, .12, yellow, { layer: 2 })
  ]);

  add('souvenir-shop', { x: 3.4, y: 2.5, z: 2.4 }, [
    part('shop-body', 0, .92, -.25, 3.3, 1.84, 1.8, face('#fde68a','#d97706','#fef3c7')),
    part('counter', 0, .72, 1.02, 3.25, .8, .45, purple, { layer: 1 }),
    part('front-opening', 0, 1.58, .69, 2.7, .78, .08, dark, { layer: 1 }),
    part('canopy', 0, 2.26, .1, 3.5, .32, 2.55, purple, { shape: 'wedge', slope: .45, layer: 2 }),
    ...[-1,0,1].map((x,i) => part(`souvenir-${i}`, x, 1.14, 1.1, .4, .4, .28,
      [pink,blue,yellow][i], { layer: 3 }))
  ]);

  add('school', { x: 5.6, y: 3.7, z: 4.2 }, [
    part('foundation', 0, .14, 0, 5.6, .28, 4.2, steel),
    part('school-walls', 0, 1.45, 0, 5.35, 2.48, 4, face('#fef08a','#facc15','#fff7ed')),
    part('roof', 0, 3.15, 0, 5.8, .8, 4.35, blue, { shape: 'wedge', slope: .45, layer: 1 }),
    part('front-door', 0, 1.15, 2.05, 1.2, 2.05, .08, pink, { layer: 2 }),
    ...[-1.85,1.85].map((x,i) => part(`class-window-${i}`, x, 1.63, 2.04, 1.13, .9, .06,
      face('#bae6fd','#0284c7','#e0f2fe'), { layer: 2 })),
    part('school-sign', 0, 2.72, 2.2, 3.2, .38, .07, purple, { layer: 3 }),
    part('bus-stop-sign', 2.7, 1.58, 2.1, .5, .55, .07, yellow, { layer: 3 })
  ]);
})(window.ISLA_MODEL_DATA.models);
