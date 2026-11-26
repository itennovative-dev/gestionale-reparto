// Test del formato dei nomi ricetta: prima le misure, poi il cliente ("HEINZ 305x4" → "305 x 4 HEINZ").
// Si lancia con:  node tests/ricettario-nomi.test.mjs  — gira anche nella pubblicazione automatica.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'ricettario.html'), 'utf8');
const i = html.indexOf('const MISURA_RE'), j = html.indexOf('function slug(s){', i);
if(i < 0 || j < 0) throw new Error('normCodice non trovata in ricettario.html');
const ctx = vm.createContext({String});
vm.runInContext(html.slice(i, j) + '\nglobalThis.normCodice = normCodice;', ctx);
const casi = [
  ['HEINZ 305x4', '305 x 4 HEINZ'],
  ['FERRERO ARDENNES 566x2', '566 x 2 FERRERO ARDENNES'],
  ['AGRICOLA 345X2', '345 x 2 AGRICOLA'],
  ['GENETIC 205 X 5', '205 x 5 GENETIC'],
  ['HEINZ - 305x4', '305 x 4 HEINZ'],
  ['HEINZ 305x4mm', '305 x 4 HEINZ'],
  ['heinz 305,5x4 stampato', '305,5 x 4 heinz stampato'],
  ['305 x 4 HEINZ', '305 x 4 HEINZ'],          // già nel formato giusto
  ['PENTAPAC', 'PENTAPAC'],                    // senza misura: resta com'è
  ['CLIENTE 300x2 / 150x4', 'CLIENTE 300x2 / 150x4'], // due misure: non indovino, resta com'è
];
let fail = 0;
for(const [a, exp] of casi){ const got = ctx.normCodice(a); if(got !== exp){ fail++; console.error(`✗ "${a}" → "${got}" (atteso "${exp}")`); } }
console.log(`Nomi ricette: ${casi.length - fail} ok, ${fail} falliti`);
if(fail) process.exit(1);
