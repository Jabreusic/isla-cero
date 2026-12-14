// Fase 5: mobiliario visible en plazas y fachadas abiertas.
(function (models) {
  const part = (id, x, y, z, w, h, d, front, side = front, top = side) => ({
    id, name: id, position: { x, y, z }, size: { x: w, y: h, z: d },
    faces: { front, back: side, left: side, right: side, top, bottom: side }
  });

  models['furniture:bench_park'] ||= {
    bounds: { x: 1.8, y: .55, z: .65 },
    parts: [
      part('left-leg', -.7, .15, .12, .12, .3, .34, '#475569', '#334155'),
      part('right-leg', .7, .15, .12, .12, .3, .34, '#475569', '#334155'),
      ...[-.1, .07, .24].map((z, i) =>
        part(`seat-slat-${i}`, 0, .32, z, 1.8, .055, .14, '#92400e', '#78350f', '#b45309')),
      part('back-frame-left', -.72, .4, -.26, .09, .3, .1, '#475569'),
      part('back-frame-right', .72, .4, -.26, .09, .3, .1, '#475569'),
      part('back-slat-low', 0, .41, -.26, 1.78, .075, .08, '#92400e', '#78350f'),
      part('back-slat-high', 0, .51, -.26, 1.78, .075, .08, '#92400e', '#78350f'),
      part('left-arm', -.78, .45, .04, .09, .07, .47, '#475569'),
      part('right-arm', .78, .45, .04, .09, .07, .47, '#475569')
    ],
    colliders: [{ id: 'main', name: 'Banca de plaza', position: { x: 0, y: .275, z: 0 },
      size: { x: 1.8, y: .55, z: .65 } }]
  };

  models['furniture:storage-shelf'] ||= {
    bounds: { x: 1.2, y: 1.75, z: .45 },
    parts: [
      ...[-.55, .55].map((x, i) =>
        part(`upright-${i}`, x, .875, 0, .08, 1.75, .44, '#78350f', '#5b2d0b')),
      ...[.09, .6, 1.1, 1.64].map((y, i) =>
        part(`shelf-${i}`, 0, y, 0, 1.18, .09, .45, '#92400e', '#78350f', '#b45309')),
      part('back-brace', 0, .87, -.21, 1.12, .12, .035, '#5b2d0b'),
      part('box-left', -.31, .26, .02, .33, .24, .28, '#d4a373', '#a47148'),
      part('box-right', .32, .27, .01, .33, .26, .28, '#c68a55', '#9a6439'),
      part('books', -.27, .75, .015, .34, .19, .26, '#1d4ed8', '#1e40af'),
      part('jar', .33, 1.27, .01, .17, .27, .17, '#38bdf8', '#0284c7', '#bae6fd')
    ],
    colliders: [{ id: 'main', name: 'Estantería', position: { x: 0, y: .875, z: 0 },
      size: { x: 1.2, y: 1.75, z: .45 } }]
  };
})(window.ISLA_MODEL_DATA.models);
