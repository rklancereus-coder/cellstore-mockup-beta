// Rascunho automático: o mockup em andamento é guardado neste computador 1,5 s depois de cada mudança.
// Pedido: volta sozinho ao reabrir o pedido (se a loja trocou foto, nome, estampa ou aparelho, o rascunho velho é descartado).
// Sem pedido: um botão "Continuar o mockup de…" aparece na tela vazia.
const Rascunho = (() => {
  const DIAS = 15, MAX = 40;
  const blobDaArte = new WeakMap(); // arte recortada/preenchida → PNG (só codifica de novo quando a arte muda)
  let tempo = null, pausado = false;

  const chave = () => (E.pedido && E.pedido.id ? 'p' + E.pedido.id : 'livre');
  const assinatura = p => p ? [p.foto_path, p.codigo, p.texto_nome, p.celular, p.pers, p.qtd].join('|') : '';
  const temTrabalho = s => s && s.L && (s.arte || (s.textos || []).some(t => t.txt && t.txt.trim()) || s.fundo);

  async function paraBlob(arte) {
    if (blobDaArte.has(arte)) return blobDaArte.get(arte);
    const c = arte instanceof HTMLCanvasElement || (typeof OffscreenCanvas !== 'undefined' && arte instanceof OffscreenCanvas) ? arte
      : (() => { const k = Motor.novoCanvas(arte.naturalWidth || arte.width, arte.naturalHeight || arte.height); k.getContext('2d').drawImage(arte, 0, 0); return k; })();
    const b = c.convertToBlob ? await c.convertToBlob({ type: 'image/png' }) : await new Promise(ok => c.toBlob(ok, 'image/png'));
    blobDaArte.set(arte, b); return b;
  }

  async function salvarAgora() {
    clearTimeout(tempo); tempo = null;
    if (pausado) return;
    try {
      guardarSlot();
      const itens = E.itens.map(s => s || null);
      if (!itens.some(temTrabalho)) return;
      const lista = [];
      for (const s of itens) {
        if (!s) { lista.push(null); continue; }
        lista.push({
          modeloId: s.L ? s.L.modelo.id : null, fotoBlob: s.fotoBlob || null,
          arteBlob: s.arte && s.arte !== s.foto ? await paraBlob(s.arte) : null,
          tf: s.tf, s0: s.s0, textos: s.textos, fundo: typeof s.fundo === 'string' ? s.fundo : null, ajuste: s.ajuste,
          somentePrevia: s.somentePrevia, arteNome: s.arteNome, recorte: s.recorte,
        });
      }
      await DB.guardarRascunho({ id: chave(), quando: Date.now(), atual: E.atual, itens: JSON.parse(JSON.stringify(lista, (k, v) => v instanceof Blob ? undefined : v)).map((x, i) => x && { ...x, fotoBlob: lista[i].fotoBlob, arteBlob: lista[i].arteBlob }),
        pedido: E.pedido ? E.pedido.id : null, assinatura: assinatura(E.pedido), cliente: E.pedido ? E.pedido.cliente : '' });
    } catch (e) { console.warn('rascunho: não guardei', e); }
  }
  function agendar() { if (pausado) return; clearTimeout(tempo); tempo = setTimeout(salvarAgora, 1500); }

  // monta as capinhas guardadas de volta no editor
  async function aplicar(r) {
    const antes = pausado; pausado = true;
    try {
      const slots = [];
      for (const it of r.itens) {
        if (!it) { slots.push(null); continue; }
        const s = slotVazio(it.modeloId && modelos.some(m => m.id === it.modeloId) ? await camadas(it.modeloId) : null);
        if (it.fotoBlob) { s.foto = await Motor.carregarImagem(it.fotoBlob); s.fotoBlob = it.fotoBlob; }
        s.arte = it.arteBlob ? await Motor.carregarImagem(it.arteBlob) : s.foto;
        Object.assign(s, { tf: it.tf, s0: it.s0 || 1, textos: it.textos || [], fundo: it.fundo, ajuste: { ...Ajustes.novo(), ...(it.ajuste || {}) },
          somentePrevia: !!it.somentePrevia, arteNome: it.arteNome || '', recorte: it.recorte || s.recorte });
        slots.push(s);
      }
      if (!slots.some(Boolean)) return false;
      E.itens = slots; E.atual = Math.min(r.atual || 0, slots.length - 1);
      aplicarSlot(E.itens[E.atual] || slotVazio(E.L));
      return true;
    } finally { pausado = antes; }
  }

  // ao abrir um pedido: devolve o rascunho dele (ou nada, se não existe ou a loja mudou o pedido)
  async function doPedido(p) {
    const r = await DB.rascunho('p' + p.id).catch(() => null);
    if (!r) return null;
    if (r.assinatura !== assinatura(p)) { await DB.apagarRascunho(r.id).catch(() => {}); return null; }
    return (await aplicar(r)) ? r : null;
  }
  const descartar = id => DB.apagarRascunho(id).catch(() => {});

  // limpeza: rascunhos com mais de 15 dias e no máximo 40 guardados
  (async () => {
    try {
      const todos = (await DB.rascunhos()).sort((a, b) => b.quando - a.quando);
      for (const [i, r] of todos.entries()) if (i >= MAX || Date.now() - r.quando > DIAS * 864e5) await DB.apagarRascunho(r.id);
    } catch {}
  })();

  // tela vazia sem pedido: oferece continuar o último mockup avulso
  async function oferecerLivre() {
    const r = await DB.rascunho('livre').catch(() => null);
    const vazio = $('#vazioEditor'); if (!r || !vazio || E.pedido || E.arte) return;
    let b = $('#btContinuar');
    if (!b) { b = document.createElement('button'); b.id = 'btContinuar'; b.type = 'button'; b.className = 'btn continuar'; vazio.appendChild(b); }
    b.textContent = `↺ Continuar o mockup de ${new Date(r.quando).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}`;
    b.onclick = async e => { e.stopPropagation(); b.remove(); if (await aplicar(r)) aviso('Mockup recuperado'); };
  }

  // antes de fechar ou recarregar a página: guarda o que ainda não foi guardado
  addEventListener('pagehide', () => { if (tempo) salvarAgora(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && tempo) salvarAgora(); });

  const pausar = v => { pausado = v; if (v) { clearTimeout(tempo); tempo = null; } };
  return { agendar, salvarAgora, doPedido, descartar, oferecerLivre, temTrabalho, pausar };
})();
