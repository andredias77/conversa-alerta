(async () => {
  const p = await chrome.storage.local.get(['ativo', 'letraGrande']);
  const ativo = document.getElementById('ativo');
  const letra = document.getElementById('letraGrande');
  const status = document.getElementById('salvo');
  const mostrar = (prefs) => {
    ativo.checked = prefs.ativo !== false;
    letra.checked = prefs.letraGrande !== false;
  };
  mostrar(p);

  const salvar = async (mensagem) => {
    try {
      await chrome.storage.local.set({ ativo: ativo.checked, letraGrande: letra.checked });
      status.textContent = mensagem;
    } catch {
      status.textContent = 'Não foi possível salvar as preferências. Tente novamente.';
    }
  };
  const salvarAlteracao = () => salvar('Preferência salva.');
  ativo.addEventListener('change', salvarAlteracao);
  letra.addEventListener('change', salvarAlteracao);
  document.getElementById('restaurar').addEventListener('click', () => {
    mostrar({});
    return salvar('Preferências padrão restauradas.');
  });
})();
