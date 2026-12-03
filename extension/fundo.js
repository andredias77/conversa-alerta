// Service worker: define as preferências padrão e, na primeira instalação, abre a página de boas-vindas.
// Nenhuma mensagem sai do computador.
chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  const atual = await chrome.storage.local.get(null);
  const padrao = { ativo: true, letraGrande: true }; // letra maior vem ligada: o público é de pessoas idosas
  const faltando = Object.fromEntries(Object.entries(padrao).filter(([k]) => !(k in atual)));
  if (Object.keys(faltando).length) await chrome.storage.local.set(faltando);
  if (reason === 'install') await chrome.tabs.create({ url: chrome.runtime.getURL('boas-vindas.html') });
});
