import {ContextualInteractionRegistry} from './74-contextual-interactions.mjs?v=4';

const host=window.ISLA_LEGACY_INTERACTION;
if(!host)throw new Error('No se pudo conectar el registro contextual con el mundo.');

const controls=document.createElement('div');
controls.id='contextualActions';
controls.hidden=true;
controls.setAttribute('role','group');
controls.setAttribute('aria-label','Acciones contextuales');
const targetSelect=document.createElement('select');
targetSelect.id='contextualTarget';
targetSelect.setAttribute('aria-label','Objetivo interactivo cercano');
const targetLabel=document.createElement('span');
targetLabel.id='contextualTargetLabel';
targetLabel.setAttribute('role','status');
targetLabel.setAttribute('aria-live','polite');
const primaryButton=document.createElement('button');
primaryButton.id='contextualPrimary';
primaryButton.type='button';
primaryButton.textContent='Interactuar';
primaryButton.setAttribute('aria-label','Acción contextual principal');
const secondaryButton=document.createElement('button');
secondaryButton.id='contextualSecondary';
secondaryButton.type='button';
secondaryButton.textContent='Más';
secondaryButton.setAttribute('aria-label','Acción contextual secundaria');
controls.append(targetSelect,targetLabel,primaryButton,secondaryButton);
document.body.appendChild(controls);

let lastSourceSync=-Infinity;
let renderedTargetIds='',renderedState='';
const registry=new ContextualInteractionRegistry({
  queryInterval:160,
  selectionMargin:.42,
  hasLineOfSight:(player,point,entity,context)=>
    typeof host.isBlocked!=='function'||!host.isBlocked(player,point,entity,context),
  getContext:()=>host.getContext(),
  onTargetChange:()=>render()
});
window.ISLA_CONTEXTUAL_INTERACTIONS=registry;
document.body.classList.add('contextual-interactions-ready');

function render(){
  const candidates=registry.candidates;
  const selected=registry.selected;
  const hidden=!selected||!selected.primaryAvailable&&!selected.secondaryAvailable;
  if(controls.hidden!==hidden)controls.hidden=hidden;
  if(hidden){renderedState='';return}
  const signature=candidates.map(candidate=>
    `${candidate.entity.id}:${candidate.entity.name}:${candidate.primaryAvailable?candidate.primary.label:candidate.secondary.label}`).join('|');
  const next=[signature,!!registry.aimScore,registry.selectedId,selected.primaryAvailable,selected.secondaryAvailable,
    selected.secondary?.buttonLabel,selected.secondary?.label].join('|');
  if(next===renderedState)return;
  renderedState=next;
  if(signature!==renderedTargetIds){
    const selectedId=registry.selectedId;
    targetSelect.replaceChildren(...candidates.map(candidate=>{
      const option=document.createElement('option');
      option.value=candidate.entity.id;
      option.textContent=candidate.entity.name+' · '+(candidate.primaryAvailable?candidate.primary.label:candidate.secondary.label);
      return option;
    }));
    targetSelect.value=selectedId||'';
    renderedTargetIds=signature;
  }else targetSelect.value=registry.selectedId||'';
  targetSelect.hidden=!!registry.aimScore||candidates.length<2;
  targetLabel.textContent=`${selected.entity.name} · ${
    selected.primaryAvailable?selected.primary.label:selected.secondary.label}`;
  primaryButton.hidden=!selected.primaryAvailable;
  const rawPrimaryLabel=selected.primary&&selected.primary.label||'Interactuar';
  const formattedPrimary=window.HUD_MANAGER&&typeof window.HUD_MANAGER.formatActionVerb==='function'
    ?window.HUD_MANAGER.formatActionVerb(rawPrimaryLabel)
    :{icon:'⚡',text:rawPrimaryLabel};
  primaryButton.dataset.rawLabel=rawPrimaryLabel;
  primaryButton.dataset.formattedFor=rawPrimaryLabel;
  primaryButton.dataset.actionIcon=formattedPrimary.icon;
  primaryButton.textContent=formattedPrimary.text;
  primaryButton.setAttribute('aria-label',`${formattedPrimary.text} con ${selected.entity.name}`);
  secondaryButton.hidden=!selected.secondaryAvailable;
  if(selected.secondaryAvailable){
    secondaryButton.textContent=selected.secondary.buttonLabel||selected.secondary.label||'Más';
    secondaryButton.setAttribute('aria-label',
      `${selected.secondary.label||'Acción secundaria'} con ${selected.entity.name}`);
    secondaryButton.title=`${selected.secondary.label||'Acción secundaria'} (F)`;
  }
  controls.setAttribute('aria-label',
    `Objetivo ${selected.entity.name}. Acción principal: ${primaryButton.textContent}`);
}

