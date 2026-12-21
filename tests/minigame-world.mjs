import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const root=new URL('../',import.meta.url);
const setup=readFileSync(new URL('./districts-integration.test.mjs',import.meta.url),'utf8');
const createWorld=new Function('readFileSync','vm','root',
  setup.slice(setup.indexOf('function createFullWorldContext('),setup.indexOf('\ntest('))+
  ';return createFullWorldContext;')(readFileSync,vm,root);

export function minigameWorld(){
  const {ctx}=createWorld();
  let buttons=[],clock=0,frame;
  const el=ctx.document.createElement;
  ctx.document.body.append=()=>{};
  ctx.document.createElement=tag=>{
    const node=el();
    const child=()=>{const item=el();item.style.setProperty=(k,v)=>item.style[k]=v;return item};
    if(tag==='dialog'){
      node.showModal=()=>node.open=true;
      node.close=()=>node.open=false;
      Object.defineProperty(node,'innerHTML',{set(html){buttons=[];node.html=html}});
      node.querySelector=selector=>selector==='footer'?{
        classList:{add(){}},append:b=>buttons.push(b),querySelector:()=>buttons.find(b=>!b.disabled)
      }:child();
    }
    return node;
  };
  ctx.actions=()=>buttons.filter(b=>!b.disabled);
  ctx.requestAnimationFrame=fn=>{frame=fn;return 1};
  ctx.cancelAnimationFrame=()=>{frame=null};
  ctx.step=()=>{clock+=50;frame?.(clock)};
  ctx.performance.now=()=>clock;
  vm.runInContext('toast=()=>{}; DOMINICAN_LIFE.syncWorldActors();',ctx);
  return ctx;
}
