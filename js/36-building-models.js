// Modelos 3D arquitectónicos para edificios, casas y locales (+Z mira a la calle/jugador).
(function (models) {
  const saved=new Set(Object.keys(models));
  const faces = (front, side = front, top = side, back = side) => ({
    front, back, left: side, right: side, top, bottom: '#1e293b'
  });
  const part = (id, x, y, z, w, h, d, front, side = front, top = side, extra) => ({
    id, name: id, position: { x, y, z }, size: { x: w, y: h, z: d },
    faces: faces(front, side, top),
    ...extra
  });
  const add = (key, x, y, z, parts) => {
    if (models[`building:${key}`]) return;
    models[`building:${key}`] = {
      bounds: { x, y, z },
      parts,
      colliders: [{ id: 'main', name: key, position: { x: 0, y: y / 2, z: 0 }, size: { x, y, z } }]
    };
  };

  // Celosías y protectores sobre el vidrio, sin invadir el paso central.
  function windowGuards(offset, y, z) {
    return [-1,1].flatMap(side => {
      const x = offset * side;
      return [
        ...[-.26,0,.26].map((dy,i) => part(`louver-${side}-${i}`,
          x,y+dy,z,1.12,.068,.095,'#e6efea','#8fabac','#ffffff',{layer:4})),
        ...[-.33,.33].map((dx,i) => part(`iron-${side}-${i}`,
          x+dx,y,z+.065,.045,1.04,.045,'#263943','#182a34','#596469',{layer:5}))
      ];
    });
  }

  // 1. Casa / Vivienda estándar de Barrio (8 x 3.8 x 6)
  add('barrio', 8, 3.8, 6, [
    part('plinth', 0, .14, 0, 8.08, .28, 6.08, '#64748b', '#475569', '#94a3b8'),
    part('walls', 0, 1.72, 0, 7.9, 2.88, 5.9, '@body', '@body-dark', '@body-light'),
    part('cornice', 0, 3.22, 0, 8.2, .16, 6.2, '@body-dark', '#475569', '@body-light', { layer: 1 }),
    part('roof-base', 0, 3.38, 0, 8.36, .16, 6.36, '#9a6d54', '#7c533c', '#b0735a', { layer: 1 }),
    part('roof-ridge', 0, 3.63, -.15, 7.2, .34, 4.6, '#b0735a', '#8c5a42', '#c48367', { shape: 'wedge', slope: .45, layer: 2 }),
    part('door-frame', 0, 1.15, 2.98, 1.7, 2.04, .08, '#451a03', '#3b1502', '#78350f', { layer: 2 }),
    part('door-leaf', 0, 1.13, 3.03, 1.44, 1.9, .05, '#78350f', '#5b2d0b', '#92400e', { layer: 3 }),
    part('door-awning', 0, 2.32, 3.28, 2.15, .16, .68, '#b91c1c', '#991b1b', '#dc2626', { shape: 'wedge', slope: .55, layer: 3 }),
    ...windowGuards(2.35,1.65,3.09),
    part('win-front-l', -2.35, 1.65, 2.98, 1.25, 1.05, .07, '#5b4a40', '#473930', '#786254', { layer: 2 }),
    part('glass-front-l', -2.35, 1.65, 3.03, 1.04, .84, .03, '#bae6fd', '#7dd3fc', '#e0f2fe', { layer: 3 }),
    part('win-front-r', 2.35, 1.65, 2.98, 1.25, 1.05, .07, '#5b4a40', '#473930', '#786254', { layer: 2 }),
    part('glass-front-r', 2.35, 1.65, 3.03, 1.04, .84, .03, '#bae6fd', '#7dd3fc', '#e0f2fe', { layer: 3 }),
    part('win-side-l', -3.98, 1.65, .3, .07, 1.0, 1.3, '#5b4a40', '#bae6fd', '#786254', { layer: 2 }),
    part('win-side-r', 3.98, 1.65, .3, .07, 1.0, 1.3, '#5b4a40', '#bae6fd', '#786254', { layer: 2 }),
    part('tinaco', 2.2, 3.68, -1.4, .92, .72, .92, '#0284c7', '#0369a1', '#38bdf8', { shape: 'cylinder', segments: 10, layer: 3 })
  ]);

  // 2. Local Comercial / Colmado de Barrio (8 x 4.2 x 6)
  add('barrio-shop', 8, 4.2, 6, [
    part('plinth', 0, .14, 0, 8.1, .28, 6.1, '#475569', '#334155', '#64748b'),
    part('walls', 0, 1.88, 0, 7.9, 3.2, 5.9, '@body', '@body-dark', '@body-light'),
    part('parapet', 0, 3.74, 2.86, 8.05, .56, .28, '@body-light', '@body-dark', '@body-light', { layer: 1 }),
    part('roof-deck', 0, 3.56, -.15, 8.16, .18, 5.75, '#7c533c', '#63412f', '#9a6d54', { layer: 1 }),
    part('roof-slope', 0, 3.84, -.4, 7.6, .4, 4.8, '#9a6d54', '#7c533c', '#b0735a', { shape: 'wedge', slope: .35, layer: 2 }),
    part('entry-frame', 0, 1.24, 2.98, 2.15, 2.2, .09, '#1e293b', '#0f172a', '#334155', { layer: 2 }),
    part('entry-glass', 0, 1.22, 3.04, 1.85, 2.02, .04, '#1e293b', '#0f172a', '#38bdf8', { layer: 3 }),
    part('shop-win-l', -2.45, 1.48, 2.98, 1.9, 1.4, .08, '#334155', '#1e293b', '#475569', { layer: 2 }),
    part('shop-glass-l', -2.45, 1.48, 3.04, 1.66, 1.18, .03, '#bae6fd', '#7dd3fc', '#e0f2fe', { layer: 3 }),
    part('shop-win-r', 2.45, 1.48, 2.98, 1.9, 1.4, .08, '#334155', '#1e293b', '#475569', { layer: 2 }),
    part('shop-glass-r', 2.45, 1.48, 3.04, 1.66, 1.18, .03, '#bae6fd', '#7dd3fc', '#e0f2fe', { layer: 3 }),
    part('store-awning', 0, 2.6, 3.38, 7.6, .34, .88, '#dc2626', '#991b1b', '#ef4444', { shape: 'wedge', slope: .6, layer: 3 }),
    ...Array.from({length:7},(_,i)=>part('awning-stripe-'+i,(i-3)*1.08,
      2.34,3.83,.54,.15,.052,'#fff3cd','#d6c795','#fdf3d0',{layer:4})),
    part('awning-trim', 0, 2.44, 3.83, 7.62, .12, .05, '#fef08a', '#eab308', '#fef9c3', { layer: 4 }),
    part('side-win-l', -3.98, 1.75, .2, .07, 1.05, 1.4, '#334155', '#bae6fd', '#475569', { layer: 2 }),
    part('side-win-r', 3.98, 1.75, .2, .07, 1.05, 1.4, '#334155', '#bae6fd', '#475569', { layer: 2 }),
    part('roof-ac', -2.1, 3.9, -1.3, 1.0, .55, .8, '#cbd5e1', '#94a3b8', '#f1f5f9', { layer: 3 })
  ]);

  // 3. Edificio / Casa de 2 Pisos de Barrio con Balcón (8 x 5.8 x 6)
  add('barrio-2f', 8, 5.8, 6, [
    part('plinth', 0, .14, 0, 8.1, .28, 6.1, '#64748b', '#475569', '#94a3b8'),
    part('walls', 0, 2.68, 0, 7.9, 4.8, 5.9, '@body', '@body-dark', '@body-light'),
    part('balcony-slab', 0, 2.75, 3.32, 8.1, .22, .82, '#cbd5e1', '#94a3b8', '#e2e8f0', { layer: 2 }),
    part('balcony-rail', 0, 3.32, 3.68, 8.0, .1, .08, '#475569', '#334155', '#64748b', { layer: 3 }),
    ...[-3.8, -1.9, 0, 1.9, 3.8].map((x, i) =>
      part(`rail-post-${i}`, x, 3.06, 3.68, .09, .48, .08, '#475569', '#334155', '#64748b', { layer: 3 })),
    part('roof-eave', 0, 5.18, 0, 8.36, .18, 6.36, '#7c533c', '#63412f', '#9a6d54', { layer: 1 }),
    part('roof-hip', 0, 5.52, -.1, 7.3, .52, 4.9, '#9a6d54', '#7c533c', '#b0735a', { shape: 'wedge', slope: .45, layer: 2 }),
    part('door-1f', 0, 1.15, 2.98, 1.8, 2.0, .08, '#451a03', '#3b1502', '#78350f', { layer: 2 }),
    ...windowGuards(2.4,1.55,3.07),
    part('win-1f-l', -2.4, 1.55, 2.98, 1.3, 1.0, .07, '#bae6fd', '#7dd3fc', '#e0f2fe', { layer: 2 }),
    part('win-1f-r', 2.4, 1.55, 2.98, 1.3, 1.0, .07, '#bae6fd', '#7dd3fc', '#e0f2fe', { layer: 2 }),
    part('win-2f-l', -2.4, 3.92, 2.98, 1.3, 1.1, .07, '#bae6fd', '#7dd3fc', '#e0f2fe', { layer: 2 }),
    part('door-2f', 0, 3.88, 2.98, 1.4, 1.9, .07, '#78350f', '#5b2d0b', '#92400e', { layer: 2 }),
    part('win-2f-r', 2.4, 3.92, 2.98, 1.3, 1.1, .07, '#bae6fd', '#7dd3fc', '#e0f2fe', { layer: 2 }),
    part('side-win-l', -3.98, 3.9, 0, .07, 1.05, 1.4, '#475569', '#bae6fd', '#64748b', { layer: 2 }),
    part('side-win-r', 3.98, 3.9, 0, .07, 1.05, 1.4, '#475569', '#bae6fd', '#64748b', { layer: 2 })
  ]);

  // 4. Casa Propia / Vivienda Residencial con Galería (8 x 3.9 x 6.4)
  add('home', 8, 3.9, 6.4, [
    part('porch-deck', 0, .14, .4, 8.1, .28, 6.4, '#94a3b8', '#64748b', '#cbd5e1'),
    part('walls', 0, 1.72, -.35, 7.8, 2.88, 5.2, '@body', '@body-dark', '@body-light'),
    part('porch-pillar-l', -3.4, 1.64, 3.15, .24, 2.72, .24, '#f8fafc', '#cbd5e1', '#ffffff', { layer: 2 }),
    part('porch-pillar-r', 3.4, 1.64, 3.15, .24, 2.72, .24, '#f8fafc', '#cbd5e1', '#ffffff', { layer: 2 }),
    part('roof-eave', 0, 3.26, .15, 8.4, .2, 6.8, '#9a3412', '#7c2d12', '#c2410c', { layer: 1 }),
    part('roof-pitch', 0, 3.6, -.05, 7.4, .52, 5.4, '#c2410c', '#9a3412', '#ea580c', { shape: 'wedge', slope: .48, layer: 2 }),
    part('front-door', 0, 1.15, 2.28, 1.5, 2.0, .08, '#78350f', '#451a03', '#92400e', { layer: 2 }),
    ...windowGuards(2.15,1.62,2.39),
    ...[-1,1].flatMap(side=>[
      part('gallery-rail-'+side,side*2.32,1.03,3.15,2.12,.09,.1,'#344454'),
      ...[1.32,1.82,2.32,2.82].map((x,i)=>part('gallery-bar-'+side+'-'+i,
        side*x,.64,3.15,.055,.74,.055,'#263742'))
    ]),
    part('win-l', -2.15, 1.62, 2.28, 1.3, 1.05, .07, '#f8fafc', '#cbd5e1', '#ffffff', { layer: 2 }),
    part('glass-l', -2.15, 1.62, 2.33, 1.08, .85, .03, '#bae6fd', '#7dd3fc', '#e0f2fe', { layer: 3 }),
    part('win-r', 2.15, 1.62, 2.28, 1.3, 1.05, .07, '#f8fafc', '#cbd5e1', '#ffffff', { layer: 2 }),
    part('glass-r', 2.15, 1.62, 2.33, 1.08, .85, .03, '#bae6fd', '#7dd3fc', '#e0f2fe', { layer: 3 }),
    part('side-win-l', -3.93, 1.62, -.3, .07, 1.0, 1.3, '#f8fafc', '#bae6fd', '#ffffff', { layer: 2 }),
    part('side-win-r', 3.93, 1.62, -.3, .07, 1.0, 1.3, '#f8fafc', '#bae6fd', '#ffffff', { layer: 2 }),
    part('tinaco', -2.2, 3.65, -1.6, .88, .66, .88, '#0284c7', '#0369a1', '#38bdf8', { shape: 'cylinder', segments: 10, layer: 3 })
  ]);

  // 5. Taller Mecánico / Galpón (10 x 4.4 x 6)
  add('workshop', 10, 4.4, 6, [
    part('slab', 0, .14, 0, 10.1, .28, 6.1, '#475569', '#334155', '#64748b'),
    part('walls', 0, 1.92, 0, 9.85, 3.28, 5.85, '@body', '@body-dark', '@body-light'),
    part('roof-deck', 0, 3.74, 0, 10.2, .36, 6.2, '#475569', '#334155', '#64748b', { shape: 'wedge', slope: .35, layer: 1 }),
    part('garage-frame', -.4, 1.5, 2.96, 4.4, 2.7, .1, '#1e293b', '#0f172a', '#334155', { layer: 2 }),
    part('garage-bay', -.4, 1.46, 3.02, 4.0, 2.52, .05, '#334155', '#1e293b', '#475569', { layer: 3 }),
    part('hazard-beam', -.4, 2.92, 3.04, 4.6, .24, .12, '#facc15', '#eab308', '#fef08a', { layer: 3 }),
    part('office-door', 3.2, 1.15, 2.96, 1.35, 2.0, .08, '#334155', '#1e293b', '#475569', { layer: 2 }),
    part('office-win', 3.2, 2.48, 2.96, 1.8, .75, .07, '#bae6fd', '#7dd3fc', '#e0f2fe', { layer: 2 }),
    part('side-clerestory-l', -4.96, 2.7, 0, .07, .65, 3.6, '#334155', '#bae6fd', '#475569', { layer: 2 }),
    part('side-clerestory-r', 4.96, 2.7, 0, .07, .65, 3.6, '#334155', '#bae6fd', '#475569', { layer: 2 }),
    part('vent-1', -2.4, 4.12, -.8, .9, .5, .9, '#64748b', '#475569', '#94a3b8', { shape: 'cylinder', segments: 8, layer: 2 }),
    part('vent-2', 2.2, 4.12, -.8, .9, .5, .9, '#64748b', '#475569', '#94a3b8', { shape: 'cylinder', segments: 8, layer: 2 })
  ]);

  // 6. Torre / Edificio Distrito Central 2041 (10 x 9.5 x 8)
  add('ciudad', 10, 9.5, 8, [
    part('podium', 0, .25, 0, 10.1, .5, 8.1, '#1e293b', '#0f172a', '#334155'),
    part('tower-core', 0, 4.45, 0, 9.7, 7.9, 7.7, '@body', '@body-dark', '@body-light'),
    ...[-1, 1].map(sx =>
      part(`led-fin-${sx}`, sx * 4.86, 4.5, 3.86, .22, 7.6, .22, '#38bdf8', '#0284c7', '#7dd3fc', { layer: 3 })),
    ...[2.4, 4.2, 6.0, 7.6].map((y, i) =>
      part(`glass-band-${i}`, 0, y, 3.88, 8.6, 1.05, .07, '#bae6fd', '#38bdf8', '#e0f2fe', { layer: 2 })),
    ...[3.2, 5.6, 7.4].map((y, i) =>
      part(`side-band-l-${i}`, -4.88, y, 0, .07, .95, 6.2, '#0284c7', '#7dd3fc', '#bae6fd', { layer: 2 })),
    ...[3.2, 5.6, 7.4].map((y, i) =>
      part(`side-band-r-${i}`, 4.88, y, 0, .07, .95, 6.2, '#0284c7', '#7dd3fc', '#bae6fd', { layer: 2 })),
    part('lobby-glass', 0, 1.3, 3.88, 3.4, 2.3, .08, '#0f172a', '#020617', '#38bdf8', { layer: 2, groundFloor: true }),
    part('lobby-canopy', 0, 2.56, 4.28, 4.2, .16, .9, '#0284c7', '#0369a1', '#38bdf8', { layer: 3, groundFloor: true }),
    part('crown-parapet', 0, 8.62, 0, 9.9, .46, 7.9, '#0f172a', '#020617', '#1e293b', { layer: 1 }),
    part('crown-neon', 0, 8.88, 0, 9.96, .1, 7.96, '#38bdf8', '#0284c7', '#7dd3fc', { layer: 2 }),
    part('roof-penthouse', 0, 9.16, -.4, 5.6, .52, 4.6, '#334155', '#1e293b', '#475569', { layer: 2 }),
    part('solar-panel', -1.2, 9.48, -.4, 2.2, .14, 1.6, '#0369a1', '#075985', '#0ea5e9', { tiltX: .25, layer: 3 })
  ]);

  // Cine-Teatro Cero: marquesina y acceso de doble hoja a escala humana.
  add('cinema', 7.6, 5.8, 5, [
    part('plaza-step', 0, .1, .35, 7.8, .2, 5.2, '#475569', '#334155', '#64748b'),
    part('auditorium', 0, 2.68, -.06, 7.5, 5.18, 4.72, '@body', '@body-dark', '@body-light'),
    part('roof-parapet', 0, 5.43, 0, 7.8, .48, 5.15, '#312e81', '#1e1b4b', '#6d28d9', { layer: 1 }),
    part('roof-band', 0, 5.68, 0, 7.83, .1, 5.2, '#facc15', '#a16207', '#fef08a', { layer: 2 }),
    part('portal-frame', 0, 1.36, 2.36, 3.18, 2.58, .13, '#facc15', '#a16207', '#fef08a', { layer: 2 }),
    part('portal-recess', 0, 1.34, 2.44, 2.88, 2.38, .06, '#0f172a', '#020617', '#312e81', { layer: 3 }),
    part('double-door', 0, 1.31, 2.49, 2.76, 2.32, .05, '#1e1b4b', '#0f172a', '#4338ca', { layer: 4 }),
    part('door-divider', 0, 1.31, 2.525, .06, 2.28, .055, '#facc15', '#a16207', '#fef08a', { layer: 5 }),
    ...[-.16, .16].map((x, i) => part(`door-pull-${i}`, x, 1.2, 2.56, .055, .36, .06,
      '#e2e8f0', '#94a3b8', '#ffffff', { layer: 6 })),
    part('marquee-canopy', 0, 2.8, 2.76, 5.3, .22, .9, '#facc15', '#a16207', '#fef08a', { layer: 3 }),
    part('marquee-face', 0, 3.48, 2.48, 6.7, .88, .14, '#1e1b4b', '#0f172a', '#5b21b6', { layer: 3 }),
    part('marquee-lettering', 0, 3.52, 2.57, 5.65, .2, .03, '#facc15', '#eab308', '#fef9c3', { layer: 4 }),
    ...[-3.2, 3.2].map((x, i) => part(`poster-frame-${i}`, x, 1.7, 2.41, .85, 1.55, .08,
      '#facc15', '#a16207', '#fef08a', { layer: 3 })),
    ...[-3.2, 3.2].map((x, i) => part(`poster-${i}`, x, 1.7, 2.465, .69, 1.35, .025,
      i ? '#0e7490' : '#be123c', '#1e293b', '#f0abfc', { layer: 4 })),
    ...[-2.55, 2.55].map((x, i) => part(`ticket-window-${i}`, x, .94, 2.425, .65, .95, .05,
      '#0f172a', '#020617', '#38bdf8', { layer: 3 })),
    ...[-2.5, -1.5, 1.5, 2.5].map((x, i) => part(`canopy-bulb-${i}`, x, 2.71, 3.14, .13, .13, .1,
      '#fde68a', '#eab308', '#fef9c3', { shape: 'cylinder', segments: 8, layer: 4 }))
  ]);

  // 7. Edificio Cívico / Clínica / Comisaría / Ayuntamiento / Escuela (10 x 6.2 x 7)
  add('civic', 10, 6.2, 7, [
    part('steps', 0, .18, .2, 10.2, .36, 7.4, '#cbd5e1', '#94a3b8', '#e2e8f0'),
    part('main-block', 0, 2.96, 0, 9.8, 5.2, 6.8, '@body', '@body-dark', '@body-light'),
    part('cornice', 0, 5.68, 0, 10.2, .26, 7.2, '#e2e8f0', '#cbd5e1', '#f8fafc', { layer: 1 }),
    part('roof-cap', 0, 5.95, 0, 9.4, .3, 6.4, '#475569', '#334155', '#64748b', { layer: 1 }),
    part('portico-top', 0, 3.25, 3.72, 4.2, .28, .8, '#e2e8f0', '#cbd5e1', '#f8fafc', { layer: 2, groundFloor: true }),
    part('col-l', -1.75, 1.74, 3.92, .34, 2.76, .34, '#f8fafc', '#cbd5e1', '#ffffff', { shape: 'cylinder', segments: 8, layer: 3, groundFloor: true }),
    part('col-r', 1.75, 1.74, 3.92, .34, 2.76, .34, '#f8fafc', '#cbd5e1', '#ffffff', { shape: 'cylinder', segments: 8, layer: 3, groundFloor: true }),
    part('entry-door', 0, 1.3, 3.44, 2.4, 2.35, .08, '#0f172a', '#020617', '#38bdf8', { layer: 2, groundFloor: true }),
    ...[-3.3, 3.3].flatMap((x, i) => [1.75, 4.1].map((y, j) =>
      part(`win-${i}-${j}`, x, y, 3.44, 1.5, 1.15, .07, '#bae6fd', '#7dd3fc', '#e0f2fe', { layer: 2 }))),
    part('win-center-top', 0, 4.2, 3.44, 2.6, 1.15, .07, '#bae6fd', '#7dd3fc', '#e0f2fe', { layer: 2 }),
    part('side-win-l', -4.94, 3.4, 0, .07, 1.4, 3.8, '#475569', '#bae6fd', '#64748b', { layer: 2 }),
    part('side-win-r', 4.94, 3.4, 0, .07, 1.4, 3.8, '#475569', '#bae6fd', '#64748b', { layer: 2 })
  ]);

  // 8. Bodega / Fábrica / Edificio Portuario Industrial (10 x 5.2 x 7)
  add('puerto', 10, 5.2, 7, [
    part('concrete-base', 0, .25, 0, 10.1, .5, 7.1, '#475569', '#334155', '#64748b'),
    part('metal-hull', 0, 2.55, 0, 9.85, 4.1, 6.85, '@body', '@body-dark', '@body-light'),
    part('steel-roof', 0, 4.82, 0, 10.2, .46, 7.2, '#52525b', '#3f4650', '#71717a', { shape: 'wedge', slope: .32, layer: 1 }),
    part('loading-bay', -1.4, 1.75, 3.46, 3.8, 3.0, .1, '#1e293b', '#0f172a', '#334155', { layer: 2 }),
    part('bay-header', -1.4, 3.38, 3.5, 4.0, .24, .12, '#facc15', '#eab308', '#fef08a', { layer: 3 }),
    part('office-entry', 2.8, 1.4, 3.46, 1.5, 2.3, .08, '#334155', '#1e293b', '#475569', { layer: 2 }),
    part('clerestory-front', 2.8, 3.5, 3.46, 2.6, .8, .07, '#bae6fd', '#7dd3fc', '#e0f2fe', { layer: 2 }),
    part('side-win-l', -4.96, 3.4, 0, .07, .8, 4.4, '#334155', '#bae6fd', '#475569', { layer: 2 }),
    part('side-win-r', 4.96, 3.4, 0, .07, .8, 4.4, '#334155', '#bae6fd', '#475569', { layer: 2 }),
    part('exhaust-stack', 3.4, 4.95, -1.8, .65, 1.0, .65, '#3f4650', '#27272a', '#52525b', { shape: 'cylinder', segments: 8, layer: 2 })
  ]);

  // 9. Local Costero / Bar / Resort de Playa (9 x 4.4 x 6.4)
  add('playa', 9, 4.4, 6.4, [
    part('wood-deck', 0, .16, .35, 9.2, .32, 6.7, '#b45309', '#92400e', '#d97706'),
    part('stucco-walls', 0, 1.92, -.25, 8.7, 3.2, 5.6, '@body', '@body-dark', '@body-light'),
    part('coastal-roof', 0, 3.68, .1, 9.3, .28, 6.8, '#0891b2', '#0e7490', '#22d3ee', { layer: 1 }),
    part('roof-pitch', 0, 4.08, -.15, 8.1, .56, 5.2, '#0e7490', '#155e75', '#06b6d4', { shape: 'wedge', slope: .45, layer: 2 }),
    part('glass-front', 0, 1.56, 2.58, 5.4, 2.4, .08, '#bae6fd', '#7dd3fc', '#e0f2fe', { layer: 2 }),
    part('door-center', 0, 1.38, 2.64, 1.9, 2.1, .05, '#0f172a', '#020617', '#38bdf8', { layer: 3 }),
    part('tropical-canopy', 0, 2.95, 3.12, 8.6, .26, 1.05, '#f59e0b', '#d97706', '#fbbf24', { shape: 'wedge', slope: .55, layer: 3 }),
    part('side-win-l', -4.38, 1.85, -.2, .07, 1.3, 2.4, '#f8fafc', '#bae6fd', '#ffffff', { layer: 2 }),
    part('side-win-r', 4.38, 1.85, -.2, .07, 1.3, 2.4, '#f8fafc', '#bae6fd', '#ffffff', { layer: 2 })
  ]);

  // 10. Parada de Bus / Refugio Pequeño (3 x 2.5 x 1.5)
  add('bus-stop', 3, 2.5, 1.5, [
    part('pad', 0, .06, 0, 3.0, .12, 1.5, '#64748b', '#475569', '#94a3b8'),
    part('back-wall', 0, 1.24, -.64, 2.86, 2.24, .12, '@body', '@body-dark', '@body-light'),
    part('post-l', -1.36, 1.22, .62, .12, 2.2, .12, '#475569', '#334155', '#64748b'),
    part('post-r', 1.36, 1.22, .62, .12, 2.2, .12, '#475569', '#334155', '#64748b'),
    part('bench-seat', 0, .48, -.28, 2.1, .1, .45, '#92400e', '#78350f', '#b45309', { layer: 1 }),
    part('shelter-roof', 0, 2.4, 0, 3.16, .2, 1.72, '#94a3b8', '#64748b', '#cbd5e1', { shape: 'wedge', slope: .38, layer: 2 })
  ]);

  // Variantes de fachada: conservan el volumen y la puerta del edificio base.
  function variant(key, base, details) {
    const source = models[`building:${base}`];
    if (!source || models[`building:${key}`]) return;
    add(key, source.bounds.x, source.bounds.y, source.bounds.z, [...source.parts, ...details]);
  }
  const patioParts=[
    part('patio-floor',0,.1,-3.15,7.3,.16,2.1,'#b9b1a3','#958b7c','#ded8ca',{layer:2}),
    part('patio-back-wall',0,.68,-4.18,7.35,1.08,.16,'#e7d6b7','#b8a98f','#f3e7d4',{layer:3}),
    ...[-3.62,3.62].map((x,i)=>part(`patio-side-wall-${i}`,x,.55,-3.15,.16,.82,2.0,
      '#d9c8a9','#a89981','#ecdfc8',{layer:3})),
    ...[-2.8,2.8].map((x,i)=>part(`patio-planter-${i}`,x,.42,-3.42,.58,.52,.62,
      '#a16207','#78350f','#d6a46c',{shape:'cylinder',segments:8,layer:4})),
    part('patio-laundry-pole-left',-2.2,1.55,-2.62,.08,2.8,.08,'#64748b','#475569','#94a3b8',{layer:4}),
    part('patio-laundry-pole-right',2.2,1.55,-2.62,.08,2.8,.08,'#64748b','#475569','#94a3b8',{layer:4}),
    part('patio-laundry-line',0,2.82,-2.62,4.35,.04,.04,'#f8fafc','#cbd5e1','#ffffff',{layer:5}),
    part('patio-wash-basin',1.45,.62,-3.55,.9,.95,.62,'#e2e8f0','#94a3b8','#f8fafc',{layer:4})
  ];
  variant('public-bath','barrio-shop',[
    part('bath-sign',0,3.12,3.08,2.7,.64,.14,'#086379'),
    ...[-1,1].flatMap(side=>[
      part('bath-head-'+side,side*.38,3.28,3.18,.14,.14,.06,'#f0fdfa'),
      part('bath-body-'+side,side*.38,3.05,3.18,.27,.24,.06,'#f0fdfa'),
      ...[-1,1].map(leg=>part('bath-leg-'+side+'-'+leg,
        side*.38+leg*.077,2.87,3.18,.07,.15,.06,'#f0fdfa'))
    ]),
    part('bath-divider',0,3.12,3.18,.045,.48,.06,'#6ce4dc')
  ]);
  variant('home-patio','home',patioParts);
  variant('home-2f','barrio-2f',[
    part('home-gallery-canopy',0,2.48,3.42,7.6,.18,.72,'#9a3412','#7c2d12','#c2410c',{layer:4}),
    ...[-3.35,3.35].map((x,i)=>part(`home-gallery-post-${i}`,x,1.45,3.16,.2,2.55,.2,
      '#f8fafc','#cbd5e1','#ffffff',{layer:4}))
  ]);
  variant('home-2f-patio','home-2f',patioParts);
  variant('home-balcony','home',[
    part('roof-balcony-slab',0,3.48,3.15,6.6,.18,.88,'#cbd5e1','#94a3b8','#e2e8f0',{layer:4}),
    part('roof-balcony-rail',0,3.95,3.55,6.5,.1,.08,'#475569','#334155','#64748b',{layer:5}),
    ...[-3.15,3.15].map((x,i)=>part(`roof-balcony-post-${i}`,x,3.72,3.55,.08,.54,.08,
      '#475569','#334155','#64748b',{layer:5}))
  ]);
  variant('bakery', 'barrio-shop', [
    part('bread-sign', 0, 3.18, 3.06, 4.2, .42, .07, '#f59e0b', '#92400e', '#fbbf24', { layer: 5 }),
    ...[-2.9,-2.2,2.2,2.9].map((x,i)=>part(`awning-stripe-${i}`,x,2.63,3.85,.3,.08,.08,'#fff7ed','#fed7aa','#ffffff',{layer:5})),
    part('bread-display-left', -2.45, 1.08, 3.09, .45, .24, .08, '#d97706', '#92400e', '#fbbf24', { shape:'cylinder',segments:8,layer:5 }),
    part('bread-display-right', 2.45, 1.08, 3.09, .45, .24, .08, '#d97706', '#92400e', '#fbbf24', { shape:'cylinder',segments:8,layer:5 })
  ]);
  variant('pharmacy', 'barrio-shop', [
    part('green-fascia',0,3.13,3.05,6.5,.44,.09,'#047857','#065f46','#10b981',{layer:5}),
    part('cross-vertical',0,3.35,3.13,.25,.7,.04,'#f8fafc','#dcfce7','#ffffff',{layer:6}),
    part('cross-horizontal',0,3.35,3.15,.68,.24,.04,'#f8fafc','#dcfce7','#ffffff',{layer:7}),
    ...[-2.45,2.45].map((x,i)=>part(`window-cross-${i}`,x,1.5,3.1,.22,.72,.025,'#22c55e','#16a34a','#86efac',{layer:5}))
  ]);
  variant('barbershop', 'barrio-shop', [
    part('barber-fascia',0,3.12,3.08,6.2,.42,.08,'#be185d','#831843','#f472b6',{layer:5}),
    ...[-3.25,-2.85,2.85,3.25].map((x,i)=>part(`barber-stripe-${i}`,x,2.64,3.82,.17,.11,.08,i%2?'#e0f2fe':'#e11d48','#1e40af','#f8fafc',{layer:5})),
    part('barber-pole',3.76,1.78,3.1,.18,1.18,.18,'#f8fafc','#cbd5e1','#ffffff',{shape:'cylinder',segments:8,layer:5}),
    part('pole-red',3.76,1.95,3.12,.19,.16,.19,'#e11d48','#991b1b','#fb7185',{shape:'cylinder',segments:8,layer:6}),
    part('pole-blue',3.76,1.57,3.12,.19,.16,.19,'#2563eb','#1e40af','#60a5fa',{shape:'cylinder',segments:8,layer:6})
  ]);
  variant('pawnshop', 'barrio-shop', [
    part('purple-fascia',0,3.12,3.08,6.4,.44,.09,'#6d28d9','#4c1d95','#a78bfa',{layer:5}),
    ...[-2.45,2.45].map((x,i)=>part(`security-bars-${i}`,x,1.48,3.11,1.55,1.12,.045,'#334155','#1e293b','#64748b',{layer:5})),
    part('gold-medallion',0,3.34,3.16,.36,.36,.03,'#facc15','#a16207','#fef08a',{shape:'cylinder',segments:10,tiltX:Math.PI/2,layer:6})
  ]);
  variant('lottery-booth', 'barrio-shop', [
    part('ticket-fascia',0,3.14,3.08,6.7,.52,.09,'#facc15','#ca8a04','#fef08a',{layer:5}),
    ...[-3,-2.5,2.5,3].map((x,i)=>part(`ticket-panel-${i}`,x,1.44,3.11,.27,.75,.035,i%2?'#ef4444':'#2563eb','#1e3a8a','#f8fafc',{layer:5})),
    part('service-hatch',0,1.18,3.13,1.5,.56,.05,'#0f172a','#020617','#334155',{layer:5})
  ]);
  variant('guesthouse', 'barrio-2f', [
    part('guesthouse-sign',0,5.04,3.04,3.5,.48,.08,'#0f766e','#115e59','#5eead4',{layer:5}),
    ...[-2.4,2.4].map((x,i)=>part(`shutter-${i}`,x,3.92,3.06,1.5,1.15,.045,'#115e59','#0f766e','#2dd4bf',{layer:4})),
    part('porch-lamp',1.18,2.28,3.12,.2,.22,.16,'#fde68a','#f59e0b','#fef9c3',{layer:5})
  ]);
  variant('residential-tower', 'barrio-2f', [
    ...[2.78,4.5].map((y,i)=>part(`balcony-floor-${i}`,0,y,3.31,8.0,.15,.72,'#cbd5e1','#94a3b8','#e2e8f0',{layer:5})),
    ...[3.05,4.76].map((y,i)=>part(`balcony-rail-${i}`,0,y,3.66,7.8,.09,.06,'#334155','#1e293b','#64748b',{layer:6})),
    ...[-2.4,2.4].flatMap((x,i)=>[2.1,4.0].map((y,j)=>part(`apartment-window-${i}-${j}`,x,y,3.08,1.2,.82,.05,'#bae6fd','#38bdf8','#e0f2fe',{layer:5}))),
    part('roof-water-tank',2.6,5.55,-1.25,.82,.42,.82,'#0284c7','#0369a1','#38bdf8',{shape:'cylinder',segments:10,layer:4})
  ]);
  variant('corporate-tower', 'ciudad', [
    ...[1.6,3.05,4.5,5.95,7.4].map((y,i)=>part(`corporate-floor-${i}`,0,y,3.96,8.9,.12,.07,'#1e40af','#1e3a8a','#60a5fa',{layer:5})),
    ...[-2.8,0,2.8].map((x,i)=>part(`corporate-fin-${i}`,x,4.5,4.0,.14,7.8,.12,'#0ea5e9','#0369a1','#67e8f9',{layer:6})),
    part('corporate-crown',0,9.24,0,7.8,.4,6.1,'#0f172a','#020617','#1e293b',{layer:4}),
    part('beacon',0,9.48,0,.2,.2,.2,'#f43f5e','#be123c','#fb7185',{shape:'cylinder',segments:8,layer:5})
  ]);
  variant('bank', 'civic', [
    part('bank-fascia',0,4.88,3.53,6.8,.58,.09,'#1e293b','#0f172a','#475569',{layer:5}),
    ...[-2.5,-.85,.85,2.5].map((x,i)=>part(`bank-column-${i}`,x,2.35,3.9,.32,3.1,.32,'#e2e8f0','#94a3b8','#f8fafc',{shape:'cylinder',segments:8,layer:5})),
    part('bank-seal',0,5.3,3.62,.46,.46,.04,'#eab308','#a16207','#facc15',{shape:'cylinder',segments:12,tiltX:Math.PI/2,layer:6})
  ]);
  variant('clinic', 'civic', [
    part('clinic-fascia',0,5.1,3.52,6.8,.45,.09,'#0f766e','#115e59','#34d399',{layer:5}),
    part('medical-cross-v',0,5.32,3.62,.3,.78,.04,'#ef4444','#b91c1c','#f87171',{layer:6}),
    part('medical-cross-h',0,5.32,3.64,.78,.3,.04,'#ef4444','#b91c1c','#f87171',{layer:7}),
    part('ambulance-canopy',0,2.85,3.9,4.5,.18,1.05,'#f8fafc','#cbd5e1','#ffffff',{layer:5})
  ]);
  variant('police', 'civic', [
    part('police-fascia',0,5.12,3.51,6.8,.46,.08,'#1e3a8a','#172554','#2563eb',{layer:5}),
    ...[-3.55,3.55].map((x,i)=>part(`police-stripe-${i}`,x,2.9,3.49,.12,4.5,.08,'#3b82f6','#1d4ed8','#60a5fa',{layer:5})),
    part('badge',0,5.35,3.6,.48,.48,.035,'#facc15','#a16207','#fef08a',{shape:'cylinder',segments:10,tiltX:Math.PI/2,layer:6})
  ]);
  variant('school', 'civic', [
    part('school-fascia',0,5.05,3.51,7.1,.48,.09,'#4f46e5','#3730a3','#818cf8',{layer:5}),
    ...[-3.3,3.3].map((x,i)=>part(`school-banner-${i}`,x,3.18,3.54,.45,1.2,.045,i?'#facc15':'#22c55e','#0f172a','#fef08a',{layer:5})),
    part('school-clock',0,4.18,3.56,.55,.55,.035,'#f8fafc','#cbd5e1','#ffffff',{shape:'cylinder',segments:12,tiltX:Math.PI/2,layer:6})
  ]);
  variant('city-hall', 'civic', [
    part('city-hall-frieze',0,5.46,3.5,8.4,.3,.12,'#d4af37','#a16207','#facc15',{layer:5}),
    ...[-2.8,-1.4,1.4,2.8].map((x,i)=>part(`civic-column-${i}`,x,2.63,3.9,.34,3.54,.34,'#f8fafc','#cbd5e1','#ffffff',{shape:'cylinder',segments:8,layer:5})),
    part('flag-pole',0,6.04,-.2,.06,.34,.06,'#94a3b8','#64748b','#cbd5e1',{layer:5}),
    part('flag',.25,6.13,-.2,.48,.16,.025,'#ef4444','#b91c1c','#f87171',{layer:6})
  ]);
  variant('hotel', 'ciudad', [
    ...[2.8,4.65,6.5].map((y,i)=>part(`hotel-balcony-${i}`,0,y,4.05,8.7,.18,.42,'#facc15','#b45309','#fef08a',{layer:5})),
    ...[3.1,4.95,6.8].map((y,i)=>part(`hotel-rail-${i}`,0,y,4.27,8.5,.08,.06,'#92400e','#78350f','#d97706',{layer:6})),
    part('hotel-entrance',0,1.28,3.99,3.6,2.36,.08,'#7c2d12','#451a03','#b45309',{layer:5,groundFloor:true}),
    part('hotel-canopy',0,2.62,4.42,5.1,.17,1.05,'#f59e0b','#b45309','#facc15',{layer:6,groundFloor:true})
  ]);
  variant('casino', 'ciudad', [
    ...[-4.3,4.3].map((x,i)=>part(`casino-neon-${i}`,x,4.45,3.96,.22,7.5,.1,'#e879f9','#a21caf','#f5d0fe',{layer:5})),
    part('casino-marquee',0,3.22,4.08,7.4,.65,.13,'#a21caf','#701a75','#e879f9',{layer:6}),
    ...[-2.8,-1.4,0,1.4,2.8].map((x,i)=>part(`marquee-bulb-${i}`,x,3.18,4.17,.16,.16,.035,'#fde047','#eab308','#fef08a',{layer:7})),
    part('casino-entry',0,1.28,4.0,3.6,2.36,.08,'#4a044e','#3b0764','#86198f',{layer:5,groundFloor:true})
  ]);
  variant('corner-store', 'barrio-shop', [
    part('store-fascia',0,3.15,3.08,7.15,.48,.08,'#166534','#14532d','#22c55e',{layer:5}),
    ...[-3.55,-2.4,-1.2,0,1.2,2.4,3.55].map((x,i)=>
      part(`striped-awning-${i}`,x,2.62,3.83,.3,.09,.08,i%2?'#fef3c7':'#16a34a','#166534','#ffffff',{layer:5})),
    ...[-2.45,2.45].map((x,i)=>part(`soda-case-${i}`,x,.72,3.12,.65,.65,.06,'#38bdf8','#0284c7','#bae6fd',{layer:5}))
  ]);
  variant('cafe', 'barrio-shop', [
    part('cafe-fascia',0,3.15,3.07,6.4,.42,.08,'#78350f','#451a03','#d97706',{layer:5}),
    part('cafe-canopy',0,2.53,3.72,6.2,.22,.76,'#92400e','#78350f','#b45309',{shape:'wedge',slope:.45,layer:5}),
    ...[-2.45,2.45].map((x,i)=>part(`cafe-planter-${i}`,x,.44,3.11,.48,.68,.22,'#16a34a','#166534','#4ade80',{layer:5}))
  ]);
  variant('ice-cream-shop', 'playa', [
    part('ice-cream-fascia',0,3.27,2.7,7.6,.45,.08,'#f472b6','#be185d','#fbcfe8',{layer:5}),
    ...[-3,-2.2,2.2,3].map((x,i)=>part(`pastel-awning-${i}`,x,2.94,3.19,.34,.13,.09,i%2?'#fef9c3':'#f9a8d4','#be185d','#ffffff',{layer:5})),
    part('cone-sign',3.7,2.48,2.75,.42,.7,.08,'#f59e0b','#b45309','#fbbf24',{shape:'wedge',slope:.65,layer:6})
  ]);
  variant('tech-store', 'barrio-shop', [
    part('tech-fascia',0,3.16,3.08,7.1,.52,.09,'#0c4a6e','#082f49','#38bdf8',{layer:5}),
    ...[-2.4,2.4].map((x,i)=>part(`tech-display-${i}`,x,1.55,3.12,1.45,.84,.045,'#1e293b','#0f172a','#475569',{layer:5})),
    ...[-2.4,2.4].map((x,i)=>part(`tech-screen-${i}`,x,1.58,3.15,1.12,.6,.018,'#38bdf8','#0284c7','#bae6fd',{layer:6})),
    part('tech-led',0,2.41,3.85,7.0,.07,.05,'#22d3ee','#0891b2','#67e8f9',{layer:6})
  ]);
  variant('boutique', 'playa', [
    part('boutique-fascia',0,3.32,2.68,7.4,.44,.09,'#be185d','#831843','#f9a8d4',{layer:5}),
    ...[-2.5,2.5].map((x,i)=>part(`display-frame-${i}`,x,1.58,2.7,1.65,1.62,.06,'#f9a8d4','#be185d','#fbcfe8',{layer:5})),
    ...[-2.5,2.5].map((x,i)=>part(`mannequin-${i}`,x,1.37,2.75,.36,1.08,.08,i?'#a855f7':'#f472b6','#7e22ce','#e9d5ff',{layer:6}))
  ]);
  variant('hardware-store', 'barrio-shop', [
    part('hardware-fascia',0,3.13,3.07,7.2,.48,.09,'#ca8a04','#854d0e','#fde047',{layer:5}),
    ...[-3.2,3.2].map((x,i)=>part(`steel-post-${i}`,x,1.42,3.1,.16,2.35,.11,'#475569','#334155','#94a3b8',{layer:5})),
    part('rollup-rail',0,2.3,3.12,6.6,.18,.11,'#64748b','#475569','#94a3b8',{layer:6})
  ]);
  variant('cantina', 'playa', [
    part('cantina-fascia',0,3.3,2.7,7.8,.46,.09,'#92400e','#78350f','#d97706',{layer:5}),
    ...[-2.7,2.7].map((x,i)=>part(`cantina-post-${i}`,x,1.48,3.2,.22,2.65,.22,'#78350f','#451a03','#b45309',{layer:5})),
    part('cantina-bar',0,.9,3.04,4.4,.72,.28,'#7c2d12','#451a03','#b45309',{layer:5})
  ]);
  variant('utility-plant', 'puerto', [
    ...[-2.8,2.8].map((x,i)=>part(`utility-tank-${i}`,x,4.5,-1.2,1.2,1.0,1.2,'#0284c7','#0369a1','#38bdf8',{shape:'cylinder',segments:10,layer:5})),
    part('utility-conduit',0,3.95,3.54,6.7,.2,.18,'#38bdf8','#0284c7','#7dd3fc',{layer:5}),
    part('utility-warning',2.9,2.35,3.58,.75,.7,.04,'#facc15','#a16207','#fef08a',{layer:6})
  ]);

  add('fuel-station', 9.4, 3.9, 5.8, [
    part('forecourt',0,.09,0,9.4,.18,5.8,'#64748b','#475569','#94a3b8'),
    ...[-4.05,4.05].flatMap((x,i)=>[-2.25,2.25].map((z,j)=>
      part(`canopy-post-${i}-${j}`,x,1.85,z,.18,3.5,.18,'#e2e8f0','#94a3b8','#f8fafc',{layer:1}))),
    part('canopy',0,3.62,0,9.55,.35,5.95,'#f8fafc','#cbd5e1','#ffffff',{layer:2}),
    ...[-2.35,2.35].flatMap((x,i)=>[-1.35,1.35].flatMap((z,j)=>[
      part(`canopy-led-frame-${i}-${j}`,x,3.432,z,1.52,.045,.62,'#475569','#334155','#64748b',{layer:3}),
      part(`canopy-led-diffuser-${i}-${j}`,x,3.404,z,1.32,.012,.43,'#fff9df','#fff9df','#fff9df',{layer:4})
    ])),
    part('brand-band',0,3.51,3.03,9.5,.42,.08,'#dc2626','#991b1b','#ef4444',{layer:3}),
    part('brand-stripe',0,3.75,3.04,9.4,.07,.07,'#facc15','#ca8a04','#fef08a',{layer:4}),
    ...[-2.3,2.3].map((x,i)=>part(`island-${i}`,x,.21,0,1.4,.24,1.9,'#475569','#334155','#64748b',{layer:1}))
  ]);
  add('gas-plant', 9.2, 3.9, 5.6, [
    part('concrete-pad',0,.09,0,9.2,.18,5.6,'#78716c','#57534e','#a8a29e'),
    ...[-3.9,3.9].flatMap((x,i)=>[-2.2,2.2].map((z,j)=>
      part(`gas-post-${i}-${j}`,x,1.82,z,.18,3.4,.18,'#475569','#334155','#94a3b8',{layer:1}))),
    part('gas-canopy',0,3.55,0,9.3,.32,5.7,'#ea580c','#9a3412','#fb923c',{layer:2}),
    ...[-2.3,2.3].flatMap((x,i)=>[-1.25,1.25].flatMap((z,j)=>[
      part(`gas-led-frame-${i}-${j}`,x,3.367,z,1.48,.045,.6,'#475569','#334155','#64748b',{layer:3}),
      part(`gas-led-diffuser-${i}-${j}`,x,3.338,z,1.28,.012,.42,'#fff9df','#fff9df','#fff9df',{layer:4})
    ])),
    part('gas-sign',0,3.47,2.9,8.9,.42,.08,'#facc15','#a16207','#fef08a',{layer:3}),
    ...[-2.5,2.5].map((x,i)=>part(`bulk-tank-${i}`,x,1.03,-1.3,1.25,1.85,1.25,'#f8fafc','#cbd5e1','#ffffff',{shape:'cylinder',segments:12,layer:2})),
    part('pipe',0,1.78,-1.3,5.7,.11,.11,'#64748b','#475569','#94a3b8',{layer:3}),
    part('hazard-panel',0,1.65,2.83,.82,.72,.05,'#ef4444','#991b1b','#f87171',{layer:3})
  ]);

  // Puestos callejeros abiertos: carrito móvil y plancha fija, sin paredes de edificio.
  add('street-food-cart', 3.8, 2.8, 2.4, [
    part('cart-body',0,.88,0,2.9,.9,1.38,'@body','@body-dark','@body-light'),
    part('service-counter',0,1.36,1.0,3.25,.16,.48,'#d6a46c','#92400e','#f5d0a4',{layer:2}),
    part('glass-case',0,1.68,.69,1.85,.55,.42,'#bae6fd','#64748b','#e0f2fe',{layer:3}),
    ...[-1.2,1.2].map((x,i)=>part(`wheel-${i}`,x,.37,0,.62,.62,.22,'#1f2937','#0f172a','#64748b',{shape:'cylinder',segments:10,layer:2})),
    ...[-1.48,1.48].map((x,i)=>part(`awning-post-${i}`,x,1.94,.65,.09,1.45,.09,'#f8fafc','#cbd5e1','#ffffff',{layer:2})),
    part('striped-awning',0,2.64,.38,3.55,.22,2.06,'@body','#f8fafc','@body-light',{shape:'wedge',slope:.22,layer:3}),
    part('awning-edge',0,2.45,1.39,3.55,.24,.12,'#fef3c7','#eab308','#fff7ed',{layer:4}),
    part('handle',-1.72,1.08,-.28,.14,.15,1.0,'#475569','#334155','#94a3b8',{layer:2})
  ]);
  add('street-food-grill', 3.8, 2.8, 2.4, [
    part('floor-mat',0,.06,0,3.45,.12,2.16,'#78716c','#57534e','#a8a29e'),
    ...[-1.48,1.48].flatMap((x,i)=>[-.8,.8].map((z,j)=>
      part(`canopy-post-${i}-${j}`,x,1.42,z,.1,2.65,.1,'#475569','#334155','#94a3b8',{layer:1}))),
    part('canopy',0,2.65,0,3.68,.24,2.3,'@body','@body-dark','@body-light',{shape:'wedge',slope:.2,layer:2}),
    part('front-valance',0,2.45,1.13,3.68,.3,.09,'@body-dark','@body-dark','@body-light',{layer:3}),
    part('service-counter',0,1.05,.9,3.15,.25,.48,'#b45309','#78350f','#fbbf24',{layer:2}),
    part('griddle-base',-.6,.83,-.3,1.45,.82,.96,'#334155','#1e293b','#64748b',{layer:2}),
    part('griddle-top',-.6,1.29,-.3,1.62,.12,1.12,'#1f2937','#0f172a','#475569',{layer:3}),
    part('food-tray',.85,1.19,.77,.85,.1,.58,'#f59e0b','#b45309','#fbbf24',{layer:3}),
    part('gas-bottle',1.05,.48,-.42,.52,.82,.52,'#ef4444','#991b1b','#f87171',{shape:'cylinder',segments:10,layer:2})
  ]);
  // Catálogo dominicano. Las variantes comparten las piezas sin modificar la base.
  const iron='#20343d', ivory='#fff4d6', zinc='#93acb3', jade='#087f73', coral='#ed5743';
  const round={shape:'cylinder',segments:10};
  function facade(base, build) {
    const source=models['building:'+base];
    let parts=source.parts.slice();
    function put(id,x,y,z,w,h,d,color,extra){
      parts.push(part(id+'-'+parts.length,x,y,z,w,h,d,color,color,color,{layer:6,...extra}));
    }
    function omit(pattern){parts=parts.filter(p=>!pattern.test(p.id))}
    function paint(pattern,color){
      parts=parts.map(p=>pattern.test(p.id)?{...p,faces:faces(color)}:p);
    }
    function tank(x,y,color=iron){
      put('roof-tinaco',x,y+.46,-1,1.04,.92,1.04,color,round);
      for(const dy of [.14,.75])put('roof-ring',x,y+dy,-1,1.09,.06,1.09,'#425662',round);
      put('roof-lid',x,y+.96,-1,.68,.1,.68,iron,round);
    }
    function meter(z){
      put('acometida',-3.6,2.66,z,.058,2.3,.07,iron);
      put('ubox',-3.6,1.46,z,.39,.52,.18,'#9cabb1');
      put('contador',-3.6,1.52,z+.1,.24,.21,.05,iron);
    }
    function plant(x,z){
      put('cubeta',x,.47,z,.44,.45,.44,ivory,round);
      for(const i of [-1,0,1])put('hoja',x+i*.13,.82,z,.16,i?.39:.68,.18,i?'#39965a':'#176c4b');
    }
    function laundry(){
      put('tendedero',1.95,4.34,3.56,3.75,.036,.04,iron);
      for(const [i,c] of [jade,ivory,coral,'#ffce49'].entries())
        put('ropa',.74+i*.76,4.05,3.56,.57,i%2?.56:.72,.055,c);
    }
    function ribs(y,w,d){
      for(let i=-4;i<=4;i++)put('roof-zinc',i*w/10,y,0,.055,.055,d,'#cadcdd');
    }
    function rebars(y){
      for(const x of [-3.5,3.5])for(const z of [-2.5,2.5])
        for(const dx of [-.08,.08])put('roof-varilla',x+dx,y+.44,z,.045,.92,.045,'#844e35');
    }
    function speaker(x){
      put('bocina',x,1.01,3.34,.81,1.52,.55,'#161c26');
      for(const y of [.72,1.33]){
        put('woofer',x,y,3.63,.49,.49,.06,'#536071');
        put('cono',x,y,3.68,.31,.31,.05,'#0c141c');
      }
    }
    function tires(x){
      for(let i=0;i<4;i++)put('goma',x,.41+i*.29,3.38,.88,.26,.88,iron,round);
      put('aro',x,1.42,3.38,.45,.04,.45,'#768993',round);
    }
    function awning(color){
      paint(/^store-awning|^awning-trim/,color);
      put('franja',0,3.18,3.07,7.72,.49,.14,color);
      put('filete',0,2.96,3.15,7.72,.065,.06,ivory);
    }
    function counter(){
      put('mostrador',-2.48,1,3.35,2.38,.17,.74,ivory);
      put('zocalo',-2.48,.61,3.23,2.18,.65,.43,coral);
    }
    function floors(count,glass=false){
      omit(/^(?!walls$|plinth$|door-1f$|win-1f|iron-|louver-)/);
      const height=count*2.8;
      parts=parts.map(p=>p.id==='walls'?{...p,position:{x:0,y:height/2+.14,z:0},size:{x:7.9,y:height-.28,z:5.9}}:p);
      put('roof-losa',0,height,0,8.28,.21,6.26,ivory);
      for(let i=1;i<count;i++){
        const y=i*2.8;
        for(const x of [-2.16,2.16]){
          put('ventanal',x,y+1.24,3,2.54,2.1,.12,'#24495b');
          put('montante',x,y+1.24,3.09,.085,2.1,.07,ivory);
          put('balcon',x,y,3.34,3.32,.18,.91,ivory);
          put('antepecho',x,y+.49,3.75,3.25,.84,.08,glass?'#65c6d4':'@body-light');
          put('pasamanos',x,y+.94,3.75,3.32,.07,.11,iron);
          put('lateral',Math.sign(x)*3.99,y+1.32,0,.11,1.39,2,'#325771');
        }
      }
      return height;
    }
    const height=build({put,omit,paint,tank,meter,plant,laundry,ribs,rebars,speaker,tires,awning,counter,floors});
    if(!height)return {...source,parts};
    return {...source,parts,bounds:{...source.bounds,y:height},colliders:source.colliders.map(c=>({
      ...c,position:{...c.position,y:height/2},size:{...c.size,y:height}
    }))};
  }
  const catalog=[];
  function dom(name,base,build=()=>{}){
    const code='DOM-'+String(catalog.length+1).padStart(3,'0');
    catalog.push({code,name});
    const key='building:'+code;
    if(models[key])return;
    // Las recetas se reconstruyen al cargar. Solo se serializan al editarlas.
    const generated=facade(base,build);
    Object.defineProperty(models,key,{
      configurable:true,
      get(){return generated},
      set(value){Object.defineProperty(models,key,{value,writable:true,enumerable:true,configurable:true})}
    });
  }
  dom('Madera y zinc','barrio',({omit,paint,put,ribs})=>{
    omit(/roof-ridge|tinaco/);paint(/^roof-base/,zinc);
    ribs(3.47,8,6.3);
    for(let i=0;i<8;i++)put('tabla',0,.48+i*.33,0,8.015,.046,6.012,'@body-dark');
    for(const x of [-3.89,3.89])put('esquinero',x,1.71,3.03,.16,2.87,.09,ivory);
  });
  dom('Block visto','barrio',({omit,paint,put,rebars})=>{
    omit(/roof-ridge|tinaco|door-awning/);paint(/^walls$|^roof-base|cornice/,'#a39d90');
    for(let i=0;i<6;i++)put('junta',0,.57+i*.45,0,8.025,.034,6.02,'#827f77');
    rebars(3.46);
  });
  dom('Galería con verja','home',({plant,meter})=>{plant(2.98,3.36);meter(2.34)});
  dom('Escalera exterior','barrio-2f',({put,omit,tank})=>{
    omit(/roof-hip/);tank(-2,5.27);
    for(let i=0;i<11;i++){
      const h=(i+1)*.258;
      put('peldano',4.32,h/2,.49+i*.27,.76,h,.27,'#b8b7ac');
    }
    put('descanso',3.99,2.8,3.32,1.42,.14,.81,ivory);
  });
  dom('Casa estrecha','barrio',({omit,meter,paint})=>{
    omit(/door-awning|roof-ridge/);meter(3.09);paint(/roof-base/,ivory);
  });
  dom('Marquesina y balcón','barrio-2f',({put})=>{
    put('porton',-2.55,1.38,3.21,2.78,2.22,.13,iron);
    for(let i=0;i<7;i++)put('lama',-2.55,.49+i*.29,3.3,2.67,.2,.07,zinc);
    put('marquesina',-2.55,2.62,3.42,3,.16,1.14,ivory);
  });
  dom('Segundo nivel en obra','barrio-2f',({omit,put,rebars})=>{
    omit(/roof-|win-2f|door-2f|side-win|rail-|balcony-rail|^walls$/);
    put('base-block',0,1.48,0,7.9,2.48,5.9,'@body');
    put('roof-losa',0,2.73,0,8,.2,6,'#aaa697');
    for(const x of [-3.5,3.5])for(const z of [-2.5,2.5])put('roof-pilar',x,3.84,z,.3,2.18,.3,'#958e80');
    put('roof-block',0,3.41,-2.5,7,1.2,.24,'#aaa697');rebars(4.93);
  });
  dom('Casa con ventanilla','barrio',({put})=>{
    put('toldo',2.42,2.35,3.37,2.44,.17,.91,jade);
    put('repisa',2.42,1.08,3.27,2.29,.13,.65,ivory);
  });
  dom('Anexo de zinc','DOM-001',({put})=>{
    put('anexo',-2.43,2.55,3.5,3.21,.14,1.18,zinc);
    for(const x of [-3.88,-1.1])put('puntal',x,1.34,3.91,.1,2.44,.1,'#865438');
  });
  dom('Piedra y cristal','barrio',({omit,paint,put})=>{
    omit(/roof-ridge|louver|iron|tinaco|door-awning/);paint(/glass-front/,'#143747');paint(/roof-base/,ivory);
    for(let i=0;i<7;i++)put('piedra',-3.49,.5+i*.4,3.08,.87,.38,.22,i%2?'#aa8267':'#c7a389');
    put('visera',1,2.76,3.34,6.24,.21,.85,iron);
  });
  dom('Apartamentos de tres plantas','barrio-2f',({floors})=>floors(3));
  dom('Pasillo compartido','barrio-2f',({laundry,meter})=>{laundry();meter(3.08)});
  dom('Residencial con garita','DOM-011',({put})=>{
    put('garita',3,1.27,3.58,1.66,2.52,1.23,ivory);
    put('cristal',3,1.65,3.6,1.7,.87,1.25,iron);
    put('alerito',3,2.62,3.58,1.93,.18,1.48,jade);
  });
  dom('Cuatro plantas con tinacos','barrio-2f',({floors,tank})=>{
    const h=floors(4);tank(2,h+.1);tank(-2,h+.1,'#126ca6');return h;
  });
  dom('Local con apartamentos','DOM-011',({put})=>{
    put('toldo',0,2.46,3.36,7.8,.19,.96,coral);
    for(const x of [-2.49,2.49])put('vitrina',x,1.33,3.2,2.59,1.92,.09,'#367585');
  });
  dom('Pensión','guesthouse',({laundry})=>{laundry()});
  dom('Torre de cristal','barrio-2f',({floors})=>floors(5,true));
  dom('Apartamentos antiguos','DOM-011',({put})=>{
    for(const y of [1.9,4.7,7.5]){
      put('aire',0,y,3.23,1.07,.68,.49,'#d8d5bd');
      put('rejilla',-.13,y,3.49,.63,.49,.04,'#69777b');
      put('humedad',.26,y-.55,3.02,.32,.51,.05,'#897d62');
    }
  });
  dom('Colmado de esquina','corner-store',({put,speaker,omit,paint})=>{
    omit(/soda-case/);paint(/store-awning/,jade);speaker(-3.32);
    put('nevera',3.17,1.22,3.38,1.04,1.94,.62,coral);
    put('vitrina',3.17,1.12,3.71,.86,1.48,.06,'#175364');
    for(let i=0;i<3;i++){
      put('bandeja',3.17,.64+i*.38,3.76,.83,.046,.06,ivory);
      put('caja',-2.21,.44+i*.38,3.34,.93,.35,.58,i%2?'#ffbc21':coral);
      put('asa',-2.21,.49+i*.38,3.64,.41,.085,.03,iron);
    }
  });
  dom('Pica pollo','barrio-shop',({awning,counter})=>{awning('#ffac13');counter()});
  dom('Banca de lotería','lottery-booth',({meter})=>{meter(3.1)});
  dom('Barbería','barbershop',({paint})=>{paint(/shop-glass/,'#5499a4')});
  dom('Salón de belleza','barrio-shop',({awning,plant})=>{awning('#ed639b');plant(3.43,3.45)});
  dom('Taller de mecánica','workshop',({tires,put,ribs,omit})=>{
    omit(/roof-deck/);put('roof-zinc',0,3.68,0,10.2,.24,6.2,zinc);ribs(3.82,10,6.2);
    tires(-3.96);
    for(const x of [-2.65,1.86])put('elevador',x,1.55,3.19,.23,2.65,.32,coral);
  });
  dom('Gomera','workshop',({tires})=>{tires(-4.29);tires(-3.31)});
  dom('Ferretería','hardware-store',({put})=>{
    for(let i=0;i<5;i++)put('tubo',-3.44+i*.21,1.19,3.45,.19,1.9,.19,ivory,round);
  });
  dom('Farmacia','pharmacy',({paint})=>{paint(/store-awning/,'#119469')});
  dom('Chimi','barrio-shop',({awning,counter,put})=>{
    awning(iron);counter();put('led',0,2.5,3.89,7.6,.09,.06,'#ffca45');
  });
  dom('Ventorrillo','barrio-shop',({awning,put})=>{
    awning(jade);
    for(const [i,c] of ['#ffd14a',coral,'#7cb535','#fc9436'].entries()){
      const x=[-3.1,-1.92,1.92,3.1][i];
      put('huacal',x,.59,3.46,1.12,.65,.79,'#975630');
      for(const j of [-1,0,1])put('fruta',x+j*.33,.99,3.52,.32,.29,.33,c,round);
    }
  });
  dom('Repuestos de motores','barrio-shop',({tires,awning})=>{tires(-3.17);awning('#1651aa')});
  dom('Drink','barrio-shop',({speaker,awning,put})=>{
    awning('#341551');speaker(-3.26);speaker(3.26);
    put('tarima',0,.13,3.48,7.9,.26,1.05,iron);
    for(const y of [2.48,2.69])put('led',0,y,3.9,7.61,.073,.06,y<2.6?'#ff58c8':'#48efff');
  });
  dom('Comedor','barrio-shop',({put,awning})=>{
    awning('#db5029');
    for(const x of [-2.53,2.53]){
      put('mesa',x,.93,3.58,1.34,.12,.9,ivory);
      for(const dx of [-.52,.52])put('pata',x+dx,.54,3.58,.12,.77,.64,ivory);
    }
  });
  dom('Plaza comercial','barrio-2f',({put,paint})=>{
    paint(/win-|door-2f/,'#306579');
    for(const x of [-2.56,0,2.56])put('toldo',x,2.43,3.45,2.5,.18,1.11,x?jade:ivory);
  });
  dom('Lavadero','workshop',({put})=>{
    for(const x of [-3.69,4.29])put('deposito',x,1.21,3.37,.86,1.94,.86,'#1685bf',round);
  });
  dom('Escuela pública','school',({plant})=>{plant(3.87,3.83);plant(-3.87,3.83)});
  dom('Iglesia','civic',({put})=>{
    put('cruz',0,5.64,3.79,.25,2.21,.26,ivory);
    put('travesano',0,6.08,3.79,1.52,.24,.27,ivory);
  });
  dom('Destacamento','police');
  dom('Hospital municipal','clinic');
  dom('Estación de combustible','fuel-station');
  dom('Distribuidora eléctrica','utility-plant');
  dom('Almacén industrial','puerto',({put})=>{
    for(let i=0;i<6;i++)put('persiana',-1.4,.55+i*.48,3.54,3.72,.4,.08,zinc);
  });
  dom('Parada de guaguas','bus-stop',({put})=>{
    put('cenefa',0,2.31,.87,3.15,.22,.08,jade);
    put('ruta',-1.23,1.77,.66,.43,.64,.08,'#ffbc23');
  });
  window.ISLA_DOM_CATALOG=catalog;

  // Mantener las claves de los hitos y las ampliaciones guardadas.
  for(const [key,code] of Object.entries({
    home:'003','barrio-2f':'012',guesthouse:'016','corner-store':'019',
    'lottery-booth':'021',barbershop:'022',workshop:'024','hardware-store':'026',
    pharmacy:'027',school:'035',puerto:'041','bus-stop':'042'
  }))if(!saved.has('building:'+key))models['building:'+key]=models['building:DOM-'+code];
  for(const key of ['home-patio','home-balcony','home-2f','home-2f-patio']){
    if(saved.has('building:'+key))continue;
    models['building:'+key]=facade(key,({plant,laundry})=>{
      if(key.includes('2f'))laundry();
      else plant(2.98,3.36);
    });
  }
})(window.ISLA_MODEL_DATA.models);
