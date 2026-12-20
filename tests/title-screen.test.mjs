import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');

test('la portada deja el HUD y los scripts de la partida en una plantilla inactiva',()=>{
  const html=read('index.html');
  const [title,game]=html.split('<template id="gameShell">');
  assert.match(title,/src="js\/title.js/);
  assert.doesNotMatch(title,/id="hud"|01-state|08-main|60-pilot/);
  assert.match(game,/id="hud"/);
  assert.match(game,/08-main.js/);
  assert.match(game,/!gameRunning\|\|!autoEnabled/);
  assert.match(game,/addEventListener\('isla:playing'/);
});

test('solo la primera entrada en partida activa reloj, autoguardado y renderizado',()=>{
  const source=read('js/08-main.js');
  const start=source.indexOf('let gameRunning=false');
  assert.ok(start>0);
  const calls=[];
  const ctx={
    modelCatalogMode:true, last:0, performance:{now:()=>5000},
    requestAnimationFrame:cb=>calls.push(cb),loop(){},save(){},
    setInterval:(cb,ms)=>calls.push(cb,ms),
    Event,window:{dispatchEvent:event=>calls.push(event.type)}
  };
  runInNewContext(source.slice(start),ctx);
  ctx.startGameLoop();
  assert.deepEqual(calls,[]);
  ctx.modelCatalogMode=false;
  ctx.startGameLoop();
  ctx.startGameLoop();
  assert.equal(ctx.last,5000);
  assert.deepEqual(calls,[ctx.save,10000,ctx.loop,'isla:playing']);
});
