(async () => {
  const p = await chrome.storage.local.get(['ativo', 'letraGrande']);
  const ativo = document.getElementById('ativo');
  const letra = document.getElementById('letraGrande');
  ativo.checked = p.ativo !== false;
  letra.checked = p.letraGrande !== false; // vem ligada
  const salvar = async () => {
    await chrome.storage.local.set({ ativo: ativo.checked, letraGrande: letra.checked });
    document.getElementById('salvo').textContent = 'Preferência salva.';
  };
  ativo.addEventListener('change', salvar);
  letra.addEventListener('change', salvar);
})();
