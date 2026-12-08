// ISLA CERO — 50: Mundo fisico independiente reconstruido sobre una cuadrícula maestra
(function(){
  'use strict';
  const canvas=document.getElementById('world');
  const ctx=canvas.getContext('2d',{alpha:false});
  const status=document.getElementById('status');

  const GRID={master:2,sub:0.5,lot:10,road:10,sidewalk:2,entrance:2,utility:1,buildingGap:2};
  const CELL=GRID.master;
  const LOT=GRID.lot;
  const WORLD={x0:-160,x1:224,z0:-220,z1:164};
  let showGrid=true,showSubcells=false,showParcels=true,showRoads=true;
  let scale=2.15,cam={x:0,z:-28},drag=null;
  const keys={};

  const roads=[
    {id:'avenida_oeste',x0:-5,x1:5,z0:-220,z1:164},
    {id:'avenida_este',x0:70,x1:82,z0:-220,z1:164},
    {id:'avenida_sur',x0:-160,x1:224,z0:-5,z1:5},
    {id:'avenida_norte',x0:-160,x1:224,z0:-82,z1:-70},
    {id:'perimetro_norte',x0:-160,x1:224,z0:-156,z1:-148},
    {id:'perimetro_sur',x0:-160,x1:224,z0:80,z1:88},
    {id:'perimetro_oeste',x0:-92,x1:-84,z0:-220,z1:164}
  ];

  const protectedAreas=[
    {name:'Cancha Sur',x:-31,z:24,w:10,d:8,c:'#64748b'},
    {name:'Parque Sur',x:-26,z:18,w:12,d:6,c:'#4d7c0f'},
    {name:'Plaza Cívica',x:-26,z:-64,w:14,d:14,c:'#4d7c0f'},
    {name:'Explanada',x:18,z:-43,w:18,d:4,c:'#cbd5b8'},
    {name:'Parque Costero',x:88,z:-78,w:4,d:16,c:'#65a30d'},
    {name:'Piscina Hotel',x:52,z:-96,w:7,d:5,c:'#22d3ee'},
    {name:'Malecón',x:96,z:-76,w:2,d:72,c:'#c28b5b'},
    {name:'Patio Grúa',x:98,z:-6,w:12,d:52,c:'#52525b'}
  ];

  const districts=[
    {name:'Lomas Oeste',x:-160,z:-112,w:122,d:150,c:'#4d7c3f'},
    {name:'Valle Verde',x:-160,z:-220,w:122,d:108,c:'#5f8d51'},
    {name:'Centro Norte',x:-38,z:-220,w:76,d:108,c:'#6b7280'},
    {name:'Bahía Esmeralda',x:38,z:-220,w:68,d:108,c:'#d6c596'},
    {name:'Barrio Sur',x:-38,z:-38,w:76,d:76,c:'#c9a66b'},
    {name:'Distrito Central',x:-38,z:-112,w:76,d:74,c:'#b3beca'},
    {name:'Zona Industrial',x:38,z:-38,w:66,d:76,c:'#7c828a'},
    {name:'Costa Dorada',x:38,z:-112,w:66,d:74,c:'#e8d8b0'},
    {name:'Ensanche Sur',x:-38,z:38,w:76,d:108,c:'#c4a87c'},
    {name:'Complejo Industrial Sur',x:38,z:38,w:68,d:108,c:'#646970'}
  ];

  const buildings=[];

  function snap(n){return Math.round(n/CELL)*CELL}
  function snapSize(n){return Math.max(CELL,Math.round(n/CELL)*CELL)}

  function roadOverlap(box){
    const sidewalkMargin=4;
    return roads.some(r=>{
      const horizontal=(r.z1-r.z0)<(r.x1-r.x0);
      if(horizontal){
        return box.x0<r.x1+sidewalkMargin&&box.x1>r.x0-sidewalkMargin&&
          box.z0<r.z1+sidewalkMargin&&box.z1>r.z0-sidewalkMargin;
      }
      return box.x0<r.x1+sidewalkMargin&&box.x1>r.x0-sidewalkMargin&&
        box.z0<r.z1+sidewalkMargin&&box.z1>r.z0-sidewalkMargin;
    });
  }

  function protectedOverlap(box){
    return protectedAreas.some(p=>{
      const x0=p.x-p.w/2,x1=p.x+p.w/2,z0=p.z-p.d/2,z1=p.z+p.d/2;
      return box.x0<x1&&box.x1>x0&&box.z0<z1&&box.z1>z0;
    });
  }

  function districtColor(x,z){
    const d=districts.find(q=>x>=q.x&&x<q.x+q.w&&z>=q.z&&z<q.z+q.d);
    return d?d.c:'#5c7a49';
  }

  function nearestRoadFront(x,z,w,d){
    const candidates=[];
    for(const r of roads){
      if(r.x1-r.x0>=r.z1-r.z0){
        if(x+w/2<r.x0||x-w/2>r.x1)continue;
        candidates.push({side:'north',distance:Math.abs(z+d/2-r.z0),edge:z+d/2});
        candidates.push({side:'south',distance:Math.abs(z-d/2-r.z1),edge:z-d/2});
      }else{
        if(z+d/2<r.z0||z-d/2>r.z1)continue;
        candidates.push({side:'east',distance:Math.abs(x-w/2-r.x1),edge:x-w/2});
        candidates.push({side:'west',distance:Math.abs(x+w/2-r.x0),edge:x+w/2});
      }
    }
    candidates.sort((a,b)=>a.distance-b.distance);
    return candidates[0]||{side:'south',distance:0,edge:z-d/2};
  }

  function addBuilding(x,z,w,d,category){
    x=snap(x);z=snap(z);w=snapSize(w);d=snapSize(d);
    w=Math.min(w,6);d=Math.min(d,6);
    const box={x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2};
    if(box.x0<WORLD.x0||box.x1>WORLD.x1||box.z0<WORLD.z0||box.z1>WORLD.z1)return false;
    if(roadOverlap(box)||protectedOverlap(box))return false;
    if(buildings.some(b=>{
      const m=.45;
      return box.x0<b.x1+m&&box.x1> b.x0-m&&box.z0<b.z1+m&&box.z1>b.z0-m;
    }))return false;
    const colors={
      barrio:['#d97706','#dc2626','#2a9d8f','#e9c46a','#9b5de5','#78716c'],
      central:['#64748b','#475569','#3b82f6','#0284c7','#334155'],
      industrial:['#78716c','#57534e','#9a3412','#52525b','#64748b'],
      playa:['#f59e0b','#06b6d4','#fb7185','#fde047','#f97316'],
      regional:['#9b5de5','#e76f51','#f4a261','#2a9d8f','#38bdf8']
    };
    const pal=colors[category]||colors.regional;
    const frontage=nearestRoadFront(x,z,w,d);
    const entrance={
      side:frontage.side,
      w:GRID.entrance,
      d:.5
    };
    const utility={
      side:frontage.side,
      w:GRID.utility,
      d:GRID.utility
    };
    buildings.push(Object.assign(box,{
      x,z,w,d,
      c:pal[Math.abs(((x*17+z*31)/2)|0)%pal.length],
      category,frontage,entrance,utility
    }));
    return true;
  }

  function seedBuildings(){
    for(let z=-34;z<=34;z+=LOT){
      for(let x=-34;x<=34;x+=LOT){
        addBuilding(x,z,6,6,'barrio');
      }
    }
    for(let z=-108;z<=-42;z+=LOT){
      for(let x=-34;x<=34;x+=LOT){
        addBuilding(x,z,8,6,'central');
      }
    }
    for(let z=-34;z<=34;z+=LOT){
      for(let x=42;x<=94;x+=LOT){
        addBuilding(x,z,8,6,'industrial');
      }
    }
    for(let z=-108;z<=-42;z+=LOT){
      for(let x=42;x<=86;x+=LOT){
        addBuilding(x,z,8,6,'playa');
      }
    }

    const regions=[
      {x0:-148,x1:-44,z0:-204,z1:-44,category:'regional'},
      {x0:-148,x1:-44,z0:44,z1:132,category:'regional'},
      {x0:-34,x1:34,z0:-204,z1:-122,category:'central'},
      {x0:-34,x1:34,z0:44,z1:132,category:'barrio'},
      {x0:42,x1:104,z0:-204,z1:-122,category:'playa'},
      {x0:42,x1:104,z0:44,z1:132,category:'industrial'}
    ];
    for(const r of regions){
      for(let z=r.z0+5;z<r.z1;z+=LOT){
        for(let x=r.x0+5;x<r.x1;x+=LOT)addBuilding(x,z,6,6,r.category);
      }
    }

    addBuilding(-13,-10,8,6,'barrio');
    addBuilding(13,-10,10,6,'industrial');
    addBuilding(-13,11,10,6,'barrio');
    addBuilding(-15,34,8,6,'barrio');
    addBuilding(-14,-88,12,8,'central');
    addBuilding(16,-88,10,6,'central');
    addBuilding(60,-88,12,8,'playa');
    addBuilding(90,-12,12,6,'industrial');
  }
  seedBuildings();

  function resize(){
    const dpr=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.floor(innerWidth*dpr);
    canvas.height=Math.floor(innerHeight*dpr);
    canvas.style.width=innerWidth+'px';
    canvas.style.height=innerHeight+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }

  function worldToScreen(x,z){
    return{x:innerWidth/2+(x-cam.x)*scale,y:innerHeight/2+(cam.z-z)*scale};
  }
  function screenToWorld(sx,sy){
    return{x:cam.x+(sx-innerWidth/2)/scale,z:cam.z-(sy-innerHeight/2)/scale};
  }

  function inView(x,z,pad){
    const p=worldToScreen(x,z);
    return p.x>-pad&&p.x<innerWidth+pad&&p.y>-pad&&p.y<innerHeight+pad;
  }

  function drawDistricts(){
    ctx.fillStyle='#eadbb6';
    ctx.fillRect(0,0,innerWidth,innerHeight);
    for(const d of districts){
      const a=worldToScreen(d.x,d.z+d.d);
      const b=worldToScreen(d.x+d.w,d.z);
      ctx.fillStyle='rgba(234,219,182,.18)';
      ctx.fillRect(a.x,b.y,b.x-a.x,a.y-b.y);
      ctx.strokeStyle='rgba(15,23,42,.22)';
      ctx.lineWidth=Math.max(.5,scale*.08);
      ctx.strokeRect(a.x,b.y,b.x-a.x,a.y-b.y);
    }
  }

  function draw(){
    ctx.fillStyle='#07111f';
    ctx.fillRect(0,0,innerWidth,innerHeight);
    drawDistricts();

    if(showRoads){
      for(const r of roads){
        const a=worldToScreen(r.x0,r.z1),b=worldToScreen(r.x1,r.z1);
        const c=worldToScreen(r.x1,r.z0);
        const horizontal=(r.z1-r.z0)<(r.x1-r.x0);
        if(horizontal){
          const northA=worldToScreen(r.x0,r.z1),northB=worldToScreen(r.x1,r.z1+2);
          const southA=worldToScreen(r.x0,r.z0-2),southB=worldToScreen(r.x1,r.z0);
          ctx.fillStyle='#b9b09b';
          ctx.fillRect(northA.x,southB.y,northB.x-northA.x,northB.y-southB.y);
          ctx.fillRect(southA.x,southB.y,southB.x-southA.x,northA.y-southA.y);
        }else{
          const westA=worldToScreen(r.x0-2,r.z1),westB=worldToScreen(r.x0,r.z0);
          const eastA=worldToScreen(r.x1,r.z1),eastB=worldToScreen(r.x1+2,r.z0);
          ctx.fillStyle='#b9b09b';
          ctx.fillRect(westA.x,westB.y,westB.x-westA.x,westA.y-westB.y);
          ctx.fillRect(eastA.x,eastB.y,eastB.x-eastA.x,eastA.y-eastB.y);
        }
        ctx.fillStyle='#34404a';
        ctx.fillRect(a.x,a.y,c.x-a.x,c.y-a.y);
        ctx.strokeStyle='rgba(255,218,112,.92)';
        ctx.lineWidth=Math.max(1,scale*.08);
        ctx.setLineDash([Math.max(3,scale*.8),Math.max(3,scale*.8)]);
        const hz=r.z1-r.z0<r.x1-r.x0;
        if(hz){
          const y0=worldToScreen(r.x0,(r.z0+r.z1)/2).y;
          ctx.beginPath();ctx.moveTo(worldToScreen(r.x0,(r.z0+r.z1)/2).x,y0);ctx.lineTo(worldToScreen(r.x1,(r.z0+r.z1)/2).x,y0);ctx.stroke();
        }else{
          const x0=worldToScreen((r.x0+r.x1)/2,r.z0).x;
          ctx.beginPath();ctx.moveTo(x0,worldToScreen((r.x0+r.x1)/2,r.z0).y);ctx.lineTo(x0,worldToScreen((r.x0+r.x1)/2,r.z1).y);ctx.stroke();
        }
        ctx.setLineDash([]);
      }
    }

    if(showProtected){
      for(const p of protectedAreas){
        const a=worldToScreen(p.x-p.w/2,p.z+p.d/2),b=worldToScreen(p.x+p.w/2,p.z-p.d/2);
        ctx.fillStyle=p.c;ctx.fillRect(a.x,b.y,b.x-a.x,a.y-b.y);
        ctx.strokeStyle='rgba(248,250,252,.50)';
        ctx.strokeRect(a.x,b.y,b.x-a.x,a.y-b.y);
        if(scale>1.2){
          const center=worldToScreen(p.x,p.z);
          ctx.fillStyle='rgba(255,255,255,.88)';
          ctx.font=`700 ${Math.max(8,scale*2.4)}px system-ui`;
          ctx.textAlign='center';
          ctx.textBaseline='middle';
          ctx.fillText(p.name,center.x,center.y);
        }
      }
    }

    for(const b of buildings){
      if(!inView(b.x,b.z,30))continue;
      const lotA=worldToScreen(b.x-LOT/2,b.z+LOT/2);
      const lotC=worldToScreen(b.x+LOT/2,b.z-LOT/2);
      ctx.fillStyle='#eadbb6';
      ctx.fillRect(lotA.x,lotC.y,lotC.x-lotA.x,lotA.y-lotC.y);
      ctx.strokeStyle='rgba(15,23,42,.20)';
      ctx.lineWidth=Math.max(.5,scale*.05);
      ctx.strokeRect(lotA.x,lotC.y,lotC.x-lotA.x,lotA.y-lotC.y);

      const a=worldToScreen(b.x-b.w/2,b.z+b.d/2),c=worldToScreen(b.x+b.w/2,b.z-b.d/2);
      ctx.fillStyle=b.c;
      ctx.fillRect(a.x,c.y,c.x-a.x,a.y-c.y);
      ctx.strokeStyle='rgba(15,23,42,.80)';
      ctx.lineWidth=Math.max(1,scale*.12);
      ctx.strokeRect(a.x,c.y,c.x-a.x,a.y-c.y);

      const side=b.frontage.side;
      let entry={x:b.x,z:b.z+b.d/2,w:2,d:.5};
      let meter={x:b.x+b.w/2-1,z:b.z+b.d/2-1,w:1,d:1};
      if(side==='south'){
        entry={x:b.x,z:b.z-b.d/2,w:2,d:.5};
        meter={x:b.x+b.w/2-1,z:b.z-b.d/2+1,w:1,d:1};
      }else if(side==='east'){
        entry={x:b.x-b.w/2,z:b.z,w:.5,d:2};
        meter={x:b.x-b.w/2+1,z:b.z-b.d/2+1,w:1,d:1};
      }else if(side==='west'){
        entry={x:b.x+b.w/2,z:b.z,w:.5,d:2};
        meter={x:b.x+b.w/2-1,z:b.z-b.d/2+1,w:1,d:1};
      }
      const ea=worldToScreen(entry.x-entry.w/2,entry.z+entry.d/2);
      const ec=worldToScreen(entry.x+entry.w/2,entry.z-entry.d/2);
      ctx.fillStyle='#fff7ce';
      ctx.fillRect(ea.x,ec.y,ec.x-ea.x,ea.y-ec.y);
      ctx.strokeStyle='#5d4a32';
      ctx.lineWidth=Math.max(.5,scale*.08);
      ctx.strokeRect(ea.x,ec.y,ec.x-ea.x,ea.y-ec.y);

      const ma=worldToScreen(meter.x-meter.w/2,meter.z+meter.d/2);
      const mc=worldToScreen(meter.x+meter.w/2,meter.z-meter.d/2);
      ctx.fillStyle='#159aa8';
      ctx.beginPath();
      ctx.arc((ma.x+mc.x)/2,(ma.y+mc.y)/2,Math.max(2,scale*.28),0,Math.PI*2);
      ctx.fill();
      ctx.strokeStyle='#083b43';
      ctx.lineWidth=Math.max(.5,scale*.05);
      ctx.stroke();
    }

    if(showSubcells){
      ctx.strokeStyle='rgba(15,23,42,.18)';
      ctx.lineWidth=Math.max(.35,scale*.025);
      for(let x=Math.ceil(WORLD.x0/GRID.sub)*GRID.sub;x<=WORLD.x1;x+=GRID.sub){
        const a=worldToScreen(x,WORLD.z0),b=worldToScreen(x,WORLD.z1);
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
      }
      for(let z=Math.ceil(WORLD.z0/GRID.sub)*GRID.sub;z<=WORLD.z1;z+=GRID.sub){
        const a=worldToScreen(WORLD.x0,z),b=worldToScreen(WORLD.x1,z);
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
      }
    }

    if(showParcels){
      ctx.strokeStyle='rgba(15,23,42,.28)';
      ctx.lineWidth=Math.max(.5,scale*.12);
      for(let x=Math.ceil(WORLD.x0/LOT)*LOT;x<=WORLD.x1;x+=LOT){
        const a=worldToScreen(x,WORLD.z0),b=worldToScreen(x,WORLD.z1);
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
      }
      for(let z=Math.ceil(WORLD.z0/LOT)*LOT;z<=WORLD.z1;z+=LOT){
        const a=worldToScreen(WORLD.x0,z),b=worldToScreen(WORLD.x1,z);
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
      }
    }

    if(showGrid){
      ctx.strokeStyle='rgba(15,23,42,.13)';
      ctx.lineWidth=Math.max(.5,scale*.04);
      for(let x=Math.ceil(WORLD.x0/CELL)*CELL;x<=WORLD.x1;x+=CELL){
        const a=worldToScreen(x,WORLD.z0),b=worldToScreen(x,WORLD.z1);
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
      }
      for(let z=Math.ceil(WORLD.z0/CELL)*CELL;z<=WORLD.z1;z+=CELL){
        const a=worldToScreen(WORLD.x0,z),b=worldToScreen(WORLD.x1,z);
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
      }
    }

    let invalid=0;
    for(const b of buildings){
      const box={x0:b.x-b.w/2,x1:b.x+b.w/2,z0:b.z-b.d/2,z1:b.z+b.d/2};
      if(roadOverlap(box)||protectedOverlap(box))invalid++;
    }
    status.textContent=`${buildings.length} edificios · lote 10 m · edificio 6 m máx. · ${invalid?'INVALIDO: '+invalid:'celdas válidas'}`;
  }

  let showProtected=true;
  addEventListener('resize',()=>{resize();draw()});
  addEventListener('keydown',e=>{
    keys[e.key.toLowerCase()]=true;
  });
  addEventListener('keyup',e=>{
    keys[e.key.toLowerCase()]=false;
  });
  canvas.addEventListener('mousedown',e=>{
    drag={x:e.clientX,y:e.clientY,cx:cam.x,cz:cam.z};
  });
  addEventListener('mousemove',e=>{
    if(!drag)return;
    cam.x=drag.cx-(e.clientX-drag.x)/scale;
    cam.z=drag.cz+(e.clientY-drag.y)/scale;
  });
  addEventListener('mouseup',()=>{drag=null});
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    scale=Math.max(.55,Math.min(7,scale*(e.deltaY<0?1.12:.89)));
  },{passive:false});

  document.getElementById('grid').onclick=e=>{
    showGrid=!showGrid;e.currentTarget.classList.toggle('active',showGrid);draw();
  };
  document.getElementById('subcells').onclick=e=>{
    showSubcells=!showSubcells;e.currentTarget.classList.toggle('active',showSubcells);draw();
  };
  document.getElementById('parcels').onclick=e=>{
    showParcels=!showParcels;e.currentTarget.classList.toggle('active',showParcels);draw();
  };
  document.getElementById('roads').onclick=e=>{
    showRoads=!showRoads;showProtected=!showProtected;e.currentTarget.classList.toggle('active',showRoads);draw();
  };
  document.getElementById('center').onclick=()=>{
    cam={x:0,z:-28};scale=2.15;draw();
  };

  function loop(){
    let dx=0,dz=0;
    if(keys.w||keys.arrowup)dz+=1;
    if(keys.s||keys.arrowdown)dz-=1;
    if(keys.a||keys.arrowleft)dx-=1;
    if(keys.d||keys.arrowright)dx+=1;
    if(dx||dz){
      const k=.8*(keys.shift?2:1);
      cam.x+=dx*k/scale;cam.z+=dz*k/scale;
    }
    draw();
    requestAnimationFrame(loop);
  }

  resize();
  draw();
  requestAnimationFrame(loop);
})();
