// ISLA CERO — 78: Vida Callejera Dominicana: Coros de Bebida, Botellas Tiradas, Alcoholismo y 64 Extraños y Locos
var DOMINICAN_LIFE = (function () {
  // 64 encuentros únicos tipo "Extraños y Locos" repartidos por los 12 distritos de Isla Cero
  const STRANGERS_RAW = [
    ['el_tigueron_grabul', 'El Tiguerón del Grabul', 'barrio', -18, -14, '#dc2626', '¡Klk! ¿Tú aguantas un trago de Ron Grabul seco sin hacer mueca?', 'Apuesta $15 a que no aguantas el Ron Grabul puro.', 'drink_bet', 15, 'trago_grabul'],
    ['filosofo_esquina', 'El Filósofo de la Esquina', 'barrio', -8, 12, '#0284c7', '¡Dime to! La vida es como una Gobernador: si se calienta, se daña.', 'Te ofrece sabiduría callejera por una fría.', 'wisdom', 10, 'cerveza_gobernador'],
    ['motoconcho_loco', 'Chicho "No Es Loco"', 'barrio', 6, -10, '#f59e0b', '¡Él no es loco pa\' chocarme! Yo cruzo mirando pal cielo.', 'Quiere probarte un atajo en motoconcho por $12.', 'gamble', 12, ''],
    ['dona_chisme_5g', 'Doña Chisme 5G', 'barrio', -22, 16, '#ec4899', '¡Klk mi hijo! Te cuento el último chisme del Consorcio por un cafecito.', 'Sabe secretos de todo Barrio Sur.', 'info', 8, 'cafe_taza'],
    ['cadenas_24k', 'El Rey del Oro 24K', 'barrio', 14, 18, '#eab308', '¡Dime to! Cadena bañada en oro fino, solo $18, garantizada hasta que sudes.', 'Vende prendas sospechosamente baratas.', 'scam_or_luck', 18, ''],
    ['loco_megafono', 'Profeta del Megáfono', 'ciudad', -14, -56, '#7c3aed', '¡Ya se fue la maldita luz y vendrá el gran apagón eterno!', 'Reparte volantes contra el Consorcio Cero.', 'rep', 0, ''],
    ['campeon_domino', 'Papo Tranca-Doble', 'barrio', 11, -30, '#10b981', '¡Klk! Nadie me ha trancado una mano en 14 años. Pon $20 ahí.', 'Reto rápido de dominó callejero.', 'gamble', 20, ''],
    ['coleccionista_botellas', 'Tío Botella', 'puerto', 52, 14, '#16a34a', '¡Coñaso, no botes esas botellas de Gobernador y Grabul! Te las compro.', 'Compra botellas tiradas y reciclables.', 'bottles', 4, ''],
    ['predicador_malecon', 'Hermano Brisa', 'playa', 88, -68, '#38bdf8', '¡Dime to! El Mar Caribe limpia las penas y el calor del diablo.', 'Te ofrece una bendición y agua fresca.', 'heal', 0, 'agua'],
    ['chipeador_clandestino', 'DJ Bajo-Roto', 'barrio', 22, 26, '#9333ea', '¡Y qué maldita bulla del diablo e\'! Si no tiembla el vidrio, no sirve.', 'Te pide opinión sobre su nuevo bajo.', 'rep', 0, ''],
    ['brujo_patio', 'Papá Candelo', 'valle_verde', -66, -54, '#b45309', '¡Klk! Te hago un despojo pa\' quitar la salación y los apagones ($15).', 'Ritual callejero de buena suerte.', 'luck', 15, ''],
    ['turista_perdido', 'Mike el Perdido', 'playa', 62, -82, '#06b6d4', 'Excuse me, amigo! ¿Dónde está el resort? Me perdí buscando coco.', 'Paga $22 si le indicas bien el camino.', 'guide', 22, ''],
    ['mecanico_volador', 'Ingeñero Tuerca', 'puerto', 64, -12, '#ea580c', '¡Coñaso! Inventé un emisor de levitación con una licuadora vieja.', 'Te regala un consejo técnico (+energía/rep).', 'rep', 0, ''],
    ['poeta_semaforo', 'Verso del Cruce', 'ciudad', 4, -74, '#f43f5e', '¡Él no es loco pa\' meterse en rojo, mientras recito mi verso!', 'Recita poesía dominicana en el semáforo.', 'info', 5, ''],
    ['repartidor_sin_frenos', 'Flash de Barrio Sur', 'barrio', -4, -22, '#ef4444', '¡Quítate del medio que no tengo freno y llevo dos frías calientes!', 'Te deja propina si lo ayudas a cuadrar la caja.', 'guide', 16, ''],
    ['tigre_frio_frio', 'El Rey del Frío-Frío', 'ciudad', -24, -66, '#0ea5e9', '¡Frío-frío de chinola, frambuesa y limón pa\' este calorón del diablo!', 'Vende raspao helado que quita el calor ($4).', 'heal', 4, 'agua'],
    ['senora_empanadas', 'Doña Mela Secreta', 'ensanche_sur', -16, 62, '#d97706', '¡Dime to! Empanadas de queso que estiran dos metros, recién salidas.', 'Te vende combo secreto de empanadas ($6).', 'food', 6, 'empanada'],
    ['ex_consorcio', 'El Técnico Fugitivo', 'ciudad', 18, -94, '#475569', '¡Ya se fue la maldita luz porque ellos mismos apagan el switch!', 'Suelta datos turbios sobre el Consorcio.', 'info', 0, ''],
    ['caza_gallos', 'Compai Espuela', 'valle_verde', -82, -72, '#dc2626', '¡Coñaso, se me soltó el gallo giro y anda picoteando gente!', 'Te paga $18 por ayudarlo a espantar/buscar.', 'guide', 18, ''],
    ['dj_sin_bocina', 'MC A Capella', 'ensanche_sur', 14, 58, '#a855f7', '¡Klk! Se me quemó la planta en el apagón pero el dembow sigue a boca.', 'Te anima a hacer coro un minuto.', 'rep', 0, ''],
    ['barbero_callejero', 'Tijera Express', 'barrio', -28, 22, '#0284c7', '¡Dime to! Un cerquillo en la acera en 3 minutos por $6.', 'Corte callejero relámpago.', 'groom', 6, ''],
    ['pescador_tiburon', 'Capitán Marea', 'bahia_norte', 74, -144, '#0d9488', '¡Diablo! Ayer vi un tiburón que parecía una guagua voladora.', 'Te regala pescado fresco si escuchas su cuento.', 'food', 0, 'pescado'],
    ['vendedor_aguacates', 'El Aguacatero', 'lomas_oeste', -72, 16, '#65a30d', '¡Aguacate mantequilla, maduro pa\' hoy mismo con mangú!', 'Vende víveres criollos baratos ($5).', 'food', 5, 'mangu'],
    ['loco_loteria', 'Soñador del 47', 'barrio', 14, -22, '#facc15', '¡Klk! Soñé con una culebra en un poste: juega el 47 que sale hoy.', 'Te vende un número "seguro" por $10.', 'gamble', 10, ''],
    ['bailador_247', 'El Dembowsero Eterno', 'playa', 76, -54, '#e11d48', '¡Dime to! Llevo 18 horas bailando sin soltar mi Gobernador.', 'Te invita a bailar un rato (+ocio).', 'fun', 0, ''],
    ['borracho_poeta', 'Tío Grabul', 'barrio', 24, 24, '#9a3412', '¡Coñaso! Un trago de Ron Grabul y hasta el apagón se ve romántico.', 'Te brinda un trago de Ron Grabul gratis.', 'drink_free', 0, 'trago_grabul'],
    ['mimo_parque', 'El Mimo del Centro', 'ciudad', -26, -64, '#1e293b', '*(Hace señas de que pisaste una mielda y se ríe sin hablar)*', 'Mimo callejero que pide $5 de propina.', 'fun', 5, ''],
    ['vendedora_flores', 'Rosa Cayena', 'ciudad', -18, -72, '#f43f5e', '¡Flores frescas de Valle Verde pa\' conquistar a tu jeva!', 'Vende flores que suben tu encanto social ($6).', 'rep', 6, ''],
    ['patinador_loco', 'Yoni Turbo', 'ciudad', 8, -48, '#38bdf8', '¡Él no es loco pa\' meterse conmigo en patineta eléctrica!', 'Carrera relámpago de reflejos por $15.', 'gamble', 15, ''],
    ['abuelo_radio', 'Don Cholo AM', 'barrio', -12, 28, '#78716c', '¡Klk muchacho! En mis tiempos la luz no se iba tanto, coñaso.', 'Te cuenta historia vieja de Isla Cero.', 'info', 0, ''],
    ['vendedor_agua_coco', 'El Machetero Feliz', 'playa', 84, -88, '#16a34a', '¡Agua de coco fría que revive muertos en este calorón!', 'Coco recién cortado ($5).', 'food', 5, 'coco'],
    ['gato_loco_lady', 'Doña Michi', 'barrio', -30, 8, '#fb923c', '¡Dime to! Tengo 14 gatos y todos se llaman igual: Tigre.', 'Te regala $12 si acaricias a sus callejeros.', 'guide', 12, ''],
    ['influencer_barrio', 'El Vloguero Cero', 'ciudad', 12, -62, '#ec4899', '¡Klk mi gente, estamos en vivo! Di algo pa\' los seguidores.', 'Entrevista callejera (+reputación).', 'rep', 0, ''],
    ['vendedor_perfume', 'Aroma Pirata', 'centro_norte', -18, -134, '#8b5cf6', '¡Perfume original de París hecho aquí atrás en el patio, $9!', 'Perfume callejero (+higiene temporal).', 'groom', 9, ''],
    ['guardia_dormido', 'Cabo Pestaña', 'puerto', 80, -24, '#334155', '*(Ronca parado)* ¡Eh! ¡Yo no estaba durmiendo, estaba revisando el piso!', 'Te da un café para disimular.', 'heal', 0, 'cafe_taza'],
    ['maestro_sancocho', 'Chef Caldo', 'ensanche_sur', -24, 84, '#ea580c', '¡Coñaso, un sancocho a 35 grados es lo que da fuerza de verdad!', 'Plato caliente potente ($8).', 'food', 8, 'plato_criollo'],
    ['limpiabotas_vip', 'Brillo Express', 'ciudad', -10, -82, '#92400e', '¡Diablo, pisaste una mielda! Ven que te dejo esos tenis como nuevos ($5).', 'Limpia tu calzado y sube higiene (+25).', 'groom', 5, ''],
    ['vendedor_pilas', 'Don Inversor', 'lomas_oeste', -86, 12, '#0284c7', '¡Ya se fue la maldita luz! Tengo velones y pilas de contrabando.', 'Te da un dato útil de ahorro energético.', 'info', 0, ''],
    ['cantante_bachata', 'El Amargue', 'barrio', 18, -6, '#be123c', 'Ella me dejó por uno con inversor y planta... ¡Pasa el Ron Grabul!', 'Canta bachata de amargue con su guitarra.', 'drink_free', 0, 'cerveza_gobernador'],
    ['boxeador_retirado', 'Tyson del Muelle', 'puerto', 58, 28, '#991b1b', '¡Klk! Tírame un jab suave pa\' ver si tienes calle.', 'Entrenamiento rápido (+reputación).', 'rep', 0, ''],
    ['vendedor_yaniqueque', 'Maestro Harina', 'playa', 90, -52, '#f59e0b', '¡Yaniqueque crujiente más grande que un plato, $4!', 'Merienda costera ($4).', 'food', 4, 'fritura'],
    ['buscon_parqueo', 'El Parqueador Fantasma', 'ciudad', 26, -74, '#f97316', '¡Dale, dale, dale... ahí! ¡Él no es loco pa\' rayarte el carro! Dame $5.', 'Cuidador improvisado de parqueos.', 'rep', 5, ''],
    ['estafador_cripto', 'CeroCoin Bro', 'ciudad', -6, -96, '#06b6d4', '¡Dime to! Mete $25 en CeroCoin y mañana compras el Consorcio.', 'Inversión dudosa (puede duplicar o perder).', 'scam_or_luck', 25, ''],
    ['abuela_remedios', 'Doña Té de Limoncillo', 'mirador_oeste', -78, 72, '#10b981', '¡Muchacho, toma este té caliente que te quita cualquier gripe!', 'Remedio casero (+salud y energía).', 'heal', 4, ''],
    ['cazador_ofertas', 'El Tigre del Especial', 'centro_norte', 14, -148, '#eab308', '¡Klk! En el Puerto están botando botellas de Gobernador por pila.', 'Te pasa el dato de dónde hay dinero/botellas.', 'info', 0, ''],
    ['electricista_loco', 'Chispazo', 'parque_ind_sur', 66, 78, '#facc15', '¡Coñaso, a mí 220 voltios me hacen cosquillas!', 'Personaje excéntrico del parque industrial.', 'rep', 0, ''],
    ['paseador_chivos', 'El Pastor Urbano', 'lomas_oeste', -62, -16, '#84cc16', '¡Dime to! Mis chivos son más educados que medio barrio.', 'Pasea chivos por las colinas.', 'fun', 0, ''],
    ['vendedor_habichuelas', 'El Dulcero', 'barrio', -24, -26, '#b45309', '¡Habichuelas con dulce con galleticas de leche, $6!', 'Postre tradicional (+energía y hambre).', 'food', 6, 'mangu'],
    ['conspiranoico_isla', 'El Radioaficionado', 'mirador_oeste', -96, 88, '#6366f1', '¡Klk! Isla Cero no sale en los mapas por culpa del Consorcio.', 'Te comparte una teoría loca de la isla.', 'info', 0, ''],
    ['pintor_malecon', 'Brocha Caribeña', 'bahia_norte', 58, -158, '#ec4899', '¡Dime to! Te pinto un retrato en 10 segundos por $10.', 'Artista callejero del norte.', 'fun', 10, ''],
    ['vendedor_sombrillas', 'Don Paraguas', 'centro_norte', -10, -162, '#0ea5e9', '¡Cuando cae el aguacero todo el mundo me busca, coñaso!', 'Te da consejos de clima y ventas.', 'info', 0, ''],
    ['fanatico_beisbol', 'El Pelotero', 'ensanche_sur', 28, 76, '#dc2626', '¡Klk! Ese bateo se fue por encima de la Torre Consorcio!', 'Habla pelota mientras bebe Gobernador.', 'drink_free', 0, 'cerveza_gobernador'],
    ['coleccionista_vinilos', 'DJ Merengue', 'playa', 68, -96, '#d946ef', '¡Nada como un merengue viejo y una Gobernador bien fría!', 'Te pone a vibrar (+ocio y energía).', 'fun', 0, ''],
    ['vendedor_mabi', 'El Rey del Mabí', 'valle_verde', -98, -86, '#92400e', '¡Mabí de bejuco indio bien frío pa\' quitar el calor del diablo ($5)!', 'Bebida tradicional refrescante ($5).', 'heal', 5, 'refresco'],
    ['payaso_parque', 'Chispita de Isla Mágica', 'parque_magico', -86, -148, '#f43f5e', '¡Klk! ¿Un globo o un chiste malo? ¡Gratis hoy!', 'Anima a todos en Isla Mágica (+ocio).', 'fun', 0, ''],
    ['entrenador_playa', 'Músculo Costero', 'playa', 92, -74, '#f97316', '¡Dime to! 10 pechadas aquí en la arena y te doy $15.', 'Reto físico rápido (-12 energía, +$15).', 'guide', 15, ''],
    ['vendedor_lentes', 'Gafas 3000', 'parque_magico', -72, -162, '#1e293b', '¡Lentes oscuros pa\' que el sol no te ciegue ni el Consorcio te vea!', 'Accesorios callejeros con estilo.', 'rep', 8, ''],
    ['camionero_cuentero', 'Wilber el Filósofo', 'parque_ind_sur', 82, 62, '#475569', '¡Él no es loco pa\' meterse delante de mi camión lleno de bloques!', 'Te da propina por ayudarlo a revisar la carga.', 'guide', 18, ''],
    ['cantora_iglesia', 'Doña Aleluya', 'ensanche_sur', -32, 54, '#a855f7', '¡Suelta ese romo, muchacho, que el Ron Grabul no deja nada bueno!', 'Te sermonea con cariño (-antojo de alcohol).', 'sober', 0, ''],
    ['vendedor_chicharron', 'Chicharrón Caliente', 'lomas_oeste', -108, 22, '#b45309', '¡Chicharrón crujiente con yuca y limón, $7!', 'Comida callejera poderosa ($7).', 'food', 7, 'fritura'],
    ['corredor_apuestas', 'El Banquero Ambulante', 'puerto', 46, -6, '#059669', '¡Klk! Cara o cruz por $20, sin truco ni Consorcio.', 'Apuesta rápida 50/50.', 'gamble', 20, ''],
    ['vendedor_cafe_termo', 'Don Termo 24h', 'centro_norte', 26, -132, '#78350f', '¡Café colao bien negro pa\' quitar la resaca del Ron Grabul ($3)!', 'Café que baja borrachera y sube energía ($3).', 'sober', 3, 'cafe_taza'],
    ['fotografo_turistas', 'Click del Caribe', 'bahia_norte', 48, -132, '#0284c7', '¡Sonríe que pareces famoso! Toma $14 por la foto pal folleto.', 'Te paga $14 por posar para la postal.', 'guide', 14, ''],
    ['viejo_del_colmadon', 'Don Colmadón', 'barrio', -16, -24, '#16a34a', '¡Dime to! Aquí se bebe Gobernador desde que el agua venía en cubeta.', 'Leyenda del colmadón que te brinda una fría.', 'drink_free', 0, 'cerveza_gobernador']
  ];

  const STRANGERS = STRANGERS_RAW.map(function (r) {
    return {
      id: r[0], name: r[1], dist: r[2], x: r[3], z: r[4], color: r[5],
      quote: r[6], pitch: r[7], kind: r[8], amount: r[9], item: r[10]
    };
  });

  // 8 Coros de bebida permanentes distribuidos por toda la isla
  const CORO_SPOTS = [
    { id: 'coro_esquina', name: 'Coro del Colmadón (Barrio Sur)', dist: 'barrio', x: -16, z: -15, drink: 'cerveza_gobernador' },
    { id: 'coro_drink', name: 'Coro La Esquina Caliente', dist: 'barrio', x: 24, z: 33, drink: 'ron_grabul' },
    { id: 'coro_malecon', name: 'Coro del Malecón (Costa Dorada)', dist: 'playa', x: 87, z: -66, drink: 'cerveza_gobernador' },
    { id: 'coro_puerto', name: 'Coro de Estibadores (Puerto)', dist: 'puerto', x: 54, z: 16, drink: 'ron_grabul' },
    { id: 'coro_centro', name: 'Coro de la Plaza (Centro)', dist: 'ciudad', x: -24, z: -60, drink: 'cerveza_gobernador' },
    { id: 'coro_ensanche', name: 'Coro El Ensanche Sur', dist: 'ensanche_sur', x: -14, z: 66, drink: 'ron_grabul' },
    { id: 'coro_lomas', name: 'Coro del Mirador (Lomas)', dist: 'lomas_oeste', x: -74, z: 14, drink: 'cerveza_gobernador' },
    { id: 'coro_bahia', name: 'Coro Bahía Esmeralda', dist: 'bahia_norte', x: 64, z: -156, drink: 'cerveza_gobernador' }
  ];

  const CORO_SHOUTS = [
    '¡Fría la Gobernador, vestida de novia! 🍺',
    '¡Pasa el Ron Grabul que hoy se bebe! 🥃',
    '¡Klk, siéntate a darte un trago con el coro!',
    '¡Dime to! ¡Sirve otra ronda que el Consorcio no nos amarga!',
    '¡Coñaso, esa Gobernador está a punto de nieve!',
    '¡Salud mi pana! ¡Un trago de Grabul pa\' los nervios!'
  ];

  // Escenas icónicas dominicanas vivas en 3D por toda la isla
  const RD_SCENES = [
    {
      id: 'palo_luz_1', kind: 'pole_climber', name: 'Técnico Enganchao en Palo de Luz', dist: 'barrio',
      x: -7.5, z: -13.5, yOff: 4.5, color: '#f97316',
      shouts: ['¡Klk abajo, no muevan la escalera!', '¡Ya casi engancho esta fase, coñaso!', '¡Si me da un corrientazo avisen a Doña Rosa!', '¡Bájale dos a los gritos que me desconcentran!']
    },
    {
      id: 'palo_luz_2', kind: 'pole_climber', name: 'Electricista del Palo de Luz (Sur)', dist: 'ensanche_sur',
      x: -7.5, z: 54, yOff: 4.5, color: '#eab308',
      shouts: ['¡Pásame el alicate, manín!', '¡Esta fase está viva, cuidado abajo!', '¡Con esto se acaba el apagón aquí!']
    },
    {
      id: 'chichigua_1', kind: 'kites', name: 'Carajitos Volando Chichigua', dist: 'barrio',
      x: -25, z: 18, yOff: 0, color: '#ec4899', kiteColor: '#f43f5e',
      shouts: ['¡Dale hilo que subió bien alto! 🪁', '¡Cuidado con los cables de luz, muchacho!', '¡Le voy a cortar el hilo con navajita!', '¡Mira qué alto va esa chichigua!']
    },
    {
      id: 'chichigua_2', kind: 'kites', name: 'Coro de Chichiguas en Lomas', dist: 'lomas_oeste',
      x: -66, z: 20, yOff: 0, color: '#38bdf8', kiteColor: '#facc15',
      shouts: ['¡Suelta cola que viene brisa fuerte! 🪁', '¡Esta chichigua vuela más alto que el techo!', '¡Klk, vamos a echar un pique de chichiguas!']
    },
    {
      id: 'platanera_1', kind: 'platanera', name: 'Guagua Platanera de Víveres', dist: 'barrio',
      x: 32, z: 1.65, yOff: 0, color: '#16a34a',
      ax: 'x', dir: 1, min: -42, max: 52, speed: 2.3, yaw: Math.PI / 2,
      shouts: ['¡PLÁTANO, YUCA, YAUTÍA, GUINEO MADURO, AGUACATE! 🍌', '¡A 3 por 100 los plátanos barahoneros, doña!', '¡Dime to, llévese su mangú fresco!', '¡Aguacate mantequilla, guineo y batata!']
    },
    {
      id: 'platanera_2', kind: 'platanera', name: 'Platanera del Valle Verde', dist: 'valle_verde',
      x: -89.65, z: -56, yOff: 0, color: '#65a30d',
      ax: 'z', dir: 1, min: -92, max: 42, speed: 2.2, yaw: 0,
      shouts: ['¡VÍVERES FRESCOS DEL CAMPO: PLÁTANO, ÑAME Y YUCA! 🍌', '¡Llévese su cepa de plátano verde, vecino!']
    },
    {
      id: 'concho_danao_1', kind: 'broken_concho', name: 'Carro Concho Dañao (Barrio Sur)', dist: 'barrio',
      x: 1.65, z: 42, yOff: 0, color: '#eab308',
      ax: 'z', dir: -1, min: -85, max: 55, speed: 0, repaired: false, yaw: Math.PI,
      shouts: ['¡Coñaso, se calentó el radiador otra vez!', '¡Échenme una mano a empujar este carro concho!', '¡El pasaje sigue igual aunque empujemos!', '¡Él no es loco pa\' dejarme botado aquí!']
    },
    {
      id: 'concho_danao_2', kind: 'broken_concho', name: 'Carro Concho Dañao (Centro)', dist: 'ciudad',
      x: -1.65, z: -58, yOff: 0, color: '#dc2626',
      ax: 'z', dir: 1, min: -95, max: 45, speed: 0, repaired: false, yaw: 0,
      shouts: ['¡Coñaso, se partió la correa del motor!', '¡Bájense a empujar que ya prende en segunda!', '¡Agua pal radiador, mi hermano!']
    },
    {
      id: 'pelea_betas_1', kind: 'beta_fight', name: 'Pelea de Betas de la Esquina', dist: 'barrio',
      x: -17, z: 25, yOff: 0, color: '#0284c7',
      shouts: ['¡Dale al beta azul, que ese no corre! 🐟', '¡Voy $15 al rojo cola de corona!', '¡Klk, mete tu apuesta ahí, sin bulto!', '¡Ese beta tiene casta de campeón!']
    },
    {
      id: 'pelea_betas_2', kind: 'beta_fight', name: 'Pelea de Betas del Muelle', dist: 'puerto',
      x: 62, z: 12, yOff: 0, color: '#ef4444',
      shouts: ['¡Suelta el beta negro que ese muerde! 🐟', '¡Apuesta limpia, $10 al ganador!']
    },
    {
      id: 'coro_playa_1', kind: 'beach_coro', name: 'Coro en la Playa (Costa Dorada)', dist: 'playa',
      x: 92, z: -76, yOff: 0, color: '#0ea5e9',
      shouts: ['¡Esto sí es vida: brisa, playa y Gobernador fría! 🏖️🍺', '¡Pasa el pescado frito con tostones!', '¡Dime to, métete al agua que está rica!', '¡Sube la bocina que estamos en playa!']
    },
    {
      id: 'coro_playa_2', kind: 'beach_coro', name: 'Coro Playero Bahía Norte', dist: 'bahia_norte',
      x: 78, z: -148, yOff: 0, color: '#14b8a6',
      shouts: ['¡Neverita llena de hielo y Gobernador! 🏖️', '¡Klk, pásate por el coro del malecón!']
    },
    {
      id: 'domino_capicua', kind: 'domino', name: 'Mesa de Dominó Capicúa', dist: 'barrio',
      x: 10, z: -31, yOff: 0, color: '#10b981',
      shouts: ['¡CAPICÚA, COÑASO! 🁣', '¡Pasa con el doble seis, manín!', '¡Te la tranqué, paga la ronda de Gobernador!']
    },
    {
      id: 'lavadero_esquina', kind: 'carwash', name: 'Lavadero Callejero de la Esquina', dist: 'ensanche_sur',
      x: 8, z: 58, yOff: 0, color: '#38bdf8',
      shouts: ['¡Lavadito con cera y brillo de gomas por $12, klk! 🧽', '¡Te dejo esa nave nítida, patrón!']
    }
  ];

  const DRUNK_PLAYER_SHOUTS = [
    '¡Klk, el piso se está moviendo solo, coñaso!',
    '¡Dame otra Gobernador bien fría!',
    '¡Ese Ron Grabul pega como un camión sin freno!',
    '¡Dime to! ¡Yo estoy bien, no estoy borracho na\'!'
  ];

  const DRUNK_NPC_REACTIONS = [
    '¡Compadre, suelta ese Ron Grabul que vas haciendo eses!',
    '¡Diablo, qué bajo a romo tienes encima, bebe agua!',
    '¡Klk contigo! Te pasaste de Gobernador hoy.',
    '¡Coñaso, tómate un café negro antes de caerte!'
  ];

  let _tickAccum = 0;
  let _coroShoutCd = 0;
  let _drunkCd = 0;
  let _npcVehicleReactCd = 0;

  const PLATANERA_NPC_REACTIONS = [
    '¡Ey platanero, párame ahí que quiero 5 plátanos verdes!',
    '¡A cómo están los aguacates hoy, compadre?!',
    '¡Diablo, ese megáfono de la platanera despierta al barrio entero!',
    '¡Guárdame una mano de guineos maduros, manín!'
  ];
  const CONCHO_BROKEN_NPC_REACTIONS = [
    '¡Coñaso, otra vez ese carro concho dañado tapando el carril!',
    '¡Échenle agua al radiador que se va a fundir!',
    '¡Ayuden a empujar ese concho, mi gente!',
    '¡Ese chofer nunca le cambia la correa a esa lata!'
  ];
  const CONCHO_FIXED_NPC_REACTIONS = [
    '¡Qué bien, ya prendió ese carro concho!',
    '¡Dale suave que se te vuelve a calentar, compadre!',
    '¡Esa sí es solidaridad de barrio, klk!'
  ];

  function _rdSceneNpcPos(sc) {
    if (sc.kind === 'platanera') {
      // Vendedor siempre afuera al costado derecho/acera (nunca dentro del camión)
      return sc.ax === 'x'
        ? { x: sc.x, z: sc.z + 1.85 }
        : { x: sc.x + 1.85, z: sc.z };
    }
    if (sc.kind === 'broken_concho') {
      // Chofer siempre afuera junto al capó/costado (nunca dentro de la carrocería)
      return sc.ax === 'x'
        ? { x: sc.x + (sc.dir || 1) * 2.4, z: sc.z + 1.35 }
        : { x: sc.x + 1.55, z: sc.z + (sc.dir || 1) * 1.4 };
    }
    return { x: sc.x, z: sc.z };
  }

  function _rdVehicleDims(sc) {
    const isPlat = sc.kind === 'platanera';
    return { wd: isPlat ? 1.9 : 1.7, len: isPlat ? 4.5 : 3.8 };
  }

  function _rdVehicleHalfExtents(sc) {
    const d = _rdVehicleDims(sc);
    return sc.ax === 'x'
      ? { hw: d.len / 2, hd: d.wd / 2 }
      : { hw: d.wd / 2, hd: d.len / 2 };
  }

  function getTrafficObstacles() {
    const out = [];
    for (let i = 0; i < RD_SCENES.length; i++) {
      const sc = RD_SCENES[i];
      if (sc.kind !== 'platanera' && sc.kind !== 'broken_concho') continue;
      const d = _rdVehicleDims(sc);
      out.push({
        x: sc.x, z: sc.z,
        ax: sc.ax || 'z', dir: sc.dir || 1,
        wd: d.wd, len: d.len,
        v: sc.v || 0,
        t: sc.kind === 'platanera' ? 'truck' : 'car',
        rdSceneId: sc.id,
        st: (sc.v || 0) < 0.1 ? 'parked' : 'drive'
      });
    }
    return out;
  }

  function _rdVehicleBlockedGap(sc, nextX, nextZ) {
    const zx = sc.ax === 'z';
    const d = _rdVehicleDims(sc);
    const halfLen = d.len / 2, halfWd = d.wd / 2;
    let minGap = Infinity;
    let leaderV = Infinity;
    let overlaps = false;
    const checkOther = (ox, oz, ow, ol, ov, sameDir) => {
      if (!Number.isFinite(ox) || !Number.isFinite(oz)) return;
      const dx = ox - sc.x, dz = oz - sc.z;
      const along = (zx ? dz : dx) * (sc.dir || 1);
      const lat = Math.abs(zx ? dx : dz);
      // 1. Chequeo de distancia de seguridad al frente
      if (along > 0 && lat < halfWd + ow / 2 + 0.55) {
        const gap = along - halfLen - ol / 2;
        if (gap < minGap) {
          minGap = gap;
          leaderV = sameDir ? (ov || 0) : 0;
        }
      }
      // 2. Chequeo estricto de solapamiento en la siguiente posición
      const ndx = Math.abs(ox - nextX), ndz = Math.abs(oz - nextZ);
      const nxLim = (zx ? halfWd + ow / 2 : halfLen + ol / 2) + 0.18;
      const nzLim = (zx ? halfLen + ol / 2 : halfWd + ow / 2) + 0.18;
      if (ndx < nxLim && ndz < nzLim) overlaps = true;
    };
    // Otros vehículos de tráfico (TR)
    if (typeof TR !== 'undefined' && Array.isArray(TR)) {
      for (let i = 0; i < TR.length; i++) {
        const q = TR[i];
        if (!q || q.down || q.towed) continue;
        const qSame = q.ax === sc.ax;
        const qw = qSame ? (q.wd || 1.7) : (q.len || 3.8);
        const ql = qSame ? (q.len || 3.8) : (q.wd || 1.7);
        checkOther(q.x, q.z, qw, ql, q.v || 0, qSame && q.dir === sc.dir);
      }
    }
    // Vehículos estacionados / del jugador (VH)
    if (typeof VH !== 'undefined' && Array.isArray(VH)) {
      for (let i = 0; i < VH.length; i++) {
        const q = VH[i];
        if (!q || q.down) continue;
        const isRidingThis = typeof riding !== 'undefined' && riding === q && typeof pl !== 'undefined' && pl;
        const qx = isRidingThis ? pl.x : q.x;
        const qz = isRidingThis ? pl.z : q.z;
        const qw = q.t === 'car' ? 1.8 : 1.0;
        const ql = q.t === 'car' ? 3.8 : 2.0;
        checkOther(qx, qz, qw, ql, isRidingThis && typeof vel === 'number' ? Math.max(0, vel) : 0, false);
      }
    }
    // Otros vehículos RD
    for (let i = 0; i < RD_SCENES.length; i++) {
      const o = RD_SCENES[i];
      if (!o || o.id === sc.id || (o.kind !== 'platanera' && o.kind !== 'broken_concho')) continue;
      const od = _rdVehicleDims(o);
      const sameAx = o.ax === sc.ax;
      checkOther(o.x, o.z, sameAx ? od.wd : od.len, sameAx ? od.len : od.wd, o.v || 0, sameAx && o.dir === sc.dir);
    }
    // Peatones delante en el carril (jugador a pie, NP, AM, PD)
    const pedLists = [];
    if (typeof pl !== 'undefined' && pl && !(typeof riding !== 'undefined' && riding) && !(typeof upFloor !== 'undefined' && upFloor)) pedLists.push([pl]);
    if (typeof NP !== 'undefined' && Array.isArray(NP)) pedLists.push(NP);
    if (typeof AM !== 'undefined' && Array.isArray(AM)) pedLists.push(AM);
    if (typeof PD !== 'undefined' && Array.isArray(PD)) pedLists.push(PD);
    for (let l = 0; l < pedLists.length; l++) {
      const arr = pedLists[l];
      for (let j = 0; j < arr.length; j++) {
        const p = arr[j];
        if (!p || p.gone || p.vis === 0 || p._rdSceneId === sc.id) continue;
        const px = p.px !== undefined ? p.px : p.x;
        const pz = p.pz !== undefined ? p.pz : p.z;
        if (!Number.isFinite(px) || !Number.isFinite(pz)) continue;
        const along = (zx ? pz - sc.z : px - sc.x) * (sc.dir || 1);
        const lat = Math.abs(zx ? px - sc.x : pz - sc.z);
        if (along > 0 && lat < halfWd + 0.65) {
          const gap = along - halfLen - 0.35;
          if (gap < minGap) { minGap = gap; leaderV = 0; }
        }
      }
    }
    // Semáforos e intersecciones (ICS / tlPhase)
    const laneC = zx ? (Math.abs(sc.x) < 10 ? 0 : Math.round(sc.x / 4) * 4) : (Math.abs(sc.z) < 10 ? 0 : Math.round(sc.z / 4) * 4);
    const pos = zx ? sc.z : sc.x;
    const crossings = zx ? [-152, -76, 0, 84] : [-88, 0, 76];
    let signalGap = Infinity;
    for (let i = 0; i < crossings.length; i++) {
      const ic = crossings[i];
      const stopGap = (ic - pos) * (sc.dir || 1) - halfLen - 4.4;
      if (stopGap < -0.2 || stopGap > 14) continue;
      const ix = zx ? laneC : ic, iz = zx ? ic : laneC;
      const hasSignal = typeof ICS !== 'undefined' && Array.isArray(ICS) && ICS.some(q => q[0] === ix && q[1] === iz);
      const ph = hasSignal && typeof tlPhase === 'function' ? tlPhase(ix, iz, sc.ax) : 'off';
      const curV = sc.v || 0;
      const red = ph === 'r' || (ph === 'y' && stopGap > curV * curV / 18);
      const crossOccupied = typeof TR !== 'undefined' && Array.isArray(TR) && TR.some(q =>
        q && q.st !== 'parked' && q.ax !== sc.ax && Math.abs(q.x - ix) < 5.0 && Math.abs(q.z - iz) < 5.0);
      if (red || crossOccupied) {
        signalGap = Math.min(signalGap, Math.max(0, stopGap));
      }
    }
    return { minGap, leaderV, signalGap, overlaps };
  }

  function _pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function ensure() {
    if (typeof S === 'undefined' || !S) {
      return { met: {}, bottles: [], collectedBottles: 0, coroDrinks: 0 };
    }
    if (!S.streetLife || typeof S.streetLife !== 'object') {
      S.streetLife = { met: {}, bottles: [], collectedBottles: 0, coroDrinks: 0 };
    }
    if (!S.streetLife.met) S.streetLife.met = {};
    if (!Array.isArray(S.streetLife.bottles)) S.streetLife.bottles = [];
    if (!S.streetLife.bottles.length) _seedBottles(S.streetLife);
    return S.streetLife;
  }

  function _seedBottles(st) {
    let seq = 1;
    for (let i = 0; i < CORO_SPOTS.length; i++) {
      const c = CORO_SPOTS[i];
      for (let k = 0; k < 4; k++) {
        const ang = (i * 1.3 + k * 1.57);
        const r = 1.4 + (k % 3) * 0.9;
        st.bottles.push({
          id: 'bot_' + (seq++),
          brand: (i + k) % 3 === 0 ? 'grabul' : 'gobernador',
          x: +(c.x + Math.cos(ang) * r).toFixed(2),
          z: +(c.z + Math.sin(ang) * r).toFixed(2),
          rot: +(ang % 6.28).toFixed(2),
          lying: k % 2 === 0
        });
      }
    }
  }

  function dropBottleAt(x, z, brand) {
    const st = ensure();
    if (st.bottles.length >= 60) st.bottles.shift();
    st.bottles.push({
      id: 'bot_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      brand: brand === 'grabul' ? 'grabul' : 'gobernador',
      x: +(x + (Math.random() - 0.5) * 1.4).toFixed(2),
      z: +(z + (Math.random() - 0.5) * 1.4).toFixed(2),
      rot: +(Math.random() * 6.28).toFixed(2),
      lying: Math.random() < 0.7
    });
  }

  function getBottles() {
    return ensure().bottles;
  }

  function collectBottleNear(radius) {
    const st = ensure();
    if (typeof pl === 'undefined' || !pl) return null;
    const maxD = radius || 2.4;
    for (let i = 0; i < st.bottles.length; i++) {
      const b = st.bottles[i];
      if (Math.hypot(b.x - pl.x, b.z - pl.z) <= maxD) {
        st.bottles.splice(i, 1);
        st.collectedBottles = (st.collectedBottles || 0) + 1;
        if (typeof S !== 'undefined' && S) S.m = Math.round(((S.m || 0) + 2) * 100) / 100;
        if (typeof anm === 'function') anm(pl, 'use', 1.0);
        return {
          ok: true,
          bottle: b,
          msg: `🍾 Recogiste una botella vacía de ${b.brand === 'grabul' ? 'Ron Grabul' : 'Cerveza Gobernador'} (+$2 reciclaje).`
        };
      }
    }
    return null;
  }

  function applyAlcohol(drunkAdd, depAdd, energyAdd) {
    if (typeof S === 'undefined' || !S) return;
    if (!S.vices) S.vices = { drunk: 0, nic: 0, alc: 0, craving: 0 };
    S.vices.drunk = Math.min(100, (S.vices.drunk || 0) + (drunkAdd || 20));
    S.vices.alc = Math.min(100, (S.vices.alc || 0) + (depAdd || 8));
    if (energyAdd) S.e = Math.min(100, (S.e || 50) + energyAdd);
    if (typeof PLAYER_LIFE !== 'undefined' && PLAYER_LIFE.gain) PLAYER_LIFE.gain(8, 12);
    if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'drink', 2.2);
  }

  function _resolveStrangerOption(stranger, accept) {
    const st = ensure();
    st.met[stranger.id] = (typeof S !== 'undefined' && S.d) || 1;
    if (!accept) {
      return `${stranger.name}: «Está bien, mi loco, sigue tu camino. ¡Dime to luego!»`;
    }
    const k = stranger.kind, amt = stranger.amount || 0;
    if (k === 'drink_bet') {
      if ((S.m || 0) < amt) return `Necesitas $${amt} para aceptar la apuesta.`;
      applyAlcohol(34, 13, 18);
      dropBottleAt(stranger.x, stranger.z, 'grabul');
      if (Math.random() < 0.6) {
        S.m += amt;
        return `🥃 ¡Aguantaste el Ron Grabul sin parpadear! ${stranger.name} te paga +$${amt}. «¡Diablo, tú sí tienes garganta!»`;
      }
      S.m -= amt;
      return `🥃 ¡Coñaso, te quemó la garganta y tosiste! Pierdes $${amt}, pero el coro se ríe contigo.`;
    }
    if (k === 'drink_free') {
      applyAlcohol(stranger.item === 'trago_grabul' ? 32 : 22, 9, 14);
      dropBottleAt(stranger.x, stranger.z, stranger.item === 'trago_grabul' ? 'grabul' : 'gobernador');
      return `🍺 Compartiste ${stranger.item === 'trago_grabul' ? 'un trago de Ron Grabul' : 'una Cerveza Gobernador fría'} con ${stranger.name}. «¡Salud, klk!»`;
    }
    if (k === 'gamble') {
      if ((S.m || 0) < amt) return `Necesitas $${amt} para apostar.`;
      if (Math.random() < 0.52) {
        S.m += amt;
        return `🎲 ¡Ganaste! ${stranger.name} te suelta +$${amt}. «¡Coñaso, tú sí tienes suerte!»`;
      }
      S.m -= amt;
      return `🎲 Perdiste $${amt} contra ${stranger.name}. «¡Te la apliqué, dime to luego!»`;
    }
    if (k === 'scam_or_luck') {
      if ((S.m || 0) < amt) return `Necesitas $${amt}.`;
      S.m -= amt;
      if (Math.random() < 0.35) {
        S.m += amt * 2;
        return `✨ ¡Increíblemente era real! Sacaste +$${amt} de ganancia neta con ${stranger.name}.`;
      }
      return `😅 ¡Te metieron un paquete! Perdiste $${amt}. ${stranger.name} ya salió corriendo.`;
    }
    if (k === 'bottles') {
      const count = st.bottles.length > 0 ? Math.min(3, st.collectedBottles || 0) : 0;
      if (count > 0) {
        const pay = count * amt;
        st.collectedBottles -= count;
        S.m += pay;
        return `🍾 ${stranger.name} te pagó +$${pay} por ${count} botellas vacías. «¡Excelente reciclaje!»`;
      }
      const near = collectBottleNear(8);
      if (near) return near.msg;
      return `${stranger.name}: «Recoge botellas tiradas de Gobernador y Grabul por la calle y tráemelas.»`;
    }
    if (k === 'guide') {
      S.m += amt;
      if (typeof H === 'function') H('g', 2);
      return `💵 Ayudaste a ${stranger.name} y te dio +$${amt}. «¡Gracias mi pana, klk!»`;
    }
    if (k === 'food' || k === 'heal') {
      if (amt > 0 && (S.m || 0) < amt) return `Necesitas $${amt}.`;
      if (amt > 0) S.m -= amt;
      S.h = Math.min(100, (S.h || 50) + 28);
      S.e = Math.min(100, (S.e || 50) + 20);
      if (stranger.item && typeof ITEMS !== 'undefined' && ITEMS[stranger.item] && Array.isArray(S.inv)) {
        S.inv.push(stranger.item);
      }
      return `🍽️ ${stranger.name} te despachó de una vez (+hambre y +energía${amt ? ` · -$${amt}` : ''}).`;
    }
    if (k === 'groom') {
      if (amt > 0 && (S.m || 0) < amt) return `Necesitas $${amt}.`;
      if (amt > 0) S.m -= amt;
      S.y = Math.min(100, (S.y || 50) + 28);
      return `✨ ${stranger.name} te dejó nítido (+28 higiene${amt ? ` · -$${amt}` : ''}).`;
    }
    if (k === 'sober') {
      if (amt > 0 && (S.m || 0) < amt) return `Necesitas $${amt}.`;
      if (amt > 0) S.m -= amt;
      if (S.vices) {
        S.vices.drunk = Math.max(0, (S.vices.drunk || 0) - 45);
        S.vices.alc = Math.max(0, (S.vices.alc || 0) - 18);
      }
      S.e = Math.min(100, (S.e || 50) + 18);
      return `☕ ${stranger.name} te ayudó a bajar la borrachera y la resaca (-45% alcohol).`;
    }
    if (k === 'fun') {
      if (amt > 0 && (S.m || 0) < amt) return `Necesitas $${amt}.`;
      if (amt > 0) S.m -= amt;
      if (typeof PLAYER_LIFE !== 'undefined' && PLAYER_LIFE.gain) PLAYER_LIFE.gain(14, 22);
      return `🎶 Pasaste un rato bacano con ${stranger.name} (+social y +ocio).`;
    }
    if (typeof H === 'function') H('g', 2);
    if (typeof PLAYER_LIFE !== 'undefined' && PLAYER_LIFE.gain) PLAYER_LIFE.gain(10, 8);
    return `🗣️ ${stranger.name}: «${stranger.quote}» (+reputación de barrio).`;
  }

  function _coroMenu(coro) {
    return [
      [`🍺 Beber Cerveza Gobernador fría ($8)`, () => {
        if ((S.m || 0) < 8) return 'No te alcanzan los $8 para la fría.';
        S.m -= 8;
        ensure().coroDrinks = (ensure().coroDrinks || 0) + 1;
        applyAlcohol(24, 9, 15);
        dropBottleAt(coro.x, coro.z, 'gobernador');
        return `🍺 Te diste una Cerveza Gobernador bien fría en ${coro.name}. «¡Vestida de novia!»`;
      }],
      [`🥃 Darte un trago de Ron Grabul ($10)`, () => {
        if ((S.m || 0) < 10) return 'Necesitas $10 para el trago de Ron Grabul.';
        S.m -= 10;
        ensure().coroDrinks = (ensure().coroDrinks || 0) + 1;
        applyAlcohol(34, 13, 20);
        dropBottleAt(coro.x, coro.z, 'grabul');
        return `🥃 ¡Uf! Trago de Ron Grabul en ${coro.name}. Sube el ambiente y el alcohol.`;
      }],
      [`🍻 Brindar una ronda al coro ($24 · +Barrio)`, () => {
        if ((S.m || 0) < 24) return 'Necesitas $24 para brindar la ronda.';
        S.m -= 24;
        if (typeof H === 'function') H('g', 5);
        applyAlcohol(18, 7, 12);
        dropBottleAt(coro.x, coro.z, 'gobernador');
        dropBottleAt(coro.x + 0.6, coro.z - 0.4, 'grabul');
        return `🍻 ¡El coro explota de alegría! «¡Este sí es un pana bacano, klk!» (+5 Barrio).`;
      }],
      [`🍾 Recoger botella vacía cercana (+$2)`, () => {
        const res = collectBottleNear(6);
        return res ? res.msg : 'No hay botellas vacías cerca ahora mismo.';
      }]
    ];
  }

  function _rdSceneMenu(sc) {
    if (sc.kind === 'pole_climber') {
      return [
        ['🔧 Pasarle cinta aislante / herramientas (+$18 · +Barrio)', () => {
          S.m = Math.round(((S.m || 0) + 18) * 100) / 100;
          if (typeof H === 'function') H('g', 3);
          return '⚡ «¡Gracias manín! Con esto no me da corrientazo. Toma $18 por la mano.»';
        }],
        ['🚨 Avisarle que viene el inspector del Consorcio (+$10)', () => {
          S.m = Math.round(((S.m || 0) + 10) * 100) / 100;
          return '⚡ «¡Diablo, gracias por el pitazo! Me bajo de una vez. Toma $10.»';
        }],
        ['🗣️ Vocearle desde abajo', () => '⚡ «¡Klk abajo! No muevan esa escalera que estoy agarrando la fase viva!»']
      ];
    }
    if (sc.kind === 'kites') {
      return [
        ['🪁 Volar la chichigua un rato (+20 ocio · +10 social)', () => {
          if (typeof PLAYER_LIFE !== 'undefined' && PLAYER_LIFE.gain) PLAYER_LIFE.gain(10, 20);
          return '🪁 ¡Agarras el hilo y la chichigua sube altísimo con la brisa del barrio! «¡Eso ta\' pasao!»';
        }],
        ['💵 Regalarles $5 para hilo y pegamento (+4 Barrio)', () => {
          if ((S.m || 0) < 5) return 'No tienes $5.';
          S.m -= 5;
          if (typeof H === 'function') H('g', 4);
          return '🪁 «¡Gracias compadre! Ahora sí le ganamos a los de la otra esquina!» (+4 Barrio).';
        }]
      ];
    }
    if (sc.kind === 'platanera') {
      // Al interactuar el jugador, la platanera se detiene para despacharte
      sc.stopUntil = (typeof tm === 'number' ? tm : 0) + 12;
      return [
        ['🍌 Comprar víveres / plátanos para mangú ($5)', () => {
          if ((S.m || 0) < 5) return 'Necesitas $5.';
          S.m -= 5;
          if (Array.isArray(S.inv)) S.inv.push('mangu');
          return '🍌 Compraste plátanos barahoneros bien verdes y aguacate ($5). «¡A la orden, mi hermano!»';
        }],
        ['🥥 Comprar coco y yuca fresca ($5)', () => {
          if ((S.m || 0) < 5) return 'Necesitas $5.';
          S.m -= 5;
          if (Array.isArray(S.inv)) S.inv.push('coco');
          return '🥥 Compraste víveres frescos de la platanera ($5).';
        }],
        ['💪 Ayudar a descargar racimos de plátanos (+$14)', () => {
          if ((S.e || 0) < 12) return 'Estás muy cansado.';
          S.e = Math.max(0, S.e - 12);
          S.m += 14;
          if (typeof H === 'function') H('g', 2);
          return '🍌 Descargaste varios racimos con el platanero (+$14 · +2 Barrio).';
        }]
      ];
    }
    if (sc.kind === 'broken_concho') {
      if (sc.repaired) {
        return [
          ['👋 Saludar al chofer del carro concho en marcha', () => '🚗 «¡Klk mi pana! Gracias a ti el concho está rodando nítido otra vez!»']
        ];
      }
      return [
        ['🚗 Ayudar a empujar el carro concho (+$12 · +3 Barrio)', () => {
          if ((S.e || 0) < 10) return 'Estás demasiado cansado para empujar.';
          S.e = Math.max(0, S.e - 10);
          S.m += 12;
          if (typeof H === 'function') H('g', 3);
          sc.repaired = true;
          sc.speed = 6.2;
          sc.name = '🚗 Carro Concho en Ruta';
          sc.shouts = ['¡Gracias mi pana, ya arrancó el concho! 🚗', '¡Suban que vamos pa\'l centro!', '¡Ahora sí está rodando nítido!'];
          return '🚗 ¡A la cuenta de tres... PRENDIÓ! El carro concho arranca a circular por la avenida. «¡Gracias mi pana, toma $12 pa\' una fría!»';
        }],
        ['🔧 Revisar el radiador y la correa (+$24 · +4 Barrio)', () => {
          if ((S.e || 0) < 12) return 'Necesitas energía.';
          S.e = Math.max(0, S.e - 12);
          S.m += 24;
          if (typeof H === 'function') H('g', 4);
          sc.repaired = true;
          sc.speed = 6.5;
          sc.name = '🚗 Carro Concho en Ruta';
          sc.shouts = ['¡Quedó como nuevo el radiador, klk! 🚗', '¡Concho en ruta, pasa pa\' atrás!'];
          return '🔧 Ajustaste la correa y le echaste agua al radiador. El carro concho prende y sale circulando. «¡Tú sí sabes de mecánica, manín! +$24.»';
        }]
      ];
    }
    if (sc.kind === 'beta_fight') {
      const betBeta = side => () => {
        if ((S.m || 0) < 10) return 'Necesitas $10 para apostar en la pelea de betas.';
        if (Math.random() < 0.52) {
          S.m += 10;
          return `🐟 ¡GANÓ EL BETA ${side}! El coro se alborota y cobras +$10. «¡Coñaso, qué pez tan guapo!»`;
        }
        S.m -= 10;
        return `🐟 ¡El beta ${side} corrió y perdió! Sueltas $10. «¡Te la aplicaron, manín!»`;
      };
      return [
        ['🐟 Apostar $10 al Beta Azul', betBeta('AZUL')],
        ['🐟 Apostar $10 al Beta Rojo Cola de Corona', betBeta('ROJO')],
        ['👀 Mirar la pelea sin apostar (+12 ocio)', () => {
          if (typeof PLAYER_LIFE !== 'undefined' && PLAYER_LIFE.gain) PLAYER_LIFE.gain(6, 12);
          return '🐟 Disfrutas el coro de la esquina mientras los betas abren las branquias (+12 ocio).';
        }]
      ];
    }
    if (sc.kind === 'beach_coro') {
      return [
        ['🍺 Sacar Gobernador fría de la neverita ($8)', () => {
          if ((S.m || 0) < 8) return 'Necesitas $8.';
          S.m -= 8;
          applyAlcohol(22, 8, 16);
          dropBottleAt(sc.x, sc.z, 'gobernador');
          return '🏖️🍺 ¡Gobernador helada frente al Mar Caribe! «¡Esto sí es vida, klk!»';
        }],
        ['🐟 Comer pescado frito con tostones ($10)', () => {
          if ((S.m || 0) < 10) return 'Necesitas $10.';
          S.m -= 10;
          S.h = Math.min(100, (S.h || 50) + 45);
          S.e = Math.min(100, (S.e || 50) + 15);
          return '🐟 Pescado frito crujiente con tostones y limón en la arena (+45 hambre).';
        }],
        ['💃 Bailar con el coro en la playa (+20 ocio · +14 social)', () => {
          if (typeof PLAYER_LIFE !== 'undefined' && PLAYER_LIFE.gain) PLAYER_LIFE.gain(14, 20);
          return '🎶 Bailas merengue y dembow frente a las olas con todo el coro (+20 ocio · +14 social).';
        }]
      ];
    }
    if (sc.kind === 'domino') {
      return [
        ['🁣 Jugar mano de dominó ($15)', () => {
          if ((S.m || 0) < 15) return 'Necesitas $15 para la mano.';
          if (Math.random() < 0.54) {
            S.m += 15;
            if (typeof PLAYER_LIFE !== 'undefined' && PLAYER_LIFE.gain) PLAYER_LIFE.gain(10, 18);
            return '🁣 ¡CAPICÚA! Golpeas la mesa y cobras +$15. «¡Coñaso, qué mano!»';
          }
          S.m -= 15;
          return '🁣 Te trancaron la mano con el doble seis. Pierdes $15 pero te ríes con el coro.';
        }]
      ];
    }
    return [
      ['🧽 Ayudar en el lavadero callejero (+$14)', () => {
        if ((S.e || 0) < 12) return 'Estás cansado.';
        S.e = Math.max(0, S.e - 12);
        S.m += 14;
        return '🧽 Lavaste dos carros con cubeta y manguera (+$14). «¡Nítido, manín!»';
      }]
    ];
  }

  function getRdScenes() {
    return RD_SCENES;
  }

  function syncWorldActors() {
    if (typeof PD === 'undefined' || !Array.isArray(PD)) return;
    ensure();
    // 0. Mantener los NPCs de escenas icónicas RD (enganchao en palo de luz, chichiguas, platanera, concho, betas, coro playa)
    for (let i = 0; i < RD_SCENES.length; i++) {
      const sc = RD_SCENES[i];
      if (PD.some(p => p && !p.gone && p._rdSceneId === sc.id)) continue;
      const pos = _rdSceneNpcPos(sc);
      PD.push({
        x: pos.x, z: pos.z, yOff: sc.yOff || 0,
        k: 150 + i, c: sc.color,
        mv: 0, fx: i % 2 ? 1 : -1, sp: 0,
        vis: sc.kind === 'broken_concho' && sc.repaired ? 0 : 1,
        n: sc.name,
        _rdSceneId: sc.id,
        _rdSceneKind: sc.kind,
        o: () => _rdSceneMenu(sc)
      });
    }
    // 1. Mantener al menos 1 representante físico por cada coro de bebida
    for (let i = 0; i < CORO_SPOTS.length; i++) {
      const coro = CORO_SPOTS[i];
      if (PD.some(p => p && !p.gone && p._coroId === coro.id)) continue;
      PD.push({
        x: coro.x, z: coro.z, k: 180 + i, c: i % 2 ? '#16a34a' : '#b45309',
        mv: 0, fx: i % 2 ? 1 : -1, sp: 0,
        n: `🍺 ${coro.name}`,
        _coroId: coro.id,
        o: () => _coroMenu(coro)
      });
    }
    // 2. Spawnear hasta 10 Extraños y Locos cercanos al jugador
    if (typeof pl === 'undefined' || !pl) return;
    const activeStrangers = PD.filter(p => p && !p.gone && p._strangerId);
    const activeIds = new Set(activeStrangers.map(p => p._strangerId));
    if (activeStrangers.length >= 10) return;
    const sorted = STRANGERS.slice().sort((a, b) =>
      Math.hypot(a.x - pl.x, a.z - pl.z) - Math.hypot(b.x - pl.x, b.z - pl.z));
    for (let i = 0; i < sorted.length && activeIds.size < 10; i++) {
      const s = sorted[i];
      if (activeIds.has(s.id)) continue;
      activeIds.add(s.id);
      PD.push({
        x: s.x, z: s.z, k: 210 + (i % 40), c: s.color,
        mv: 0, fx: 1, sp: 0,
        n: `🤪 ${s.name}`,
        _strangerId: s.id,
        o: () => [
          [`✅ Seguirle la corriente (${s.pitch})`, () => _resolveStrangerOption(s, true)],
          ['👋 Saludar y seguir de largo', () => _resolveStrangerOption(s, false)]
        ]
      });
    }
  }

  function tick(dt) {
    if (!dt || dt <= 0) return;
    // Mover vehículos RD circulantes respetando semáforos, distancia de seguridad, peatones y demás vehículos
    const stepDt = Math.min(dt, 0.12);
    const nowT = typeof tm === 'number' ? tm : 0;
    for (let i = 0; i < RD_SCENES.length; i++) {
      const sc = RD_SCENES[i];
      if (sc.kind !== 'platanera' && sc.kind !== 'broken_concho') continue;
      const talkingToThis = typeof cur !== 'undefined' && cur && (cur._rdSceneId === sc.id || cur.n === sc.name);
      const stoppedForService = sc.kind === 'platanera' && (talkingToThis || (Number(sc.stopUntil) || 0) > nowT);
      const wantsDrive = !!(sc.ax && sc.speed && sc.speed > 0 && !stoppedForService);
      const curV = Number(sc.v) || 0;
      const probeStep = Math.max(curV, wantsDrive ? sc.speed : 0) * stepDt * (sc.dir || 1);
      const probeX = sc.ax === 'x' ? sc.x + probeStep : sc.x;
      const probeZ = sc.ax === 'z' ? sc.z + probeStep : sc.z;
      const nav = _rdVehicleBlockedGap(sc, probeX, probeZ);
      let targetV = wantsDrive ? sc.speed : 0;
      if (targetV > 0) {
        const safeGap = 2.2 + curV * 0.85;
        if (nav.minGap < 1.6 || nav.overlaps) targetV = 0;
        else if (nav.minGap < safeGap + 4) {
          const follow = Math.max(0, (Number.isFinite(nav.leaderV) ? nav.leaderV : 0) + (nav.minGap - safeGap) * 0.9);
          targetV = Math.min(targetV, follow);
        }
        if (nav.signalGap < 14) {
          targetV = Math.min(targetV, nav.signalGap < 0.6 ? 0 : Math.sqrt(12 * Math.max(0, nav.signalGap - 0.35)));
        }
      }
      const nextV = Math.max(0, curV + Math.max(-10 * stepDt, Math.min(3.2 * stepDt, targetV - curV)));
      const clampedV = Math.min(nextV, Math.max(0, (Math.min(nav.minGap - 1.2, nav.signalGap - 0.25)) / Math.max(stepDt, 0.001)));
      sc.v = nav.overlaps ? 0 : clampedV;
      if (sc.v > 0.02) {
        const move = sc.v * stepDt * (sc.dir || 1);
        const nx = sc.ax === 'x' ? sc.x + move : sc.x;
        const nz = sc.ax === 'z' ? sc.z + move : sc.z;
        const postCheck = _rdVehicleBlockedGap(sc, nx, nz);
        if (!postCheck.overlaps) {
          sc.x = nx;
          sc.z = nz;
        } else {
          sc.v = 0;
        }
        // Giro de retorno seguro al llegar al extremo del recorrido (sin teletransportarse encima de otro vehículo)
        if (sc.ax === 'x') {
          if (sc.dir > 0 && sc.x >= sc.max) { sc.dir = -1; sc.z = -1.65; sc.v = 0; }
          else if (sc.dir < 0 && sc.x <= sc.min) { sc.dir = 1; sc.z = 1.65; sc.v = 0; }
          sc.yaw = sc.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        } else {
          if (sc.dir > 0 && sc.z >= sc.max) {
            sc.dir = -1;
            if (Math.abs(sc.x + 1.65) < 0.5) sc.x = 1.65;
            else if (Math.abs(sc.x + 89.65) < 0.5) sc.x = -86.35;
            sc.v = 0;
          } else if (sc.dir < 0 && sc.z <= sc.min) {
            sc.dir = 1;
            if (Math.abs(sc.x - 1.65) < 0.5) sc.x = -1.65;
            else if (Math.abs(sc.x + 86.35) < 0.5) sc.x = -89.65;
            sc.v = 0;
          }
          sc.yaw = sc.dir > 0 ? 0 : Math.PI;
        }
      }
      const inCab = wantsDrive || sc.v > 0.05 || (sc.kind === 'broken_concho' && sc.repaired);
      // Sincronizar NPC conductor/vendedor: dentro de la cabina si está conduciendo/en ruta/en semáforo; afuera al costado solo al detenerse para vender o si está averiado
      if (typeof PD !== 'undefined' && Array.isArray(PD)) {
        const npc = PD.find(p => p && !p.gone && p._rdSceneId === sc.id);
        if (npc) {
          const pos = _rdSceneNpcPos(sc);
          npc.x = pos.x;
          npc.z = pos.z;
          npc.n = sc.name;
          npc.vis = inCab ? 0 : 1;
        }
      }
      // Evitar que otros NPCs atraviesen el vehículo (empuje físico limpio)
      const ext = _rdVehicleHalfExtents(sc);
      const pad = 0.55;
      const lists = [];
      if (typeof NP !== 'undefined' && Array.isArray(NP)) lists.push(NP);
      if (typeof AM !== 'undefined' && Array.isArray(AM)) lists.push(AM);
      if (typeof PD !== 'undefined' && Array.isArray(PD)) lists.push(PD);
      for (let l = 0; l < lists.length; l++) {
        const arr = lists[l];
        for (let j = 0; j < arr.length; j++) {
          const o = arr[j];
          if (!o || o.gone || o.vis === 0 || o._rdSceneId === sc.id) continue;
          const ox = o.px !== undefined ? o.px : o.x;
          const oz = o.pz !== undefined ? o.pz : o.z;
          if (!Number.isFinite(ox) || !Number.isFinite(oz)) continue;
          const dx = ox - sc.x, dz = oz - sc.z;
          const limX = ext.hw + pad, limZ = ext.hd + pad;
          if (Math.abs(dx) < limX && Math.abs(dz) < limZ) {
            if (limX - Math.abs(dx) < limZ - Math.abs(dz)) {
              const nx = sc.x + (dx >= 0 ? limX : -limX);
              if (o.px !== undefined) o.px = nx; else o.x = nx;
            } else {
              const nz = sc.z + (dz >= 0 ? limZ : -limZ);
              if (o.pz !== undefined) o.pz = nz; else o.z = nz;
            }
          }
        }
      }
    }
    // Reacciones de los demás NPCs al paso de la platanera o al carro concho
    _npcVehicleReactCd = Math.max(0, _npcVehicleReactCd - dt);
    if (_npcVehicleReactCd <= 0 && typeof shout === 'function') {
      _npcVehicleReactCd = 6.5 + Math.random() * 5;
      const pool = [];
      if (typeof NP !== 'undefined' && Array.isArray(NP)) pool.push(...NP);
      if (typeof AM !== 'undefined' && Array.isArray(AM)) pool.push(...AM);
      if (typeof PD !== 'undefined' && Array.isArray(PD)) pool.push(...PD);
      let reacted = false;
      for (let i = 0; i < RD_SCENES.length && !reacted; i++) {
        const sc = RD_SCENES[i];
        if (sc.kind !== 'platanera' && sc.kind !== 'broken_concho') continue;
        for (let j = 0; j < pool.length; j++) {
          const n = pool[j];
          if (!n || n.gone || n.vis === 0 || n.t === 'dog' || n._rdSceneId === sc.id) continue;
          const nx = n.px !== undefined ? n.px : n.x;
          const nz = n.pz !== undefined ? n.pz : n.z;
          if (!Number.isFinite(nx) || !Number.isFinite(nz)) continue;
          if (Math.hypot(nx - sc.x, nz - sc.z) < 14) {
            const lines = sc.kind === 'platanera'
              ? PLATANERA_NPC_REACTIONS
              : (sc.repaired ? CONCHO_FIXED_NPC_REACTIONS : CONCHO_BROKEN_NPC_REACTIONS);
            n.fx = sc.x >= nx ? 1 : -1;
            shout(n, _pick(lines), 3.4);
            reacted = true;
            break;
          }
        }
      }
    }
    _tickAccum += dt;
    if (_tickAccum >= 4) {
      _tickAccum = 0;
      syncWorldActors();
    }
    // Animar coros de bebida y escenas icónicas RD con frases dominicanas
    _coroShoutCd = Math.max(0, _coroShoutCd - dt);
    if (_coroShoutCd <= 0 && typeof PD !== 'undefined' && typeof pl !== 'undefined' && pl) {
      _coroShoutCd = 8 + Math.random() * 7;
      for (let i = 0; i < PD.length; i++) {
        const p = PD[i];
        if (!p || p.gone) continue;
        if (p._rdSceneId && Math.hypot(p.x - pl.x, p.z - pl.z) < 26) {
          const sc = RD_SCENES.find(x => x.id === p._rdSceneId);
          if (sc) {
            if (typeof anm === 'function') {
              const animName = sc.kind === 'pole_climber' || sc.kind === 'broken_concho' ? 'wrench'
                : sc.kind === 'beach_coro' ? 'dance' : sc.kind === 'domino' ? 'slam' : 'cheer';
              anm(p, animName, 3.0);
            }
            if (typeof shout === 'function') shout(p, _pick(sc.shouts), 3.6);
            break;
          }
        }
        if (p._coroId && Math.hypot(p.x - pl.x, p.z - pl.z) < 22) {
          if (typeof anm === 'function') anm(p, Math.random() < 0.65 ? 'drink' : 'cheer', 2.8);
          if (typeof shout === 'function') shout(p, _pick(CORO_SHOUTS), 3.4);
          break;
        }
      }
    }
    // Comportamiento de alcoholismo / borrachera del jugador
    _drunkCd = Math.max(0, _drunkCd - dt);
    if (_drunkCd <= 0 && typeof S !== 'undefined' && S && S.vices && (S.vices.drunk || 0) >= 55 && typeof pl !== 'undefined') {
      _drunkCd = 16 + Math.random() * 14;
      if (typeof shout === 'function') shout(pl, _pick(DRUNK_PLAYER_SHOUTS), 3.0);
      if (typeof wit === 'function') wit(DRUNK_NPC_REACTIONS, 'jugador_borracho');
    }
  }

  function openStrangersDlg() {
    const st = ensure();
    const metCount = Object.keys(st.met || {}).length;
    const nearest = STRANGERS.slice()
      .filter(s => !st.met[s.id])
      .sort((a, b) => typeof pl !== 'undefined' ? (Math.hypot(a.x - pl.x, a.z - pl.z) - Math.hypot(b.x - pl.x, b.z - pl.z)) : 0)
      .slice(0, 6);
    const ops = nearest.map(s => [
      `📍 Marcar GPS: ${s.name} (${s.dist})`,
      () => {
        if (S.phone) S.phone.route = { x: s.x, z: s.z, label: s.name };
        toast(`📍 Ruta marcada hacia ${s.name} en ${s.dist}.`);
        return '';
      }
    ]);
    ops.push(['🍾 Recoger botella cercana (+$2)', () => {
      const r = collectBottleNear(5);
      return r ? r.msg : 'No hay botellas tiradas cerca. Busca junto a coros de bebida o colmadones.';
    }]);
    ops.push(['← Volver', () => { if (typeof journalDlg === 'function') journalDlg('activas'); return ''; }]);
    const html = `<div class="card"><h4><span>🤪 Extraños y Locos de Isla Cero</span><span>${metCount}/${STRANGERS.length}</span></h4>`
      + `<div class="app-stat-row"><span>🍺 Coros activos <b>${CORO_SPOTS.length}</b></span><span>🍾 Botellas <b>${st.bottles.length}</b></span><span>🥃 Alcohol <b>${Math.round(S.vices?.drunk || 0)}%</b></span></div>`
      + `<div style="font-size:11.5px;color:var(--mut);margin-top:6px">Explora los 12 distritos para encontrarte con <b>${STRANGERS.length} personajes únicos</b>, coros de Gobernador y Ron Grabul, y botellas reciclables.</div></div>`
      + `<div class="card"><h4><span>📍 Cercanos por descubrir</span><span>${nearest.length}</span></h4>`
      + nearest.map(s => `<div style="padding:5px 0;border-bottom:1px solid var(--bd)"><b>${esc(s.name)}</b> <span class="pill">${esc(s.dist)}</span><div style="font-size:11px;color:var(--mut)">«${esc(s.quote)}»</div></div>`).join('')
      + `</div>`;
    show({ n: '🤪 Extraños y Locos · Isla Cero', phone: 1, o: () => ops }, `Has conocido ${metCount} de ${STRANGERS.length} Extraños y Locos.`, html);
  }

  return {
    STRANGERS: STRANGERS,
    CORO_SPOTS: CORO_SPOTS,
    RD_SCENES: RD_SCENES,
    ensure: ensure,
    getBottles: getBottles,
    getRdScenes: getRdScenes,
    getTrafficObstacles: getTrafficObstacles,
    dropBottleAt: dropBottleAt,
    collectBottleNear: collectBottleNear,
    syncWorldActors: syncWorldActors,
    tick: tick,
    openStrangersDlg: openStrangersDlg
  };
})();
