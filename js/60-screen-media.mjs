// One atlas for the five original GIFs. WebGL textures do not animate GIFs.
const COLS=8, ROWS=20, FRAMES=32;
export const SCREEN_FRAME_MS=125;
export const SCREEN_ATLAS_URL=new URL('../assets/screen-media/atlas.webp',import.meta.url).href;

export function screenFrame(seconds,clip){
  const frame=((Math.floor(seconds*1000/SCREEN_FRAME_MS)%FRAMES)+FRAMES)%FRAMES;
  const tile=clip*FRAMES+frame;
  // Inset half a pixel so linear filtering never samples a neighboring frame.
  const u0=(tile%COLS+.5/160)/COLS,u1=(tile%COLS+1-.5/160)/COLS;
  const row=Math.floor(tile/COLS);
  const v0=1-(row+1-.5/90)/ROWS,v1=1-(row+.5/90)/ROWS;
  return {tile,u0,u1,v0,v1};
}
