const DEFAULTS={cellSize:4,queryInterval:160,selectionMargin:.42};

function pointOf(entity){
  const point=entity.interactionPoint||entity.position||entity;
  const x=Number(point.x),y=point.y===undefined?0:Number(point.y),z=Number(point.z);
  return Number.isFinite(x)&&Number.isFinite(y)&&Number.isFinite(z)?{x,y,z}:null;
}

function actionOf(entity,name){
  const actions=entity.actions||{};
  const action=actions[name]||entity[`${name}Action`];
  if(typeof action==='function')return{run:action,label:name==='primary'?'Interactuar':'Acción secundaria'};
  if(!action||typeof action.run!=='function')return null;
  return action;
}

function isAvailable(entity,action,context){
  if(!action)return false;
  if(typeof entity.available==='function'&&!entity.available(context))return false;
  if(entity.available===false)return false;
  if(typeof action.available==='function'&&!action.available(context,entity))return false;
  if(action.available===false)return false;
  if(typeof entity.condition==='function'&&!entity.condition(context))return false;
  if(typeof action.condition==='function'&&!action.condition(context,entity))return false;
  return true;
}

export class ContextualInteractionRegistry{
  constructor(options={}){
    this.options={...DEFAULTS,...options};
    this.entities=new Map();
    this.cells=new Map();
    this.entityCells=new Map();
    this.sources=new Map();
    this.selectedId=null;
    this.pinnedId=null;
    this.candidates=[];
    this.lastUpdate=-Infinity;
    this.busy=false;
    this.context=null;
  }

  register(entity){
    if(!entity||typeof entity.id!=='string'||!entity.id.trim())
      throw new TypeError('Las entidades interactivas requieren un identificador único.');
    if(!pointOf(entity))throw new TypeError(`Posición inválida para ${entity.id}.`);
    if(this.entities.has(entity.id))this.#removeFromCell(entity.id);
    this.entities.set(entity.id,entity);
    this.#placeInCell(entity);
    return entity.id;
  }

  unregister(id){
    const entity=this.entities.get(id);
    if(!entity)return false;
    this.#removeFromCell(id);
    this.entities.delete(id);
    for(const ids of this.sources.values())ids.delete(id);
    if(this.pinnedId===id)this.pinnedId=null;
    if(this.selectedId===id)this.#select(null);
    return true;
  }

  replaceSource(sourceId,entities){
    if(typeof sourceId!=='string'||!sourceId)throw new TypeError('Se requiere un identificador de origen.');
    const next=new Set();
    for(const entity of entities||[]){
      if(!entity||typeof entity.id!=='string')continue;
      this.register(entity);
      next.add(entity.id);
    }
    const previous=this.sources.get(sourceId)||new Set();
    for(const id of previous)if(!next.has(id))this.unregister(id);
    this.sources.set(sourceId,next);
  }

  update(now,context){
    if(now-this.lastUpdate<this.options.queryInterval)return this.candidates;
    this.lastUpdate=now;
    this.context=context;
    if(!context||context.interactionEnabled===false||!pointOf(context.player)){
      this.candidates=[];
      this.#select(null);
      return this.candidates;
    }
    const player=pointOf(context.player);
    const radius=Math.max(0,Number(context.queryRadius)||5);
    const nearby=this.#query(player,radius);
    const candidates=[];
    for(const entity of nearby){
      const position=pointOf(entity);
      if(!position||entity.enabled===false||entity.state==='unavailable')continue;
      if(entity.floorId!==undefined&&entity.floorId!==context.floorId)continue;
      if(entity.interiorId!==undefined&&entity.interiorId!==(context.interiorId||''))continue;
      if(entity.territoryId!==undefined&&entity.territoryId!==context.territoryId)continue;
      const point=entity.interactionPoint||entity.position||entity;
      const distance=Math.hypot(point.x-player.x,(point.y||0)-player.y,point.z-player.z);
      const configuredRadius=Number(entity.radius);
      const interactableRadius=Number.isFinite(configuredRadius)?Math.max(0,configuredRadius):1.7;
      if(distance>interactableRadius)continue;
      if(this.options.hasLineOfSight&&!this.options.hasLineOfSight(player,point,entity,context))continue;
      if(typeof entity.visible==='function'&&!entity.visible(context))continue;
      const direction=Math.hypot(position.x-player.x,position.z-player.z);
      const forwardX=Math.sin(Number(context.player.heading)||0);
      const forwardZ=Math.cos(Number(context.player.heading)||0);
      const facing=direction>1e-6
        ?(forwardX*(position.x-player.x)+forwardZ*(position.z-player.z))/direction:1;
      const priority=Number(typeof entity.priority==='function'
        ?entity.priority(context):entity.priority)||0;
      const primary=actionOf(entity,'primary');
      const secondary=actionOf(entity,'secondary');
      const primaryAvailable=isAvailable(entity,primary,context);
      const secondaryAvailable=isAvailable(entity,secondary,context);
      if(!primaryAvailable&&!secondaryAvailable)continue;
      candidates.push({entity,position,distance,facing,priority,primary,secondary,
        primaryAvailable,secondaryAvailable,
        score:priority*1.5+facing*.55-distance*.25});
    }
    candidates.sort((a,b)=>b.score-a.score||a.distance-b.distance||a.entity.id.localeCompare(b.entity.id));
    if(this.aimScore){
      this.candidates=candidates;
      this.setAim(this.aimScore);
      return candidates;
    }
    if(this.pinnedId){
      const pinned=candidates.find(candidate=>candidate.entity.id===this.pinnedId);
      if(pinned){
        this.candidates=candidates;
        this.#select(pinned.entity.id);
        return candidates;
      }
      this.pinnedId=null;
    }
    const previous=candidates.find(candidate=>candidate.entity.id===this.selectedId);
    const best=candidates[0];
    this.candidates=candidates;
    if(previous&&best&&best.entity.id!==previous.entity.id
       &&best.score-previous.score<this.options.selectionMargin){
      this.#select(previous.entity.id);
    }else{
      this.#select(best?best.entity.id:null);
    }
    return candidates;
  }

