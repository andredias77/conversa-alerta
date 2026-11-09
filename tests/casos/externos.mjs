// Converte os casos de uso escritos à mão (fora do treino) em entradas rotuladas,
// para a avaliação do modelo medir generalização real.
import fs from 'node:fs';

const ler = (n) => JSON.parse(fs.readFileSync(new URL(n, import.meta.url), 'utf8'));

/** @returns {{id, rotulo:'golpe'|'legitima', faixa_em:string[], entrada}[]} */
export function casosExternos() {
  const out = [];
  for (const f of ler('./pesquisa.json')) {
    out.push({ id: f.id, fonte: 'pesquisa', rotulo: f.rotulo, faixa_em: f.faixa_em, entrada: { texto: f.texto, contato: f.contato, historico: f.historico || [] } });
  }
  for (const f of ler('./familias.json')) {
    out.push({
      id: f.id, fonte: 'casos', rotulo: f.rotulo, faixa_em: f.faixa_em || (f.rotulo === 'golpe' ? ['moderado', 'alto'] : ['baixo']),
      entrada: { texto: f.texto, contato: f.contato, historico: f.historico || [] },
    });
  }
  for (const caso of ler('./fluxos.json')) {
    const conversas = {};
    const porRef = {};
    for (const p of caso.passos) {
      if (p.acao === 'contato') conversas[p.conversa] = { contato: { nome: p.nome, numero: p.numero, salvo: !!p.salvo, verificado: !!p.verificado, grupo: !!p.grupo }, hist: [...(p.historico || [])] };
      if (['recebe', 'digita_ao_vivo'].includes(p.acao)) {
        const c = conversas[p.conversa];
        const entrada = { texto: p.texto, contato: c.contato, historico: c.hist.slice(-8) };
        porRef[p.ref || `auto${c.hist.length}_${p.conversa}`] = { entrada, conversa: p.conversa };
        c.hist.push({ de: 'outro', texto: p.texto });
      }
      if (p.acao === 'envia') conversas[p.conversa].hist.push({ de: 'eu', texto: p.texto });
    }
    for (const e of caso.esperado) {
      const faixa_em = e.faixa ? [e.faixa] : e.faixa_em;
      if (!faixa_em) continue;
      const alvos = e.todas ? Object.entries(porRef) : [[e.ref, porRef[e.ref]]];
      for (const [ref, v] of alvos) {
        if (!v) continue;
        out.push({ id: `${caso.id}/${ref}`, fonte: 'casos', rotulo: faixa_em.includes('baixo') ? 'legitima' : 'golpe', faixa_em, entrada: v.entrada });
      }
    }
  }
  return out;
}
