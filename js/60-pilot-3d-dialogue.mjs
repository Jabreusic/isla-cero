export function activeSpeech(entity,time){
  if(!entity||!Number.isFinite(time))return '';
  const text=String(entity.speechText??'').trim();
  const expiresAt=Number(entity.speechExpiresAt);
  return text&&Number.isFinite(expiresAt)&&expiresAt>time?text:'';
}

export function vehicleSpeech(vehicle,time){
  if(!vehicle||!Number.isFinite(time))return null;
  const text=String(vehicle.sh??'').trim();
  const expiresAt=Number(vehicle.sht);
  if(text&&Number.isFinite(expiresAt)&&expiresAt>time)return{text,expiresAt};
  const wait=Number(vehicle.wait);
  if(!Number.isFinite(wait)||wait<=1.8)return null;
  const horns=['¡PIIIII!','¡Muévete, mano!','¡Otro tapón!'];
  const stalledText=String((Number(vehicle.hold)>0?vehicle.say
    :horns[Math.abs(Math.trunc(Number(vehicle.k)||0))%horns.length])||'').trim();
  return stalledText?{text:stalledText,expiresAt:time+1}:null;
}

export function wrapSpeechLines(text,context,maxWidth=280,maxLines=3){
  if(typeof text!=='string'||!context||typeof context.measureText!=='function')
    throw new TypeError('Se requiere texto y un contexto de dibujo válido.');
  if(!Number.isFinite(maxWidth)||maxWidth<=0||!Number.isInteger(maxLines)||maxLines<1)
    throw new RangeError('El ancho y la cantidad de líneas deben ser positivos.');
  const words=text.trim().split(/\s+/).filter(Boolean);
  const lines=[];
  let line='';
  let omitted=false;
  for(let index=0;index<words.length;index++){
    const word=words[index];
    const candidate=line?`${line} ${word}`:word;
    if(line&&context.measureText(candidate).width>maxWidth){
      lines.push(line);
      line=word;
      if(lines.length===maxLines){
        omitted=index<words.length;
        break;
      }
    }else{
      line=candidate;
    }
  }
  if(line&&lines.length<maxLines)lines.push(line);
  if(omitted&&lines.length){
    let last=lines[lines.length-1];
    while(last&&context.measureText(`${last}…`).width>maxWidth)
      last=last.slice(0,-1).trimEnd();
    lines[lines.length-1]=`${last}…`;
  }
  return lines;
}
