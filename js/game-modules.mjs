import * as SpatialSanitization from './74-spatial-sanitization.mjs';
import {installGlobalCharacterRenderer} from './73-global-character-renderer.mjs?v=3';

window.SpatialSanitization=SpatialSanitization;
try{
  installGlobalCharacterRenderer();
}catch(error){
  console.error('Motor global de personajes:',error);
  if(typeof toast==='function')toast('No se pudo preparar el motor global de personajes.');
}
