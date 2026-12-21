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
  const glass = paint('rgba(88,138,171,0.29)');
  const metal = paint('#46505a', '#39434d', '#68737d');
  const pod = paint('#202e39', '#18232d', '#344653');
  const energy = paint('#5be7ef', '#2bbecf', '#b4fbff');
  const lamp = paint('#fff4b1', '#e8d78e', '#fff9db');
  const tail = paint('#c82b35', '#9b1e29', '#ef555e');
  function set(type, bounds, parts, colliders) {
    if (models['vehicle:' + type]) return;
    const hoverHeight = type === 'bus' || type === 'truck' || type === 'platanera' ? .48 : .42;
    for (const piece of parts) piece.position.y += hoverHeight;
    models['vehicle:' + type] = {
      bounds: { ...bounds, y: bounds.y + hoverHeight }, parts, hoverHeight,
      colliders: colliders || [{ id: 'main', name: 'Carrocería',
        position: { x: 0, y: bounds.y / 2, z: 0 }, size: { ...bounds } }]
    };
  }
  const trim=paint('#455465','#263444','#63788a');
  const leather=paint('#825847','#603f34','#ad7960');
  // Paneles exteriores alrededor de un espacio libre para piernas y butacas.
  function cabin(p,width,back,front,floor,sill,dash,driverX){
    const center=(front+back)/2,depth=front-back,h=sill-floor;
    p.push(part('carpet',0,floor,center,width-.16,.04,depth-.1,pod),
      part('firewall',0,floor+h/2,front-.055,width,h,.11,body),
      part('rear-panel',0,floor+h/2,back+.055,width,h,.11,body),
      part('steering-column',driverX,sill-.035,dash,.085,.085,.27,metal),
      tilted(cylinder('steering',driverX,sill+.045,dash-.13,.29,.045,.29,pod),1.13),
      part('instruments',driverX,sill+.085,dash+.12,.22,.06,.045,energy));
    for(const side of [-1,1])p.push(
      part('side-panel-'+side,side*(width/2-.05),floor+h/2,center,.1,h,depth,body),
      part('armrest-'+side,side*(width/2-.13),sill-.14,center,.1,.07,depth*.65,trim));
  }
  function seat(p,id,x,z,floor,w,h,upholstery=leather){
    p.push(part('base-'+id,x,floor+h*.16,z+.16,w*.74,h*.32,.31,pod),
      part('cushion-'+id,x,floor+h*.35,z+.16,w,h*.16,.42,upholstery),
      tilted(part('seat-'+id,x,floor+h*.6,z,w,h*.56,.13,upholstery),-.1),
      part('headrest-'+id,x,floor+h*.935,z-.03,w*.68,h*.16,.15,upholstery));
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
      part('chassis', 0, .27, 0, w * .9, .24, l * .95, metal),
      part('body',0,.46,0,w,.14,l,body),
      part('nose',0,.74,1.28,w,.42,1.24,body),
      part('boot',0,.74,-1.49,w,.42,.82,body),
      wedge('hood', 0, .94, 1.27, w * .96, .22, 1.16, body, .58, 1),
      wedge('trunk', 0, .91, -1.43, w * .94, .15, .82, body, .18, 1),
      part('dashboard',0,.98,.53,1.35,.13,.28,metal),
      part('console',0,.72,0,.17,.34,.73,trim),

      part('roof', 0, 1.44, -.29, w * .75, .09, 1.36, body, 2),
      tilted(part('windshield', 0, 1.17, .71, w * .69, .4, .055, glass, 3), -.43),
      tilted(part('rear-window', 0, 1.17, -1.13, w * .65, .35, .055, glass, 3), .38),
      part('front-grille', 0, .58, l / 2 + .045, w * .5, .2, .055, metal, 3),
      part('front-bumper', 0, .31, l / 2 + .06, w * .92, .16, .13, metal, 2),
      part('rear-bumper', 0, .31, -l / 2 - .06, w * .92, .16, .13, metal, 2),
      part('front-license', 0, .31, l / 2 + .14, .34, .1, .035, paint('#e9edf2'), 4),
      part('rear-license', 0, .31, -l / 2 - .14, .34, .1, .035, paint('#e9edf2'), 4)
    ];
    cabin(p,w,-1.08,.66,.53,.95,.29,.34);
    for (const side of [-1, 1]) {
      seat(p,'front-'+side,side*.34,-.14,.53,.48,.72);
      seat(p,'rear-'+side,side*.34,-.9,.53,.55,.66,trim);
      p.push(
        tilted(part('a-post-'+side,side*.65,1.17,.58,.08,.56,.09,body),-.55),
        tilted(part('rear-post-'+side,side*.65,1.17,-1.06,.1,.54,.16,body),.34));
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
    // Variantes con la misma posición del conductor y los mismos anclajes de levitación.
    // set eleva las piezas, por eso se clonan antes de registrar el modelo base.
    function variant(id,height,omit,extras){
      const parts=p.filter(piece=>!omit.test(piece.id)).map(piece=>({
        ...piece,position:{...piece.position},size:{...piece.size}
      }));
      set(id,{x:w,y:height,z:l},parts.concat(extras));
    }
    const ivory=paint('#fff1cf'),chrome=paint('#dbeafe','#97a9bf','#f8fafc');
    const sides=make=>[-1,1].flatMap(make);
    variant('brisa',1.45,/^(roof|rear-window|rear-post|b-pillar|.*side-window)/,[
      part('folded-top',0,1.04,-1.32,1.47,.16,.32,pod),
      ...sides(i=>[part('roll-hoop-'+i,i*.35,1.21,-.51,.43,.12,.11,chrome),
        part('belt-'+i,i*.85,.89,0,.04,.08,3.5,ivory)])
    ]);
    variant('trueno',1.52,/^front-grille/,[
      part('intake',0,.62,1.93,1.23,.31,.07,pod),
      part('wing',0,1.29,-1.72,1.78,.08,.34,pod),
      part('splitter',0,.22,1.91,1.76,.07,.24,pod),
      ...sides(i=>[part('wing-post-'+i,i*.55,1.12,-1.72,.08,.31,.14,metal),
        part('roof-stripe-'+i,i*.16,1.495,-.29,.16,.02,1.36,ivory),
        tilted(part('race-stripe-'+i,i*.16,1.08,1.29,.16,.04,1.07,ivory),.11)])
    ]);
    variant('sierra',1.86,/^roof/,[
      part('canopy',0,1.49,-.35,1.51,.14,1.57,body),
      part('roof-basket',0,1.59,-.36,1.35,.09,1.29,metal),
      part('field-case',0,1.74,-.54,1.14,.22,.76,paint('#ac8144')),
      part('bull-bar',0,.74,2,1.48,.1,.1,metal),
      ...sides(i=>[part('guard-'+i,i*.48,.56,2,.09,.57,.1,metal),
        part('spot-'+i,i*.5,1.64,.38,.23,.19,.15,lamp)])
    ]);
    variant('coral',1.59,/^(roof|rear-window|trunk)/,[
      part('long-roof',0,1.51,-.63,1.45,.15,2.08,ivory),
      part('hatch-glass',0,1.2,-1.72,1.33,.49,.06,glass),
      part('hatch-lip',0,.98,-1.76,1.52,.1,.21,body),
      ...sides(i=>[part('cargo-glass-'+i,i*.69,1.21,-1.39,.06,.48,.55,glass),
        part('hatch-post-'+i,i*.69,1.21,-1.68,.1,.5,.12,ivory)])
    ]);
    variant('lucero',1.52,/^(roof|front-grille|headlamp)/,[
      part('vinyl-roof',0,1.44,-.29,1.36,.13,1.46,ivory),
      part('chrome-grille',0,.69,1.93,.9,.38,.09,chrome),
      ...Array.from({length:7},(_,i)=>part('slot-'+i,(i-3)*.12,.69,1.98,.045,.32,.02,pod)),
      ...sides(i=>[wedge('fin-'+i,i*.78,1,-1.46,.14,.46,.85,body,.9),
        part('chrome-line-'+i,i*.86,.73,0,.04,.055,3.74,chrome),
        part('lamp-frame-'+i,i*.65,.73,1.93,.34,.31,.09,chrome),
        part('classic-light-'+i,i*.65,.73,1.99,.25,.23,.07,lamp)])
    ]);
    set('car', { x: w, y: 1.5, z: l }, p);
  }

  {
    const w = 2.1, l = 6, p = [
      part('chassis', 0, .33, 0, w * .88, .24, l * .94, metal),
      part('cargo-bed', 0, 1.12, -1.22, w, 1.25, 3.55, body),
      part('cargo-roof', 0, 1.83, -1.22, w * .94, .12, 3.42, body, 1),
      part('cab',0,.68,1.66,w*.96,.46,2.5,body),
      part('cab-back',0,1.71,.61,1.94,.66,.15,body),
      part('dashboard',0,1.46,2.57,1.88,.16,.37,metal),
      part('cab-roof', 0, 2.11, 1.62, w * .92, .16, 2.27, body, 2),
      tilted(part('windshield', 0, 1.73, 2.83, w * .7, .63, .065, glass, 3), -.27),
      part('grille', 0, .9, l / 2 + .04, w * .48, .33, .07, metal, 3),
      part('front-bumper', 0, .35, l / 2 + .07, w * .9, .2, .13, metal, 2),
      part('rear-bumper', 0, .35, -l / 2 - .07, w * .9, .2, .13, metal, 2),
      part('cargo-door', 0, 1.13, -l / 2 - .04, w * .86, 1.13, .06, metal, 3),
      part('cargo-door-center', 0, 1.13, -l / 2 - .09, .045, 1.13, .04, pod, 4),
      part('roof-vent', 0, 1.97, -1.32, .63, .12, .73, metal, 2)
    ];
    cabin(p,w*.96,.41,2.91,.91,1.41,2.32,.44);
    for (const side of [-1, 1]) {
      seat(p,'cab-'+side,side*.44,1.69,.91,.61,.88);
      p.push(part('cab-rear-post-'+side,side*.94,1.72,.85,.13,.63,.5,body),
        tilted(part('post-'+side,side*.88,1.73,2.75,.13,.71,.15,body),-.27));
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
    // Guagua platanera: cabina abierta estilo vehículo del juego + cama trasera con barandas, víveres y megáfono.
    const w = 1.9, l = 4.5;
    const wood = paint('#9a5b25', '#7c471b', '#b87436');
    const woodDark = paint('#6b3e19', '#522e12', '#824d20');
    const crateWood = paint('#b68145', '#966632', '#cfa063');
    const plantainDark = paint('#4d7c0f', '#3f6212', '#65a30d');
    const plantainGreen = paint('#65a30d', '#4d7c0f', '#84cc16');
    const plantainLight = paint('#84cc16', '#65a30d', '#a3e635');
    const bananaYellow = paint('#facc15', '#eab308', '#fde047');
    const bananaGold = paint('#eab308', '#ca8a04', '#facc15');
    const sackBurlap = paint('#c8a97e', '#a8895e', '#dcc19b');
    const yucaBrown = paint('#854d0e', '#713f12', '#a16207');
    const batataTone = paint('#a24b3d', '#85392d', '#bf6353');
    const avocadoGreen = paint('#166534', '#14532d', '#15803d');
    const auyamaOrange = paint('#ea580c', '#c2410c', '#f97316');
    const speakerWhite = paint('#e2e8f0', '#cbd5e1', '#f8fafc');
    const p = [
      part('chassis', 0, .31, 0, w * .88, .22, l * .94, metal),
      // Cabina frontal (z: 0.40 .. 2.24)
      part('cab', 0, .64, 1.32, w * .96, .44, 1.84, body),
      part('cab-back', 0, 1.63, .48, w * .92, .62, .14, body),
      part('cab-rear-window', 0, 1.66, .42, w * .62, .34, .05, glass, 3),
      part('dashboard', 0, 1.39, 1.98, w * .88, .15, .32, metal),
      part('cab-roof', 0, 2.02, 1.30, w * .92, .14, 1.74, body, 2),
      tilted(part('windshield', 0, 1.66, 2.18, w * .72, .58, .06, glass, 3), -.27),
      part('grille', 0, .86, l / 2 + .04, w * .48, .30, .065, metal, 3),
      part('front-bumper', 0, .34, l / 2 + .065, w * .92, .18, .12, metal, 2),
      part('rear-bumper', 0, .34, -l / 2 - .065, w * .92, .18, .12, metal, 2),
      part('front-license', 0, .34, l / 2 + .135, .34, .1, .035, paint('#e9edf2'), 4),
      part('rear-license', 0, .34, -l / 2 - .135, .34, .1, .035, paint('#e9edf2'), 4),
      // Megáfono / bocina en el techo de la cabina
      part('speaker-mount', 0, 2.13, 1.48, .14, .09, .18, metal, 3),
      part('speaker-body', 0, 2.24, 1.50, .22, .16, .28, speakerWhite, 3),
      part('speaker-horn', 0, 2.27, 1.70, .32, .24, .16, paint('#f8fafc', '#cbd5e1', '#ffffff'), 4),
      part('speaker-cone', 0, 2.27, 1.79, .24, .17, .03, pod, 5),
      // Cama trasera abierta para los víveres (z: -2.25 .. 0.37)
      part('bed-deck', 0, .58, -.94, w, .32, 2.62, body),
      part('bed-floor', 0, .76, -.94, w - .12, .06, 2.50, woodDark, 1),
      part('bed-tailgate', 0, .96, -l / 2 + .04, w, .38, .08, body, 1),
      part('bed-rear-rail', 0, 1.32, -l / 2 + .04, w - .08, .09, .07, wood, 2),
      // Huacales / cajas traseras
      part('crate-left', -.46, .98, -1.68, .74, .38, .66, crateWood, 2),
      part('crate-right', .44, .98, -1.68, .74, .38, .66, crateWood, 2),
      // Víveres: plátanos verdes (racimos)
      part('viveres-platanos-base', -.38, 1.06, -.52, .82, .54, 1.34, plantainDark, 2),
      tilted(cylinder('viveres-platanos-1', -.48, 1.42, -.28, .44, .68, .44, plantainGreen, 3), .32),
      tilted(cylinder('viveres-platanos-2', -.12, 1.46, -.58, .46, .72, .46, plantainLight, 3), -.25),
      tilted(cylinder('viveres-platanos-3', -.50, 1.38, -.92, .42, .62, .42, plantainGreen, 3), .22),
      // Víveres: guineos maduros
      part('viveres-guineos-base', .44, 1.04, -.32, .74, .50, .94, bananaGold, 2),
      tilted(cylinder('viveres-guineos-1', .42, 1.38, -.20, .38, .58, .38, bananaYellow, 3), -.28),
      tilted(cylinder('viveres-guineos-2', .50, 1.34, -.64, .36, .54, .36, bananaGold, 3), .24),
      // Víveres: sacos de yuca, batata, aguacates y auyama
      part('viveres-saco-yuca', .42, 1.06, -1.04, .72, .54, .56, sackBurlap, 2),
      part('viveres-yuca-pile', .44, 1.36, -1.04, .58, .22, .44, yucaBrown, 3),
      part('viveres-batata', -.46, 1.26, -1.68, .62, .26, .54, batataTone, 3),
      part('viveres-aguacates', .44, 1.24, -1.68, .62, .24, .52, avocadoGreen, 3),
      cylinder('viveres-auyama', .02, 1.28, -1.36, .42, .34, .42, auyamaOrange, 3)
    ];
    cabin(p, w * .96, .40, 2.24, .86, 1.34, 1.72, .40);
    for (const side of [-1, 1]) {
      seat(p, 'cab-' + side, side * .40, 1.24, .86, .54, .82);
      p.push(
        part('cab-rear-post-' + side, side * (w * .45), 1.64, .64, .12, .58, .38, body),
        tilted(part('post-' + side, side * (w * .43), 1.66, 2.12, .12, .66, .14, body), -.27),
        part(`cab-window-${side}`, side * (w * .48 + .022), 1.65, 1.34, .05, .44, .98, glass, 3),
        part(`cab-door-seam-${side}`, side * (w / 2 + .032), 1.06, 1.06, .03, .92, .035, metal, 4),
        part(`cab-handle-${side}`, side * (w / 2 + .048), 1.26, 1.28, .038, .05, .17, metal, 4),
        part(`mirror-${side}`, side * (w / 2 + .14), 1.62, 1.88, .20, .25, .18, metal, 3),
        // Paredes bajas y barandas de madera en los laterales de la cama
        part(`bed-wall-${side}`, side * (w / 2 - .04), .96, -.94, .08, .38, 2.58, body, 1),
        part(`bed-rail-low-${side}`, side * (w / 2 - .04), 1.30, -.94, .07, .09, 2.54, wood, 2),
        part(`bed-rail-top-${side}`, side * (w / 2 - .04), 1.54, -.94, .07, .09, 2.54, wood, 2)
      );
      for (let i = 0; i < 3; i++) {
        p.push(part(`bed-post-${side}-${i}`, side * (w / 2 - .04), 1.38, -2.12 + i * 1.18, .08, .52, .08, woodDark, 2));
      }
    }
    hoverModules(p, w, l, .38, .18); lights(p, w, l, .7, .64);
    set('platanera', { x: w, y: 2.38, z: l }, p);
  }

  {
    const w = 2.3, l = 7, p = [
      part('underbody', 0, .24, 0, w * .83, .16, l * .92, metal),
      part('body',0,.65,0,w,.66,l,body),
      part('dashboard',0,1.62,3.27,1.9,.2,.32,metal),
      part('ceiling',0,2.59,0,w,.23,l,body),
      part('roof', 0, 2.77, 0, w * .95, .13, l * .94, body, 1),
      tilted(part('windshield', 0, 2.04, l / 2 + .04, w * .78, .85, .07, glass, 3), -.09),
      part('rear-window', 0, 2.07, -l / 2 - .04, w * .7, .7, .07, glass, 3),
      part('destination', 0, 2.65, l / 2 + .05, w * .58, .22, .065, paint('#102a3a', '#102a3a', '#39b9c9'), 4),
      part('front-grille', 0, .84, l / 2 + .06, w * .53, .22, .07, metal, 3),
      part('front-bumper', 0, .43, l / 2 + .08, w * .92, .19, .14, metal, 2),
      part('rear-bumper', 0, .43, -l / 2 - .08, w * .92, .19, .14, metal, 2),
      part('roof-ac', 0, 2.9, -.93, w * .52, .18, 1.34, metal, 2)
    ];
    cabin(p,w,-3.5,3.5,.98,1.62,3.02,.46);
    for (const side of [-1, 1]) {
      for(let i=0;i<6;i++){
        const z=-2.92+i*1.05;
        seat(p,side+'-'+i,side*.52,z,.98,.68,1.09,i===5?leather:trim);
        p.push(part('post-'+side+'-'+i,side*1.1,2.16,-3.21+i*1.12,.1,1.1,.16,body));
      }
      p.push(part('front-post-'+side,side*1.06,2.16,3.34,.16,1.1,.16,body),
        part('driver-window-'+side,side*1.14,2.07,2.84,.06,.8,.85,glass));
      for (let i = 0; i < 5; i++) p.push(part(`window-${side}-${i}`, side * (w / 2 + .035),
        2.07, -2.65 + i * 1.12, .07, .72, .9, glass, 3));
      p.push(part(`route-stripe-${side}`, side * (w / 2 + .028), 1.42,
        -.28, .038, .11, l * .84, paint('#39b9c9'), 2));
      p.push(part(`lower-skirt-${side}`, side * (w / 2 + .035), .53,
        0, .05, .23, l * .79, pod, 2));
      p.push(part(`door-${side}`, side * (w / 2 + .052), .91, 1.65,
        .065, 1.14, .83, paint('#d5a929', '#b9871f', '#ebc957'), 3));
      p.push(part(`door-glass-${side}`, side * (w / 2 + .092), 1.2, 1.65,
        .04, .48, .64, glass, 4));
      p.push(part(`door-seam-${side}`, side * (w / 2 + .115), .91, 1.65,
        .022, 1.14, .035, metal, 5));
    }
    hoverModules(p, w, l, .45, .21); lights(p, w, l, .69, .68);
    set('bus', { x: w, y: 2.85, z: l }, p);
  }

  for(const type of ['bici','moto']){
    const heavy=type==='moto', w=heavy?.62:.36, l=heavy?2.2:1.8;
    const p=[
      part('battery',0,.19,0,w,.18,l*.68,body),
      part('foot-deck',0,.31,0,w,.07,l*.73,pod),
      tilted(part('stem',0,.69,.53,heavy?.16:.08,.83,.1,metal),-.24),
      part('handlebar',0,1.06,.43,.74,.07,.08,metal),
      part('console',0,1.07,.42,.24,.12,.15,body),
      part('headlamp',0,1.07,.51,.18,.07,.05,lamp),
      part('tail',0,.26,-l*.49,w*.64,.08,.06,tail)
    ];
    if(heavy){
      const hot=paint('#ff922b','#ef632f','#ffd79a');
      p.push(tilted(part('front-shield',0,.67,.69,.61,.76,.26,body),-.24),
        tilted(part('visor',0,1.13,.61,.51,.32,.06,glass),-.32),
        part('engine-block',0,.46,-.78,.58,.39,.5,metal),
        wedge('engine-cowl',0,.68,-.8,.6,.17,.49,body,.48),
        part('brake-strip',0,.64,-1.055,.46,.07,.04,tail));
      for(const side of [-1,1]){
        p.push(tilted(cylinder('exhaust-'+side,side*.31,.34,-.84,.17,.52,.17,pod),Math.PI/2),
          tilted(cylinder('nozzle-'+side,side*.31,.34,-1.1,.125,.035,.125,hot),Math.PI/2),
          part('running-light-'+side,side*.2,.89,.82,.12,.09,.065,lamp));
        for(let i=0;i<4;i++)p.push(part('fin-'+side+'-'+i,side*.31,.46+i*.048,-.78,.09,.023,.39,trim));
      }
    }
    for(const side of [-1,1])p.push(
      cylinder('hover-pod-'+side,0,.18,side*l*.37,w,.22,l*.26,pod),
      part('grip-'+side,side*.31,1.06,.43,.16,.095,.1,pod),
      part('emitter-'+side,side*w*.5,.2,0,.035,.06,l*.64,heavy?paint('#ff922b'):energy));
    set(type,{x:.8,y:1.43,z:l},p);
  }
})(window.ISLA_MODEL_DATA.models);
