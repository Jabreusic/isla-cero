// Fase 6: diseños 3D pendientes del catálogo OBJ3D y mobiliario de interiores/ciudad (+Z mira al jugador).
(function (models) {
  const faces = (front, side = front, top = side, back = side) => ({
    front, back, left: side, right: side, top, bottom: side
  });
  const part = (id, x, y, z, w, h, d, front, side = front, top = side, extra) => ({
    id, name: id, position: { x, y, z }, size: { x: w, y: h, z: d },
    faces: faces(front, side, top),
    ...extra
  });
  const add = (key, x, y, z, parts) => {
    if (models[`furniture:${key}`]) return;
    models[`furniture:${key}`] = {
      bounds: { x, y, z },
      parts,
      colliders: [{ id: 'main', name: key, position: { x: 0, y: y / 2, z: 0 }, size: { x, y, z } }]
    };
  };

  // --- 1. OBJ3D.CATALOG PENDIENTES (9 modelos) ---

  // Congelador Doméstico (1.0 x 1.1 x 0.8)
  add('domestic-freezer', 1.0, 1.1, .8, [
    part('cabinet', 0, .48, 0, .98, .88, .76, '#dbeafe', '#94a3b8', '#f8fafc'),
    part('lid', 0, .99, 0, 1.0, .14, .8, '#f8fafc', '#cbd5e1', '#ffffff', { layer: 1 }),
    part('lid-seal', 0, .915, 0, .99, .025, .78, '#64748b', '#475569'),
    part('lid-handle', 0, .99, .415, .36, .045, .035, '#475569', '#334155', '#94a3b8', { layer: 2 }),
    part('vent-grille', -.26, .22, .39, .34, .18, .02, '#475569', '#334155', '#64748b', { layer: 2 }),
    part('thermostat-panel', .28, .25, .39, .2, .12, .02, '#1e293b', '#0f172a', '#334155', { layer: 2 }),
    part('cold-led', .32, .27, .405, .04, .035, .012, '#38bdf8', '#0284c7', '#7dd3fc', { layer: 3 }),
    part('left-foot', -.38, .025, .26, .12, .05, .12, '#334155'),
    part('right-foot', .38, .025, .26, .12, .05, .12, '#334155')
  ]);

  // Licuadora (0.3 x 0.42 x 0.3)
  add('blender', .3, .42, .3, [
    part('motor-base', 0, .07, 0, .22, .14, .22, '#0284c7', '#0369a1', '#38bdf8', { shape: 'cylinder', segments: 10 }),
    part('button-panel', 0, .07, .112, .13, .06, .018, '#1e293b', '#0f172a', '#334155', { layer: 2 }),
    part('speed-btn-1', -.035, .07, .125, .024, .024, .01, '#f8fafc', '#cbd5e1', '#ffffff', { layer: 3 }),
    part('speed-btn-2', 0, .07, .125, .024, .024, .01, '#22c55e', '#16a34a', '#4ade80', { layer: 3 }),
    part('speed-btn-3', .035, .07, .125, .024, .024, .01, '#ef4444', '#dc2626', '#f87171', { layer: 3 }),
    part('blade-collar', 0, .155, 0, .16, .035, .16, '#334155', '#1e293b', '#475569', { shape: 'cylinder', segments: 10 }),
    part('glass-jar', 0, .275, 0, .18, .21, .18, 'rgba(186,230,253,0.62)', 'rgba(125,211,252,0.52)', 'rgba(224,242,254,0.68)', { shape: 'cylinder', segments: 10, layer: 1 }),
    part('jar-handle', .12, .27, 0, .04, .16, .035, '#1e293b', '#0f172a', '#334155', { layer: 2 }),
    part('lid', 0, .392, 0, .19, .032, .19, '#1e293b', '#0f172a', '#334155', { shape: 'cylinder', segments: 10, layer: 2 }),
    part('lid-cap', 0, .414, 0, .07, .018, .07, '#475569', '#334155', '#64748b', { shape: 'cylinder', segments: 8, layer: 3 })
  ]);

  // Secadora de Ropa (0.8 x 0.95 x 0.75)
  add('clothes-dryer', .8, .95, .75, [
    part('cabinet', 0, .465, 0, .8, .9, .75, '#e2e8f0', '#94a3b8', '#f8fafc'),
    part('front-bezel', 0, .49, .382, .75, .82, .016, '#cbd5e1', '#94a3b8'),
    part('door-ring', 0, .46, .402, .48, .048, .48, '#475569', '#334155', '#64748b', { shape: 'cylinder', tiltX: Math.PI / 2, segments: 12, layer: 2 }),
    part('smoked-door', 0, .46, .432, .36, .014, .36, '#0f172a', '#020617', '#1e293b', { shape: 'cylinder', tiltX: Math.PI / 2, segments: 12, layer: 3 }),
    part('control-console', 0, .86, .398, .73, .14, .028, '#334155', '#1e293b', '#475569', { layer: 2 }),
    part('cycle-dial', 0, .86, .41, .09, .028, .09, '#f8fafc', '#cbd5e1', '#e2e8f0', { shape: 'cylinder', tiltX: Math.PI / 2, segments: 10, layer: 3 }),
    part('heat-led', .25, .86, .408, .08, .04, .012, '#f97316', '#ea580c', '#fb923c', { layer: 3 }),
    part('lint-vent', 0, .1, .392, .42, .08, .018, '#64748b', '#475569', '#94a3b8', { layer: 2 })
  ]);

  // Calentador de Agua (0.55 x 1.0 x 0.5)
  add('water-heater', .55, 1.0, .5, [
    part('tank-body', 0, .48, 0, .48, .82, .48, '#f1f5f9', '#cbd5e1', '#ffffff', { shape: 'cylinder', segments: 12 }),
    part('bottom-cap', 0, .05, 0, .5, .1, .5, '#475569', '#334155', '#64748b', { shape: 'cylinder', segments: 12 }),
    part('top-cap', 0, .91, 0, .5, .07, .5, '#475569', '#334155', '#64748b', { shape: 'cylinder', segments: 12 }),
    part('hot-pipe', -.11, .96, 0, .055, .12, .055, '#dc2626', '#991b1b', '#ef4444', { shape: 'cylinder', segments: 8, layer: 1 }),
    part('cold-pipe', .11, .96, 0, .055, .12, .055, '#0284c7', '#0369a1', '#38bdf8', { shape: 'cylinder', segments: 8, layer: 1 }),
    part('thermostat-box', 0, .36, .248, .22, .2, .028, '#334155', '#1e293b', '#475569', { layer: 2 }),
    part('temp-dial', 0, .35, .268, .08, .022, .08, '#f8fafc', '#cbd5e1', '#e2e8f0', { shape: 'cylinder', tiltX: Math.PI / 2, segments: 8, layer: 3 }),
    part('pilot-led', .07, .42, .266, .032, .032, .01, '#f97316', '#ea580c', '#fb923c', { layer: 3 })
  ]);

  // Radio Caribeño (0.45 x 0.35 x 0.3)
  add('caribbean-radio', .45, .35, .3, [
    part('chassis', 0, .14, 0, .44, .24, .22, '#dc2626', '#991b1b', '#ef4444'),
    part('top-trim', 0, .266, 0, .42, .028, .2, '#1e293b', '#0f172a', '#334155', { layer: 1 }),
    part('handle-left', -.15, .305, 0, .03, .07, .035, '#94a3b8', '#64748b', '#cbd5e1'),
    part('handle-right', .15, .305, 0, .03, .07, .035, '#94a3b8', '#64748b', '#cbd5e1'),
    part('handle-bar', 0, .345, 0, .33, .024, .03, '#cbd5e1', '#94a3b8', '#f8fafc', { layer: 1 }),
    part('speaker-left', -.125, .13, .118, .14, .022, .14, '#0f172a', '#020617', '#334155', { shape: 'cylinder', tiltX: Math.PI / 2, segments: 10, layer: 2 }),
    part('speaker-right', .125, .13, .118, .14, .022, .14, '#0f172a', '#020617', '#334155', { shape: 'cylinder', tiltX: Math.PI / 2, segments: 10, layer: 2 }),
    part('tuner-window', 0, .19, .116, .12, .06, .014, '#fef08a', '#eab308', '#fef9c3', { layer: 2 }),
    part('cassette-deck', 0, .1, .116, .1, .08, .016, '#1e293b', '#0f172a', '#334155', { layer: 2 }),
    part('antenna', .19, .31, -.09, .014, .18, .014, '#cbd5e1', '#94a3b8', '#f8fafc', { tiltX: -.25 })
  ]);

  // Botellón de Agua 3D sobre dispensador (0.55 x 1.34 x 0.55)
  add('water_jug', .55, 1.34, .55, [
    part('dispenser-base', 0, .31, 0, .48, .62, .48, '#f1f5f9', '#cbd5e1', '#ffffff'),
    part('drip-tray', 0, .36, .255, .26, .04, .07, '#334155', '#1e293b', '#475569', { layer: 2 }),
    part('blue-tap', 0, .5, .26, .08, .07, .08, '#0284c7', '#0369a1', '#38bdf8', { layer: 2 }),
    part('jug-collar', 0, .64, 0, .44, .06, .44, '#e2e8f0', '#cbd5e1', '#f8fafc', { shape: 'cylinder', segments: 12 }),
    part('jug-water', 0, .86, 0, .38, .4, .38, '#0ea5e9', '#0284c7', '#38bdf8', { shape: 'cylinder', segments: 12, layer: 1 }),
    part('jug-shell', 0, .95, 0, .43, .58, .43, 'rgba(186,230,253,0.52)', 'rgba(125,211,252,0.44)', 'rgba(224,242,254,0.58)', { shape: 'cylinder', segments: 12, layer: 2 }),
    part('jug-neck', 0, 1.27, 0, .18, .09, .18, '#0284c7', '#0369a1', '#38bdf8', { shape: 'cylinder', segments: 10, layer: 2 }),
    part('jug-cap', 0, 1.325, 0, .16, .03, .16, '#0369a1', '#075985', '#0284c7', { shape: 'cylinder', segments: 10, layer: 3 })
  ]);

  // Tanque de Gas GLP 3D 25 lb (0.52 x 1.06 x 0.52)
  add('gas_cylinder', .52, 1.06, .52, [
    part('foot-ring', 0, .045, 0, .44, .09, .44, '#475569', '#334155', '#64748b', { shape: 'cylinder', segments: 12 }),
    part('cylinder-body', 0, .46, 0, .48, .74, .48, '#ea580c', '#c2410c', '#fb923c', { shape: 'cylinder', segments: 12 }),
    part('glp-stripe', 0, .47, 0, .495, .14, .495, '#f8fafc', '#e2e8f0', '#ffffff', { shape: 'cylinder', segments: 12, layer: 1 }),
    part('shoulder-dome', 0, .86, 0, .36, .09, .36, '#ea580c', '#c2410c', '#fb923c', { shape: 'cylinder', segments: 12 }),
    part('collar-guard', 0, .95, 0, .28, .12, .28, '#c2410c', '#9a3412', '#ea580c', { shape: 'cylinder', segments: 10, layer: 1 }),
    part('brass-valve', 0, .99, 0, .1, .12, .1, '#eab308', '#a16207', '#facc15', { shape: 'cylinder', segments: 8, layer: 2 }),
    part('valve-wheel', 0, 1.045, 0, .16, .025, .16, '#1e293b', '#0f172a', '#334155', { shape: 'cylinder', segments: 8, layer: 3 })
  ]);

  // Cisterna Subterránea (1.4 x 0.7 x 1.2)
  add('cistern', 1.4, .7, 1.2, [
    part('concrete-slab', 0, .24, 0, 1.4, .48, 1.2, '#94a3b8', '#64748b', '#cbd5e1'),
    part('curb-rim', 0, .52, 0, 1.28, .08, 1.08, '#64748b', '#475569', '#94a3b8', { layer: 1 }),
    part('hatch-frame', -.15, .58, .04, .66, .08, .62, '#334155', '#1e293b', '#475569', { layer: 2 }),
    part('hatch-lid', -.15, .635, .04, .58, .04, .54, '#0369a1', '#075985', '#0284c7', { layer: 3 }),
    part('hatch-handle', -.15, .665, .22, .18, .025, .035, '#cbd5e1', '#94a3b8', '#f8fafc', { layer: 4 }),
    part('intake-pipe', .45, .59, -.25, .1, .22, .1, '#0284c7', '#0369a1', '#38bdf8', { shape: 'cylinder', segments: 8, layer: 2 }),
    part('vent-pipe', .45, .61, .22, .08, .26, .08, '#475569', '#334155', '#64748b', { shape: 'cylinder', segments: 8, layer: 2 })
  ]);

  // Bomba de Agua Presurizada (0.55 x 0.55 x 0.45)
  add('water-pump', .55, .55, .45, [
    part('skid-base', 0, .035, 0, .52, .07, .38, '#334155', '#1e293b', '#475569'),
    part('motor-housing', -.09, .21, 0, .28, .24, .24, '#0284c7', '#0369a1', '#38bdf8', { shape: 'cylinder', tiltX: Math.PI / 2, segments: 10 }),
    part('impeller-head', .14, .22, 0, .18, .26, .26, '#0369a1', '#075985', '#0ea5e9', { shape: 'cylinder', segments: 10, layer: 1 }),
    part('pressure-tank', -.02, .42, -.02, .22, .2, .22, '#0ea5e9', '#0284c7', '#38bdf8', { shape: 'cylinder', segments: 10, layer: 2 }),
    part('gauge-dial', .14, .42, .08, .08, .03, .08, '#f8fafc', '#cbd5e1', '#ffffff', { shape: 'cylinder', tiltX: Math.PI / 2, segments: 8, layer: 3 }),
    part('outlet-pipe', .14, .44, -.04, .06, .18, .06, '#94a3b8', '#64748b', '#cbd5e1', { shape: 'cylinder', segments: 8, layer: 2 }),
    part('terminal-box', -.14, .34, 0, .11, .07, .12, '#1e293b', '#0f172a', '#334155', { layer: 2 })
  ]);

  // --- 2. MOBILIARIO DE INTERIORES, NEGOCIOS Y CIUDAD PENDIENTES (12 modelos) ---

  // Bocina / Parlante de colmadón y club (0.7 x 1.35 x 0.55)
  add('speaker', .7, 1.35, .55, [
    part('cabinet', 0, .675, 0, .68, 1.35, .52, '#1e293b', '#0f172a', '#334155'),
    part('front-baffle', 0, .68, .268, .6, 1.24, .02, '#0f172a', '#020617', '#1e293b', { layer: 1 }),
    part('woofer-low', 0, .42, .286, .42, .035, .42, '#111827', '#020617', '#334155', { shape: 'cylinder', tiltX: Math.PI / 2, segments: 12, layer: 2 }),
    part('cone-low', 0, .42, .306, .16, .018, .16, '#475569', '#334155', '#64748b', { shape: 'cylinder', tiltX: Math.PI / 2, segments: 10, layer: 3 }),
    part('woofer-high', 0, .92, .286, .38, .035, .38, '#111827', '#020617', '#334155', { shape: 'cylinder', tiltX: Math.PI / 2, segments: 12, layer: 2 }),
    part('cone-high', 0, .92, .306, .14, .018, .14, '#475569', '#334155', '#64748b', { shape: 'cylinder', tiltX: Math.PI / 2, segments: 10, layer: 3 }),
    part('tweeter', 0, 1.21, .284, .18, .08, .02, '#38bdf8', '#0284c7', '#7dd3fc', { layer: 2 }),
    part('bass-port', 0, .14, .282, .36, .06, .018, '#020617', '#020617', '#0f172a', { layer: 2 })
  ]);

  // Tragamonedas de barrio y casino. El color del mueble distingue la versión VIP.
  add('slot', .85, 1.75, .7, [
    part('left-foot', -.28, .04, 0, .14, .08, .52, '#172230', '#0f172a', '#334155'),
    part('right-foot', .28, .04, 0, .14, .08, .52, '#172230', '#0f172a', '#334155'),
    part('pedestal', 0, .38, -.035, .74, .68, .58, '@body-dark', '#1e293b', '@body'),
    part('pedestal-front', 0, .37, .264, .66, .53, .025, '@body', '@body-dark', '@body-light', { layer: 1 }),
    part('waist', 0, .75, .02, .78, .13, .62, '#eab308', '#92400e', '#facc15', { shape: 'wedge', slope: .25, layer: 1 }),
    part('upper-cabinet', 0, 1.22, -.065, .79, .83, .55, '@body', '@body-dark', '@body-light'),
    part('left-chrome', -.38, 1.2, .219, .045, .72, .055, '#facc15', '#ca8a04', '#fef08a', { layer: 2 }),
    part('right-chrome', .38, 1.2, .219, .045, .72, .055, '#facc15', '#ca8a04', '#fef08a', { layer: 2 }),
    part('reel-bezel', 0, 1.23, .235, .68, .43, .05, '#111827', '#020617', '#334155', { layer: 2 }),
    part('reel-window', 0, 1.23, .268, .59, .32, .02, '#e2e8f0', '#94a3b8', '#ffffff', { layer: 3 }),
    ...[-.19, 0, .19].map((x, i) => part(`reel-${i}`, x, 1.23, .282, .17, .29, .015,
      '#f8fafc', '#cbd5e1', '#ffffff', { layer: 4 })),
    part('reel-divider-left', -.095, 1.23, .298, .016, .31, .018, '#334155', '#1e293b', '#64748b', { layer: 5 }),
    part('reel-divider-right', .095, 1.23, .298, .016, .31, .018, '#334155', '#1e293b', '#64748b', { layer: 5 }),
    part('symbol-seven', -.19, 1.23, .302, .105, .15, .012, '#dc2626', '#991b1b', '#f87171', { layer: 6 }),
    part('symbol-cherry', 0, 1.21, .303, .11, .11, .014, '#ef4444', '#b91c1c', '#f87171',
      { shape: 'cylinder', segments: 10, tiltX: Math.PI / 2, layer: 6 }),
    part('cherry-stem', .025, 1.29, .309, .018, .065, .012, '#15803d', '#166534', '#22c55e', { layer: 7 }),
    part('symbol-bar', .19, 1.23, .304, .13, .075, .016, '#1e293b', '#020617', '#475569', { layer: 6 }),
    part('payline', 0, 1.23, .313, .61, .012, .01, '#f59e0b', '#ca8a04', '#fde68a', { layer: 7 }),
    part('marquee-box', 0, 1.65, -.02, .83, .19, .64, '#eab308', '#a16207', '#fef08a', { layer: 1 }),
    part('marquee-face', 0, 1.66, .311, .66, .13, .016, '#172554', '#0f172a', '#312e81', { layer: 2 }),
    ...[-.2, 0, .2].map((x, i) => part(`marquee-light-${i}`, x, 1.66, .326, .09, .075, .012,
      ['#facc15', '#f8fafc', '#facc15'][i], '#ca8a04', '#fef9c3', { layer: 3 })),
    part('control-deck', 0, .81, .255, .76, .14, .21, '#eab308', '#ca8a04', '#facc15', { shape: 'wedge', slope: .45, layer: 2 }),
    ...[-.23, 0, .23].map((x, i) => part(`play-button-${i}`, x, .89, .296, .105, .055, .105,
      ['#ef4444', '#22c55e', '#38bdf8'][i], '#334155', '#f8fafc', { shape: 'cylinder', segments: 10, layer: 3 })),
    part('coin-slot', .24, .63, .29, .11, .025, .02, '#020617', '#020617', '#334155', { layer: 2 }),
    part('credit-display', -.13, .58, .29, .23, .11, .02, '#0f172a', '#020617', '#1e293b', { layer: 2 }),
    part('credit-digits', -.13, .58, .306, .14, .04, .012, '#4ade80', '#16a34a', '#86efac', { layer: 3 }),
    part('coin-tray', 0, .19, .285, .5, .12, .08, '#475569', '#1e293b', '#94a3b8', { layer: 2 }),
    part('tray-opening', 0, .21, .333, .39, .045, .012, '#020617', '#020617', '#334155', { layer: 3 }),
    part('lever-bracket', .4, 1.09, .025, .11, .16, .12, '#eab308', '#a16207', '#facc15', { layer: 2 }),
    part('lever-shaft', .46, 1.16, .045, .045, .31, .045, '#cbd5e1', '#94a3b8', '#f8fafc', { tiltX: .25, layer: 3 }),
    part('lever-knob', .46, 1.34, .07, .12, .12, .12, '#ef4444', '#b91c1c', '#f87171', { shape: 'cylinder', segments: 10, layer: 4 })
  ]);

  // Surtidor de Gasolina (0.95 x 1.9 x 0.65)
  add('pump', .95, 1.9, .65, [
    part('island-base', 0, .09, 0, .94, .18, .64, '#475569', '#334155', '#64748b'),
    part('lower-body', 0, .62, 0, .82, .9, .52, '@body', '@body-dark', '@body-light'),
    part('upper-frame', 0, 1.42, 0, .84, .74, .54, '#f8fafc', '#cbd5e1', '#ffffff'),
    part('top-canopy', 0, 1.84, 0, .92, .12, .6, '@body', '@body-dark', '@body-light', { layer: 1 }),
    part('meter-screen', 0, 1.44, .282, .64, .36, .024, '#0f172a', '#020617', '#1e293b', { layer: 2 }),
    part('price-led', 0, 1.46, .298, .54, .22, .01, '#fef08a', '#eab308', '#fef9c3', { layer: 3 }),
    part('grade-buttons', 0, 1.12, .28, .56, .12, .02, '#334155', '#1e293b', '#475569', { layer: 2 }),
    part('nozzle-holster', .44, 1.18, .04, .09, .34, .16, '#1e293b', '#0f172a', '#334155', { layer: 2 }),
    part('hose-loop', .468, .72, .04, .055, .64, .055, '#0f172a', '#020617', '#1e293b', { layer: 1 })
  ]);

  // Surtidor de Gas GLP (0.95 x 1.85 x 0.65)
  add('glp_pump', .95, 1.85, .65, [
    part('island-base', 0, .09, 0, .94, .18, .64, '#334155', '#1e293b', '#475569'),
    part('lower-housing', 0, .62, 0, .8, .9, .52, '#ea580c', '#c2410c', '#fb923c'),
    part('meter-head', 0, 1.4, 0, .78, .68, .48, '#f8fafc', '#cbd5e1', '#ffffff'),
    part('safety-cap', 0, 1.79, 0, .88, .12, .58, '#ea580c', '#c2410c', '#fb923c', { layer: 1 }),
    part('glp-screen', 0, 1.42, .272, .62, .34, .024, '#0f172a', '#020617', '#1e293b', { layer: 2 }),
    part('glp-readout', 0, 1.43, .288, .5, .18, .01, '#4ade80', '#22c55e', '#86efac', { layer: 3 }),
    part('pressure-gauge', -.22, 1.14, .275, .14, .03, .14, '#e2e8f0', '#94a3b8', '#f8fafc', { shape: 'cylinder', tiltX: Math.PI / 2, segments: 10, layer: 2 }),
    part('glp-coupler', .44, 1.1, .04, .1, .3, .14, '#eab308', '#a16207', '#facc15', { layer: 2 }),
    part('glp-hose', .45, .68, .04, .06, .62, .06, '#1e293b', '#0f172a', '#334155', { layer: 1 })
  ]);

  // Mega Tanque Industrial GLP (3.4 x 1.8 x 1.5)
  add('glp_tank', 3.4, 1.8, 1.5, [
    part('saddle-left', -1.05, .26, 0, .38, .52, 1.18, '#475569', '#334155', '#64748b'),
    part('saddle-right', 1.05, .26, 0, .38, .52, 1.18, '#475569', '#334155', '#64748b'),
    part('tank-core', 0, 1.06, 0, 3.0, 1.18, 1.38, '#f8fafc', '#cbd5e1', '#ffffff'),
    part('cap-left', -1.56, 1.06, 0, .28, 1.04, 1.24, '#e2e8f0', '#94a3b8', '#f8fafc'),
    part('cap-right', 1.56, 1.06, 0, .28, 1.04, 1.24, '#e2e8f0', '#94a3b8', '#f8fafc'),
    part('orange-band', 0, 1.06, 0, 3.06, .3, 1.44, '#ea580c', '#c2410c', '#fb923c', { layer: 1 }),
    part('top-dome', 0, 1.72, 0, .44, .16, .44, '#475569', '#334155', '#64748b', { shape: 'cylinder', segments: 10, layer: 2 }),
    part('relief-valve', .34, 1.72, 0, .1, .18, .1, '#eab308', '#a16207', '#facc15', { shape: 'cylinder', segments: 8, layer: 2 })
  ]);

  // Planta Decorativa en Maceta (0.65 x 1.35 x 0.65)
  add('plant', .65, 1.35, .65, [
    part('pot-base', 0, .2, 0, .44, .4, .44, '#b45309', '#92400e', '#d97706', { shape: 'cylinder', segments: 10 }),
    part('pot-rim', 0, .42, 0, .5, .07, .5, '#c2410c', '#9a3412', '#ea580c', { shape: 'cylinder', segments: 10, layer: 1 }),
    part('soil', 0, .445, 0, .42, .02, .42, '#451a03', '#3b1502', '#5c2406', { shape: 'cylinder', segments: 10, layer: 2 }),
    part('trunk', 0, .68, 0, .09, .48, .09, '#78350f', '#5b2d0b', '#92400e', { shape: 'cylinder', segments: 8 }),
    part('foliage-low', 0, .92, 0, .58, .3, .58, '#15803d', '#166534', '#22c55e', { shape: 'cylinder', segments: 10, layer: 1 }),
    part('foliage-mid', 0, 1.12, 0, .46, .26, .46, '#16a34a', '#15803d', '#4ade80', { shape: 'cylinder', segments: 10, layer: 2 }),
    part('foliage-top', 0, 1.27, 0, .28, .16, .28, '#22c55e', '#16a34a', '#86efac', { shape: 'cylinder', segments: 8, layer: 3 })
  ]);

  // Lámpara de Pie LED (0.45 x 1.65 x 0.45)
  add('lamp', .45, 1.65, .45, [
    part('base', 0, .04, 0, .38, .08, .38, '#334155', '#1e293b', '#475569', { shape: 'cylinder', segments: 10 }),
    part('pole', 0, .7, 0, .07, 1.26, .07, '#94a3b8', '#64748b', '#cbd5e1', { shape: 'cylinder', segments: 8 }),
    part('neck-ring', 0, 1.32, 0, .14, .05, .14, '#475569', '#334155', '#64748b', { shape: 'cylinder', segments: 8, layer: 1 }),
    part('shade', 0, 1.49, 0, .44, .32, .44, '#fef08a', '#eab308', '#fef9c3', { shape: 'cylinder', segments: 12, layer: 2 }),
    part('shade-rim', 0, 1.64, 0, .42, .025, .42, '#ca8a04', '#a16207', '#eab308', { shape: 'cylinder', segments: 12, layer: 3 })
  ]);

  // Extintor Comercial Rojo (0.35 x 0.92 x 0.35)
  add('extinguisher', .35, .92, .35, [
    part('canister', 0, .36, 0, .28, .68, .28, '#dc2626', '#b91c1c', '#ef4444', { shape: 'cylinder', segments: 10 }),
    part('label-band', 0, .4, 0, .29, .2, .29, '#f8fafc', '#e2e8f0', '#ffffff', { shape: 'cylinder', segments: 10, layer: 1 }),
    part('neck', 0, .74, 0, .13, .08, .13, '#334155', '#1e293b', '#475569', { shape: 'cylinder', segments: 8 }),
    part('valve-head', 0, .82, 0, .14, .09, .12, '#1e293b', '#0f172a', '#334155', { layer: 2 }),
    part('handle-lever', -.07, .88, 0, .18, .035, .04, '#1e293b', '#0f172a', '#334155', { tiltX: -.15, layer: 3 }),
    part('gauge', 0, .82, .072, .06, .02, .06, '#4ade80', '#22c55e', '#86efac', { shape: 'cylinder', tiltX: Math.PI / 2, segments: 8, layer: 3 }),
    part('hose-horn', .14, .58, .04, .07, .36, .07, '#0f172a', '#020617', '#1e293b', { shape: 'cylinder', segments: 8, layer: 2 })
  ]);

  // Estación de Limpieza (0.7 x 1.25 x 0.5)
  add('cleaning_station', .7, 1.25, .5, [
    part('bucket-body', -.12, .22, 0, .38, .42, .36, '#0284c7', '#0369a1', '#38bdf8'),
    part('bucket-water', -.12, .4, 0, .32, .04, .3, '#7dd3fc', '#38bdf8', '#bae6fd', { layer: 1 }),
    part('wringer', -.12, .48, -.1, .34, .14, .14, '#eab308', '#ca8a04', '#facc15', { layer: 2 }),
    part('mop-head', .2, .09, .02, .24, .16, .22, '#e2e8f0', '#cbd5e1', '#f8fafc'),
    part('mop-pole', .2, .68, .02, .055, 1.12, .055, '#d97706', '#b45309', '#f59e0b', { shape: 'cylinder', segments: 8, layer: 1 }),
    part('spray-bottle', -.24, .15, .21, .1, .22, .1, '#22c55e', '#16a34a', '#4ade80', { shape: 'cylinder', segments: 8, layer: 2 })
  ]);

  // Panel de Alarma y Seguridad (0.45 x 1.6 x 0.3)
  add('alarm', .45, 1.6, .3, [
    part('conduit-post', 0, .38, -.06, .08, .76, .08, '#475569', '#334155', '#64748b'),
    part('control-box', 0, 1.05, 0, .4, .6, .22, '#e2e8f0', '#cbd5e1', '#f8fafc'),
    part('keypad-face', 0, 1.03, .12, .3, .42, .02, '#1e293b', '#0f172a', '#334155', { layer: 2 }),
    part('status-screen', 0, 1.15, .135, .22, .1, .01, '#22c55e', '#16a34a', '#4ade80', { layer: 3 }),
    part('siren-base', 0, 1.4, 0, .24, .08, .24, '#334155', '#1e293b', '#475569', { shape: 'cylinder', segments: 10, layer: 1 }),
    part('siren-dome', 0, 1.51, 0, .2, .16, .2, '#dc2626', '#991b1b', '#ef4444', { shape: 'cylinder', segments: 10, layer: 2 })
  ]);

  // Acuario / Pecera Betta (1.2 x 1.25 x 0.6)
  add('betta_tank', 1.2, 1.25, .6, [
    part('stand', 0, .25, 0, 1.18, .5, .58, '#475569', '#334155', '#64748b'),
    part('gravel-bed', 0, .54, 0, 1.1, .08, .5, '#d6a77a', '#b08256', '#e6be98', { layer: 1 }),
    part('water-volume', 0, .84, 0, 1.08, .52, .48, 'rgba(56,189,248,0.52)', 'rgba(14,165,233,0.44)', 'rgba(125,211,252,0.58)', { layer: 2 }),
    part('glass-frame-front', 0, .84, .285, 1.14, .58, .02, 'rgba(186,230,253,0.42)', 'rgba(125,211,252,0.34)', 'rgba(224,242,254,0.48)', { layer: 3 }),
    part('light-hood', 0, 1.19, 0, 1.2, .12, .6, '#1e293b', '#0f172a', '#334155', { layer: 2 }),
    part('led-strip', 0, 1.12, .2, .92, .025, .04, '#bae6fd', '#7dd3fc', '#e0f2fe', { layer: 3 })
  ]);

  // Reja / Ventanilla de Seguridad (2.4 x 2.2 x 0.7)
  add('grille', 2.4, 2.2, .7, [
    part('counter-wall', 0, .5, 0, 2.38, 1.0, .68, '#475569', '#334155', '#64748b'),
    part('counter-ledge', 0, 1.04, .03, 2.4, .08, .7, '#94a3b8', '#64748b', '#cbd5e1', { layer: 1 }),
    ...[-1.05, -.7, -.35, 0, .35, .7, 1.05].map((x, i) =>
      part(`bar-${i}`, x, 1.62, .24, .055, 1.1, .055, '#1e293b', '#0f172a', '#334155', { shape: 'cylinder', segments: 8, layer: 2 })),
    part('top-transom', 0, 2.15, .24, 2.38, .1, .12, '#334155', '#1e293b', '#475569', { layer: 2 })
  ]);

  // --- 3. OBJETOS DE SOBREMESA / MOSTRADORES (7 modelos) ---

  // Balanza Comercial (0.40 x 0.24 x 0.36)
  add('scale', .4, .24, .36, [
    part('base', 0, .06, 0, .38, .12, .34, '#cbd5e1', '#94a3b8', '#e2e8f0'),
    part('front-panel', 0, .07, .175, .32, .08, .02, '#1e293b', '#0f172a', '#334155', { shape: 'wedge', slope: .35, layer: 1 }),
    part('lcd-display', -.05, .075, .19, .15, .045, .01, '#4ade80', '#22c55e', '#86efac', { layer: 2 }),
    part('keypad', .09, .075, .19, .09, .045, .01, '#f59e0b', '#d97706', '#fbbf24', { layer: 2 }),
    part('pan-stem', 0, .14, -.02, .12, .05, .12, '#64748b', '#475569', '#94a3b8'),
    part('weigh-pan', 0, .19, -.02, .36, .045, .3, '#e2e8f0', '#cbd5e1', '#f8fafc', { layer: 2 })
  ]);

  // Cafetera Espresso Comercial (0.46 x 0.38 x 0.40)
  add('espresso-machine', .46, .38, .4, [
    part('drip-base', 0, .035, .02, .46, .07, .38, '#334155', '#1e293b', '#94a3b8'),
    part('boiler-body', 0, .21, -.08, .44, .3, .22, '#94a3b8', '#64748b', '#cbd5e1'),
    part('top-head', 0, .33, .04, .44, .1, .34, '#dc2626', '#991b1b', '#ef4444', { layer: 1 }),
    part('group-l', -.12, .24, .12, .09, .08, .09, '#334155', '#1e293b', '#475569', { shape: 'cylinder', segments: 8, layer: 2 }),
    part('group-r', .12, .24, .12, .09, .08, .09, '#334155', '#1e293b', '#475569', { shape: 'cylinder', segments: 8, layer: 2 }),
    part('cup-l', -.12, .11, .12, .08, .08, .08, '#f8fafc', '#cbd5e1', '#78350f', { shape: 'cylinder', segments: 8, layer: 2 }),
    part('cup-r', .12, .11, .12, .08, .08, .08, '#f8fafc', '#cbd5e1', '#78350f', { shape: 'cylinder', segments: 8, layer: 2 }),
    part('gauge', 0, .33, .215, .07, .02, .07, '#f8fafc', '#cbd5e1', '#ffffff', { shape: 'cylinder', tiltX: Math.PI / 2, segments: 8, layer: 3 })
  ]);

  // Libreta de Fiado y Cuentas (0.32 x 0.08 x 0.26)
  add('ledger-book', .32, .08, .26, [
    part('cover', 0, .015, 0, .32, .025, .25, '#92400e', '#78350f', '#b45309'),
    part('pages-l', -.075, .042, 0, .14, .032, .22, '#fef3c7', '#fde68a', '#fffbeb', { layer: 1 }),
    part('pages-r', .075, .042, 0, .14, .032, .22, '#fef3c7', '#fde68a', '#fffbeb', { layer: 1 }),
    part('spine', 0, .035, 0, .02, .04, .24, '#78350f', '#451a03', '#92400e', { layer: 2 }),
    part('pen', .11, .068, .02, .02, .018, .18, '#1d4ed8', '#1e40af', '#3b82f6', { layer: 3 })
  ]);

  // Teléfono Fijo de Local (0.28 x 0.16 x 0.26)
  add('desk-phone', .28, .16, .26, [
    part('base', 0, .055, 0, .26, .11, .24, '#334155', '#1e293b', '#475569', { shape: 'wedge', slope: .4 }),
    part('keypad', .05, .09, .05, .12, .02, .12, '#cbd5e1', '#94a3b8', '#e2e8f0', { layer: 2 }),
    part('handset-bar', -.07, .135, 0, .06, .045, .23, '#1e293b', '#0f172a', '#334155', { layer: 2 }),
    part('ear-top', -.07, .125, -.09, .07, .055, .06, '#0f172a', '#020617', '#1e293b', { layer: 3 }),
    part('ear-bot', -.07, .125, .09, .07, .055, .06, '#0f172a', '#020617', '#1e293b', { layer: 3 })
  ]);

  // Datáfono Portátil (0.22 x 0.12 x 0.28)
  add('card-reader', .22, .12, .28, [
    part('body', 0, .055, 0, .18, .1, .26, '#1e3a8a', '#172554', '#1d4ed8', { shape: 'wedge', slope: .35 }),
    part('screen', 0, .098, -.04, .13, .02, .09, '#38bdf8', '#0284c7', '#7dd3fc', { layer: 2 }),
    part('keys', 0, .078, .06, .13, .02, .09, '#cbd5e1', '#94a3b8', '#e2e8f0', { layer: 2 }),
    part('card-slot', 0, .04, .135, .14, .018, .02, '#0f172a', '#020617', '#1e293b', { layer: 2 })
  ]);

  // Frutero Caribeño (0.36 x 0.22 x 0.36)
  add('fruit-bowl', .36, .22, .36, [
    part('bowl-base', 0, .04, 0, .24, .08, .24, '#b45309', '#92400e', '#d97706', { shape: 'cylinder', segments: 10 }),
    part('bowl-rim', 0, .09, 0, .34, .07, .34, '#d97706', '#b45309', '#f59e0b', { shape: 'cylinder', segments: 10, layer: 1 }),
    part('pineapple', -.05, .15, -.03, .12, .12, .12, '#eab308', '#ca8a04', '#facc15', { shape: 'cylinder', segments: 8, layer: 2 }),
    part('leaf', -.05, .21, -.03, .08, .04, .08, '#16a34a', '#15803d', '#22c55e', { shape: 'cylinder', segments: 6, layer: 3 }),
    part('mango', .07, .14, .04, .1, .09, .1, '#f97316', '#ea580c', '#fb923c', { shape: 'cylinder', segments: 8, layer: 2 }),
    part('lime', .02, .13, .08, .08, .07, .08, '#22c55e', '#16a34a', '#4ade80', { shape: 'cylinder', segments: 8, layer: 2 })
  ]);

  // Lámpara de Sobremesa (0.24 x 0.38 x 0.24)
  add('desk-lamp', .24, .38, .24, [
    part('base', 0, .025, 0, .18, .05, .18, '#475569', '#334155', '#64748b', { shape: 'cylinder', segments: 10 }),
    part('stem', 0, .13, 0, .045, .18, .045, '#94a3b8', '#64748b', '#cbd5e1', { shape: 'cylinder', segments: 8 }),
    part('shade', 0, .28, 0, .24, .18, .24, '#fef08a', '#eab308', '#fef9c3', { shape: 'cylinder', segments: 12, layer: 2 }),
    part('finial', 0, .375, 0, .05, .025, .05, '#ca8a04', '#a16207', '#eab308', { shape: 'cylinder', segments: 8, layer: 3 })
  ]);

  // Letrero de Garaje Privado (1.1 x 1.8 x 0.9)
  add('garage_sign', 1.1, 1.8, .9, [
    part('concrete-base', 0, .09, 0, .52, .18, .52, '#94a3b8', '#64748b', '#cbd5e1'),
    part('post', 0, .86, 0, .1, 1.38, .1, '#475569', '#334155', '#64748b', { shape: 'cylinder', segments: 8, layer: 1 }),
    part('sign-frame', 0, 1.48, 0, .78, .62, .08, '#e2e8f0', '#94a3b8', '#f8fafc', { layer: 2 }),
    part('sign-face', 0, 1.48, .045, .7, .54, .02, '#0284c7', '#0369a1', '#38bdf8', { layer: 3 }),
    part('p-stem', -.11, 1.48, .06, .08, .36, .018, '#f8fafc', '#e2e8f0', '#ffffff', { layer: 4 }),
    part('p-top', .02, 1.61, .06, .2, .07, .018, '#f8fafc', '#e2e8f0', '#ffffff', { layer: 4 }),
    part('p-mid', .02, 1.48, .06, .2, .07, .018, '#f8fafc', '#e2e8f0', '#ffffff', { layer: 4 }),
    part('p-loop', .1, 1.545, .06, .07, .19, .018, '#f8fafc', '#e2e8f0', '#ffffff', { layer: 4 })
  ]);
})(window.ISLA_MODEL_DATA.models);
