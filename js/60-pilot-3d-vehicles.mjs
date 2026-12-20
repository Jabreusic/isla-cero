// Local coordinates include the hover offset of each chassis.
export function vehicleRiderPose(v,player,width,length,now){
  if(v.down||v.out||v.dn>now||(!player&&(!v.st||v.st==='parked')))return null;
  const x=width*.2;
  switch(v.t){
    case 'moto':
    case 'bici': return {pose:'scoot',x:0,y:1.64,z:-.08,height:2.16};
    case 'car': return {pose:'ride',x,y:1.39,z:length*.04,height:1.25};
    case 'truck': return {pose:'ride',x,y:1.94,z:length*.34,height:1.54};
    case 'platanera': return {pose:'ride',x,y:1.85,z:length*.28,height:1.48};
    case 'bus': return {pose:'ride',x,y:2.23,z:length*.39,height:1.88};
    default: return null;
  }
}
