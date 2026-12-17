export function interpolateCharacterPosition(card,x,z,delta){
  if(!card.renderPosition||Math.hypot(x-card.renderPosition.x,z-card.renderPosition.z)>4){
    card.renderPosition={x,z};
  }else{
    const elapsed=Math.max(0,Number(delta)||0);
    const amount=1-Math.exp(-36*elapsed);
    card.renderPosition.x+=(x-card.renderPosition.x)*amount;
    card.renderPosition.z+=(z-card.renderPosition.z)*amount;
  }
  return card.renderPosition;
}

export function characterRepaintInterval(distance,animated,renderInterval){
  if(!Number.isFinite(distance)||distance<0)
    throw new RangeError('La distancia de LOD debe ser un número no negativo.');
  if(!Number.isFinite(renderInterval)||renderInterval<=0)
    throw new RangeError('El intervalo de render debe ser un número positivo.');

  if(animated){
    if(distance<=12)return renderInterval;
    if(distance<=24)return renderInterval*1.5;
    return Math.max(renderInterval,120);
  }
  if(distance<=12)return renderInterval*6;
  if(distance<=24)return Math.max(350,renderInterval*10);
  return Math.max(1200,renderInterval);
}

export function shouldRepaintCharacter({
  visible,becameVisible=false,stateChanged=false,viewChanged=false,
  lastPaint=0,now=0,interval
}){
  if(!Number.isFinite(interval)||interval<=0)
    throw new RangeError('El intervalo de repintado debe ser un número positivo.');
  if(!visible)return false;
  return !lastPaint||becameVisible||stateChanged||viewChanged
    ||now-lastPaint>=interval;
}
