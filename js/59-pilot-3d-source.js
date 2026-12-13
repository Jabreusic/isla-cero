// Puente de solo lectura: la escena 3D consulta la simulación vigente.
window.ISLA_PILOT_SOURCE={
  districtId:'barrio',
  staticWorld(){
    WSD.ensure();
    return{
      bounds:WSD.DISTRICTS.barrio.bounds,
      roads:WSD.roadNetwork().filter(road=>WSD.boxesOverlap(road,WSD.DISTRICTS.barrio.bounds,0)),
      sidewalks:WSD.sidewalks().filter(side=>WSD.boxesOverlap(side,WSD.DISTRICTS.barrio.bounds,0)),
      protectedAreas:WSD.PROTECTED.filter(area=>area.district==='barrio')
    };
  },
  buildings(){
    WSD.ensure();
    return Object.values(WSD.entities).filter(entity=>entity.district==='barrio');
  },
  frame(){
    return{
      player:pl,
      district:WSD.districtForPoint(pl.x,pl.z),
      inside:!!inBld||!!upFloor,
      riding:!!riding,
      hour:S.t/60,
      blackout:typeof BLK!=='undefined'&&!!BLK,
      npcs:NP.concat(PD,AM),
      vehicles:VH
    };
  },
  renderCharacterCard(character,output,player=false){
    const size=128,height=160,unit=43;
    const out=output.getContext('2d');
    ctx.save();
    ctx.setTransform(1,0,0,1,0,0);
    const paint=background=>{
      ctx.fillStyle=background;
      ctx.fillRect(0,0,size,height);
      if(player){
        const aiming=typeof COMBAT!=='undefined'&&!!(COMBAT.live&&COMBAT.live.aiming);
        const activity=typeof resolveEntityAnim==='function'
          ?resolveEntityAnim(pl,{mv:pl.mv,tired:S.e<20||!!S.inj,aiming})
          :(pl.at>tm?pl.aa:pl.pose?pl.pose:(S.e<20||S.inj)?'tired':pl.mv?'walk':undefined);
        sprite(plColor(),size/2,145,unit,9,pl.mv,pl.fx>=0?1:-1,0,false,
          activity,pl.bk,pl.fm,false);
      }else{
        const activity=typeof resolveEntityAnim==='function'
          ?resolveEntityAnim(character,{mv:character.mv,rushing:character.rushing,schedAct:!character.mv?character.sAct:''})
          :(character.at>tm?character.aa:character.rushing&&character.mv?'run':!character.mv?character.sAct:undefined);
        sprite(character.c||'#8b9aa5',size/2,145,unit,character.k||0,
          character.mv||0,character.fx||1,0,false,activity,character.bk,character.fm,false,
          character.L&&character.L.clothesDirty||0);
      }
      return ctx.getImageData(0,0,size,height);
    };
    const dark=paint('#000000'),light=paint('#ffffff');
    const pixels=dark.data,white=light.data;
    for(let i=0;i<pixels.length;i+=4){
      const alpha=255-((white[i]-pixels[i])+(white[i+1]-pixels[i+1])+(white[i+2]-pixels[i+2]))/3;
      if(alpha<3){pixels[i]=pixels[i+1]=pixels[i+2]=pixels[i+3]=0;continue}
      const gain=255/alpha;
      pixels[i]=Math.min(255,pixels[i]*gain);
      pixels[i+1]=Math.min(255,pixels[i+1]*gain);
      pixels[i+2]=Math.min(255,pixels[i+2]*gain);
      pixels[i+3]=alpha;
    }
    out.putImageData(dark,0,0);
    ctx.restore();
  }
};