  setAim(score){
    this.aimScore=score;
    this.pinnedId=null;
    if(!score)return this.#select(this.candidates[0]?.entity.id??null);
    let best=Infinity,id=null;
    for(const {entity} of this.candidates){
      const error=score(entity);
      if(error<best){best=error;id=entity.id}
    }
    this.#select(id);
  }

  cycle(step=1){
    if(this.aimScore)return this.selected;
    if(this.candidates.length<2)return this.selected;
    const index=this.candidates.findIndex(candidate=>candidate.entity.id===this.selectedId);
    const next=(Math.max(0,index)+step+this.candidates.length)%this.candidates.length;
    this.pinnedId=this.candidates[next].entity.id;
    this.#select(this.pinnedId);
    return this.selected;
  }

  select(id){
    if(this.aimScore)return false;
    if(!this.candidates.some(candidate=>candidate.entity.id===id))return false;
    this.pinnedId=id;
    this.#select(this.pinnedId);
    return true;
  }

  async execute(name='primary'){
    if(this.busy||!this.selectedId||!this.context)return false;
    const candidate=this.candidates.find(item=>item.entity.id===this.selectedId);
    const entity=this.entities.get(this.selectedId);
    if(!candidate||!entity)return false;
    const context=this.options.getContext?.()||this.context;
    const currentEntity=typeof entity.revalidate==='function'
    ?entity.revalidate(context):entity;
    if(!currentEntity)return false;
    if(this.aimScore&&(context.interactionEnabled===false
      ||!Number.isFinite(this.aimScore(currentEntity))))return false;
    const action=actionOf(currentEntity,name);
    if(!action)return false;
    const player=pointOf(context&&context.player),point=currentEntity.interactionPoint||currentEntity.position||currentEntity;
    const configuredRadius=Number(currentEntity.radius);
    const interactableRadius=Number.isFinite(configuredRadius)?Math.max(0,configuredRadius):1.7;
    if(!player||currentEntity.enabled===false||currentEntity.state==='unavailable'
     ||currentEntity.floorId!==undefined&&currentEntity.floorId!==context.floorId
     ||currentEntity.interiorId!==undefined&&currentEntity.interiorId!==(context.interiorId||'')
     ||currentEntity.territoryId!==undefined&&currentEntity.territoryId!==context.territoryId
     ||typeof currentEntity.visible==='function'&&!currentEntity.visible(context)
     ||!isAvailable(currentEntity,action,context)
     ||Math.hypot(point.x-player.x,(point.y||0)-player.y,point.z-player.z)>interactableRadius
     ||this.options.hasLineOfSight&&!this.options.hasLineOfSight(player,point,currentEntity,context)){
      this.update(this.lastUpdate+this.options.queryInterval,context);
      return false;
    }
    this.busy=true;
    try{return await action.run(context,currentEntity)}
    finally{this.busy=false}
  }

  get selected(){
    return this.candidates.find(candidate=>candidate.entity.id===this.selectedId)||null;
  }

  #cellKey(point){
    const size=this.options.cellSize;
    return`${Math.floor(point.x/size)},${Math.floor(point.z/size)}`;
  }

  #placeInCell(entity){
    const point=pointOf(entity),key=this.#cellKey(point);
    let ids=this.cells.get(key);
    if(!ids){ids=new Set();this.cells.set(key,ids)}
    ids.add(entity.id);
    this.entityCells.set(entity.id,key);
  }

  #removeFromCell(id){
    const key=this.entityCells.get(id),ids=this.cells.get(key);
    if(!ids)return;
    ids.delete(id);
    if(!ids.size)this.cells.delete(key);
    this.entityCells.delete(id);
  }

  #query(player,radius){
    const size=this.options.cellSize;
    const minX=Math.floor((player.x-radius)/size),maxX=Math.floor((player.x+radius)/size);
    const minZ=Math.floor((player.z-radius)/size),maxZ=Math.floor((player.z+radius)/size);
    const result=[];
    for(let x=minX;x<=maxX;x++)for(let z=minZ;z<=maxZ;z++){
      const ids=this.cells.get(`${x},${z}`);
      if(ids)for(const id of ids){
        const entity=this.entities.get(id);
        if(entity)result.push(entity);
      }
    }
    return result;
  }

  #select(id){
    if(this.selectedId===id)return;
    this.selectedId=id;
    if(this.options.onTargetChange)this.options.onTargetChange(this.selected);
  }
}

export function createContextualInteractionRegistry(options){
  return new ContextualInteractionRegistry(options);
}
