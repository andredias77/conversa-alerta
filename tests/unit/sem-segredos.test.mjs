// Garante que nenhuma chave/segredo entre no repositório.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import fs from 'node:fs';

const PADROES = [/apik_[A-Za-z0-9]{8,}/, /sk-[A-Za-z0-9]{20,}/, /gh[opsu]_[A-Za-z0-9]{20,}/, /vck_[A-Za-z0-9]{8,}/, /AIza[0-9A-Za-z_-]{30,}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /\b[A-Z_]*(API_KEY|SECRET|TOKEN)\s*=\s*\S{8,}/];

test('nenhum arquivo versionado contém chaves', () => {
  const arquivos = execSync('git ls-files', { encoding: 'utf8' }).trim().split('\n').filter((f) => !/\.(png|woff2|mp4|mp3|jpg)$/.test(f) && fs.existsSync(f));
  const achados = [];
  for (const f of arquivos) {
    if (f === 'tests/unit/sem-segredos.test.mjs') continue;
    const t = fs.readFileSync(f, 'utf8');
    for (const p of PADROES) if (p.test(t)) achados.push(`${f}: ${p}`);
  }
  assert.deepEqual(achados, []);
});

test('.env nunca é versionado', () => {
  const arquivos = execSync('git ls-files', { encoding: 'utf8' }).split('\n');
  assert.ok(!arquivos.some((f) => /(^|\/)\.env(\..*)?$/.test(f) && !f.endsWith('.example')));
});
