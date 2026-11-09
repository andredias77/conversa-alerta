// Content script (clássico): carrega os módulos da extensão.
(async () => {
  try {
    const m = await import(chrome.runtime.getURL('modulos/principal.js'));
    await m.iniciar();
  } catch (e) {
    console.error('[Conversa Alerta] falha ao iniciar', e);
  }
})();
