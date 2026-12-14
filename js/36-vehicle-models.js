// Modelos de vehículos compartidos por el juego y el editor. +Z es el frente.
(function (models) {
  const paint = (front, side = front, top = front, back = front) => ({
    front, back, left: side, right: side, top, bottom: '#17202a'
  });
  const part = (id, x, y, z, w, h, d, faces, layer = 0) => ({
    id, name: id, position: { x, y, z }, size: { x: w, y: h, z: d }, faces, layer
  });
  const wedge = (id, x, y, z, w, h, d, faces, slope, layer = 0) =>
    Object.assign(part(id, x, y, z, w, h, d, faces, layer), { shape: 'wedge', slope });
  const cylinder = (id, x, y, z, w, h, d, faces, layer = 0) =>
    Object.assign(part(id, x, y, z, w, h, d, faces, layer), { shape: 'cylinder', segments: 10 });
  const tilted = (piece, radians) => Object.assign(piece, { tiltX: radians });
  const body = paint('@body', '@body-dark', '@body-light');
  const glass = paint('#1d3547', '#203f52', '#375d70');
  const metal = paint('#46505a', '#39434d', '#68737d');
  const pod = paint('#202e39', '#18232d', '#344653');
  const energy = paint('#5be7ef', '#2bbecf', '#b4fbff');
  const lamp = paint('#fff4b1', '#e8d78e', '#fff9db');
  const tail = paint('#c82b35', '#9b1e29', '#ef555e');
  function set(type, bounds, parts, colliders) {
    if (models['vehicle:' + type]) return;
    const hoverHeight = type === 'bus' || type === 'truck' ? .48 : .42;
    for (const piece of parts) piece.position.y += hoverHeight;
    models['vehicle:' + type] = {
      bounds: { ...bounds, y: bounds.y + hoverHeight }, parts, hoverHeight,
      colliders: colliders || [{ id: 'main', name: 'Carrocería',
        position: { x: 0, y: bounds.y / 2, z: 0 }, size: { ...bounds } }]
    };
  }
  function hoverModules(parts, width, length, radius, depth) {
    for (const side of [-1, 1]) for (const end of [-1, 1]) {
      const x = side * (width / 2 - .04);
      const z = end * (length / 2 - Math.max(.48, length * .16));
      parts.push(cylinder(`hover-pod-${side}-${end}`, x, radius * .78, z,
        depth * 1.7, radius * .55, radius * 2.3, pod, 2));
      parts.push(part(`hover-emitter-${side}-${end}`, side * (width / 2 + depth * .77),
        radius * .7, z, .045, radius * .2, radius * 1.55, energy, 3));
    }
    for (const side of [-1, 1]) parts.push(part(`side-skirt-${side}`,
      side * (width / 2 - .01), .48, 0, .09, .14, length * .62, pod, 1));
  }
  function lights(parts, width, length, frontY, rearY) {
    for (const side of [-1, 1]) {
      parts.push(part(`headlamp-${side}`, side * width * .35, frontY,
        length / 2 + .025, width * .15, .18, .06, lamp, 3));
      parts.push(part(`taillamp-${side}`, side * width * .35, rearY,
        -length / 2 - .025, width * .14, .2, .06, tail, 3));
    }
  }

  {
    const w = 1.7, l = 3.8, p = [
      part('chassis', 0, .32, 0, w * .9, .38, l * .95, metal),
      part('body', 0, .67, 0, w, .56, l, body),
      wedge('hood', 0, .94, 1.27, w * .96, .22, 1.16, body, .58, 1),
      wedge('trunk', 0, .91, -1.43, w * .94, .15, .82, body, .18, 1),
      wedge('cabin', 0, 1.16, -.23, w * .83, .5, 1.9, glass, .22, 1),
      part('roof', 0, 1.44, -.29, w * .75, .09, 1.36, body, 2),
      tilted(part('windshield', 0, 1.17, .68, w * .69, .4, .055, glass, 3), -.43),
      tilted(part('rear-window', 0, 1.17, -1.13, w * .65, .35, .055, glass, 3), .38),
      part('front-grille', 0, .58, l / 2 + .045, w * .5, .2, .055, metal, 3),
      part('front-bumper', 0, .31, l / 2 + .06, w * .92, .16, .13, metal, 2),
      part('rear-bumper', 0, .31, -l / 2 - .06, w * .92, .16, .13, metal, 2),
      part('front-license', 0, .31, l / 2 + .14, .34, .1, .035, paint('#e9edf2'), 4),
      part('rear-license', 0, .31, -l / 2 - .14, .34, .1, .035, paint('#e9edf2'), 4)
    ];
    for (const side of [-1, 1]) {
      p.push(part(`front-side-window-${side}`, side * (w * .415 + .025), 1.18,
        .16, .055, .33, .64, glass, 3));
      p.push(part(`rear-side-window-${side}`, side * (w * .415 + .025), 1.18,
        -.69, .055, .33, .63, glass, 3));
      p.push(part(`b-pillar-${side}`, side * (w * .415 + .06), 1.18,
        -.27, .055, .39, .065, body, 4));
      p.push(part(`door-line-${side}`, side * (w / 2 + .028), .61,
        -.13, .025, .36, .025, metal, 3));
      p.push(part(`door-handle-${side}`, side * (w / 2 + .045), .81,
        -.13, .04, .045, .18, metal, 4));
      p.push(part(`lower-trim-${side}`, side * (w / 2 + .036), .39,
        -.12, .035, .055, 2.35, metal, 3));
      p.push(part(`mirror-${side}`, side * (w / 2 + .12), 1.04,
        .57, .18, .16, .22, metal, 3));
    }
    hoverModules(p, w, l, .34, .17); lights(p, w, l, .7, .68);
    set('car', { x: w, y: 1.5, z: l }, p);
  }

  {
    const w = 2.1, l = 6, p = [
      part('chassis', 0, .38, 0, w * .88, .34, l * .94, metal),
      part('cargo-bed', 0, 1.12, -1.22, w, 1.25, 3.55, body),
      part('cargo-roof', 0, 1.83, -1.22, w * .94, .12, 3.42, body, 1),
      wedge('cab', 0, 1.19, 1.66, w * .96, 1.48, 2.5, body, .12),
      wedge('cab-glass', 0, 1.72, 1.67, w * .82, .59, 2.04, glass, .3, 1),
      part('cab-roof', 0, 2.11, 1.62, w * .92, .16, 2.27, body, 2),
      tilted(part('windshield', 0, 1.73, 2.83, w * .7, .63, .065, glass, 3), -.27),
      part('grille', 0, .9, l / 2 + .04, w * .48, .33, .07, metal, 3),
      part('front-bumper', 0, .35, l / 2 + .07, w * .9, .2, .13, metal, 2),
      part('rear-bumper', 0, .35, -l / 2 - .07, w * .9, .2, .13, metal, 2),
      part('cargo-door', 0, 1.13, -l / 2 - .04, w * .86, 1.13, .06, metal, 3),
      part('cargo-door-center', 0, 1.13, -l / 2 - .09, .045, 1.13, .04, pod, 4),
      part('roof-vent', 0, 1.97, -1.32, .63, .12, .73, metal, 2)
    ];
    for (const side of [-1, 1]) {
      p.push(part(`cab-window-${side}`, side * (w * .48 + .025), 1.72,
        1.65, .055, .47, 1.25, glass, 3));
      p.push(part(`cab-door-seam-${side}`, side * (w / 2 + .04), 1.12,
        1.35, .035, .98, .04, metal, 4));
      p.push(part(`cab-handle-${side}`, side * (w / 2 + .055), 1.33,
        1.62, .04, .055, .19, metal, 4));
      p.push(part(`cargo-rail-${side}`, side * (w / 2 + .02), 1.05,
        -1.2, .045, .09, 3.37, metal, 3));
      for (let i = 0; i < 3; i++) p.push(part(`cargo-rib-${side}-${i}`,
        side * (w / 2 + .04), 1.16, -2.33 + i * 1.13, .045, 1.17, .045, metal, 3));
      p.push(part(`mirror-${side}`, side * (w / 2 + .15), 1.69,
        2.38, .22, .28, .2, metal, 3));
    }
    hoverModules(p, w, l, .41, .19); lights(p, w, l, .72, .67);
    set('truck', { x: w, y: 2.55, z: l }, p);
  }

  {
    const w = 2.3, l = 7, p = [
      part('underbody', 0, .34, 0, w * .83, .28, l * .92, metal),
      part('body', 0, 1.47, 0, w, 2.47, l, body),
      part('roof', 0, 2.77, 0, w * .95, .13, l * .94, body, 1),
      tilted(part('windshield', 0, 2.04, l / 2 + .04, w * .78, .85, .07, glass, 3), -.09),
      part('rear-window', 0, 2.07, -l / 2 - .04, w * .7, .7, .07, glass, 3),
      part('destination', 0, 2.65, l / 2 + .05, w * .58, .22, .065, paint('#102a3a', '#102a3a', '#39b9c9'), 4),
      part('front-grille', 0, .84, l / 2 + .06, w * .53, .22, .07, metal, 3),
      part('front-bumper', 0, .43, l / 2 + .08, w * .92, .19, .14, metal, 2),
      part('rear-bumper', 0, .43, -l / 2 - .08, w * .92, .19, .14, metal, 2),
      part('roof-ac', 0, 2.9, -.93, w * .52, .18, 1.34, metal, 2)
    ];
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) p.push(part(`window-${side}-${i}`, side * (w / 2 + .035),
        2.07, -2.65 + i * 1.12, .07, .72, .9, glass, 3));
      p.push(part(`route-stripe-${side}`, side * (w / 2 + .055), 1.42,
        -.28, .045, .11, l * .84, paint('#39b9c9'), 4));
      p.push(part(`lower-skirt-${side}`, side * (w / 2 + .045), .53,
        0, .055, .23, l * .79, pod, 3));
      p.push(part(`door-${side}`, side * (w / 2 + .045), .91, 1.65,
        .07, 1.14, .83, paint('#d5a929', '#b9871f', '#ebc957'), 3));
      p.push(part(`door-glass-${side}`, side * (w / 2 + .085), 1.2, 1.65,
        .045, .48, .64, glass, 4));
      p.push(part(`door-seam-${side}`, side * (w / 2 + .105), .91, 1.65,
        .025, 1.14, .035, metal, 5));
    }
    hoverModules(p, w, l, .45, .21); lights(p, w, l, .69, .68);
    set('bus', { x: w, y: 2.85, z: l }, p);
  }

  {
    const p = [
      cylinder('rear-hover-pod', 0, .25, -.7, .48, .18, .64, pod),
      cylinder('front-hover-pod', 0, .25, .7, .44, .18, .6, pod),
      part('rear-emitter', 0, .17, -.7, .36, .05, .42, energy, 2),
      part('front-emitter', 0, .17, .7, .34, .05, .4, energy, 2),
      part('keel', 0, .4, 0, .37, .17, 1.7, pod, 1),
      part('lower-frame', 0, .55, -.03, .4, .19, 1.18, metal, 1),
      part('engine', 0, .57, -.04, .52, .44, .61, metal, 1),
      wedge('tank', 0, .85, .27, .48, .28, .62, body, .48, 2),
      wedge('front-fairing', 0, .84, .67, .49, .45, .4, body, .64, 2),
      part('seat', 0, 1.02, -.38, .5, .12, .64, paint('#24282d'), 2),
      wedge('tail-shell', 0, .87, -.7, .48, .23, .55, body, .35, 2),
      tilted(part('fork', 0, .75, .65, .12, .82, .13, metal, 2), -.16),
      part('handlebar', 0, 1.2, .59, .7, .1, .1, metal, 3),
      tilted(part('windscreen', 0, 1.13, .81, .42, .27, .045, glass, 4), -.34),
      part('rear-fender', 0, .51, -.7, .53, .09, .56, body, 2),
      part('headlight', 0, .84, .91, .25, .21, .08, lamp, 3),
      part('taillight', 0, .83, -.95, .22, .15, .07, tail, 3)
    ];
    for (const side of [-1, 1]) p.push(part(`exhaust-${side}`, side * .28, .58,
      -.47, .12, .13, .65, metal, 2));
    set('moto', { x: .7, y: 1.3, z: 2.2 }, p);
  }

  {
    const p = [
      cylinder('rear-hover-pod', 0, .22, -.66, .35, .14, .48, pod),
      cylinder('front-hover-pod', 0, .22, .66, .35, .14, .48, pod),
      part('rear-emitter', 0, .15, -.66, .27, .04, .35, energy, 2),
      part('front-emitter', 0, .15, .66, .27, .04, .35, energy, 2),
      part('lower-rail', 0, .33, 0, .11, .1, 1.34, metal, 1),
      tilted(part('down-tube', 0, .66, .2, .11, .11, .9, body, 1), .48),
      part('top-tube', 0, .88, -.08, .11, .1, .76, body, 1),
      tilted(part('seat-tube', 0, .65, -.29, .11, .63, .11, body, 1), -.18),
      tilted(part('rear-stay', 0, .57, -.48, .09, .55, .1, metal, 1), .54),
      part('seat', 0, 1.01, -.29, .37, .09, .28, paint('#24282d'), 2),
      tilted(part('fork', 0, .75, .63, .1, .84, .1, metal, 2), -.1),
      part('handlebar', 0, 1.18, .56, .65, .08, .09, metal, 3),
      cylinder('pedal-hub', 0, .5, -.2, .25, .09, .25, metal, 2),
      part('front-lamp', 0, .99, .7, .2, .12, .07, lamp, 3),
      part('rear-lamp', 0, .82, -.56, .16, .1, .07, tail, 3)
    ];
    set('bici', { x: .8, y: 1.25, z: 1.8 }, p);
  }
})(window.ISLA_MODEL_DATA.models);
