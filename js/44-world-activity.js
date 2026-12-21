// ISLA CERO — 44: NIVELES DE ACTIVIDAD DEL MUNDO SEGÚN PROXIMIDAD
const WORLD_ACTIVITY={
  nearRadius:30,
  mediumRadius:70,
  farRadius:160,
  collisionRadius:36,
  mediumInterval:.12,
  backgroundInterval:.24,
  farInterval:1.2,
  veryFarInterval:6,
  _steps:new WeakMap(),
  _simulationSteps:new WeakMap(),

  isCritical(npc){
    if(!npc)return false;
    const goal=npc.L&&npc.L.gl;
    if(npc===cur||npc===riding||(goal&&(goal.tx===pl||goal.act==='chase')))return true;
    if(npc.errand||npc.publicServiceAssignment||npc.transportAssignment){
      const x=npc.px!==undefined?npc.px:npc.x;
      const z=npc.pz!==undefined?npc.pz:npc.z;
      if(typeof pl==='undefined'||!Number.isFinite(x)||!Number.isFinite(z))return true;
      const dx=x-pl.x,dz=z-pl.z;
      return dx*dx+dz*dz<=this.mediumRadius*this.mediumRadius;
    }
    return false;
  },

  isInCameraRange(npc){
    const x=npc.px!==undefined?npc.px:npc.x;
    const z=npc.pz!==undefined?npc.pz:npc.z;
    const pilot=typeof window!=='undefined'&&window.ISLA_PILOT_3D;
    if(pilot&&pilot.active&&typeof pilot.isPointInCameraRange==='function'){
      const visible=pilot.isPointInCameraRange(x,z);
      if(typeof visible==='boolean')return visible;
    }
    if(typeof CX!=='number'||typeof CZ0!=='number')return false;
    return Math.abs(x-CX)<74&&CZ0-z>-14&&CZ0-z<90;
  },

  tierFor(npc){
    if(this.isCritical(npc)||this.isInCameraRange(npc))return'full';
    const x=npc.px!==undefined?npc.px:npc.x;
    const z=npc.pz!==undefined?npc.pz:npc.z;
    const dx=x-pl.x,dz=z-pl.z,d2=dx*dx+dz*dz;
    const state=this._steps.get(npc)||this._simulationSteps.get(npc);
    if(state&&state.tier==='full'&&d2<=36*36)return'full';
    if(state&&(state.tier==='full'||state.tier==='medium')&&d2<=76*76)return'medium';
    if(state&&state.tier==='far'&&d2<=166*166)return'far';
    if(state&&state.tier==='veryFar'&&d2>144*144)return'veryFar';
    if(d2<=this.nearRadius*this.nearRadius)return'full';
    if(d2<=this.mediumRadius*this.mediumRadius)return'medium';
    if(d2<=this.farRadius*this.farRadius)return'far';
    return'veryFar';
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
    const interval=tier==='medium'?this.mediumInterval:
      tier==='far'?this.farInterval:
      tier==='veryFar'?this.veryFarInterval:this.backgroundInterval;
    if(state.elapsed<interval)return 0;
    const elapsed=state.elapsed;
    state.elapsed=0;
    return elapsed;
  },

  simulationStep(npc,dt){
    let state=this._simulationSteps.get(npc);
    if(!state){
      state={tier:'',elapsed:0};
      this._simulationSteps.set(npc,state);
    }

    const tier=this.tierFor(npc);
    if(state.tier!==tier){
      state.tier=tier;
      state.elapsed=0;
    }
    if(tier==='full')return{tier,dt,detailed:true};

    state.elapsed+=dt;
    const interval=tier==='medium'?this.mediumInterval:
      tier==='far'?this.farInterval:this.veryFarInterval;
    if(state.elapsed<interval)return null;
    const elapsed=state.elapsed;
    state.elapsed=0;
    return{tier,dt:elapsed,detailed:tier==='medium'};
  },

  routeInterval(npc){
    const tier=this.tierFor(npc);
    return tier==='full'?.18:tier==='medium'?.26:
      tier==='far'?1.2:6;
  },

  collisionRelevant(npc){
    if(this.isCritical(npc)||this.isInCameraRange(npc))return true;
    const x=npc.px!==undefined?npc.px:npc.x;
    const z=npc.pz!==undefined?npc.pz:npc.z;
    const dx=x-pl.x,dz=z-pl.z;
    return dx*dx+dz*dz<=this.collisionRadius*this.collisionRadius;
  }
};
