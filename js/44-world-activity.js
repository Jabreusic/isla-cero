// ISLA CERO — 44: NIVELES DE ACTIVIDAD DEL MUNDO SEGÚN PROXIMIDAD
const WORLD_ACTIVITY={
  nearRadius:30,
  mediumRadius:70,
  collisionRadius:52,
  mediumInterval:.12,
  backgroundInterval:.24,
  _steps:new WeakMap(),

  isCritical(npc){
    const goal=npc&&npc.L&&npc.L.gl;
    return !!(npc&&(npc===cur||npc===riding||
      typeof NP!=='undefined'&&NP.includes(npc)||
      npc.errand||npc.publicServiceAssignment||npc.transportAssignment||
      goal&&(goal.tx===pl||goal.act==='chase')));
  },

  isInCameraRange(npc){
    if(typeof CX!=='number'||typeof CZ0!=='number')return false;
    const x=npc.px!==undefined?npc.px:npc.x;
    const z=npc.pz!==undefined?npc.pz:npc.z;
    return Math.abs(x-CX)<74&&CZ0-z>-14&&CZ0-z<90;
  },

  tierFor(npc){
    if(this.isCritical(npc)||this.isInCameraRange(npc))return'full';
    const x=npc.px!==undefined?npc.px:npc.x;
    const z=npc.pz!==undefined?npc.pz:npc.z;
    const dx=x-pl.x,dz=z-pl.z,d2=dx*dx+dz*dz;
    const state=this._steps.get(npc);
    if(state&&state.tier==='full'&&d2<=36*36)return'full';
    if(state&&(state.tier==='full'||state.tier==='medium')&&d2<=76*76)return'medium';
    if(d2<=this.nearRadius*this.nearRadius)return'full';
    if(d2<=this.mediumRadius*this.mediumRadius)return'medium';
    return'background';
  },

  navigationDt(npc,dt){
    let state=this._steps.get(npc);
    if(!state){
      state={tier:'',elapsed:0};
      this._steps.set(npc,state);
      return dt;
    }

    const tier=this.tierFor(npc);
    if(tier==='full'){
      state.tier=tier;
      state.elapsed=0;
      return dt;
    }
    if(state.tier!==tier){
      state.tier=tier;
      state.elapsed=0;
    }
    state.elapsed+=dt;
    const interval=tier==='medium'?this.mediumInterval:this.backgroundInterval;
    if(state.elapsed<interval)return 0;
    const elapsed=state.elapsed;
    state.elapsed=0;
    return elapsed;
  },

  routeInterval(npc){
    const tier=this.tierFor(npc);
    return tier==='full'?.18:tier==='medium'?.26:.42;
  },

  collisionRelevant(npc){
    if(this.isCritical(npc)||this.isInCameraRange(npc))return true;
    const x=npc.px!==undefined?npc.px:npc.x;
    const z=npc.pz!==undefined?npc.pz:npc.z;
    const dx=x-pl.x,dz=z-pl.z;
    return dx*dx+dz*dz<=this.collisionRadius*this.collisionRadius;
  }
};
