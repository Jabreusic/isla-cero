// ISLA CERO — 48: Piso exterior 3D limpio, estable y alineado a celdas
(function(){
  const BLOCK=8;
  const textureCache={};
  const patternCache={};
  const palette={
    grass:'#66804c',
    earth:'#ad9568',
    road:'#505763',
    sidewalk:'#aaa897',
    sand:'#dfc58a',
    water:'#2b86a8',
    park:'#527b45',
    industrial:'#696e76',
    civic:'#969b91'
  };

  function makeTexture(type){
    const c=document.createElement('canvas');
    c.width=c.height=128;
    const g=c.getContext('2d');
    g.fillStyle=palette[type]||palette.grass;
    g.fillRect(0,0,128,128);
    let seed=type.split('').reduce((n,ch)=>((n*31+ch.charCodeAt(0))>>>0),17);
    for(let i=0;i<768;i++){
      seed=(seed*1664525+1013904223)>>>0;
      const x=seed&127,y=(seed>>>8)&127;
      seed=(seed*1664525+1013904223)>>>0;
      if(type==='water'){
        g.fillStyle='rgba(190,238,246,.24)';
        g.fillRect(x,y,12+(seed%20),2+(seed%2));
      }else if(type==='sand'){
        g.fillStyle=seed%2?'rgba(255,246,194,.30)':'rgba(155,126,76,.16)';
        g.fillRect(x,y,2+(seed%5),2+(seed%3));
      }else if(type==='road'){
        g.fillStyle=seed%3?'rgba(18,24,32,.18)':'rgba(221,227,235,.12)';
        g.fillRect(x,y,2+(seed%7),2+(seed%4));
      }else{
        g.fillStyle=seed%3?'rgba(255,255,255,.06)':'rgba(30,38,28,.10)';
        g.fillRect(x,y,3+(seed%8),3+(seed%8));
      }
    }
    if(type==='road'){
      g.fillStyle='rgba(244,220,132,.38)';
      g.fillRect(60,0,8,128);
    }
    if(type==='sidewalk'||type==='civic'){
      g.strokeStyle='rgba(70,74,70,.22)';
      g.strokeRect(.5,.5,127,127);
    }
    if(type==='water'){
      g.strokeStyle='rgba(213,245,249,.35)';
      g.beginPath();g.moveTo(0,40);g.bezierCurveTo(32,28,96,52,128,36);g.stroke();
    }
    textureCache[type]=c;
    return c;
  }

  ['grass','earth','road','sidewalk','sand','water','park','industrial','civic'].forEach(makeTexture);

  function pattern(ctx,type){
    if(!patternCache[type])patternCache[type]=ctx.createPattern(textureCache[type],'repeat');
    return patternCache[type];
  }

  function fillQuad(ctx,x0,z0,x1,z1,type,alpha){
    const a=PJ(x0,.04,z0),b=PJ(x1,.04,z0),c=PJ(x1,.04,z1),d=PJ(x0,.04,z1);
    if(!a||!b||!c||!d)return;
    ctx.save();
    ctx.globalAlpha=alpha==null?1:alpha;
    ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);
    ctx.lineTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.closePath();
    ctx.fillStyle=pattern(ctx,type);ctx.fill();
    ctx.restore();
  }

  function line(ctx,x0,z0,x1,z1,color,width,dash){
    const a=PJ(x0,.08,z0),b=PJ(x1,.08,z1);
    if(!a||!b)return;
    ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width||1;
    if(dash)ctx.setLineDash(dash);
    ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
    ctx.restore();
  }

  function classify(x,z){
    if(x>104&&z>-148&&z<76)return 'water';
    if(x>88&&x<106)return 'sand';
    if(x>38&&x<104&&z>-38&&z<38)return 'industrial';
    if(x>-38&&x<38&&z>-112&&z<-38)return 'civic';
    if((x>-34&&x<-18&&z>16&&z<32)||(x>-32&&x<-20&&z>-72&&z<-58)||(x>86&&x<90&&z>-86&&z<-70))return 'park';
    if(x>-38&&x<38&&z>38)return 'earth';
    return 'grass';
  }

  function drawCleanGrid(cx,cz0){
    if(typeof WORLD3D_MODE==='undefined'||!WORLD3D_MODE)return;
    if(typeof upFloor!=='undefined'&&upFloor)return;

    ctx.save();
    ctx.beginPath();ctx.rect(0,hy,SW,SH-hy);ctx.clip();

    const x0=cx-84,x1=cx+84,z0=cz0-88,z1=cz0+88;
    for(let z=Math.floor(z0/BLOCK)*BLOCK;z<z1;z+=BLOCK){
      for(let x=Math.floor(x0/BLOCK)*BLOCK;x<x1;x+=BLOCK){
        fillQuad(ctx,x,z,Math.min(x+BLOCK,x1),Math.min(z+BLOCK,z1),classify(x+4,z+4),.92);
      }
    }

    fillQuad(ctx,-5,-148,5,76,'road',1);
    fillQuad(ctx,70,-148,82,76,'road',1);
    fillQuad(ctx,-76,-5,105,5,'road',1);
    fillQuad(ctx,-76,-82,105,-70,'road',1);
    fillQuad(ctx,-148,-156,100,-148,'road',1);
    fillQuad(ctx,-148,80,100,88,'road',1);
    fillQuad(ctx,-92,-196,-84,120,'road',1);

    fillQuad(ctx,-32,-72,-20,-58,'park',1);
    fillQuad(ctx,-31,-38,-21,-24,'park',1);
    fillQuad(ctx,86,-86,90,-70,'park',1);

    line(ctx,0,-148,0,76,'rgba(255,218,112,.90)',1.2,[7,7]);
    line(ctx,76,-148,76,76,'rgba(255,218,112,.90)',1.2,[7,7]);
    line(ctx,-76,0,105,0,'rgba(255,218,112,.90)',1.2,[7,7]);
    line(ctx,-76,-76,105,-76,'rgba(255,218,112,.90)',1.2,[7,7]);

    if(WORLD3D_GRID_VISIBLE){
      const grid=typeof WSD!=='undefined'&&WSD.GRID?WSD.GRID:null;
      const cs=grid&&grid.cellSize?grid.cellSize:2;
      const ss=grid&&grid.subCellSize?grid.subCellSize():cs/4;
      ctx.strokeStyle='rgba(24,34,45,.13)';
      ctx.lineWidth=.7;
      for(let x=Math.floor(x0/ss)*ss;x<x1;x+=ss){
        const a=PJ(x,.10,z0),b=PJ(x,.10,z1);
        if(a&&b){ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
      }
      for(let z=Math.floor(z0/ss)*ss;z<z1;z+=ss){
        const a=PJ(x0,.10,z),b=PJ(x1,.10,z);
        if(a&&b){ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
      }
      ctx.strokeStyle='rgba(15,23,42,.42)';
      ctx.lineWidth=1.2;
      for(let x=Math.floor(x0/cs)*cs;x<x1;x+=cs){
        const a=PJ(x,.12,z0),b=PJ(x,.12,z1);
        if(a&&b){ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
      }
      for(let z=Math.floor(z0/cs)*cs;z<z1;z+=cs){
        const a=PJ(x0,.12,z),b=PJ(x1,.12,z);
        if(a&&b){ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
      }
    }
    ctx.restore();
  }

  window.drawWorld3DCells=drawCleanGrid;
})();
