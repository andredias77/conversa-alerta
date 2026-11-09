// Todos os módulos da extensão precisam carregar (um erro de sintaxe derruba a extensão inteira no navegador).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

for (const pasta of ['extension/modulos', 'extension/engine']) {
  for (const f of fs.readdirSync(pasta).filter((x) => x.endsWith('.js'))) {
    test(`carrega ${pasta}/${f}`, async () => {
      await assert.doesNotReject(() => import(pathToFileURL(path.resolve(pasta, f)).href));
    });
  }
}
