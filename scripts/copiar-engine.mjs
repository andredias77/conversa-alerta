// Copia o motor (engine/) para dentro da extensão. Rodado antes dos testes e após o treino.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const destino = path.join(raiz, 'extension', 'engine');
fs.rmSync(destino, { recursive: true, force: true });
fs.mkdirSync(destino, { recursive: true });
for (const f of fs.readdirSync(path.join(raiz, 'engine'))) {
  if (f.endsWith('.js') || f === 'model.json') fs.copyFileSync(path.join(raiz, 'engine', f), path.join(destino, f));
}
console.log('engine copiado para extension/engine');
