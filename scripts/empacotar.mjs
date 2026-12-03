// Gera dist/conversa-alerta-<versão>.zip: a extensão pronta para "Carregar sem compactação", sem programar.
// O pacote só roda no WhatsApp Web (tira localhost/127.0.0.1, que servem apenas ao simulador e aos testes).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SO_LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1)[:/]/;

/** Manifest de produção: os mesmos campos, sem os endereços locais. Não altera o original. */
export function manifestDeProducao(manifest) {
  const m = structuredClone(manifest);
  const filtrar = (lista) => lista.filter((u) => !SO_LOCAL.test(u));
  m.content_scripts = (m.content_scripts || []).map((c) => ({ ...c, matches: filtrar(c.matches) }));
  m.web_accessible_resources = (m.web_accessible_resources || []).map((w) => ({ ...w, matches: filtrar(w.matches) }));
  return m;
}

function main() {
  const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  execFileSync(process.execPath, [path.join(raiz, 'scripts/copiar-engine.mjs')], { stdio: 'inherit' });
  const origem = path.join(raiz, 'extension');
  const manifest = JSON.parse(fs.readFileSync(path.join(origem, 'manifest.json'), 'utf8'));
  const dist = path.join(raiz, 'dist');
  const pasta = path.join(dist, 'conversa-alerta'); // a pasta que a pessoa escolhe no Chrome
  fs.rmSync(dist, { recursive: true, force: true });
  fs.cpSync(origem, pasta, { recursive: true, filter: (f) => path.basename(f) !== 'README.md' });
  fs.writeFileSync(path.join(pasta, 'manifest.json'), JSON.stringify(manifestDeProducao(manifest), null, 2) + '\n');
  const zip = `conversa-alerta-${manifest.version}.zip`;
  execFileSync('zip', ['-r', '-X', '-q', zip, 'conversa-alerta'], { cwd: dist, stdio: 'inherit' });
  console.log(`pacote: dist/${zip}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) main();
