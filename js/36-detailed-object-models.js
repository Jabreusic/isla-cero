// Objetos pequeños para el renderizador del juego normal (+Z mira al jugador).
(function (models) {
  const faces = (front, side = front, top = side) => ({
    front, back: side, left: side, right: side, top, bottom: side
  });
  const part = (id, x, y, z, w, h, d, color, side, top) => ({
    id, name: id, position: { x, y, z }, size: { x: w, y: h, z: d },
    faces: faces(color, side, top)
  });

  // Pantalla levantada, bisagra, teclado y touchpad; ocupa la misma huella del catálogo.
  models['furniture:laptop'] ||= {
    bounds: { x: .5, y: .35, z: .4 },
    keepProportions: true,
    parts: [
      part('base', 0, .035, .055, .49, .07, .33, '#475569', '#334155', '#94a3b8'),
      part('front-lip', 0, .025, .23, .47, .035, .025, '#1e293b'),
      part('hinge', 0, .085, -.105, .43, .035, .04, '#0f172a'),
      { ...part('screen-shell', 0, .205, -.13, .49, .29, .035, '#1e293b', '#0f172a'), tiltX: -.28 },
      { ...part('display', 0, .21, -.109, .425, .225, .008, '#38bdf8', '#38bdf8'), tiltX: -.28 },
      { ...part('display-bar', 0, .13, -.101, .425, .018, .008, '#0e7490'), tiltX: -.28 },
      { ...part('camera', 0, .337, -.105, .014, .014, .008, '#94a3b8'), tiltX: -.28 },
      part('keyboard', 0, .076, .064, .405, .012, .18, '#0f172a'),
      part('key-row-1', 0, .084, -.005, .37, .004, .025, '#cbd5e1'),
      part('key-row-2', 0, .084, .045, .37, .004, .025, '#cbd5e1'),
      part('key-row-3', 0, .084, .095, .37, .004, .025, '#cbd5e1'),
      part('touchpad', 0, .083, .16, .13, .004, .055, '#64748b')
    ],
    colliders: [{ id: 'main', name: 'Portátil', position: { x: 0, y: .175, z: 0 },
      size: { x: .5, y: .35, z: .4 } }]
  };

  // Cajón para efectivo, teclado inclinado en escalones, visor y salida de recibos.
  models['furniture:register'] ||= {
    bounds: { x: .65, y: .55, z: .5 },
    parts: [
      part('cash-drawer', 0, .105, .035, .64, .21, .42, '#334155', '#1e293b', '#475569'),
      part('drawer-face', 0, .105, .251, .56, .15, .012, '#475569', '#334155'),
      part('drawer-handle', 0, .12, .261, .18, .025, .014, '#cbd5e1'),
      { ...part('keypad-base', 0, .25, .095, .52, .10, .25, '#64748b', '#334155', '#94a3b8'),
        shape: 'wedge', slope: .65 },
      part('keypad-back', 0, .33, -.01, .52, .06, .09, '#475569', '#334155'),
      part('keys-row-1', 0, .306, .005, .43, .012, .037, '#e2e8f0'),
      part('keys-row-2', 0, .287, .065, .43, .012, .037, '#e2e8f0'),
      part('keys-row-3', 0, .271, .125, .43, .012, .037, '#e2e8f0'),
      part('confirm-key', .165, .254, .19, .075, .013, .037, '#22c55e'),
      part('display-post', 0, .40, -.15, .12, .17, .08, '#334155'),
      part('display-frame', 0, .495, -.125, .42, .11, .07, '#0f172a'),
      part('price-display', 0, .50, -.085, .33, .065, .009, '#4ade80'),
      part('receipt-slot', -.195, .325, -.075, .13, .035, .09, '#1e293b'),
      part('receipt', -.195, .355, -.075, .10, .035, .07, '#f8fafc')
    ],
    colliders: [{ id: 'main', name: 'Caja registradora', position: { x: 0, y: .275, z: 0 },
      size: { x: .65, y: .55, z: .5 } }]
  };

  // Hidrante con cuerpo octogonal y dos salidas laterales, en vez de un bloque rojo.
  models['furniture:hydrant'] ||= {
    bounds: { x: .45, y: .88, z: .45 },
    parts: [
      { ...part('foot', 0, .045, 0, .44, .09, .44, '#991b1b', '#7f1d1d'), shape: 'cylinder' },
      { ...part('barrel', 0, .38, 0, .34, .66, .34, '#dc2626', '#b91c1c', '#ef4444'), shape: 'cylinder' },
      { ...part('cap', 0, .75, 0, .4, .1, .4, '#ef4444', '#b91c1c'), shape: 'cylinder' },
      { ...part('bonnet', 0, .83, 0, .2, .1, .2, '#dc2626', '#991b1b'), shape: 'cylinder' },
      part('left-outlet', -.2, .49, 0, .17, .18, .18, '#b91c1c', '#7f1d1d'),
      part('right-outlet', .2, .49, 0, .17, .18, .18, '#b91c1c', '#7f1d1d'),
      { ...part('front-nozzle', 0, .48, .18, .18, .12, .18, '#e5a84a', '#a16207'),
        shape: 'cylinder', tiltX: Math.PI / 2 }
    ],
    colliders: [{ id: 'main', name: 'Hidrante', position: { x: 0, y: .44, z: 0 },
      size: { x: .45, y: .88, z: .45 } }]
  };

  models['furniture:tank'] ||= {
    bounds: { x: 1.1, y: 1.4, z: 1.1 },
    parts: [
      { ...part('base', 0, .06, 0, 1.08, .12, 1.08, '#075985', '#0c4a6e'), shape: 'cylinder', segments: 12 },
      { ...part('reservoir', 0, .70, 0, 1.02, 1.25, 1.02, '#0284c7', '#0369a1', '#38bdf8'), shape: 'cylinder', segments: 12 },
      { ...part('upper-rim', 0, 1.32, 0, 1.1, .09, 1.1, '#075985', '#0c4a6e'), shape: 'cylinder', segments: 12 },
      { ...part('lid', 0, 1.38, 0, .65, .04, .65, '#1e293b', '#0f172a'), shape: 'cylinder', segments: 12 },
      part('outlet', 0, .22, .53, .19, .13, .12, '#94a3b8', '#64748b')
    ],
    colliders: [{ id: 'main', name: 'Tinaco', position: { x: 0, y: .7, z: 0 },
      size: { x: 1.1, y: 1.4, z: 1.1 } }]
  };

  models['furniture:bin'] ||= {
    bounds: { x: .5, y: .85, z: .5 },
    parts: [
      { ...part('base', 0, .04, 0, .47, .08, .47, '#166534', '#14532d'), shape: 'cylinder' },
      { ...part('body', 0, .42, 0, .44, .7, .44, '#16a34a', '#15803d'), shape: 'cylinder' },
      { ...part('lip', 0, .8, 0, .5, .09, .5, '#166534', '#14532d'), shape: 'cylinder' },
      { ...part('opening', 0, .846, 0, .36, .006, .36, '#052e16', '#052e16'), shape: 'cylinder' },
      part('front-label', 0, .46, .226, .16, .18, .009, '#bbf7d0', '#bbf7d0')
    ],
    colliders: [{ id: 'main', name: 'Papelera', position: { x: 0, y: .425, z: 0 },
      size: { x: .5, y: .85, z: .5 } }]
  };
})(window.ISLA_MODEL_DATA.models);
