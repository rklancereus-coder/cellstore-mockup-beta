// BETA — Impressão em bandeja (gabarito da impressora UV).
// 1) Gabarito: tamanho da mesa e posição dos encaixes (mm), guardado neste computador.
// 2) Modelos: largura/altura da área plana (paquímetro), canto e a correção achada na impressão de teste.
//    Fica no próprio modelo (campos impRaio, impAjX, impAjY, impOk) e sincroniza com os outros computadores.
// 3) Montar bandeja: pega os pedidos aprovados com arquivo de impressão, encaixa cada arte no centro do
//    encaixe (+ correção do modelo) e gera um PDF no tamanho real da mesa + a folha guia.
// Nada aqui muda status de pedido: o que já foi para uma bandeja fica marcado só neste computador.
const Impressao = (() => {
  const GAB_PADRAO = { mesaW: 508, mesaH: 330, cols: 6, lins: 2, igual: true, passoX: 84.7, passoY: 165, x1: 42.3, y1: 82.5 };
  const ler = (k, p) => { try { return JSON.parse(localStorage.getItem(k)) || p; } catch { return p; } };
  let gab = { ...GAB_PADRAO, ...ler('gabarito', {}) };
  if (gab.v !== 2) gab = { ...GAB_PADRAO, v: 2 }; // 6 × 2 encaixes, a mesa dividida igual (como o Ricardo usa)
  // dividir igual: cada encaixe é um pedaço igual da mesa e a capinha fica no centro dele
  function recalcular() { if (!gab.igual) return; gab.passoX = gab.mesaW / gab.cols; gab.passoY = gab.mesaH / gab.lins; gab.x1 = gab.passoX / 2; gab.y1 = gab.passoY / 2; }
  recalcular();
  let feitos = ler('bandejaFeitos', {});           // caminho do arquivo -> data em que foi para uma bandeja
  let itens = [], carregando = false, verFeitos = false;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const num = v => Math.round(v * 10) / 10;
  const raioDe = m => (m.impRaio > 0 ? m.impRaio : 6);
  const conta = () => window.EstudioConta || {};

  const encaixes = () => {
    const l = [];
    for (let r = 0; r < gab.lins; r++) for (let c = 0; c < gab.cols; c++)
      l.push({ n: l.length + 1, x: gab.x1 + c * gab.passoX, y: gab.y1 + r * gab.passoY });
    return l;
  };

  // ---------- PDF (jsPDF, carregado só quando precisa) ----------
  let pdfLib = null;
  const carregarPDF = () => pdfLib || (pdfLib = new Promise((ok, er) => {
    if (window.jspdf) return ok(window.jspdf.jsPDF);
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    s.onload = () => ok(window.jspdf.jsPDF);
    s.onerror = () => { pdfLib = null; er(new Error('Não consegui carregar o gerador de PDF (sem internet?)')); };
    document.head.append(s);
  }));
  const novoPDF = J => new J({ unit: 'mm', format: [gab.mesaW, gab.mesaH], orientation: gab.mesaW >= gab.mesaH ? 'landscape' : 'portrait', compress: true });
  const carimbo = () => { const d = new Date(); return d.toLocaleDateString('sv-SE') + '-' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0'); };

  // ================= 1) GABARITO =================
  const CAMPOS_GAB = [['mesaW', 'Mesa: largura'], ['mesaH', 'Mesa: altura'], ['cols', 'Encaixes por linha'], ['lins', 'Linhas'],
    ['x1', 'Centro do encaixe 1: da esquerda'], ['y1', 'Centro do encaixe 1: do topo'], ['passoX', 'Distância entre centros →'], ['passoY', 'Distância entre centros ↓']];
  function telaGabarito() {
    $('#gabCampos').innerHTML = CAMPOS_GAB.map(([k, r]) => `<label class="campo"><span>${r}${['cols', 'lins'].includes(k) ? '' : ' (mm)'}</span>
      <input type="number" step="${['cols', 'lins'].includes(k) ? 1 : 0.1}" min="0" data-gab="${k}" value="${num(gab[k])}"></label>`).join('');
    $('#gabCampos').querySelectorAll('input').forEach(i => i.oninput = () => {
      const v = parseFloat(i.value); if (!(v >= 0)) return;
      gab[i.dataset.gab] = ['cols', 'lins'].includes(i.dataset.gab) ? Math.max(1, Math.min(20, Math.round(v))) : v;
      recalcular(); salvar(); telaGabarito(); telaBandeja();
    });
    $('#gabCampos').querySelectorAll('input').forEach(i => i.disabled = gab.igual && ['x1', 'y1', 'passoX', 'passoY'].includes(i.dataset.gab));
    $('#ckGabIgual').checked = gab.igual;
    $('#ckGabIgual').onchange = e => { gab.igual = e.target.checked; recalcular(); salvar(); telaGabarito(); telaBandeja(); };
    desenharGab();
  }
  const salvar = () => localStorage.setItem('gabarito', JSON.stringify(gab));
  function desenharGab(destaque = []) {
    const W = gab.mesaW, H = gab.mesaH, ref = modelos.find(m => m.w > 0) || { w: 75, h: 155 };
    let fora = encaixes().some(e => e.x - ref.w / 2 < 0 || e.y - ref.h / 2 < 0 || e.x + ref.w / 2 > W || e.y + ref.h / 2 > H);
    $('#gabDesenho').innerHTML = `<svg viewBox="-4 -4 ${W + 8} ${H + 8}" style="width:100%;max-height:300px">
      <rect x="0" y="0" width="${W}" height="${H}" fill="#fff" stroke="#9a93a8" stroke-width="0.8"/>
      ${encaixes().map(e => `<rect x="${e.x - gab.passoX / 2}" y="${e.y - gab.passoY / 2}" width="${gab.passoX}" height="${gab.passoY}" fill="none" stroke="#d9d4e2" stroke-width="0.6" stroke-dasharray="3 2"/>`).join('')}
      ${encaixes().map(e => `<rect x="${e.x - 37}" y="${e.y - 77}" width="74" height="154" rx="8" fill="${destaque.includes(e.n) ? '#f8d3e5' : '#f4f2f7'}" stroke="#b9b2c6" stroke-width="0.8"/>
        <text x="${e.x}" y="${e.y + 6}" font-size="18" text-anchor="middle" fill="#6b6578" font-family="Montserrat,sans-serif">${e.n}</text>`).join('')}
    </svg>`;
    const largo = modelos.filter(m => m.w > gab.passoX - 1 || m.h > gab.passoY - 1).map(m => m.nome);
    $('#gabAviso').textContent = fora ? '⚠ Algum encaixe passa da borda da mesa: confira os números.'
      : largo.length ? `⚠ Maior que o espaço do encaixe (${num(gab.passoX)} × ${num(gab.passoY)} mm): ${largo.slice(0, 4).join(', ')}`
      : `${gab.cols * gab.lins} encaixes · cada um com ${num(gab.passoX)} × ${num(gab.passoY)} mm · capinha no centro`;
    fora = fora || largo.length > 0;
    $('#gabAviso').className = 'nota' + (fora ? ' alerta' : '');
  }

  // ================= 2) MODELOS: medida e impressão de teste =================
  function telaModelos() {
    const sel = $('#impModelo'), atual = sel.value;
    sel.innerHTML = modelos.map(m => `<option value="${m.id}">${esc(m.nome)}${m.impOk ? ' ✓' : ''}</option>`).join('');
    if (modelos.some(m => m.id === atual)) sel.value = atual;
    $('#impEncTeste').innerHTML = encaixes().map(e => `<option value="${e.n}">Encaixe ${e.n}</option>`).join('');
    mostrarModelo();
    const ok = modelos.filter(m => m.impOk).length;
    $('#impResumo').textContent = `${ok} de ${modelos.length} modelos já conferidos na impressão de teste`;
  }
  const modeloSel = () => modelos.find(m => m.id === $('#impModelo').value);
  function mostrarModelo() {
    const m = modeloSel(); if (!m) return;
    $('#impW').value = m.w || ''; $('#impH').value = m.h || ''; $('#impRaio').value = raioDe(m);
    $('#impDx').value = ''; $('#impDy').value = '';
    $('#impAjAtual').textContent = (m.impAjX || m.impAjY)
      ? `Correção gravada: ${num(m.impAjX || 0)} mm em X · ${num(m.impAjY || 0)} mm em Y`
      : 'Sem correção gravada (ainda não testado ou saiu certinho)';
    $('#impStatus').innerHTML = m.impOk ? `<span class="tag ok">✓ Conferido em ${new Date(m.impOk).toLocaleDateString('pt-BR')}</span>` : '<span class="tag">Falta a impressão de teste</span>';
  }
  async function gravarModelo(m, msg) {
    m.atualizado = Date.now();
    await DB.salvar(m);
    await carregarModelos(); telaModelos(); aviso(msg);
    if (window.ModelosNuvem) ModelosNuvem.sincronizar();
  }
  function lerMedidas(m) {
    const w = parseFloat($('#impW').value), h = parseFloat($('#impH').value), r = parseFloat($('#impRaio').value);
    if (!(w > 20 && h > 40)) { aviso('Confira a largura e a altura em mm'); return false; }
    const mudou = w !== m.w || h !== m.h || r !== raioDe(m);
    m.w = w; m.h = h; m.impRaio = r >= 0 ? r : 6;
    if (mudou) m.impOk = null; // medida nova: precisa testar de novo
    return mudou ? 'mudou' : 'igual';
  }

  function seta(d, x, y, eixo) {
    if (eixo === 'x') { d.line(x, y, x + 7, y); d.triangle(x + 9, y, x + 7, y - 1.2, x + 7, y + 1.2, 'F'); d.text('+X', x + 10, y + 1); }
    else { d.line(x, y, x, y + 7); d.triangle(x, y + 9, x - 1.2, y + 7, x + 1.2, y + 7, 'F'); d.text('+Y', x - 2, y + 12); }
  }
  async function imprimirTeste(todos) {
    const m = modeloSel(); if (!m) return;
    const med = lerMedidas(m); if (!med) return;
    if (med === 'mudou') await gravarModelo(m, 'Medidas salvas');
    try {
      const J = await carregarPDF(), d = novoPDF(J), r = raioDe(m);
      const lista = todos ? encaixes() : [encaixes()[(parseInt($('#impEncTeste').value) || 1) - 1]];
      d.setDrawColor(0); d.setFillColor(0); d.setTextColor(0); d.setFontSize(7);
      for (const e of lista) {
        const cx = e.x + (m.impAjX || 0), cy = e.y + (m.impAjY || 0);
        d.setLineWidth(0.15); d.roundedRect(cx - m.w / 2, cy - m.h / 2, m.w, m.h, r, r, 'S');
        d.line(cx - 6, cy, cx + 6, cy); d.line(cx, cy - 6, cx, cy + 6);
        seta(d, cx + 9, cy, 'x'); seta(d, cx, cy + 9, 'y');
        d.text(`${m.nome} · encaixe ${e.n}`, cx, cy + m.h / 2 - 5, { align: 'center' });
      }
      baixar(d.output('blob'), `teste-${slug(m.nome)}-${carimbo()}.pdf`);
      aviso('Teste gerado: imprima numa capinha lisa no gabarito e compare o contorno com a borda');
    } catch (er) { aviso('Não consegui gerar o teste: ' + er.message); }
  }
  async function corrigir() {
    const m = modeloSel(); if (!m) return;
    const dx = parseFloat($('#impDx').value) || 0, dy = parseFloat($('#impDy').value) || 0;
    if (!dx && !dy) return aviso('Digite quanto o contorno saiu (em mm), ou use “Saiu certinho”');
    if (Math.abs(dx) > 15 || Math.abs(dy) > 15) return aviso('Confira: mais de 15 mm de diferença parece medida do gabarito errada');
    m.impAjX = num((m.impAjX || 0) - dx); m.impAjY = num((m.impAjY || 0) - dy); m.impOk = null;
    await gravarModelo(m, 'Correção gravada: imprima o teste de novo para conferir');
  }
  async function aprovar() {
    const m = modeloSel(); if (!m || !lerMedidas(m)) return;
    m.impOk = Date.now();
    await gravarModelo(m, `${m.nome}: conferido ✓`);
  }

  // ================= 3) MONTAR BANDEJA =================
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/\b(samsung|galaxy|apple|motorola|xiaomi|celular|capinha|capa)\b/g, ' ').replace(/[^a-z0-9+]+/g, ' ').trim();
  function modeloPeloCelular(cel) {
    const c = norm(cel); if (!c) return null;
    let melhor = null, nota = 0;
    for (const m of modelos) {
      const n = norm(m.nome.replace(/\(.*\)/, ''));
      if (!n) continue;
      const s = n === c ? 3 : (` ${c} `.includes(` ${n} `) || ` ${n} `.includes(` ${c} `)) ? 2 + n.length / 100 : 0;
      if (s > nota) { nota = s; melhor = m; }
    }
    return melhor;
  }

  async function carregarPedidos() {
    const { sb, fabrica } = conta();
    if (!sb || !fabrica || !fabrica()) { itens = []; $('#bandLista').innerHTML = '<p class="nota">Entre com o acesso da fábrica (botão no topo) para ver os pedidos aprovados.</p>'; return; }
    carregando = true; $('#bandLista').innerHTML = '<p class="nota">Carregando pedidos aprovados…</p>';
    const { data, error } = await sb.from('pedidos')
      .select('id,cliente,celular,pers,codigo,texto_nome,arte_path,entrega,urgente,previa_aprovada_em,loja:lojas!pedidos_loja_id_fkey(nome)')
      .eq('status', 'producao').not('arte_path', 'is', null).order('id').limit(400);
    carregando = false;
    if (error) { $('#bandLista').innerHTML = `<p class="nota alerta">Não consegui ler os pedidos: ${esc(error.message)}</p>`; return; }
    const antes = new Map(itens.map(i => [i.path, i]));
    itens = [];
    for (const p of data) {
      const paths = p.arte_path.split(',').filter(Boolean);
      paths.forEach((path, k) => {
        const a = antes.get(path), m = a ? a.modelo : modeloPeloCelular(p.celular);
        itens.push({ p, path, k: paths.length > 1 ? k + 1 : 0, modelo: m, marcado: a ? a.marcado : false });
      });
    }
    // miniaturas (a prévia leve guardada no pedido)
    const ids = [...new Set(data.map(p => p.id))];
    if (ids.length) {
      const r = await sb.storage.from('artes').createSignedUrls(ids.map(id => `${id}-previa.png`), 3600);
      const mini = new Map((r.data || []).filter(x => x.signedUrl).map(x => [x.path, x.signedUrl]));
      itens.forEach(i => i.mini = mini.get(`${i.p.id}-previa.png`));
    }
    telaBandeja();
  }

  function telaBandeja() {
    if (!$('#bandLista') || carregando) return;
    const vagas = encaixes().length, marcados = itens.filter(i => i.marcado);
    const lista = itens.filter(i => verFeitos || !feitos[i.path] || i.marcado);
    $('#bandConta').textContent = `${marcados.length} de ${vagas} encaixes`;
    $('#btBandGerar').disabled = !marcados.length;
    if (!conta().sb) return;
    if (!itens.length) { if (!$('#bandLista').querySelector('.nota')) $('#bandLista').innerHTML = '<p class="nota">Nenhum pedido aprovado com arquivo de impressão.</p>'; return; }
    const opts = sel => `<option value="">— escolha o modelo —</option>` + modelos.map(m => `<option value="${m.id}" ${sel && sel.id === m.id ? 'selected' : ''}>${esc(m.nome)}${m.impOk ? ' ✓' : ''}</option>`).join('');
    $('#bandLista').innerHTML = lista.length ? lista.map(i => {
      const idx = itens.indexOf(i), p = i.p, f = feitos[i.path];
      const quem = p.pers === 'foto' ? 'foto' : esc(p.texto_nome || p.codigo || p.pers || '');
      return `<div class="band-item${i.marcado ? ' sel' : ''}">
        <input type="checkbox" data-i="${idx}" ${i.marcado ? 'checked' : ''}>
        <div class="band-mini">${i.mini ? `<img src="${i.mini}" alt="" onerror="this.remove()">` : ''}</div>
        <div class="band-info"><b>#${p.id}${i.k ? ' · capinha ' + i.k : ''}</b> ${p.urgente ? '<span class="tag urg">urgente</span>' : ''}${f ? `<span class="tag">já foi numa bandeja ${new Date(f).toLocaleDateString('pt-BR')}</span>` : ''}
          <small>${esc(p.loja ? p.loja.nome : '')} · ${esc(p.cliente || '')} · ${esc(p.celular || '')} · ${quem}</small></div>
        <select data-m="${idx}" class="${i.modelo ? '' : 'falta'}">${opts(i.modelo)}</select>
      </div>`;
    }).join('') : '<p class="nota">Todos os aprovados já foram para uma bandeja. Marque “Mostrar os que já foram” para repetir algum.</p>';
    $('#bandLista').querySelectorAll('input[data-i]').forEach(c => c.onchange = () => {
      const i = itens[c.dataset.i];
      if (c.checked && itens.filter(x => x.marcado).length >= vagas) { c.checked = false; return aviso(`O gabarito tem ${vagas} encaixes: gere esta bandeja e monte a próxima`); }
      i.marcado = c.checked; telaBandeja();
    });
    $('#bandLista').querySelectorAll('select[data-m]').forEach(s => s.onchange = () => { itens[s.dataset.m].modelo = modelos.find(m => m.id === s.value) || null; telaBandeja(); });
  }
  function encherBandeja() {
    const vagas = encaixes().length; let n = itens.filter(i => i.marcado).length;
    const ordem = itens.filter(i => !i.marcado && !feitos[i.path] && i.modelo)
      .sort((a, b) => (b.p.urgente ? 1 : 0) - (a.p.urgente ? 1 : 0) || String(a.p.entrega || '9').localeCompare(String(b.p.entrega || '9')) || a.p.id - b.p.id);
    for (const i of ordem) { if (n >= vagas) break; i.marcado = true; n++; }
    telaBandeja();
    if (!n) aviso('Nenhum pedido novo com modelo reconhecido');
  }

  // arte do pedido -> canvas com os cantos arredondados (o que fica fora da capinha + sangria não é impresso)
  async function prepararArte(i) {
    const { sb } = conta();
    const { data, error } = await sb.storage.from('artes').download(i.path);
    if (error) throw new Error(`#${i.p.id}: não consegui baixar o arquivo (${error.message})`);
    const img = await Motor.carregarImagem(data);
    const dpmm = Motor.DPI / 25.4, Wmm = img.naturalWidth / dpmm, Hmm = img.naturalHeight / dpmm, m = i.modelo;
    const sgW = (Wmm - m.w) / 2, sgH = (Hmm - m.h) / 2;
    const alerta = Math.abs(sgW - sgH) > 0.6 || sgW < -0.3 || sgW > 8
      ? `#${i.p.id}: o arquivo tem ${num(Wmm)} × ${num(Hmm)} mm e o modelo ${m.nome} é ${m.w} × ${m.h} mm` : null;
    const sg = Math.max(0, Math.min(sgW, sgH)), r = (raioDe(m) + sg) * dpmm;
    const c = Motor.novoCanvas(img.naturalWidth, img.naturalHeight), x = c.getContext('2d');
    x.beginPath(); x.roundRect(0, 0, c.width, c.height, r); x.clip(); x.drawImage(img, 0, 0);
    return { c, Wmm, Hmm, alerta };
  }

  async function gerarBandeja() {
    const sel = itens.filter(i => i.marcado), enc = encaixes();
    if (!sel.length) return;
    const semModelo = sel.filter(i => !i.modelo);
    if (semModelo.length) return aviso(`Escolha o modelo do pedido #${semModelo[0].p.id}`);
    const semTeste = [...new Set(sel.filter(i => !i.modelo.impOk).map(i => i.modelo.nome))];
    if (semTeste.length && !confirm(`Ainda sem impressão de teste: ${semTeste.join(', ')}.\nA posição pode sair alguns mm fora. Gerar mesmo assim?`)) return;
    const bt = $('#btBandGerar'); bt.disabled = true; bt.textContent = 'Gerando…';
    try {
      const J = await carregarPDF(), d = novoPDF(J), alertas = [], guia = [];
      for (let k = 0; k < sel.length; k++) {
        const i = sel[k], e = enc[k], m = i.modelo;
        bt.textContent = `Gerando ${k + 1}/${sel.length}…`;
        const a = await prepararArte(i);
        if (a.alerta) alertas.push(a.alerta);
        const cx = e.x + (m.impAjX || 0), cy = e.y + (m.impAjY || 0);
        d.addImage(a.c, 'PNG', cx - a.Wmm / 2, cy - a.Hmm / 2, a.Wmm, a.Hmm, undefined, 'FAST');
        guia.push({ n: e.n, i });
        a.c.width = a.c.height = 1; // libera memória
      }
      if (alertas.length && !confirm('Atenção, tamanho diferente do modelo:\n\n' + alertas.join('\n') + '\n\nBaixar a bandeja mesmo assim?')) return;
      const nome = `bandeja-${carimbo()}`;
      baixar(d.output('blob'), nome + '.pdf');
      const agora = new Date().toISOString();
      sel.forEach(i => { feitos[i.path] = agora; i.marcado = false; });
      const corte = Date.now() - 60 * 864e5; for (const k in feitos) if (new Date(feitos[k]) < corte) delete feitos[k];
      localStorage.setItem('bandejaFeitos', JSON.stringify(feitos));
      const ult = { nome, quando: agora, gab: { ...gab }, linhas: guia.map(g => ({ n: g.n, id: g.i.p.id, k: g.i.k, loja: g.i.p.loja ? g.i.p.loja.nome : '', cliente: g.i.p.cliente, celular: g.i.p.celular, modelo: g.i.modelo.nome, w: g.i.modelo.w, h: g.i.modelo.h, mini: g.i.mini || '' })) };
      localStorage.setItem('ultimaBandeja', JSON.stringify(ult));
      folhaGuia(ult);
      aviso(`Bandeja com ${sel.length} capinha(s) baixada`);
      telaBandeja();
    } catch (er) { console.error(er); aviso('Não consegui gerar a bandeja: ' + er.message); }
    finally { bt.textContent = 'Gerar bandeja (PDF + folha guia)'; bt.disabled = !itens.some(i => i.marcado); }
  }

  function folhaGuia(b) {
    if (!b) return aviso('Nenhuma bandeja gerada ainda neste computador');
    const g = b.gab, enc = []; for (let r = 0; r < g.lins; r++) for (let c = 0; c < g.cols; c++) enc.push({ n: enc.length + 1, x: g.x1 + c * g.passoX, y: g.y1 + r * g.passoY });
    const porN = new Map(b.linhas.map(l => [l.n, l]));
    const svg = `<svg viewBox="-4 -4 ${g.mesaW + 8} ${g.mesaH + 8}" style="width:100%;max-height:330px;border:1px solid #ccc">
      <rect width="${g.mesaW}" height="${g.mesaH}" fill="#fff" stroke="#999"/>
      ${enc.map(e => `<rect x="${e.x - g.passoX / 2}" y="${e.y - g.passoY / 2}" width="${g.passoX}" height="${g.passoY}" fill="none" stroke="#ddd" stroke-dasharray="3 2"/>`).join('')}
      ${enc.map(e => { const l = porN.get(e.n), w = l ? l.w : 70, h = l ? l.h : 150;
        return `<rect x="${e.x - w / 2}" y="${e.y - h / 2}" width="${w}" height="${h}" rx="7" fill="${l ? '#fde3ef' : '#fff'}" stroke="${l ? '#d81b7a' : '#ccc'}" stroke-dasharray="${l ? '' : '4 3'}"/>
        <text x="${e.x}" y="${e.y - 4}" font-size="22" font-weight="700" text-anchor="middle">${e.n}</text>
        ${l ? `<text x="${e.x}" y="${e.y + 14}" font-size="9" text-anchor="middle">#${l.id}</text><text x="${e.x}" y="${e.y + 26}" font-size="7.5" text-anchor="middle">${esc(l.modelo.replace(/\(.*\)/, '').slice(0, 22))}</text>` : ''}`; }).join('')}
    </svg>`;
    const linhas = b.linhas.map(l => `<tr><td class="n">${l.n}</td><td>${l.mini ? `<img src="${l.mini}" onerror="this.remove()">` : ''}</td><td><b>#${l.id}</b>${l.k ? ' · capinha ' + l.k : ''}</td><td>${esc(l.loja)}</td><td>${esc(l.cliente)}</td><td>${esc(l.celular)}</td><td>${esc(l.modelo)}</td><td class="ok">☐</td></tr>`).join('');
    const w = window.open('', '_blank');
    if (!w) return aviso('O navegador bloqueou a folha guia: libere as janelas deste site');
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Folha guia ${esc(b.nome)}</title>
      <style>body{font-family:Montserrat,Arial,sans-serif;margin:18px;color:#111}h1{font-size:18px;margin:0 0 4px}p{margin:0 0 12px;color:#555;font-size:12px}
      table{width:100%;border-collapse:collapse;margin-top:12px;font-size:12px}td,th{border-bottom:1px solid #ddd;padding:5px 6px;text-align:left;vertical-align:middle}
      td.n{font-size:20px;font-weight:700;width:34px;text-align:center}td img{height:52px;border-radius:6px}td.ok{font-size:18px;width:28px}
      button{margin:10px 0;padding:8px 16px;font-weight:700;cursor:pointer}@media print{button{display:none}}</style>
      <h1>Folha guia · ${b.linhas.length} capinha(s)</h1><p>${esc(b.nome)} · ${new Date(b.quando).toLocaleString('pt-BR')} · coloque cada capinha lisa no encaixe com o mesmo número (a mesa vista igual ao PDF)</p>
      <button onclick="print()">Imprimir esta folha</button>${svg}
      <table><tr><th>Enc.</th><th></th><th>Pedido</th><th>Loja</th><th>Cliente</th><th>Aparelho</th><th>Modelo usado</th><th>✓</th></tr>${linhas}</table>`);
    w.document.close();
  }

  // ---------- ligação com a tela ----------
  function iniciar() {
    $('#impModelo').onchange = mostrarModelo;
    $('#btImpTeste').onclick = () => imprimirTeste(false);
    $('#btImpTesteTodos').onclick = () => imprimirTeste(true);
    $('#btImpSalvar').onclick = async () => { const m = modeloSel(); const med = m && lerMedidas(m); if (med === 'mudou') await gravarModelo(m, 'Medidas salvas'); else if (med) aviso('Nada mudou'); };
    $('#btImpCorrigir').onclick = corrigir;
    $('#btImpOk').onclick = aprovar;
    $('#btBandAtualizar').onclick = carregarPedidos;
    $('#btBandEncher').onclick = encherBandeja;
    $('#btBandLimpar').onclick = () => { itens.forEach(i => i.marcado = false); telaBandeja(); };
    $('#btBandGerar').onclick = gerarBandeja;
    $('#btBandGuia').onclick = () => folhaGuia(ler('ultimaBandeja', null));
    $('#ckBandFeitos').onchange = e => { verFeitos = e.target.checked; telaBandeja(); };
  }
  function mostrar() { telaGabarito(); telaModelos(); if (!itens.length) carregarPedidos(); else telaBandeja(); }
  iniciar();
  return { mostrar, carregarPedidos };
})();
