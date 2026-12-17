// Modelos compartilhados entre os computadores da fábrica (tabela estudio_modelos + depósito privado "modelos").
// Cada computador continua com a cópia local (IndexedDB); ao entrar como fábrica, manda o que só ele tem e
// recebe o que falta. Mesmo id nos dois lados: vale o mais novo. Apagar vale para todos.
const ModelosNuvem = (() => {
  const versao = m => m.atualizado || m.criado || 1;
  let sb = null, rodando = null, denovo = false, ultima = 0;
  const hora = () => new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  function status(txt, tipo) { const el = document.getElementById('statusNuvem'); if (el) { el.textContent = txt; el.dataset.tipo = tipo || ''; } }
  status('Entre como fábrica para ver os modelos de todos os computadores', 'aviso');

  const lerApagados = () => { try { return JSON.parse(localStorage.getItem('modelosApagados')) || {}; } catch { return {}; } };
  const gravarApagados = o => { try { localStorage.setItem('modelosApagados', JSON.stringify(o)); } catch {} };
  const ok = r => { if (r.error) throw r.error; return r.data; };

  async function subir(m, remoto) {
    const v = versao(m), dep = sb.storage.from('modelos');
    const raiz = `${m.id}/${v}-${Math.random().toString(36).slice(2, 8)}`;
    const base_path = `${raiz}-base`, cam_path = m.camFixa ? `${raiz}-cam` : null;
    ok(await dep.upload(base_path, m.base, { contentType: m.base.type || 'image/jpeg' }));
    if (cam_path) ok(await dep.upload(cam_path, m.camFixa, { contentType: 'image/png' }));
    const { base, camFixa, ...dados } = m;
    ok(await sb.from('estudio_modelos').upsert({ id: m.id, dados, base_path, cam_path, atualizado: v, apagado: false }));
    const velhos = remoto ? [remoto.base_path, remoto.cam_path].filter(Boolean) : [];
    if (velhos.length) await dep.remove(velhos); // sobra de arquivo não atrapalha: erro aqui é ignorado
  }
  async function descer(r) {
    const dep = sb.storage.from('modelos');
    const base = ok(await dep.download(r.base_path));
    const camFixa = r.cam_path ? ok(await dep.download(r.cam_path)) : null;
    await DB.salvar({ ...r.dados, id: r.id, base, camFixa, atualizado: r.atualizado });
  }

  async function passada() {
    const pend = lerApagados();
    const remotos = new Map(ok(await sb.from('estudio_modelos').select('*').limit(1000)).map(r => [r.id, r]));
    for (const [id, quando] of Object.entries(pend)) {
      const r = remotos.get(id);
      if (r && !r.apagado && r.atualizado <= quando) {
        ok(await sb.from('estudio_modelos').update({ apagado: true, atualizado: quando }).eq('id', id));
        r.apagado = true; r.atualizado = quando;
      }
      const agora = lerApagados(); if (agora[id] === quando) { delete agora[id]; gravarApagados(agora); }
    }
    const locais = new Map((await DB.todos()).map(m => [m.id, m]));
    const mudou = [], falhas = []; let recebidos = 0, enviados = 0;
    for (const r of remotos.values()) {
      const m = locais.get(r.id);
      try {
        if (r.apagado) { if (m && versao(m) <= r.atualizado) { await DB.apagar(r.id); locais.delete(r.id); mudou.push(r.id); } }
        else if (!m || versao(m) < r.atualizado) { await descer(r); mudou.push(r.id); recebidos++; }
      } catch (e) { falhas.push(e); }
    }
    for (const m of locais.values()) {
      if (m.id === 'demo') continue;
      const r = remotos.get(m.id);
      if (r && versao(m) <= r.atualizado) continue;
      try { await subir(m, r); enviados++; } catch (e) { falhas.push(e); }
    }
    // a demonstração só existe para quem ainda não tem nenhum modelo
    const todos = await DB.todos();
    if (todos.length > 1 && todos.some(m => m.id === 'demo') && !(E.L && E.L.modelo.id === 'demo')) { await DB.apagar('demo'); mudou.push('demo'); }
    if (mudou.length) await atualizarTela(mudou);
    falhas.forEach(e => console.warn('modelos: falha ao sincronizar', e));
    if (falhas.length) status(`⚠ ${falhas.length} modelo(s) não sincronizaram (${hora()}). Tento de novo em 1 minuto`, 'erro');
    else status(`✓ Igual em todos os computadores · ${(await DB.todos()).length} modelos · conferido às ${hora()}`, 'ok');
    if (falhas.length) aviso('Alguns modelos não sincronizaram. Vou tentar de novo em 1 minuto');
    else if (recebidos) aviso(`${recebidos} modelo${recebidos > 1 ? 's' : ''} atualizado${recebidos > 1 ? 's' : ''} de outro computador`);
    return { recebidos, enviados, falhas: falhas.length };
  }

  async function atualizarTela(ids) {
    ids.forEach(id => cacheCamadas.delete(id));
    await carregarModelos();
    if (!$('#tela-modelos').hidden && $('#cadastro').hidden) listarModelos();
    // o modelo aberto no editor mudou em outro computador: troca pela versão nova, mantendo a foto no lugar
    if (E.L && ids.includes(E.L.modelo.id) && modelos.some(m => m.id === E.L.modelo.id)) {
      const tf = E.tf && { ...E.tf }; $('#selModelo').value = E.L.modelo.id; E.L = null; await trocarModelo();
      if (tf) { E.tf = tf; sincronizarControles(); desenharEditor(); }
    }
  }

  // uma sincronização por vez; pedido no meio de outra roda logo em seguida
  function sincronizar() {
    if (!sb) return Promise.resolve(null);
    if (rodando) { denovo = true; return rodando; }
    ultima = Date.now();
    if (!document.getElementById('statusNuvem')?.dataset.tipo?.startsWith('ok')) status('Buscando modelos dos outros computadores…', 'ok-busca');
    rodando = passada()
      .catch(e => { console.warn('modelos: sem sincronizar', e); status(`⚠ Sem contato com o servidor (${hora()}). Tento de novo em 1 minuto`, 'erro'); return null; })
      .finally(() => { rodando = null; if (denovo) { denovo = false; sincronizar(); } });
    return rodando;
  }
  // confere ao voltar para a aba/janela, ao voltar a internet e a cada 1 minuto (só uma consulta pequena quando nada mudou)
  const seVisivel = () => { if (!document.hidden && Date.now() - ultima > 15000) sincronizar(); };
  document.addEventListener('visibilitychange', seVisivel);
  window.addEventListener('focus', seVisivel);
  window.addEventListener('online', () => sincronizar());
  setInterval(() => { if (!document.hidden) sincronizar(); }, 60000);

  return {
    ligar(cliente) { sb = cliente; return sincronizar(); },
    desligar() { sb = null; status('Entre como fábrica para ver os modelos de todos os computadores', 'aviso'); },
    sincronizar,
    versao,
    apagado(id) { if (id === 'demo') return; const o = lerApagados(); o[id] = Date.now(); gravarApagados(o); sincronizar(); },
  };
})();
