#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {
  exportLayer,
  sanitizeTerritory
} from '../js/74-spatial-sanitization.mjs';

const args=process.argv.slice(2);
const options={
  input:argValue('input'),
  output:argValue('output'),
  report:argValue('report'),
  layer:argValue('layer'),
  strict:args.includes('--strict'),
  pretty:!args.includes('--compact'),
  registerTransformers:args.includes('--register-transformers')
};

function argValue(name){
  const index=args.indexOf(`--${name}`);
  return index>=0?args[index+1]:null;
}
function fail(message){
  console.error(`sanitize-territory: ${message}`);
  process.exit(2);
}
if(!options.input)fail('Requiere --input <archivo.json>.');
if(!fs.existsSync(options.input))fail(`No existe el archivo ${options.input}.`);

let source;
try{source=JSON.parse(fs.readFileSync(options.input,'utf8'));}
catch(error){fail(`JSON inválido: ${error.message}`);}

const result=sanitizeTerritory(source,{
  electrical:{registerMissingTransformers:options.registerTransformers}
});
const reportPath=options.report||`${options.input.replace(/\.json$/i,'')}-sanitization-report.json`;
const outputPath=options.output||`${options.input.replace(/\.json$/i,'')}-sanitized.json`;
const payload=options.layer
  ?exportLayer(options.layer,result.data)
  :{
    generatedAt:new Date().toISOString(),
    source:path.resolve(options.input),
    before:result.report.before,
    after:result.report.after,
    data:result.data,
    report:result.report
  };

try{
  fs.writeFileSync(outputPath,`${JSON.stringify(payload,null,options.pretty?2:0)}\n`,'utf8');
  fs.writeFileSync(reportPath,`${JSON.stringify(result.report,null,2)}\n`,'utf8');
}catch(error){
  fail(`No se pudo escribir salida: ${error.message}`);
}

const spatial=result.report.spatial||{};
const electrical=result.report.electrical||{};
console.log(`Entrada: ${options.input}`);
console.log(`Salida: ${outputPath}`);
console.log(`Informe: ${reportPath}`);
console.log(`Parcelas: ${result.report.before.parcels} -> ${result.report.after.parcels}`);
console.log(`Edificios: ${result.report.before.buildings} -> ${result.report.after.buildings}`);
console.log(`Acometidas: ${result.report.before.drops} -> ${result.report.after.drops}`);
console.log(`Conflictos reales: ${spatial.real||0} · investigar: ${spatial.investigate||0} · falsos positivos: ${spatial.falsePositives||0}`);
console.log(`Reparaciones eléctricas: ${(electrical.repairs||[]).length}`);
if(options.strict&&(spatial.real||0)>0)process.exit(1);