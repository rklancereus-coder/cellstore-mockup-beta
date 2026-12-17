// Ligação com o Portal de pedidos: login da fábrica, busca pelo nº do pedido (monta o mockup sozinho)
// e "Enviar ao cliente" (copia a prévia e abre a conversa no WhatsApp Web com a mensagem pronta).
(() => {
  const cfg = window.CONFIG || {};
  // Trava do login só desta aba. A trava padrão do Supabase é compartilhada por todas as abas do mesmo endereço
  // (Portal e Estúdio ficam em rklancereus-coder.github.io): se uma aba travasse, a outra ficava em "Carregando…" para sempre.
  const filaLogin = {};
  async function travaDaAba(nome, _espera, fn) {
    const antes = filaLogin[nome] || Promise.resolve();
    let soltar; const minha = new Promise(r => (soltar = r));
    filaLogin[nome] = antes.then(() => minha);
    await antes;
    try { return await fn(); } finally { soltar(); }
  }
  const sb = window.supabase && cfg.supabaseUrl ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, lock: travaDaAba } }) : null;
  const URL_ESTAMPAS = (cfg.urlPortal || '') + 'estampas/';
  // mensagem neutra: serve para capinha com foto, só nome ou estampa
  const MSG_PADRAO = 'Oi, {nome}! Aqui é da Cell Store 😊 Segue a prévia da sua capinha personalizada 👇\n\nPor favor, confira com atenção se está tudo do jeitinho que você pediu. Estando tudo certo, é só responder *OK* que a gente coloca em produção. Se quiser mudar alguma coisa, é só avisar! (Pedido #{pedido})';
  const MSG_ANTIGA = 'Oi, {nome}! Aqui é da Cell Store 😊 Sua capinha personalizada para *{celular}* ficou assim 👇\n\nConfere a foto, o nome e a posição e responde *OK* para a gente produzir. Se quiser mudar algo, é só falar! (Pedido #{pedido})';
  let usuario = null, depoisDoLogin = null, papel = null;
  // BETA: a tela Impressão usa a mesma conexão e o mesmo login
  window.EstudioConta = { sb, fabrica: () => !!usuario && ['fabrica', 'admin'].includes(papel) };

  // ---------- conta ----------
  async function atualizarConta() {
    if (!sb) { $('#btConta').textContent = 'Sem conexão'; return; }
    const { data } = await sb.auth.getSession();
    usuario = data.session ? data.session.user : null;
    papel = null;
    if (usuario) {
      const r = await sb.from('perfis').select('papel').eq('id', usuario.id).maybeSingle();
      papel = r.data ? r.data.papel : null;
      if (papel && !['fabrica', 'admin'].includes(papel)) {
        aviso('Este acesso é de loja: no Estúdio, entre com o acesso da fábrica');
        $('#btConta').textContent = `${usuario.email.split('@')[0]} (loja) · trocar`;
        usuario = null; ModelosNuvem.desligar(); fila = []; desenharFila(); return;
      }
    }
    $('#btConta').textContent = usuario ? `${usuario.email.split('@')[0]} · sair` : 'Entrar';
    if (usuario) { ligarTempoReal(); carregarFila(); ligarPresenca(); if (['fabrica', 'admin'].includes(papel)) ModelosNuvem.ligar(sb); }
    else { ModelosNuvem.desligar(); if (canalPresenca) { sb.removeChannel(canalPresenca); canalPresenca = null; abertos = new Map(); } if (canal) { sb.removeChannel(canal); canal = null; } fila = []; vistos = new Set(); desenharFila(); }
  }
  $('#btConta').onclick = async () => {
    if (!sb) return aviso('Não consegui carregar a conexão com o Portal');
    if (usuario) { if (confirm('Sair do acesso da fábrica? (o Portal também sai, o login é o mesmo)')) { await sb.auth.signOut(); await atualizarConta(); } return; }
    if (papel && !['fabrica', 'admin'].includes(papel)) { if (confirm('Sair do acesso de loja para entrar com o da fábrica?')) { await sb.auth.signOut(); papel = null; abrirLogin(); } return; }
    abrirLogin();
  };
  function abrirLogin(depois) {
    depoisDoLogin = depois || null;
    $('#erroLogin').textContent = ''; $('#janelaLogin').hidden = false; setTimeout(() => $('#inUsuario').focus(), 50);
  }
  $('#btFecharLogin').onclick = () => { $('#janelaLogin').hidden = true; depoisDoLogin = null; };
  $('#formLogin').onsubmit = async e => {
    e.preventDefault();
    const u = $('#inUsuario').value.trim().toLowerCase(), s = $('#inSenha').value;
    const { error } = await sb.auth.signInWithPassword({ email: u.includes('@') ? u : `${u}@${cfg.dominioLogin}`, password: s });
    if (error) { $('#erroLogin').textContent = 'Usuário ou senha não conferem.'; return; }
    $('#inSenha').value = ''; $('#janelaLogin').hidden = true;
    await atualizarConta(); aviso('Conectado ao Portal');
    if (depoisDoLogin) { const f = depoisDoLogin; depoisDoLogin = null; f(); }
  };

  // ---------- buscar pedido ----------
  const norm = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/\(.*?\)/g, '').replace(/\bsamsung\b|\bapple\b/g, '').replace(/\bmotorola\b/g, 'moto').replace(/[^a-z0-9+]/g, '');
  function acharModelo(celular) {
    const alvo = norm(celular); if (!alvo) return null;
    return modelos.find(m => norm(m.nome) === alvo)
      || modelos.find(m => norm(m.nome).endsWith(alvo) || alvo.endsWith(norm(m.nome)))
      || null;
  }
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const primeiroNome = s => { const n = (s || '').trim().split(/\s+/)[0] || ''; return n ? n[0].toUpperCase() + n.slice(1).toLowerCase() : ''; };

  // um campo só: nº do pedido (até 7 dígitos) ou WhatsApp do cliente (8 dígitos ou mais)
  $('#formPedido').onsubmit = e => {
    e.preventDefault();
    const d = $('#inPedido').value.replace(/\D/g, '');
    if (!d) return aviso('Digite o nº do pedido ou o WhatsApp do cliente');
    d.length >= 8 ? buscarFone(d) : buscar(d);
  };
  // mesma regra do Portal (chave_fone): DDD + 8 últimos dígitos, com ou sem o 9 e o 55
  const chaveFone = t => { let x = String(t || '').replace(/\D/g, ''); if (x.length >= 12 && x.startsWith('55')) x = x.slice(2); return x.length >= 10 ? x.slice(0, 2) + x.slice(-8) : x; };
  let cacheFones = null;
  async function buscarFone(d) {
    if (!sb || !usuario) { contatoAvulso(d, [], true); return; }
    const bt = $('#btBuscar'); bt.disabled = true; bt.textContent = '…';
    try {
      if (!cacheFones || Date.now() - cacheFones.t > 60000) {
        const desde = new Date(Date.now() - 120 * 864e5).toISOString().slice(0, 10), lista = [];
        for (let de = 0; ; de += 1000) {
          const { data, error } = await sb.from('pedidos').select('id,whats,cliente,celular,pers,codigo,texto_nome,status,data_pedido')
            .gte('data_pedido', desde).order('id', { ascending: false }).range(de, de + 999);
          if (error) throw error;
          lista.push(...data); if (data.length < 1000) break;
        }
        cacheFones = { t: Date.now(), lista };
      }
      const k = chaveFone(d);
      contatoAvulso(d, cacheFones.lista.filter(p => p.whats && chaveFone(p.whats) === k));
    } catch (er) { console.error(er); contatoAvulso(d, [], true); }
    finally { bt.disabled = false; bt.textContent = 'Buscar'; }
  }
  // contato sem pedido escolhido: mostra os pedidos achados para aquele telefone (se houver)
  function contatoAvulso(d, achados, semBusca) {
    E.pedido = { id: null, whats: d, cliente: achados[0] ? achados[0].cliente : '', celular: '' };
    E.tipoPedido = null;
    const st = { recebido: 'recebido', producao: 'em produção', pronto: 'pronto', enviado: 'enviado', na_loja: 'na loja', entregue: 'entregue', cancelado: 'cancelado' };
    const lista = achados.slice(0, 6).map(p => `<button class="btn mini-btn usar-pedido" data-id="${p.id}">#${p.id} · ${esc(p.celular || '—')} · ${p.pers === 'foto' ? 'foto' : esc(p.texto_nome || p.codigo || '')} · ${st[p.status] || p.status} · ${new Date(p.data_pedido + 'T12:00').toLocaleDateString('pt-BR')}</button>`).join('');
    cartao(achados.length
      ? `<b>${achados.length === 1 ? '1 pedido' : achados.length + ' pedidos'}</b> desse número${achados[0].cliente ? ' (' + esc(achados[0].cliente) + ')' : ''}: escolha um ou envie sem pedido.<div class="usar">${lista}</div>`
      : semBusca ? `<b>Sem procurar pedidos</b> (entre com o acesso da fábrica para ver os pedidos deste número). Dá para montar e enviar direto.`
      : `<b>Nenhum pedido</b> com esse número nos últimos 120 dias. Monte o mockup e envie direto para ele.`);
    $('#cartaoPedido').querySelectorAll('.usar-pedido').forEach(b => b.onclick = () => { $('#inPedido').value = b.dataset.id; buscar(b.dataset.id); });
    if (achados[0] && achados[0].cliente) $('#inNome').value = achados[0].cliente;
    mostrarEnvio();
  }
  // cartão do contato: texto + WhatsApp editável (é para esse número que a prévia vai)
  function cartao(html) {
    const c = $('#cartaoPedido'); c.hidden = false;
    c.innerHTML = html + `<label class="fone">WhatsApp do cliente<input id="inFone" inputmode="tel" value="${esc(E.pedido ? E.pedido.whats : '')}" placeholder="(51) 99999-0000"></label>`;
    $('#inFone').oninput = e => { if (E.pedido) E.pedido.whats = e.target.value; mostrarEnvio(); };
  }
  async function buscar(valor) {
    const id = parseInt(String(valor).replace(/\D/g, ''), 10);
    if (!id) return aviso('Digite o número do pedido');
    if (!sb) return aviso('Não consegui carregar a conexão com o Portal');
    if (!usuario) return abrirLogin(() => buscar(id));
    const bt = $('#btBuscar'); bt.disabled = true; bt.textContent = '…';
    try {
      const { data: p, error } = await sb.from('pedidos').select('*, loja:lojas!pedidos_loja_id_fkey(nome)').eq('id', id).maybeSingle();
      if (error) throw error;
      if (!p) { aviso(`Pedido #${id} não encontrado (ou sem permissão)`); return; }
      await carregarPedido(p);
    } catch (er) { console.error(er); aviso('Não consegui buscar o pedido: ' + (er.message || er)); }
    finally { bt.disabled = false; bt.textContent = 'Buscar'; }
  }

  async function carregarPedido(p, semRascunho) {
    await Rascunho.salvarAgora(); Rascunho.pausar(true);
    try { await montarPedido(p, semRascunho); } finally { Rascunho.pausar(false); }
    presenca(p.id);
  }
  async function montarPedido(p, semRascunho) {
    const alertas = [];
    const outros = abertoEmOutro(p.id);
    if (outros) alertas.push(`Este pedido está aberto em outro computador agora (${outros}): cuidado para não montar em dobro.`);
    E.itens = [null]; E.atual = 0; // começa com uma capinha; se o pedido tiver mais, as abas são criadas no fim
    // 1) modelo do celular
    const mod = acharModelo(p.celular);
    if (mod) { $('#selModelo').value = mod.id; localStorageSet('ultimoModelo', mod.id); await trocarModelo(); }
    else alertas.push(`Modelo “${esc(p.celular || '—')}” não está cadastrado aqui: cadastre em Modelos ou escolha outro.`);
    // 2) começa do zero (sem textos/fundo do pedido anterior)
    E.textos = []; E.sel = null; E.fundo = null;
    // 3) arte: foto do cliente ou estampa do catálogo
    let arte = null;
    if (p.pers === 'foto') {
      if (p.foto_path) {
        const { data, error } = await sb.storage.from('fotos').createSignedUrl(p.foto_path, 600);
        if (error) alertas.push('Não consegui abrir a foto do pedido.');
        else arte = new File([await (await fetch(data.signedUrl)).blob()], `pedido-${p.id}.jpg`, { type: 'image/jpeg' });
      } else if (p.foto_whats) alertas.push('A foto deste pedido foi enviada pelo WhatsApp: arraste ou cole a foto aqui.');
      else alertas.push('Pedido sem foto anexada.');
      if (p.foto_alerta) alertas.push('A loja avisou que a foto é pequena (pode sair pixelada).');
    } else if (p.codigo) {
      const r = await fetch(URL_ESTAMPAS + encodeURIComponent(p.codigo) + '.webp');
      if (r.ok) arte = new File([await r.blob()], `${p.codigo}.webp`, { type: 'image/webp' });
      else alertas.push(`Não achei a imagem da estampa ${esc(p.codigo)}.`);
      alertas.push('A imagem do catálogo aqui é só para a prévia: para imprimir, use o arquivo original da estampa.');
    }
    if (arte) { await abrirFoto(arte); E.somentePrevia = p.pers !== 'foto'; }
    else { E.arte = E.foto = E.alfa = null; E.tf = null; $('#ajustes').hidden = true; }
    // 4) nome
    if (p.pers === 'nome' && p.texto_nome) {
      $('#btAddTexto').click();
      const t = E.textos[E.textos.length - 1]; if (t) t.txt = p.texto_nome;
      document.activeElement && document.activeElement.blur(); painelTexto();
    }
    // 5) dados da prévia e do envio
    E.pedido = p;
    E.tipoPedido = p.pers === 'foto' ? 'Com foto' : p.pers === 'nome' ? `${p.codigo || 'Nome'} · “${p.texto_nome || ''}”` : `Estampa ${p.codigo || ''}`;
    const nomeBonito = (p.cliente || '').trim().toLowerCase().replace(/(^|\s)(\p{L})/gu, (a, b, c) => b + c.toUpperCase()).replace(/\b(Da|De|Do|Das|Dos|E)\b/g, s => s.toLowerCase());
    $('#inNome').value = `${nomeBonito || 'Cliente'} · #${p.id}`;
    cartao(`<b>#${p.id}</b> · ${esc(p.cliente || 'sem nome')}${p.whats ? ' · ' + esc(p.whats) : ''}<br>
      ${esc(p.celular || '—')} · ${esc(E.tipoPedido)} · ${esc(p.loja ? p.loja.nome : '')}
      ${p.previa_aprovada_em ? `<span class="alerta" style="color:#1f9d55">✓ Cliente aprovou ${tempo(p.previa_aprovada_em)}${p.previa_aprovada_por ? ' (marcado por ' + esc(p.previa_aprovada_por) + ')' : ''}</span>`
        : p.previa_enviada_em ? `<span class="alerta" style="color:#2a5fcf">✓ Prévia enviada ${tempo(p.previa_enviada_em)}${p.previa_por ? ' por ' + esc(p.previa_por) : ''}: aguardando o cliente</span>` : ''}
      ${alertas.map(a => `<span class="alerta">⚠ ${a}</span>`).join('')}`);
    // pedido de foto sem a foto (cliente ficou de mandar pelo WhatsApp): botão para pedir, embaixo do contato
    if (p.pers === 'foto' && !p.foto_path) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn whats'; b.style.marginTop = '8px'; b.style.width = '100%';
      b.textContent = `📲 Pedir ${p.qtd > 1 ? 'as fotos' : 'a foto'} no WhatsApp`;
      b.onclick = () => pedirFoto(E.pedido);
      $('#cartaoPedido').appendChild(b);
    }
    mostrarEnvio(); desenharEditor();
    // pedido com várias capinhas: uma aba para cada (a 1ª já com o que veio no pedido)
    if ((p.qtd || 1) > 1 && p.produto !== 'popsocket') definirCapinhas(Math.min(p.qtd, 8));
    else desenharAbas();
    // rascunho: continua de onde parou neste pedido
    const r = semRascunho ? null : await Rascunho.doPedido(p);
    if (r) {
      const d = document.createElement('div'); d.className = 'recuperado';
      d.innerHTML = `↺ Continuando de onde você parou (${new Date(r.quando).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}) `;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn mini-btn'; b.textContent = 'Começar do zero';
      b.onclick = async () => { if (!confirm('Descartar o que foi feito e montar este pedido do zero?')) return; await Rascunho.descartar('p' + p.id); carregarPedido(p, true); };
      d.appendChild(b); $('#cartaoPedido').appendChild(d);
      aviso(`Pedido #${p.id}: continuando de onde você parou`);
    } else aviso((p.qtd || 1) > 1 ? `Pedido #${p.id} carregado: ${p.qtd} capinhas (use as abas 1, 2…)` : `Pedido #${p.id} carregado`);
  }

  // ---------- enviar ao cliente ----------
  function mostrarEnvio() {
    const ok = !!E.pedido;
    $('#btEnviarCliente').hidden = !ok; $('#opcMensagem').hidden = !ok;
  }
  { const salva = localStorageGet('mensagemCliente'); $('#txMensagem').value = !salva || salva === MSG_ANTIGA ? MSG_PADRAO : salva; }
  $('#txMensagem').oninput = e => localStorageSet('mensagemCliente', e.target.value);
  $('#btMsgPadrao').onclick = () => { $('#txMensagem').value = MSG_PADRAO; localStorageSet('mensagemCliente', MSG_PADRAO); };

  function telefone(w) {
    let d = String(w || '').replace(/\D/g, '');
    if (d.startsWith('0')) d = d.replace(/^0+/, '');
    if (d.length === 10 || d.length === 11) d = '55' + d;
    return d.length >= 12 ? d : '';
  }

  $('#btEnviarCliente').onclick = () => enviarCliente();
  $('#btBarEnviar').onclick = () => enviarCliente();
  $('#btProximo').onclick = async () => {
    const atual = E.pedido && E.pedido.id;
    if (!(await enviarCliente())) return;
    const prox = proximoPedido(atual);
    if (!prox) { aviso('Prévia enviada. Não há mais pedidos em “A montar”'); return; }
    $('#inPedido').value = prox.id; await buscar(prox.id);
  };
  // próximo da coluna "A montar", na mesma ordem da Fila, pulando os que estão abertos em outro computador
  function proximoPedido(atual) {
    const ordem = (a, b) => (b.urgente - a.urgente) || String(a.entrega || '9').localeCompare(String(b.entrega || '9')) || a.id - b.id;
    return fila.filter(COLUNAS[0][2]).filter(FILTROS[filtro][1]).filter(p => p.id !== atual && !abertoEmOutro(p.id)).sort(ordem)[0] || null;
  }
  async function enviarCliente() {
    const p = E.pedido; if (!p || !E.L) return false;
    const fone = telefone($('#inFone') ? $('#inFone').value : p.whats);
    if (!fone) { aviso('Confira o WhatsApp do cliente (com DDD)'); if ($('#inFone')) $('#inFone').focus(); return false; }
    // campos vazios somem da mensagem sem deixar buraco ("Oi, !" vira "Oi!")
    const nome = primeiroNome(($('#inNome').value || p.cliente || '').replace(/\s*·\s*#\d+$/, ''));
    let msg = $('#txMensagem').value;
    msg = nome ? msg.replaceAll('{nome}', nome) : msg.replace(/,?\s*\{nome\}/g, '');
    msg = p.id ? msg.replaceAll('{pedido}', p.id) : msg.replace(/\s*\(?Pedido #\{pedido\}\)?/g, '').replaceAll('{pedido}', '');
    const cel = p.celular ? E.L.modelo.nome.replace(/\s*\(.*\)$/, '') : '';
    msg = cel ? msg.replaceAll('{celular}', cel) : msg.replace(/\s*(para|do)?\s*\*?\{celular\}\*?/g, '');
    const bts = ['#btEnviarCliente', '#btBarEnviar', '#btProximo'].map(s => $(s)); bts.forEach(b => b.disabled = true);
    try {
      // a cópia começa já no clique (o navegador exige), com a imagem sendo gerada em seguida
      const png = montarPrevia().then(c => new Promise(ok => c.toBlob(ok, 'image/png')));
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
      window.open(`https://web.whatsapp.com/send?phone=${fone}&text=${encodeURIComponent(msg)}`, 'whatsapp-cellstore');
      aviso('Prévia copiada: na conversa, aperte Ctrl+V e envie');
      if (p.id) { await guardarArte(p.id); marcarEnviado(p.id); }
    } catch (er) {
      console.error(er);
      // sem permissão de copiar: baixa a prévia e abre a conversa mesmo assim
      try {
        const c = await montarPrevia();
        baixar(await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.92)), `previa-pedido-${p.id}.jpg`);
      } catch { }
      window.open(`https://web.whatsapp.com/send?phone=${fone}&text=${encodeURIComponent(msg)}`, 'whatsapp-cellstore');
      aviso('Não consegui copiar: a prévia foi baixada, arraste para a conversa');
      if (p.id) { await guardarArte(p.id); marcarEnviado(p.id); }
    }
    bts.forEach(b => b.disabled = false);
    return true;
  }

  // ---------- quem está montando o quê: cada Estúdio aberto avisa os outros (tempo real, sem gravar no banco) ----------
  // Some sozinho quando a aba fecha. Os computadores usam o mesmo login, então o aviso é "aberto em outro computador".
  const ID_PC = localStorageGet('idComputador') || (() => { const v = 'pc-' + Math.random().toString(36).slice(2, 10); localStorageSet('idComputador', v); return v; })();
  let canalPresenca = null, abertos = new Map(), meuPedido = null, desdePedido = 0;
  function ligarPresenca() {
    if (!sb || canalPresenca) return;
    canalPresenca = sb.channel('estudio-presenca', { config: { presence: { key: ID_PC } } });
    canalPresenca.on('presence', { event: 'sync' }, () => {
      const m = new Map();
      for (const [k, lista] of Object.entries(canalPresenca.presenceState())) {
        if (k === ID_PC) continue;
        for (const e of lista) if (e.pedido) { const ant = m.get(e.pedido); if (!ant || e.desde < ant) m.set(e.pedido, e.desde); }
      }
      abertos = m; if (!$('#tela-fila').hidden) desenharFila();
    }).subscribe(st => { if (st === 'SUBSCRIBED' && meuPedido) canalPresenca.track({ pedido: meuPedido, desde: desdePedido }); });
  }
  function presenca(id) {
    if (id !== meuPedido) { meuPedido = id || null; desdePedido = Date.now(); }
    if (canalPresenca) canalPresenca.track({ pedido: meuPedido, desde: desdePedido }).catch(() => {});
  }
  function abertoEmOutro(id) { const d = abertos.get(id); return d ? tempo(new Date(d).toISOString()) : ''; }

  // ---------- quadro de artes: A montar · Falta foto · Aguardando cliente · Aprovados ----------
  // Tudo manual: os botões gravam no pedido (previa_enviada_em / previa_aprovada_em), então todos os
  // computadores veem o mesmo quadro. Se a loja trocar foto/nome/estampa, o banco devolve para "A montar".
  let fila = [], vistos = new Set(), canal = null, filtro = localStorageGet('filtroFila') || 'fotoNome';
  const FILTROS = { fotoNome: ['Foto e nome', p => p.pers !== 'catalogo'], foto: ['Só foto', p => p.pers === 'foto'], todos: ['Todos', () => true] };
  const rec = p => p.status === 'recebido';
  const faltaFoto = p => rec(p) && p.pers === 'foto' && !p.foto_path && !p.previa_enviada_em && !p.previa_aprovada_em;
  const aprovadoRecente = p => !!p.previa_aprovada_em && Date.now() - new Date(p.previa_aprovada_em) < 3 * 864e5;
  const COLUNAS = [
    ['montar', 'A montar', p => rec(p) && !p.previa_enviada_em && !p.previa_aprovada_em && !faltaFoto(p)],
    ['foto', 'Falta foto', faltaFoto],
    ['aguardando', 'Aguardando cliente', p => rec(p) && p.previa_enviada_em && !p.previa_aprovada_em],
    ['aprovados', 'Aprovados (em produção)', aprovadoRecente],
  ];
  const quem = () => (usuario ? usuario.email.split('@')[0] : '');

  // muda a etapa do pedido no banco
  async function mudar(id, etapa) {
    const agora = new Date().toISOString();
    const d = {
      enviada: { previa_enviada_em: agora, previa_por: quem() },
      aprovada: { previa_aprovada_em: agora, previa_aprovada_por: quem(), status: 'producao' },
      direto: { previa_enviada_em: agora, previa_por: quem(), previa_aprovada_em: agora, previa_aprovada_por: quem(), status: 'producao' },
      ajuste: { previa_enviada_em: null, previa_por: null, previa_aprovada_em: null, previa_aprovada_por: null },
      desaprovar: { previa_aprovada_em: null, previa_aprovada_por: null, status: 'recebido' },
    }[etapa];
    if (!sb || !usuario) return aviso('Entre com o acesso da fábrica');
    acoesMinhas.set(id, Date.now());
    const { error } = await sb.from('pedidos').update(d).eq('id', id);
    if (error) { console.error(error); aviso('Não consegui atualizar o pedido: ' + error.message); return false; }
    await carregarFila();
    return true;
  }
  const marcarEnviado = id => mudar(id, 'enviada');

  function tempo(iso) {
    const m = Math.round((Date.now() - new Date(iso)) / 60000);
    if (m < 1) return 'agora'; if (m < 60) return `há ${m} min`;
    const h = Math.round(m / 60); if (h < 24) return `há ${h} h`;
    return `há ${Math.round(h / 24)} d`;
  }

  async function carregarFila(avisarNovos) {
    if (!sb || !usuario) { fila = []; desenharFila(); return; }
    const { data, error } = await sb.from('pedidos')
      .select('id,cliente,whats,celular,pers,codigo,texto_nome,foto_path,foto_whats,foto_alerta,urgente,entrega,criado_em,status,previa_enviada_em,previa_por,previa_aprovada_em,previa_aprovada_por,loja:lojas!pedidos_loja_id_fkey(nome)')
      .in('status', ['recebido', 'producao']).order('id').limit(600);
    if (error) { console.error(error); return; }
    const todos = data || [];
    // pedido novo = entrou na lista "a fazer" (A montar ou Falta foto) e ainda não tinha sido visto
    const aFazer = todos.filter(p => rec(p) && !p.previa_enviada_em && !p.previa_aprovada_em);
    const chegaram = aFazer.filter(p => vistos.size && !vistos.has(p.id));
    todos.forEach(p => vistos.add(p.id));
    fila = todos;
    desenharFila(new Set(chegaram.map(p => p.id)));
    verificarAvisos(todos); // sino: pedido novo, voltou para A montar, sem resposta, entrega chegando
  }

  function cartaoFila(p, col, destacar) {
    const tipo = p.pers === 'foto' ? 'Foto' : p.pers === 'nome' ? `Nome “${esc(p.texto_nome || '')}”` : `Estampa ${esc(p.codigo || '')}`;
    const tags = [p.urgente && '<span class="tag verm">URGENTE</span>', p.pers === 'foto' && !p.foto_path && p.foto_whats && '<span class="tag">foto vem pelo WhatsApp</span>',
      p.foto_alerta && '<span class="tag verm">foto pequena</span>', !p.whats && '<span class="tag verm">sem WhatsApp</span>',
      p.entrega && `<span class="tag">entrega ${new Date(p.entrega + 'T12:00').toLocaleDateString('pt-BR')}</span>`,
      abertoEmOutro(p.id) && `<span class="tag outro">👀 aberto em outro computador ${abertoEmOutro(p.id)}</span>`].filter(Boolean).join('');
    const quando = col === 'aguardando' ? `enviada ${tempo(p.previa_enviada_em)}` : col === 'aprovados' ? `aprovada ${tempo(p.previa_aprovada_em)}` : tempo(p.criado_em);
    const por = col === 'aguardando' && p.previa_por ? ` por ${esc(p.previa_por)}` : col === 'aprovados' && p.previa_aprovada_por ? ` por ${esc(p.previa_aprovada_por)}` : '';
    const botoes = {
      montar: `<button class="btn prim" data-a="montar">Montar mockup</button><button class="btn" data-a="direto" title="Não precisa de prévia: vai direto para Aprovados">Sem prévia</button>`,
      foto: `<button class="btn whats" data-a="pedirfoto">Pedir foto</button><button class="btn" data-a="montar" title="A foto chegou pelo WhatsApp: abrir para montar">Montar</button>`,
      aguardando: `<button class="btn whats" data-a="aprovou">Cliente aprovou</button><button class="btn" data-a="ajuste" title="Volta para A montar">Pedir ajuste</button>`,
      aprovados: `<button class="btn" data-a="montar" title="Abrir o mockup de novo">Abrir</button><button class="btn" data-a="desaprovar" title="Volta para Aguardando cliente">Desfazer</button>`,
    }[col];
    return `<div class="item-fila ${p.urgente ? 'urgente' : ''} ${destacar.has(p.id) ? 'novo' : ''}" data-id="${p.id}">
      <div class="topo-item"><span class="num">#${p.id}</span><span class="quando">${quando}${por}</span></div>
      <div class="cli">${esc(p.cliente || 'sem nome')}</div>
      <div class="det">${esc(p.celular || '—')} · ${tipo} · ${esc(p.loja ? p.loja.nome : '')}</div>
      <div class="tags">${tags}</div>
      <div class="acoes">${botoes}</div>
    </div>`;
  }

  function desenharFila(destacar = new Set()) {
    const ordem = (a, b) => (b.urgente - a.urgente) || String(a.entrega || '9').localeCompare(String(b.entrega || '9')) || a.id - b.id;
    const lista = fila.filter(FILTROS[filtro][1]);
    const aFazer = lista.filter(p => rec(p) && !p.previa_enviada_em && !p.previa_aprovada_em).length;
    const b = $('#badgeFila'); b.hidden = !aFazer; b.textContent = aFazer;
    document.title = (aFazer ? `(${aFazer}) ` : '') + 'Estúdio CS Case';
    $('#filtroFila').innerHTML = Object.entries(FILTROS).map(([k, [n]]) => `<button class="chip ${k === filtro ? 'sel' : ''}" data-f="${k}">${n}</button>`).join('');
    $('#filtroFila').querySelectorAll('[data-f]').forEach(x => x.onclick = () => { filtro = x.dataset.f; localStorageSet('filtroFila', filtro); desenharFila(); });
    $('#notaFila').textContent = !usuario ? 'Entre com o acesso da fábrica (botão Entrar, na tela Criar mockup) para ver os pedidos.'
      : 'Pedidos recebidos nas lojas. Tudo manual: os botões movem o pedido de coluna. A lista atualiza sozinha quando entra pedido novo.';
    const box = $('#listaFila');
    if (!usuario) { box.innerHTML = ''; return; }
    box.innerHTML = COLUNAS.map(([k, nome, regra]) => {
      const itens = lista.filter(regra).sort(ordem);
      return `<section class="coluna col-${k}"><h3>${nome} <span>${itens.length}</span></h3>
        ${itens.length ? itens.map(p => cartaoFila(p, k, destacar)).join('') : '<p class="vazia">Nada aqui</p>'}</section>`;
    }).join('');
    box.querySelectorAll('.item-fila').forEach(c => {
      const id = +c.dataset.id, p = fila.find(x => x.id === id);
      c.querySelectorAll('[data-a]').forEach(bt => bt.onclick = async () => {
        const a = bt.dataset.a;
        if (a === 'montar') { irPara('editor'); $('#inPedido').value = id; buscar(id); }
        else if (a === 'direto') { if (confirm(`Pedido #${id} não precisa de prévia? Ele vai direto para Em produção.`)) mudar(id, 'direto'); }
        else if (a === 'aprovou') { if (await mudar(id, 'aprovada')) aviso(`Pedido #${id} aprovado: já está Em produção no Portal`); }
        else if (a === 'ajuste') { if (await mudar(id, 'ajuste')) aviso(`Pedido #${id} voltou para A montar`); }
        else if (a === 'desaprovar') { if (confirm(`Desfazer a aprovação do pedido #${id}? Ele volta para Recebido no Portal.`)) mudar(id, 'desaprovar'); }
        else if (a === 'pedirfoto') pedirFoto(p);
      });
    });
  }

  // "Pedir foto": abre a conversa com a mensagem pronta (não muda a coluna; o pedido sai de lá quando a prévia for enviada)
  const MSG_FOTO = 'Oi, {nome}! Aqui é da Cell Store 😊 Para montar a sua capinha personalizada (pedido #{pedido}), precisamos da foto que vai na capinha. Pode enviar por aqui? Quanto melhor a qualidade da foto, mais bonita fica a impressão!';
  function pedirFoto(p) {
    const fone = telefone(p.whats);
    if (!fone) return aviso('Este pedido não tem WhatsApp do cliente: confira no Portal');
    const nome = primeiroNome(p.cliente);
    // pedido com mais de uma capinha: pede "as fotos"
    const base = (p.qtd || 1) > 1 ? MSG_FOTO.replace('precisamos da foto que vai na capinha', `precisamos das fotos que vão nas ${p.qtd} capinhas`).replace('a sua capinha personalizada', 'as suas capinhas personalizadas').replace('Quanto melhor a qualidade da foto', 'Quanto melhor a qualidade das fotos') : MSG_FOTO;
    let msg = nome ? base.replaceAll('{nome}', nome) : base.replace(/,?\s*\{nome\}/g, '');
    msg = msg.replaceAll('{pedido}', p.id);
    window.open(`https://web.whatsapp.com/send?phone=${fone}&text=${encodeURIComponent(msg)}`, 'whatsapp-cellstore');
  }

  // ---------- central de avisos (sino) ----------
  // Compara o quadro com a última foto guardada neste computador e gera avisos. Os avisos ficam só aqui (localStorage).
  const ICONE = { novo: '🆕', urgente: '🚨', voltou: '↩️', semResposta: '⏰', entrega: '📦' };
  const lerJSON = (k, padrao) => { try { return JSON.parse(localStorageGet(k)) ?? padrao; } catch { return padrao; } };
  let avisos = lerJSON('avisos', []);
  const acoesMinhas = new Map(); // pedidos que EU acabei de mexer (não vira aviso de "voltou")
  const salvarAvisos = () => { avisos = avisos.slice(0, 120); localStorageSet('avisos', JSON.stringify(avisos)); desenharAvisos(); };

  function novoAviso(chave, tipo, pedido, texto) {
    if (avisos.some(a => a.chave === chave)) return false;
    avisos.unshift({ chave, tipo, pedido, texto, quando: Date.now(), lido: false });
    return true;
  }

  function verificarAvisos(todos) {
    const antes = lerJSON('fotoQuadro', null); // { id: [enviada, aprovada] }
    const agora = {}, barulho = [];
    const amanha = new Date(Date.now() + 864e5).toLocaleDateString('sv-SE'), hoje = new Date().toLocaleDateString('sv-SE');
    for (const p of todos) {
      agora[p.id] = [p.previa_enviada_em ? 1 : 0, p.previa_aprovada_em ? 1 : 0];
      const desc = `#${p.id} · ${p.cliente || 'sem nome'} · ${p.celular || '—'} · ${p.loja ? p.loja.nome : ''}`;
      if (antes) {
        const a = antes[p.id];
        if (!a && p.status === 'recebido' && !p.previa_enviada_em && !p.previa_aprovada_em) {
          const tipo = p.urgente ? 'urgente' : 'novo';
          if (novoAviso(`novo-${p.id}`, tipo, p.id, `${p.urgente ? 'Pedido URGENTE' : 'Pedido novo'} ${desc}`)) barulho.push(p);
        } else if (a && (a[0] || a[1]) && p.status === 'recebido' && !p.previa_enviada_em && !p.previa_aprovada_em
                   && !(acoesMinhas.get(p.id) > Date.now() - 120000)) {
          if (novoAviso(`voltou-${p.id}-${Date.now()}`, 'voltou', p.id, `A loja mudou o pedido ${desc}: voltou para “A montar”`)) barulho.push(p);
        }
      }
      // lembretes (sem som): cliente sem resposta há mais de 24 h; entrega hoje/amanhã sem aprovação
      if (p.status === 'recebido' && p.previa_enviada_em && !p.previa_aprovada_em && Date.now() - new Date(p.previa_enviada_em) > 864e5)
        novoAviso(`sem-${p.id}-${p.previa_enviada_em}`, 'semResposta', p.id, `Cliente sem resposta há mais de 24 h ${desc}`);
      if (p.status === 'recebido' && !p.previa_aprovada_em && (p.entrega === amanha || p.entrega === hoje))
        novoAviso(`ent-${p.id}-${p.entrega}`, 'entrega', p.id, `Entrega ${p.entrega === hoje ? 'HOJE' : 'amanhã'} e a prévia ainda não foi aprovada ${desc}`);
    }
    localStorageSet('fotoQuadro', JSON.stringify(agora));
    salvarAvisos();
    if (barulho.length) avisar(barulho);
  }

  function desenharAvisos() {
    const nao = avisos.filter(a => !a.lido).length, b = $('#badgeSino');
    b.hidden = !nao; b.textContent = nao > 99 ? '99+' : nao;
    const box = $('#listaAvisos');
    if (!avisos.length) { box.innerHTML = '<p class="sem-avisos">Nenhum aviso por enquanto</p>'; return; }
    box.innerHTML = avisos.slice(0, 60).map((a, i) => `<div class="aviso-item ${a.lido ? '' : 'nao-lido'}" data-i="${i}">
      <span class="ic">${ICONE[a.tipo] || '🔔'}</span><div><div class="tx">${esc(a.texto)}</div><div class="qd">${tempo(new Date(a.quando).toISOString())}</div></div></div>`).join('');
    box.querySelectorAll('.aviso-item').forEach(el => el.onclick = () => {
      const a = avisos[+el.dataset.i]; a.lido = true; salvarAvisos();
      $('#painelAvisos').hidden = true;
      irPara('editor'); $('#inPedido').value = a.pedido; buscar(a.pedido);
    });
  }
  $('#btSino').onclick = e => { e.stopPropagation(); const p = $('#painelAvisos'); p.hidden = !p.hidden; if (!p.hidden) desenharAvisos(); };
  $('#btLerTodos').onclick = e => { e.stopPropagation(); avisos.forEach(a => a.lido = true); salvarAvisos(); };
  $('#painelAvisos').onclick = e => e.stopPropagation();
  document.addEventListener('click', () => { $('#painelAvisos').hidden = true; });
  desenharAvisos();

  // aviso de pedido novo: som + notificação do Windows (se ativada) + destaque na lista
  function bip() {
    try {
      const a = new (window.AudioContext || window.webkitAudioContext)();
      [[880, 0], [1175, 0.16]].forEach(([f, t]) => {
        const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; o.connect(g); g.connect(a.destination);
        g.gain.setValueAtTime(0.0001, a.currentTime + t); g.gain.exponentialRampToValueAtTime(0.25, a.currentTime + t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t + 0.25); o.start(a.currentTime + t); o.stop(a.currentTime + t + 0.3);
      });
    } catch { }
  }
  function avisar(novos) {
    bip();
    const txt = novos.length === 1 ? `Pedido #${novos[0].id} · ${novos[0].cliente || ''} · ${novos[0].celular || ''}` : `${novos.length} avisos novos no quadro de artes`;
    aviso('🔔 ' + txt);
    if ('Notification' in window && Notification.permission === 'granted') {
      const n = new Notification('Pedido novo para mockup', { body: txt, icon: 'icone-192.png', tag: 'fila-mockup' });
      n.onclick = () => { window.focus(); irPara('fila'); n.close(); };
    }
  }
  $('#btAvisos').onclick = async () => {
    if (!('Notification' in window)) return aviso('Este navegador não mostra avisos');
    const r = await Notification.requestPermission();
    aviso(r === 'granted' ? 'Avisos ativados neste computador' : 'Avisos bloqueados: libere nas configurações do navegador');
    atualizarBotaoAvisos();
  };
  function atualizarBotaoAvisos() {
    const ok = 'Notification' in window && Notification.permission === 'granted';
    $('#btAvisos').textContent = ok ? '🔔 Avisos ligados' : '🔔 Ativar avisos'; $('#btAvisos').disabled = ok;
  }
  $('#btAtualizarFila').onclick = () => carregarFila();

  // tempo real: quando entra ou muda pedido, recarrega a fila (com aviso só para os novos)
  function ligarTempoReal() {
    if (!sb || !usuario || canal) return;
    canal = sb.channel('estudio-fila')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pedidos' }, () => { clearTimeout(ligarTempoReal.t); ligarTempoReal.t = setTimeout(() => carregarFila(true), 800); })
      .subscribe();
  }
  setInterval(() => { if (usuario) carregarFila(true); }, 2 * 60 * 1000); // reserva, caso o tempo real caia

  // ---------- arquivo de impressão guardado no pedido (para baixar pelo Portal) ----------
  // Gera o mesmo PNG 300 dpi do botão "Arquivo de impressão" e guarda em artes/<id>.png. Se reenviar, substitui.
  // pronto = PNG já feito (botão "Enviar arquivo pronto"); sem ele, gera do mockup aberto
  async function guardarArte(id, pronto, sozinho) {
    if (!sb || !usuario) { if (sozinho) aviso('Entre com o acesso da fábrica'); return false; }
    if (!pronto) {
      if (!E.L || !Motor.temConteudo(conteudo(false))) { if (sozinho) aviso('Monte o mockup antes de guardar'); return false; }
      if (E.somentePrevia) { if (sozinho) aviso('Estampa do catálogo: imprima pelo arquivo original da estampa'); return false; }
    }
    try {
      // várias capinhas: um arquivo 300 dpi por capinha (<id>-1.png, <id>-2.png…) e a lista no pedido
      if (!pronto && E.itens.length > 1) {
        const lista = capinhasProntas().filter(c => !c.slot.somentePrevia);
        if (lista.length > 1) {
          const opc = { sangria: parseFloat($('#inSangria').value) || 0, espelhar: $('#ckEspelhoImp').checked, marcas: false }, caminhos = [];
          for (const c of lista) {
            const png = await Motor.pngComDpi(Motor.impressao(c.L, c.conteudo, opc), Motor.DPI), caminho = `${id}-${c.n}.png`;
            const up = await sb.storage.from('artes').upload(caminho, png, { upsert: true, contentType: 'image/png' });
            if (up.error) throw up.error;
            caminhos.push(caminho);
          }
          const r = await sb.from('pedidos').update({ arte_path: caminhos.join(',') }).eq('id', id);
          if (r.error) throw r.error;
          guardarMiniatura(id, lista[0].L, lista[0].conteudo);
          aviso(`Prévia copiada e ${caminhos.length} arquivos de impressão guardados no pedido #${id}`);
          return true;
        }
      }
      let png = pronto;
      if (!png) {
        const c = Motor.impressao(E.L, conteudo(false), { sangria: parseFloat($('#inSangria').value) || 0, espelhar: $('#ckEspelhoImp').checked, marcas: false });
        png = await Motor.pngComDpi(c, Motor.DPI);
      }
      const caminho = `${id}.png`;
      const up = await sb.storage.from('artes').upload(caminho, png, { upsert: true, contentType: 'image/png' });
      if (up.error) throw up.error;
      const r = await sb.from('pedidos').update({ arte_path: caminho }).eq('id', id);
      if (r.error) throw r.error;
      if (!pronto) guardarMiniatura(id); // miniatura do mockup para o Portal (se falhar, o Portal mostra a foto)
      aviso(sozinho ? `Arquivo de impressão guardado no pedido #${id}: já aparece no Portal` : `Prévia copiada e arquivo de impressão guardado no pedido #${id}`);
      return true;
    } catch (er) {
      console.error(er);
      aviso('Atenção: o arquivo de impressão NÃO foi guardado no pedido' + (er && er.message ? ' (' + er.message + ')' : ''));
      return false;
    }
  }

  // miniatura leve do mockup aprovado (só a capinha, ~260 px), em artes/<id>-previa.png
  async function guardarMiniatura(id, L = E.L, cont = conteudo(false)) {
    try {
      const comp = Motor.novoCanvas(L.W, L.H);
      Motor.compor(L, comp, cont, false);
      const k = L.caixa, larg = 260, alt = Math.round(larg * k.h / k.w);
      const c = Motor.novoCanvas(larg, alt), x = c.getContext('2d');
      x.imageSmoothingQuality = 'high';
      x.drawImage(L.mascara, k.x, k.y, k.w, k.h, 0, 0, larg, alt);
      x.globalCompositeOperation = 'source-in';
      x.drawImage(comp, k.x, k.y, k.w, k.h, 0, 0, larg, alt);
      const png = await new Promise(ok => c.toBlob(ok, 'image/png'));
      await sb.storage.from('artes').upload(`${id}-previa.png`, png, { upsert: true, contentType: 'image/png' });
    } catch (er) { console.warn('miniatura não guardada', er); }
  }

  // ---------- costura com o Portal: pedido chega pelo link #pedido=ID sem recarregar a página ----------
  window.addEventListener('hashchange', () => {
    const q = (location.hash.match(/pedido=(\d+)/) || [])[1];
    if (!q || (E.pedido && String(E.pedido.id) === q)) return;
    const trabalho = E.arte || E.textos.some(t => t.txt && t.txt.trim());
    if (trabalho && !confirm(`Descartar o mockup atual e abrir o pedido #${q}?`)) return;
    irPara('editor'); $('#inPedido').value = q; buscar(q);
  });

  // trocar de foto/modelo à mão mantém o pedido; "Remover foto" também. Link direto: ?pedido=1234
  atualizarConta().then(async () => {
    const q = new URLSearchParams(location.search).get('pedido') || (location.hash.match(/pedido=(\d+)/) || [])[1];
    if (!q) return;
    for (let i = 0; i < 30 && !modelos.length; i++) await new Promise(r => setTimeout(r, 100)); // espera os modelos carregarem
    $('#inPedido').value = q; buscar(q);
  });
  window.EstudioPedido = { carregarPedido, mostrarFila: () => { atualizarBotaoAvisos(); carregarFila(); }, _teste: { verificarAvisos, get avisos() { return avisos; }, get fila() { return fila; }, set fila(v) { fila = v; }, set usuario(v) { usuario = v; }, desenharFila, avisar } };
  // nunca chamar o login de dentro deste aviso (trava a biblioteca): roda logo depois, fora dele
  if (sb) sb.auth.onAuthStateChange(() => setTimeout(atualizarConta, 0));
})();
