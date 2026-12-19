// The authored catalogue uses CSS rgba for glass. Three's Color only stores RGB.
export function surfaceColor(value){
  const rgba=/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/i.exec(value);
  if(rgba){
    const color='#'+rgba.slice(1,4).map(c=>Math.min(255,+c).toString(16).padStart(2,'0')).join('');
    return {color,opacity:Math.min(1,Number(rgba[4]??1))};
  }
  if(/^#[\da-f]{8}$/i.test(value))return {color:value.slice(0,7),opacity:parseInt(value.slice(7),16)/255};
  return {color:/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(value)?value:'#b8a987',opacity:1};
}
