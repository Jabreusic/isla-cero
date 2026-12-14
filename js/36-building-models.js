// Modelos 3D arquitectónicos para edificios, casas y locales (+Z mira a la calle/jugador).
(function (models) {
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
    part('lobby-glass', 0, 1.05, 3.88, 3.4, 1.6, .08, '#0f172a', '#020617', '#38bdf8', { layer: 2 }),
    part('lobby-canopy', 0, 1.98, 4.28, 4.2, .16, .9, '#0284c7', '#0369a1', '#38bdf8', { layer: 3 }),
    part('crown-parapet', 0, 8.62, 0, 9.9, .46, 7.9, '#0f172a', '#020617', '#1e293b', { layer: 1 }),
    part('crown-neon', 0, 8.88, 0, 9.96, .1, 7.96, '#38bdf8', '#0284c7', '#7dd3fc', { layer: 2 }),
    part('roof-penthouse', 0, 9.16, -.4, 5.6, .52, 4.6, '#334155', '#1e293b', '#475569', { layer: 2 }),
    part('solar-panel', -1.2, 9.48, -.4, 2.2, .14, 1.6, '#0369a1', '#075985', '#0ea5e9', { tiltX: .25, layer: 3 })
  ]);

  // 7. Edificio Cívico / Clínica / Comisaría / Ayuntamiento / Escuela (10 x 6.2 x 7)
  add('civic', 10, 6.2, 7, [
    part('steps', 0, .18, .2, 10.2, .36, 7.4, '#cbd5e1', '#94a3b8', '#e2e8f0'),
    part('main-block', 0, 2.96, 0, 9.8, 5.2, 6.8, '@body', '@body-dark', '@body-light'),
    part('cornice', 0, 5.68, 0, 10.2, .26, 7.2, '#e2e8f0', '#cbd5e1', '#f8fafc', { layer: 1 }),
    part('roof-cap', 0, 5.95, 0, 9.4, .3, 6.4, '#475569', '#334155', '#64748b', { layer: 1 }),
    part('portico-top', 0, 3.25, 3.72, 4.2, .28, .8, '#e2e8f0', '#cbd5e1', '#f8fafc', { layer: 2 }),
    part('col-l', -1.75, 1.74, 3.92, .34, 2.76, .34, '#f8fafc', '#cbd5e1', '#ffffff', { shape: 'cylinder', segments: 8, layer: 3 }),
    part('col-r', 1.75, 1.74, 3.92, .34, 2.76, .34, '#f8fafc', '#cbd5e1', '#ffffff', { shape: 'cylinder', segments: 8, layer: 3 }),
    part('entry-door', 0, 1.45, 3.44, 2.4, 2.2, .08, '#0f172a', '#020617', '#38bdf8', { layer: 2 }),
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
})(window.ISLA_MODEL_DATA.models);