function reportActionError(error){
  console.error('Interacción contextual fallida:',error);
  if(typeof toast==='function')toast('No se pudo completar esa interacción.');
}

async function execute(name){
  try{return await registry.execute(name)}
  catch(error){reportActionError(error);return false}
}
window.ISLA_CONTEXTUAL_RUNTIME={
  execute,
  cycle(){registry.cycle();render();return registry.selected},
  getSelected(){return registry.selected},
  getCandidates(){return registry.candidates}
};

primaryButton.addEventListener('click',event=>{
  event.preventDefault();event.stopPropagation();execute('primary');
});
secondaryButton.addEventListener('click',event=>{
  event.preventDefault();event.stopPropagation();execute('secondary');
});
targetSelect.addEventListener('change',event=>{
  event.stopPropagation();registry.select(targetSelect.value);render();
});

function isEditableTarget(target){
  return!!(target&&(/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)
    ||target.isContentEditable));
}
function combatOwnsContextKeys(){
  return!!(typeof COMBAT!=='undefined'&&COMBAT
    &&(COMBAT.live&&COMBAT.live.active||COMBAT.equippedWeapon&&COMBAT.equippedWeapon()));
}
window.addEventListener('keydown',event=>{
  if(typeof riding!=='undefined'&&riding)return;
  if(event.repeat||event.ctrlKey||event.metaKey||event.altKey||isEditableTarget(event.target))return;
  const key=event.key.toLowerCase(),selected=registry.selected;
  if(key==='e'&&registry.aimScore&&!selected){
    event.preventDefault();event.stopImmediatePropagation();return;
  }
  if(key==='e'&&selected&&selected.primaryAvailable){
    event.preventDefault();event.stopImmediatePropagation();execute('primary');return;
  }
  if(key==='f'&&selected&&selected.secondaryAvailable&&!combatOwnsContextKeys()){
    event.preventDefault();event.stopImmediatePropagation();execute('secondary');return;
  }
  if(key==='tab'&&!registry.aimScore&&registry.candidates.length>1&&!combatOwnsContextKeys()){
    event.preventDefault();event.stopImmediatePropagation();registry.cycle();render();
  }
},true);

function getDailyLifeCandidates(){
  if(typeof window.DAILY_LIFE_DIRECTOR==='undefined'||typeof window.DAILY_LIFE_DIRECTOR.getNearbyActionable!=='function')return [];
  const ctx=host.getContext();
  const list=window.DAILY_LIFE_DIRECTOR.getNearbyActionable(undefined,undefined,8.5);
  return list.map(sit=>({
    id:`daily_life_${sit.id}`,
    name:sit.title,
    x:sit.x,
    z:sit.z,
    floorId:ctx.floorId,
    interiorId:ctx.interiorId,
    territoryId:ctx.territoryId,
    radius:7.5,
    priority:3,
    visible:true,
    available:true,
    primary:{
      label:'Intervenir',
      action:()=>window.DAILY_LIFE_DIRECTOR.intervene(sit.id,'ayudar')
    }
  }));
}

function update(now){
  if(now-lastSourceSync>=420){
    registry.replaceSource('live-world',host.getCandidates());
    registry.replaceSource('daily-life',getDailyLifeCandidates());
    lastSourceSync=now;
  }
  registry.update(now,host.getContext());
  render();
}
setInterval(()=>update(performance.now()),80);
update(performance.now());
