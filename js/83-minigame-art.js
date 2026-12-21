// Ilustraciones vectoriales compartidas entre la sala y las partidas.
const MG_ART=(()=>{
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const path=(d,fill,stroke='none',width=2)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const rect=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const group=(t,body)=>`<g transform="${t}">${body}</g>`;
  const ink='#0b2433',paper='#fff4cc',gold='#ffc550',mint='#55efcc',red='#fc5942';
  const svg=(body,box='0 0 600 220')=>`<svg aria-hidden="true" viewBox="${box}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  function palm(x,y,k,c){
    return group('translate('+x+' '+y+') scale('+k+')',path('M-10 220Q20 90 0 0Q32 82 8 220Z',c)+
      [-85,-58,-20,25,67,97].map(a=>group('rotate('+a+')',path('M0 0Q10 -63 93 -56L70 -49L73 -55L59 -44L59 -50L47 -39L46 -45Q25 -33 0 0',c))).join(''));
  }
  function coast(night=false){
    const sky=night?['#292058','#63439a','#ab6396','#ec8877']:['#3dc2cf','#84dfd5','#ffcd8a','#ff9465'];
    return sky.map((c,i)=>rect(0,i*34,600,220-i*34,0,c)).join('')+
      circle(417,93,60,night?'#ffeec3':'#fff2ab')+
      path('M0 108L68 96L109 98L172 117L218 95L285 108L365 136L489 113L582 121L600 114V170H0Z',night?'#484072':'#598899')+
      repeat(22,i=>{
        const h=17+(i*41)%58,x=i*29-18;
        if(x>315&&x<482)return '';
        return rect(x,147-h,31,h,0,night?'#27264d':['#237580','#22516b','#2f6375'][i%3])+
          repeat(3,j=>rect(x+5+j*8,153-h,4,7,0,i%2?gold:'#84ced2'))+
          (i%3?'':rect(x+8,135-h,11,12,1,ink));
      })+rect(0,145,600,75,0,night?'#263463':'#128ca0')+
      repeat(28,i=>rect(i*83%600,148+i*13%60,10+i%5*9,2,1,'#ffffff46'))+
      repeat(8,i=>rect(360+i*37%61,147+i*6,95-i*9,3,2,'#ffdf8cbb'))+
      path('M0 153L125 178L275 195L480 180L600 157V220H0Z',night?'#211d41':'#114459')+
      palm(66,32,.94,ink)+palm(135,96,.58,ink)+palm(543,54,1,ink)+
      path('M159 41q8 -3 16 5q6 -9 16 -8M210 25q5 -2 10 4q5 -6 10 -5M474 58q6 -2 11 3q4 -6 11 -6','none',ink,3);
  }
  function vehicle(){
    return `<g stroke-linejoin="round">
      <ellipse cx="300" cy="122" rx="253" ry="91" fill="#011522" opacity=".55"/>
      ${[98,414].map(x=>[14,179].map(y=>rect(x,y,85,27,9,'#071823')+rect(x+6,y+5,71,17,5,'#293847')).join('')).join('')}
      <path d="M60 67Q69 31 126 31H463Q535 30 543 63V157Q534 190 468 190H116Q64 189 57 151Z" fill="#1283b3" stroke="#092636" stroke-width="7"/>
      <path d="M62 68Q74 33 138 35L471 36Q541 37 537 75L532 143Q528 178 468 179L130 178Q73 174 61 143Z" fill="#39c5dd"/>
      <path d="M207 44Q167 110 207 176L429 170Q472 110 430 49Z" fill="#0e354e" stroke="#107ba2" stroke-width="5"/>
      <path d="M211 54L248 70L247 151L207 166Q190 110 211 54M420 57L386 74L390 146L424 163Q458 107 420 57" fill="#215a73"/>
      <path d="M208 74L233 61L243 65L201 92ZM201 104L246 79V91L199 118ZM394 98L434 75L436 88L393 116Z" fill="#68b9cc" opacity=".6"/>
      ${rect(238,62,160,96,19,'#0788b1')+rect(241,64,154,88,16,'#5bd5e3')}
      <path d="M254 72H372L265 86Z M85 68L177 55L160 64ZM84 152L171 161L160 153Z" fill="#cbfbf9"/>
      <path d="M60 90L72 58L87 54L76 92ZM60 130L73 161L89 166L77 128Z" fill="#fff3af"/>
      <path d="M530 59L540 70V96H523ZM530 162L540 150V124H523Z" fill="#ff493b"/>
      <path d="M221 43L213 19L227 21L235 44M221 178L214 201L227 199L235 178" fill="#1d99ba" stroke="#123b58" stroke-width="4"/>
      <path d="M74 98V122M457 50H494M457 168H494" stroke="#0a5168" stroke-width="6"/></g>`;
  }
  function avatar(i){
    const skin=['#d4804c','#a75436','#b96340','#df9654'][i],cloth=[mint,red,'#e877ab',gold][i];
    return svg(circle(24,24,24,cloth)+circle(24,46,16,ink)+circle(24,23,14,skin)+
      (i===2?circle(26,9,9,'#351f2b'):'')+
      path('M10 23Q5 4 24 5Q41 5 38 24L33 16Q20 21 15 15Z','#291f2c')+
      (i===1?path('M8 15Q13 1 31 6L37 13L44 17H9Z',paper):'')+
      circle(19,24,1.6,ink)+circle(29,24,1.6,ink)+path('M20 30q4 4 8 0','none',paper,1.8)+
      (i===3?path('M10 21H38L35 28H27L24 24L21 28H13Z',ink):''),'0 0 48 48');
  }
  function domino(a,b,angle,x,y){
    return group('translate('+x+' '+y+') rotate('+angle+')',rect(-44,-81,88,176,12,ink)+rect(-44,-85,88,172,12,'#c49964')+
      rect(-44,-89,88,170,12,paper)+rect(-38,-6,76,3,1,'#b5a68b')+circle(0,-5,5,gold)+
      [a,b].map((n,h)=>[...DOMINO.dots[n]].map(d=>circle(((d-1)%3-1)*24,h*82-45+(Math.floor((d-1)/3)-1)*24,8,ink)).join('')).join(''));
  }
  function wheel(nums=true){
    const order=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
    return circle(0,0,109,'#693329')+circle(0,0,103,gold)+circle(0,0,98,ink)+
      order.map((n,i)=>group('rotate('+i*360/37+')',path('M0 0V-97L16.4 -95.6Z',i===0?'#0b9a72':i%2?red:ink,'#ffebbd',.6)+
        (nums?`<text transform="rotate(4.865)" y="-79" text-anchor="middle" font-family="Arial" font-size="10" font-weight="bold" fill="white">${n}</text>`:''))).join('')+
      circle(0,0,72,gold)+circle(0,0,69,'#552b22')+circle(0,0,56,'#a7512c')+
      path('M-37 0H37M0 -37V37','none',gold,7)+circle(0,0,17,gold)+circle(-3,-3,9,paper);
  }
  function cup(){
    return svg(path('M24 10Q50 3 76 10L90 90Q50 103 10 90Z',red,ink,3)+
      path('M25 15L15 87L30 91L36 17Z','#ffab79')+path('M73 14L84 90L64 94Z','#b82733')+
      path('M12 81Q50 92 88 81M24 13Q50 19 76 13','none',paper,5),'0 0 100 100');
  }
  function court(id){
    if(id==='penalty')return rect(0,160,600,60,0,'#169e78')+rect(165,72,270,104,0,'#15284488')+
      repeat(18,i=>rect(165+i*16,72,1,104,0,'#fffc'))+repeat(7,i=>rect(165,74+i*16,270,1,0,'#fffc'))+
      path('M165 178V72H435V178','none',paper,8)+circle(300,177,31,paper)+path('M300 162l15 10 -5 17h-20l-5 -17Z',ink);
    return rect(284,15,18,200,0,ink)+rect(202,21,181,107,6,ink)+rect(208,27,169,95,2,paper)+
      path('M260 105V64H325V105Z','none',red,5)+path('M247 101L265 169H319L338 101Z','#193e5677',paper,3)+
      repeat(5,i=>path('M'+(247+i*18)+' 103l'+(29-i*6)+' 66M'+(266+i*18)+' 103l'+(-3-i*6)+' 66','none',paper,2))+
      rect(239,98,106,10,4,red)+group('translate(384 139) rotate(25)',circle(0,0,48,ink)+circle(0,0,44,'#ff7a31')+
        path('M0 -44V44M-44 0H44M-33 -32Q-5 0 -33 32M33 -32Q5 0 33 32','none',ink,4));
  }

  function icon(id){
    const wrench=path('M-15 -76Q-56 -57 -21 -17L-18 67Q0 96 18 67L21 -17Q56 -57 15 -76L15 -49L0 -39L-15 -49Z','#dce8ea',ink,6)+circle(0,58,9,ink);
    switch(id){
      case 'domino':return domino(6,4,-22,-52,3)+domino(2,5,20,45,-1);
      case 'wash':case 'parking':return group('scale(.83) translate(-300 -110)',vehicle())+(id==='wash'?repeat(14,i=>circle(i*67%400-190,i*73%140-68,5+i%6*2,'#dcffffb8')):'');
      case 'mechanic':return circle(0,0,79,ink)+repeat(10,i=>group('rotate('+36*i+')',rect(-14,-91,28,28,4,ink)))+circle(0,0,62,red)+group('rotate(40)',wrench);
      case 'fish':return path('M-90 0Q-10 -91 73 -15L119 -52L110 0L119 52L73 15Q-10 91 -90 0Z',mint,ink,5)+path('M-85 6Q-12 22 71 3Q-23 79 -85 6Z',paper)+circle(-54,-7,9,ink)+path('M-30 -38Q-10 0 -30 38M-12 0L17 16L26 0Z','none',ink,4);
      case 'roulette':return group('scale(.91)',wheel());
      case 'cups':return [-1,0,1].map(i=>group('translate('+(i*105-45)+' -55)',`${cup().replace('<svg ','<svg width="90" height="90" ')}`)).join('')+circle(0,52,15,paper);
      case 'pool':return [-1,1,0].map(i=>group('translate('+i*78+' '+(i?-13:26)+')',circle(0,0,52,ink)+circle(0,0,47,i===1?red:i?gold:'#152131')+circle(0,0,23,paper)+circle(-19,-31,8,'#fffb')+`<text text-anchor="middle" y="12" font-family="Arial" fill="${ink}" font-weight="900" font-size="34">${i===1?3:i?1:8}</text>`)).join('');
      case 'freestyle':return group('rotate(30)',rect(-24,-14,48,117,14,ink)+rect(-15,12,30,72,9,'#627b92')+circle(0,-32,55,ink)+circle(0,-32,48,'#accbd6')+repeat(5,i=>rect(-32,-61+i*13,64,5,2,'#35506b'))+rect(-26,12,52,10,3,gold));
      case 'route':return path('M-144 42Q-40 -115 48 15T141 -48','none',paper,9)+circle(-144,42,16,gold)+path('M70 -37a52 52 0 1 1 104 0Q174 -5 122 46Q70 -7 70 -37',red,ink,5)+circle(122,-36,20,paper);
      case 'dance':return repeat(19,i=>rect(i*16-150,-(20+i*23%57),11,40+2*(i*23%57),6,i%2?red:mint))+
        circle(0,0,68,ink)+path('M-23 22V-25L32 -39V10M-23 -12L32 -26','none',paper,9)+circle(-34,23,16,gold)+circle(21,14,16,gold);
      case 'photo_session':return rect(-54,-78,94,43,8,ink)+rect(-112,-58,224,133,16,ink)+rect(-105,-50,210,45,9,gold)+circle(0,8,58,paper)+circle(0,8,50,ink)+circle(0,8,34,'#24879e')+circle(0,8,22,ink)+circle(-14,-9,11,mint)+rect(69,-40,26,17,5,paper);
      case 'phone':return group('rotate(-13)',rect(-55,-98,110,196,15,ink)+rect(-47,-85,94,158,8,mint)+path('M-46 12L-5 -22L6 8L47 -12M-5 -22L-12 -85M6 8L-10 72','none',ink,4)+circle(0,85,6,paper))+group('translate(68 25) rotate(30) scale(.7)',wrench);
      case 'barber':return [-1,1].map(i=>group('rotate('+i*31+')',path('M-5 45Q-24 -70 0 -93L6 45Z',paper,ink,4)+circle(0,56,25,ink)+circle(0,56,15,red))).join('')+circle(0,0,7,gold);
      case 'sparring':return [-1,1].map(i=>group('scale('+i+' 1) translate(64 0) rotate(19)',rect(-32,25,76,60,10,ink)+rect(-24,35,60,28,4,paper)+rect(-51,-82,106,119,32,ink)+rect(-45,-76,94,105,28,red)+rect(-66,-15,45,49,16,'#c33131')+rect(-32,-62,54,12,6,'#ffa17c'))).join('');
      case 'electric':return circle(0,0,78,ink)+path('M8 -88L-54 9H-9L-23 89L59 -19H14L39 -88Z',gold,paper,4);
      case 'arcade':return circle(0,9,76,'#402b2a')+circle(0,3,69,'#955337')+circle(-15,-13,9,ink)+circle(9,-26,9,ink)+circle(13,-3,9,ink)+path('M0 -57Q-67 -42 -98 -80Q-13 -90 0 -57Q33 -110 97 -70Q46 -39 0 -57',mint,ink,4);
      case 'trivia':return circle(0,0,77,paper)+path('M-48 -58Q10 0 -48 58M48 -58Q-10 0 48 58','none',red,6);
      case 'mime_game':return path('M-75 -69Q0 -44 75 -69Q70 81 0 89Q-70 81 -75 -69',paper,ink,5)+circle(-30,-9,12,ink)+circle(30,-9,12,ink)+path('M-32 26Q0 68 32 26','none',ink,7);
      case 'chimi':return rect(-101,21,202,47,23,gold)+rect(-112,-10,224,48,24,'#703328')+rect(-118,-19,236,22,10,mint)+rect(-105,-28,210,18,9,red)+path('M-98 -30Q-92 -121 21 -84Q94 -80 98 -30Z',gold);
      case 'colmado':return rect(-94,-56,188,124,14,ink)+rect(-81,-43,162,44,6,mint)+repeat(8,i=>rect(-78+i%4*41,13+Math.floor(i/4)*23,32,17,4,i===7?red:paper));
      default:return path('M0 -90L92 -48V47L0 92L-92 47V-48Z','#df823e',ink,5)+path('M-90 -47L0 -88L90 -47L0 -5Z',gold)+path('M0 89V-5L90 -47V48Z','#bb552d')+path('M-50 -68L45 -27V14','none',paper,19);
    }
  }
  function scene(id){
    const field=['free','triple','penalty'].includes(id);
    const dusk=['triple','dance','freestyle','pool','sparring','phone','electric','roulette','cups'].includes(id);
    const subject=field?court(id)+(id==='triple'?circle(186,142,35,ink)+'<text x="186" y="154" text-anchor="middle" font-family="Arial" font-size="35" font-weight="900" fill="#ffcc62">+3</text>':''):group('translate(300 110)',icon(id));
    const moving=['fish','photo_session'].includes(id);
    return '<div class="mg-art">'+svg(coast(dusk)+(moving?'<g class="mg-moving">'+subject+'</g>':subject))+'</div>';
  }
  const palette={
    domino:['#138579','#074942'],cups:['#d39445','#793939'],roulette:['#a8465d','#5c214b'],
    wash:['#118bb0','#164a73'],mechanic:['#db7144','#843c3b'],parking:['#61a784','#174e56'],
    pool:['#298160','#074841'],dance:['#7350c2','#341e66'],freestyle:['#ab3e7b','#491951'],
    barber:['#3472a4','#15395b'],phone:['#196c7f','#123e54'],electric:['#4855ae','#2e2460'],
    trivia:['#4da2b9','#1e506f'],mime_game:['#b96142','#753b43'],sparring:['#79355e','#3b234b'],
    warehouse:['#667caf','#353763'],route:['#398985','#145467'],chimi:['#bb5a34','#782c28']
  };
  function card(id,name){
    const colors=palette[id];
    const body=colors?svg(rect(0,0,600,220,0,colors[1])+circle(290,175,225,colors[0])+
      repeat(7,i=>group('rotate('+i*22+' 300 175)',path('M-100 150L700 200L700 150L-100 200Z','#ffffff0d')))+
      group('translate(300 110) scale(.91)',icon(id))):scene(id);
    return '<div class="mg-preview">'+body+'</div><div class="mg-name">'+name+'<span aria-hidden="true">▶</span></div>';
  }
  return {card,scene,avatar,cup,car:()=>svg(vehicle()),wheel:()=>svg(wheel(),'-110 -110 220 220'),coast:()=>svg(coast())};
})();
