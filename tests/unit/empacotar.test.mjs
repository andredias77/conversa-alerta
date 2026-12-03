// O pacote para usuários só roda no WhatsApp Web (sem localhost do simulador).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { manifestDeProducao } from '../../scripts/empacotar.mjs';

const original = JSON.parse(fs.readFileSync('extension/manifest.json', 'utf8'));

test('manifest de produção não tem localhost nem 127.0.0.1', () => {
  const texto = JSON.stringify(manifestDeProducao(original));
  assert.doesNotMatch(texto, /localhost|127\.0\.0\.1/);
});

test('manifest de produção mantém o WhatsApp Web em scripts e recursos', () => {
  const m = manifestDeProducao(original);
  for (const c of m.content_scripts) assert.deepEqual(c.matches, ['https://web.whatsapp.com/*']);
  for (const w of m.web_accessible_resources) assert.deepEqual(w.matches, ['https://web.whatsapp.com/*']);
  assert.equal(m.version, original.version);
  assert.deepEqual(m.permissions, original.permissions);
});

test('não altera o manifest original (o simulador e os testes continuam funcionando)', () => {
  const antes = JSON.stringify(original);
  manifestDeProducao(original);
  assert.equal(JSON.stringify(original), antes);
  assert.ok(original.content_scripts[0].matches.some((u) => u.includes('localhost')));
});
