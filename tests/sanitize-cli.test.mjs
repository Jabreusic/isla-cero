import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const tool=path.join(root,'tools','sanitize-territory.mjs');

function fixture(){
  return{
    parcels:{p1:{id:'p1',bounds:{x0:0,x1:10,z0:0,z1:10},status:'ocupada',buildingId:'b1'}},
    buildings:{b1:{id:'b1',bounds:{x0:0,x1:12,z0:0,z1:8},parcelId:'p1',district:'barrio'}},
    utilities:{u1:{id:'u1',parcelId:'p1',x:1,z:1,state:'connected'}},
    poles:[{id:'pole-a',x:0,z:0,capacity:6}],
    wires:[[0,5.4,0,10,5.4,0,.35,1]],
    serviceDrops:[{
      id:'drop:u1',boxId:'u1',poleId:'pole-a',poleIndex:0,
      pole:{x:0,z:0},ubox:{x:1,y:2.82,z:1},state:'connected',
      infrastructure:'aerial'
    }]
  };
}

test('CLI sanitizes territory and exports a layer',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'islacero-cli-'));
  const input=path.join(dir,'territory.json');
  const output=path.join(dir,'territory.sanitized.json');
  const report=path.join(dir,'report.json');
  fs.writeFileSync(input,JSON.stringify(fixture(),null,2));
  execFileSync(process.execPath,[tool,'--input',input,'--output',output,
    '--report',report,'--register-transformers'],{cwd:root,encoding:'utf8'});
  const sanitized=JSON.parse(fs.readFileSync(output,'utf8'));
  const result=JSON.parse(fs.readFileSync(report,'utf8'));
  assert.equal(sanitized.data.parcels.p1.id,'p1');
  assert.equal(sanitized.data.buildings.b1.id,'b1');
  assert.ok(result.after.parcels>=result.before.parcels);
  assert.ok(result.electrical.repairs.length>0);
  assert.ok((sanitized.data.world?.transformers||sanitized.data.transformers||[]).length>0);
  assert.ok(result.spatial.real>0||result.spatial.investigate>0);

  const layerPath=path.join(dir,'drops.json');
  execFileSync(process.execPath,[tool,'--input',input,'--output',layerPath,
    '--report',path.join(dir,'drops-report.json'),'--layer','drops'],{cwd:root,encoding:'utf8'});
  const layer=JSON.parse(fs.readFileSync(layerPath,'utf8'));
  assert.equal(layer.id,'drops');
  assert.ok(layer.records.length>0);
  assert.ok(layer.records.every(drop=>drop.id&&drop.boxId));
  fs.rmSync(dir,{recursive:true,force:true});
});