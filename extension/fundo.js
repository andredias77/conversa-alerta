// Service worker: só define as preferências padrão. Nenhuma mensagem sai do computador.
chrome.runtime.onInstalled.addListener(async () => {
  const atual = await chrome.storage.local.get(null);
  const padrao = { ativo: true, letraGrande: false };
  const faltando = Object.fromEntries(Object.entries(padrao).filter(([k]) => !(k in atual)));
  if (Object.keys(faltando).length) await chrome.storage.local.set(faltando);
});
