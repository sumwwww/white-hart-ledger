import fs from 'node:fs';
import path from 'node:path';
import { Compiler } from 'inkjs/full';

const srcPath = path.resolve('src/ink/theaters.ink');
const outPath = path.resolve('src/data/inkCompiled.json');

const inkSource = fs.readFileSync(srcPath, 'utf8');
const compiler = new Compiler(inkSource);
const story = compiler.Compile();

if (compiler.errors && compiler.errors.length > 0) {
  console.error('Ink compile errors:', compiler.errors);
  process.exit(1);
}

const json = story.ToJson();
fs.writeFileSync(outPath, json, 'utf8');
console.log(`Compiled ${srcPath} -> ${outPath} (${(json.length / 1024).toFixed(1)} KB)`);
