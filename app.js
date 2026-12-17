// Estúdio CS Case — telas, interação e exportação
const $ = s => document.querySelector(s);
// medidas do APARELHO (largura × altura, mm), de fichas técnicas: ponto de partida, confira com o molde da capinha
const SUGESTOES = {
  'iPhone 7': [67.1, 138.3], 'iPhone 7 Plus': [77.9, 158.2], 'iPhone 8': [67.3, 138.4], 'iPhone 8 Plus': [78.1, 158.4], 'iPhone SE (2020/2022)': [67.3, 138.4],
  'iPhone X': [70.9, 143.6], 'iPhone XS': [70.9, 143.6], 'iPhone XS Max': [77.4, 157.5], 'iPhone XR': [75.7, 150.9],
  'iPhone 11': [75.7, 150.9], 'iPhone 11 Pro': [71.4, 144.0], 'iPhone 11 Pro Max': [77.8, 158.0],
  'iPhone 12': [71.5, 146.7], 'iPhone 12 Mini': [64.2, 131.5], 'iPhone 12 Pro': [71.5, 146.7], 'iPhone 12 Pro Max': [78.1, 160.8],
  'iPhone 13': [71.5, 146.7], 'iPhone 13 Mini': [64.2, 131.5], 'iPhone 13 Pro': [71.5, 146.7], 'iPhone 13 Pro Max': [78.1, 160.8],
  'iPhone 14': [71.5, 146.7], 'iPhone 14 Plus': [78.1, 160.8], 'iPhone 14 Pro': [71.5, 147.5], 'iPhone 14 Pro Max': [77.6, 160.7],
  'iPhone 15': [71.6, 147.6], 'iPhone 15 Plus': [77.8, 160.9], 'iPhone 15 Pro': [70.6, 146.6], 'iPhone 15 Pro Max': [76.7, 159.9],
  'iPhone 16': [71.6, 147.6], 'iPhone 16 Plus': [77.8, 160.9], 'iPhone 16 Pro': [71.5, 149.6], 'iPhone 16 Pro Max': [77.6, 163.0], 'iPhone 16e': [71.5, 146.7],
  'iPhone 17': [71.5, 149.6], 'iPhone 17 Pro': [71.9, 150.0], 'iPhone 17 Pro Max': [78.0, 163.4], 'iPhone Air': [74.7, 156.2],
  'Galaxy A01': [70.9, 146.3], 'Galaxy A02': [75.9, 164.0], 'Galaxy A02s': [75.9, 164.2], 'Galaxy A03': [75.9, 164.2], 'Galaxy A03s': [75.9, 164.2],
  'Galaxy A04': [76.3, 164.4], 'Galaxy A04s': [76.7, 164.7], 'Galaxy A05': [77.8, 168.8], 'Galaxy A05s': [77.8, 168.0],
  'Galaxy A10': [75.6, 155.6], 'Galaxy A10s': [75.8, 156.9], 'Galaxy A11': [76.3, 161.4], 'Galaxy A12': [75.8, 164.0], 'Galaxy A13': [76.5, 165.1],
  'Galaxy A14': [78.0, 167.7], 'Galaxy A15': [76.8, 160.1], 'Galaxy A16': [77.9, 164.4], 'Galaxy A20': [74.7, 158.4], 'Galaxy A20s': [77.5, 163.3],
  'Galaxy A21s': [75.3, 163.7], 'Galaxy A22 4G': [73.6, 159.3], 'Galaxy A22 5G': [76.1, 167.2], 'Galaxy A23': [77.0, 165.4], 'Galaxy A24': [77.6, 162.1],
  'Galaxy A25': [77.5, 161.0], 'Galaxy A26': [77.5, 164.0], 'Galaxy A30': [74.7, 158.5], 'Galaxy A30s': [74.7, 158.5], 'Galaxy A31': [73.1, 159.3],
  'Galaxy A32': [73.6, 158.9], 'Galaxy A33': [74.0, 159.7], 'Galaxy A34': [78.1, 161.3], 'Galaxy A35': [78.0, 161.7], 'Galaxy A36': [78.2, 162.9],
  'Galaxy A50': [74.7, 158.5], 'Galaxy A51': [73.6, 158.5], 'Galaxy A52': [75.1, 159.9], 'Galaxy A53': [74.8, 159.6], 'Galaxy A54': [76.7, 158.2],
  'Galaxy A55': [77.4, 161.1], 'Galaxy A56': [77.5, 162.2], 'Galaxy A70': [76.7, 164.3], 'Galaxy A71': [76.0, 163.6], 'Galaxy A72': [77.4, 165.0], 'Galaxy A73': [76.1, 163.7],
  'Galaxy S9': [68.7, 147.7], 'Galaxy S9 Plus': [73.8, 158.1], 'Galaxy S10': [70.4, 149.9], 'Galaxy S10 Plus': [74.1, 157.6], 'Galaxy S10e': [69.9, 142.2],
  'Galaxy S20': [69.1, 151.7], 'Galaxy S20 FE': [74.5, 159.8], 'Galaxy S21': [71.2, 151.7], 'Galaxy S21 FE': [74.5, 155.7], 'Galaxy S21 Ultra': [75.6, 165.1],
  'Galaxy S22': [70.6, 146.0], 'Galaxy S22 Plus': [75.8, 157.4], 'Galaxy S22 Ultra': [77.9, 163.3], 'Galaxy S23': [70.9, 146.3], 'Galaxy S23 FE': [76.5, 158.0],
  'Galaxy S23 Plus': [76.2, 157.8], 'Galaxy S23 Ultra': [78.1, 163.4], 'Galaxy S24': [70.6, 147.0], 'Galaxy S24 FE': [77.3, 162.0], 'Galaxy S24 Plus': [75.9, 158.5],
  'Galaxy S24 Ultra': [79.0, 162.3], 'Galaxy S25': [70.5, 146.9], 'Galaxy S25 Plus': [75.8, 158.4], 'Galaxy S25 Ultra': [77.6, 162.8],
  'Moto G14': [73.4, 161.5], 'Moto G24': [75.5, 163.5], 'Moto G34': [74.6, 162.7], 'Moto G52': [74.5, 160.1], 'Moto G54': [73.8, 161.6],
  'Moto G60': [75.9, 169.6], 'Moto G62': [74.5, 161.8], 'Moto G72': [74.4, 161.5], 'Moto G73': [73.9, 161.4], 'Moto G82': [74.5, 160.9],
  'Moto G84': [74.4, 160.0], 'Moto G85': [73.1, 161.9], 'Moto Edge 30': [74.2, 159.4], 'Moto Edge 40': [72.0, 158.4], 'Moto Edge 40 Neo': [71.9, 159.6],
  'Moto Edge 50 Fusion': [73.1, 161.9],
  'Redmi 12': [76.4, 168.6], 'Redmi 12C': [76.4, 168.8], 'Redmi 13': [76.3, 168.6], 'Redmi 13C': [76.2, 168.0], 'Redmi A3': [76.3, 168.4],
  'Redmi Note 12': [76.2, 165.7], 'Redmi Note 13': [75.8, 162.2], 'Redmi Note 13 5G': [73.9, 161.1], 'Redmi Note 13 Pro': [74.2, 161.2],
  'Poco X5 Pro': [76.0, 162.9], 'Poco X6': [74.3, 161.2], 'Poco X6 Pro': [74.3, 160.5], 'Poco X7 Pro': [75.2, 160.8],
};
// acha a medida mesmo escrito diferente: "samsung a15", "Galaxy A22 5g", "iphone 15 pro max", "moto g 54"
const normMed = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/\(.*?\)/g, '').replace(/\b(samsung|apple|motorola|xiaomi|celular)\b/g, '').replace(/\bgalaxy\b/g, '').replace(/\bmotorola\b|\bmoto\b/g, 'moto')
  .replace(/\+/g, 'plus').replace(/[^a-z0-9]/g, '');
function medidaSugerida(nome) {
  const alvo = normMed(nome); if (!alvo) return null;
  const tabela = Object.entries(SUGESTOES).map(([n, m]) => [n, m, normMed(n)]);
  const achou = tabela.find(t => t[2] === alvo) || tabela.find(t => t[2] === alvo.replace(/[45]g$/, ''))
    || tabela.find(t => t[2].replace(/[45]g$/, '') === alvo);
  return achou ? { nome: achou[0], w: achou[1][0], h: achou[1][1] } : null;
}

let modelos = [];
const cacheCamadas = new Map();
const E = { L: null, arte: null, arteNome: '', tf: null, s0: 1, textos: [], sel: null, fundo: null, guiaCentro: false };
const conteudo = (tela = true) => ({ arte: E.arte ? Ajustes.aplicar(E.arte, E.ajuste, tela && E.ajusteRapido) : E.arte, tf: E.tf, textos: E.textos, fundo: E.fundo, sel: tela ? E.sel : null, guiaCentro: tela && E.guiaCentro, guiaMeio: tela && E.guiaMeio, cruz: tela && E.cruz });

function aviso(msg) {
  const t = $('#toast'), erro = /^(não consegui|erro|falha|sem contato|confira)|não sincroniz|não foi possível/i.test(msg);
  clearTimeout(t._t); t.classList.toggle('erro', erro); t.classList.add('on');
  if (erro) { t.innerHTML = ''; t.append('⚠ ' + msg); const x = document.createElement('button'); x.type = 'button'; x.textContent = '✕'; x.title = 'Fechar'; x.onclick = () => t.classList.remove('on'); t.append(x); }
  else { t.textContent = msg; t._t = setTimeout(() => t.classList.remove('on'), 2600); }
}
const slug = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
function baixar(blob, nome) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
const hoje = () => new Date().toLocaleDateString('sv-SE');

// ---------------- abas ----------------
document.querySelectorAll('.aba').forEach(b => b.onclick = () => irPara(b.dataset.tela));
function irPara(tela) {
  document.querySelectorAll('.aba').forEach(b => b.classList.toggle('ativa', b.dataset.tela === tela));
  $('#tela-editor').hidden = tela !== 'editor';
  $('#tela-modelos').hidden = tela !== 'modelos';
  $('#tela-fila').hidden = tela !== 'fila';
  $('#tela-impressao').hidden = tela !== 'impressao';
  if (tela === 'modelos') { fecharCadastro(); listarModelos(); }
  else if (tela === 'fila') { if (window.EstudioPedido) EstudioPedido.mostrarFila(); }
  else if (tela === 'impressao') { if (typeof Impressao !== 'undefined') Impressao.mostrar(); }
  else desenharEditor();
}

// ---------------- modelos ----------------
async function carregarModelos() {
  modelos = (await DB.todos()).sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
  if (!modelos.length) await criarDemo();
  preencherSelect();
}

async function criarDemo() {
  try {
    const blob = await (await fetch('demo/capinha-demo.jpg')).blob();
    const m = { id: 'demo', nome: 'Demonstração (apagar depois)', w: 71.6, h: 147.6, base: blob, limiar: 40,
      cams: [], raio: 24, sombra: 0.85, brilho: 0.5, criado: Date.now() };
    await DB.salvar(m); modelos = [m];
  } catch (e) { console.warn('sem demo', e); }
}

// ---- marcas: separa os modelos por fabricante (escolhida no cadastro ou deduzida pelo nome) ----
const MARCAS = ['Apple', 'Samsung', 'Motorola', 'Xiaomi', 'Realme', 'Outras'];
function marcaPeloNome(nome) {
  const n = (nome || '').toLowerCase();
  if (/iphone|apple/.test(n)) return 'Apple';
  if (/galaxy|samsung/.test(n)) return 'Samsung';
  if (/\bmoto|motorola/.test(n)) return 'Motorola';
  if (/redmi|poco|xiaomi|\bmi\s/.test(n)) return 'Xiaomi';
  if (/realme/.test(n)) return 'Realme';
  return 'Outras';
}
const marcaDe = m => (m.marca && MARCAS.includes(m.marca) ? m.marca : marcaPeloNome(m.nome));
function porMarca() {
  return MARCAS.map(mc => [mc, modelos.filter(m => marcaDe(m) === mc).sort((a, b) => a.nome.localeCompare(b.nome, 'pt', { numeric: true }))]).filter(([, l]) => l.length);
}

function preencherSelect() {
  const sel = $('#selModelo'), atual = sel.value;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  sel.innerHTML = modelos.length ? '<option value="">Escolha o modelo…</option>' + porMarca().map(([mc, l]) => `<optgroup label="${mc}">${l.map(m => `<option value="${m.id}">${esc(m.nome)}</option>`).join('')}</optgroup>`).join('')
    : '<option value="">Cadastre um modelo na aba Modelos</option>';
  if (modelos.some(m => m.id === atual)) sel.value = atual; // abre leve: nenhum modelo carregado até você escolher
  desenharSeletor();
}

// ---- seletor de modelo: marcas em botões + modelo escolhido + busca e lista com rolagem ----
// O <select id="selModelo"> continua por baixo (escondido): todo o resto do app segue usando ele.
const SM = { marca: null, aberto: false, busca: '' };
function desenharSeletor() {
  const box = $('#seletorModelo'); if (!box) return;
  const grupos = porMarca(), atual = modelos.find(m => m.id === $('#selModelo').value);
  if (!grupos.length) { box.innerHTML = '<p class="ajuda">Cadastre um modelo na aba Modelos.</p>'; return; }
  // fechado: a marca destacada é a do modelo escolhido; aberto: a que a pessoa clicou
  if (!SM.aberto && atual) SM.marca = marcaDe(atual);
  if (!SM.marca || !grupos.some(([mc]) => mc === SM.marca)) SM.marca = atual ? marcaDe(atual) : grupos[0][0];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const q = SM.busca.trim().toLowerCase();
  const lista = q ? modelos.filter(m => m.nome.toLowerCase().includes(q)).sort((a, b) => a.nome.localeCompare(b.nome, 'pt', { numeric: true }))
    : (grupos.find(([mc]) => mc === SM.marca) || [, []])[1];
  box.innerHTML = `<div class="sm-marcas">${grupos.map(([mc]) => `<button type="button" class="sm-marca ${mc === SM.marca && !q ? 'sel' : ''}" data-marca="${mc}">${mc}</button>`).join('')}</div>
    <button type="button" class="sm-atual ${SM.aberto ? 'aberto' : ''}" id="smAtual">
      <span class="sm-ic">📱</span><b>${atual ? esc(atual.nome) : 'Escolha o modelo'}</b><span class="sm-trocar">${atual ? 'Trocar modelo' : 'Escolher'} ${SM.aberto ? '▴' : '▾'}</span>
    </button>
    ${SM.aberto ? `<div class="sm-lista">
      <input type="search" id="smBusca" placeholder="Busque um modelo" value="${esc(SM.busca)}" autocomplete="off">
      <div class="sm-itens">${lista.length ? lista.map(m => `<button type="button" class="sm-item ${atual && atual.id === m.id ? 'sel' : ''}" data-mod="${m.id}">${esc(m.nome)}${q ? ` <small>${marcaDe(m)}</small>` : ''}</button>`).join('') : '<p class="ajuda" style="padding:10px">Nenhum modelo com esse nome.</p>'}</div>
    </div>` : ''}`;
  box.querySelectorAll('[data-marca]').forEach(b => b.onclick = () => { SM.marca = b.dataset.marca; SM.busca = ''; SM.aberto = true; desenharSeletor(); });
  $('#smAtual').onclick = () => { SM.aberto = !SM.aberto; SM.busca = ''; desenharSeletor(); };
  box.querySelectorAll('[data-mod]').forEach(b => b.onclick = () => escolherModelo(b.dataset.mod));
  const bu = $('#smBusca');
  if (bu) {
    bu.focus(); bu.setSelectionRange(bu.value.length, bu.value.length);
    bu.oninput = () => { SM.busca = bu.value; desenharSeletor(); };
    bu.onkeydown = e => {
      if (e.key === 'Enter') { const p = box.querySelector('[data-mod]'); if (p) escolherModelo(p.dataset.mod); }
      if (e.key === 'Escape') { SM.aberto = false; desenharSeletor(); }
    };
  }
}
function escolherModelo(id) {
  SM.aberto = false; SM.busca = '';
  const sel = $('#selModelo'); sel.value = id; sel.dispatchEvent(new Event('change'));
  desenharSeletor();
}
document.addEventListener('click', e => { if (SM.aberto && document.contains(e.target) && !e.target.closest('#seletorModelo')) { SM.aberto = false; desenharSeletor(); } });

function localStorageGet(k) { try { return localStorage.getItem(k); } catch { return null; } }
function localStorageSet(k, v) { try { localStorage.setItem(k, v); } catch { } }

async function camadas(id) {
  if (cacheCamadas.has(id)) return cacheCamadas.get(id);
  const m = modelos.find(x => x.id === id); if (!m) return null;
  const L = await Motor.preparar(m); cacheCamadas.set(id, L); return L;
}

function listarModelos() {
  const box = $('#cartoes');
  if (!modelos.length) { box.innerHTML = '<p class="nota">Nenhum modelo ainda. Clique em “+ Novo modelo”.</p>'; return; }
  box.innerHTML = '';
  for (const [mc, lista] of porMarca()) {
    const sec = document.createElement('section'); sec.className = 'grupo-marca';
    sec.innerHTML = `<h3>${mc} <small>${lista.length} modelo${lista.length > 1 ? 's' : ''}</small></h3><div class="cartoes-grupo"></div>`;
    box.appendChild(sec);
    const alvo = sec.querySelector('.cartoes-grupo');
  for (const m of lista) {
    const d = document.createElement('div'); d.className = 'cartao';
    d.innerHTML = `<img alt=""><b></b><small>${m.w} × ${m.h} mm · ${m.camAuto === false ? (m.cams || []).length + ' câmera(s)' : 'câmera automática'}</small>
      <div class="acoes"><button class="btn" data-a="editar">Editar</button><button class="btn perigo" data-a="apagar">Apagar</button></div>`;
    d.querySelector('b').textContent = m.nome;
    d.querySelector('img').src = URL.createObjectURL(m.base);
    d.querySelector('[data-a=editar]').onclick = () => abrirCadastro(m);
    d.querySelector('[data-a=apagar]').onclick = async () => {
      if (!confirm(`Apagar o modelo “${m.nome}”? Ele sai de todos os computadores da fábrica.`)) return;
      await DB.apagar(m.id); cacheCamadas.delete(m.id); await carregarModelos(); listarModelos(); aviso('Modelo apagado'); ModelosNuvem.apagado(m.id);
    };
    alvo.appendChild(d);
  }
  }
}

// ---------------- pacote (levar para outro computador) ----------------
const blobParaDataURL = b => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); });
$('#btExportar').onclick = async () => {
  const lista = [];
  for (const m of modelos) lista.push({ ...m, base: await blobParaDataURL(m.base), camFixa: m.camFixa ? await blobParaDataURL(m.camFixa) : null });
  baixar(new Blob([JSON.stringify({ app: 'estudio-mockup', versao: 1, modelos: lista })], { type: 'application/json' }), `modelos-capinhas-${hoje()}.json`);
};
$('#inPacote').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const p = JSON.parse(await f.text());
    if (p.app !== 'estudio-mockup') throw 0;
    for (const m of p.modelos) { m.base = await (await fetch(m.base)).blob(); if (m.camFixa) m.camFixa = await (await fetch(m.camFixa)).blob();
      const tem = modelos.find(x => x.id === m.id);
      if (tem && ModelosNuvem.versao(tem) > ModelosNuvem.versao(m)) continue; // o daqui é mais novo
      if (!tem) m.atualizado = Date.now();
      await DB.salvar(m); cacheCamadas.delete(m.id); }
    await carregarModelos(); listarModelos(); aviso(`${p.modelos.length} modelo(s) importado(s)`); ModelosNuvem.sincronizar();
  } catch { aviso('Esse arquivo não é um pacote de modelos válido'); }
};

// ---------------- cadastro ----------------
const C = { m: null, L: null, arrasto: null, teste: null };
$('#sugestoes').innerHTML = Object.keys(SUGESTOES).map(n => `<option value="${n}">`).join('');
$('#btNovo').onclick = () => abrirCadastro(null);
$('#btCancelar').onclick = fecharCadastro;

function abrirCadastro(m) {
  C.m = m ? structuredClone({ ...m, base: null }) : { id: 'm' + Date.now(), nome: '', w: '', h: '', limiar: 40, cams: [], raio: 22, sombra: 0.85, brilho: 0.7 };
  C.m.base = m ? m.base : null; C.L = null; C.medAuto = null;
  $('#tela-modelos .lista-modelos').hidden = true; $('#cadastro').hidden = false;
  $('#cadNome').value = C.m.nome; $('#cadW').value = C.m.w; $('#cadH').value = C.m.h;
  $('#cadMarca').innerHTML = `<option value="">Automática (${marcaPeloNome(C.m.nome)})</option>` + MARCAS.map(mc => `<option value="${mc}">${mc}</option>`).join('');
  $('#cadMarca').value = C.m.marca && MARCAS.includes(C.m.marca) ? C.m.marca : '';
  C.m.camAuto = C.m.camAuto !== false; C.m.camLimiar = C.m.camLimiar ?? 0.6; C.m.camFolga = C.m.camFolga ?? 6; C.m.limpar = C.m.limpar ?? 70;
  for (const [id, campo, mult] of [['#cadLimiar', 'limiar', 1], ['#cadRaio', 'raio', 1], ['#cadSombra', 'sombra', 100], ['#cadBrilho', 'brilho', 100], ['#cadCamLimiar', 'camLimiar', 100], ['#cadCamFolga', 'camFolga', 1], ['#cadLimpar', 'limpar', 1]])
    $(id).value = Math.round(C.m[campo] * mult);
  $('#cadCamAuto').checked = C.m.camAuto; $('#cadCamBloco').checked = C.m.camBloco === true; $('#cadCamFuro').checked = C.m.camFuro !== false;
  atualizarRotulosCad(); listarCams(); infoCams();
  if (C.m.base) prepararCad(); else desenharCad();
}
function fecharCadastro() { $('#cadastro').hidden = true; $('#tela-modelos .lista-modelos').hidden = false; C.L = null; }

$('#inBase').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) { C.m.base = f; C.m.camFixa = null; prepararCad(); } };
async function prepararCad() {
  try { C.L = await Motor.preparar(C.m); } catch (e) { aviso(e.message); return; }
  conferirProporcao(); infoCams(); desenharCad();
}
// mexeu em algo de câmera no cadastro: deixa de usar o recorte salvo e recalcula
function recalcCams() { C.L.ignorarFixa = true; C.m.camFixa = null; Motor.detectarCams(C.L); }
function infoCams() {
  $('#ctrlCamAuto').hidden = !C.m.camAuto;
  const i = $('#infoCamAuto'); i.className = 'ajuda';
  if (!C.m.camAuto && C.m.camBloco !== true) { i.textContent = 'Desligado: marque as câmeras desenhando retângulos.'; return; }
  if (!C.L) { i.textContent = 'As câmeras serão encontradas quando você escolher a foto.'; return; }
  if (C.L.fixa) { i.textContent = '✓ Recorte de câmera salvo deste modelo: não muda sozinho. Mexa nos controles de câmera (ou clique num furo) para recalcular.'; return; }
  const n = C.L.camAutoN;
  const blocos = (C.L.camBlocos || []).length;
  if (C.m.camBloco === true) { if (blocos) i.textContent = '✓ Bloco único em volta das lentes (flash e sensores dentro). Contorno em rosa na foto.'; else { i.className = 'ajuda alerta'; i.textContent = 'Não achei as lentes para montar o bloco: aumente “Escuro” ou desenhe um retângulo.'; } return; }
  if (n) i.textContent = blocos ? `✓ Bloco de câmera encontrado (${n} lentes): flash e sensores entram no recorte. Contorno em rosa na foto.` : `✓ ${n} área(s) de câmera encontrada(s), contornadas em rosa na foto.`;
  else { i.className = 'ajuda alerta'; i.textContent = 'Nenhuma câmera encontrada. Aumente “Escuro” ou desenhe um retângulo.'; }
}
let tCam;
$('#cadCamAuto').onchange = e => { C.m.camAuto = e.target.checked; if (C.L) { C.L.modelo = C.m; recalcCams(); } infoCams(); desenharCad(); };
$('#cadCamFuro').onchange = e => { C.m.camFuro = e.target.checked; if (C.L) { C.L.modelo = C.m; recalcCams(); } infoCams(); desenharCad(); };
$('#cadCamBloco').onchange = e => { C.m.camBloco = e.target.checked; if (C.L) { C.L.modelo = C.m; recalcCams(); } infoCams(); desenharCad(); };
$('#cadCamLimiar').oninput = e => {
  C.m.camLimiar = e.target.value / 100; atualizarRotulosCad();
  clearTimeout(tCam); tCam = setTimeout(() => { if (C.L) { C.L.modelo = C.m; recalcCams(); infoCams(); desenharCad(); } }, 120);
};
$('#cadCamFolga').oninput = e => { C.m.camFolga = +e.target.value; atualizarRotulosCad(); clearTimeout(tCam); tCam = setTimeout(luzCad, 60); };
$('#cadMarca').onchange = e => { C.m.marca = e.target.value || null; };
$('#cadNome').oninput = e => {
  C.m.nome = e.target.value.trim();
  if (!C.m.marca) $('#cadMarca').querySelector('option[value=""]').textContent = `Automática (${marcaPeloNome(C.m.nome)})`;
  // medida automática: preenche quando os campos estão vazios ou ainda têm a medida que ela mesma pôs
  const s = medidaSugerida(C.m.nome), auto = C.medAuto && +$('#cadW').value === C.medAuto.w && +$('#cadH').value === C.medAuto.h;
  if (s && ((!$('#cadW').value && !$('#cadH').value) || auto)) {
    $('#cadW').value = s.w; $('#cadH').value = s.h; C.m.w = s.w; C.m.h = s.h; C.medAuto = s; conferirProporcao();
  }
};
$('#cadW').oninput = e => { C.m.w = parseFloat(e.target.value) || ''; conferirProporcao(); };
$('#cadH').oninput = e => { C.m.h = parseFloat(e.target.value) || ''; conferirProporcao(); };
// só uma medida digitada: a outra sai da proporção da foto da capinha
for (const [este, outro] of [['#cadW', '#cadH'], ['#cadH', '#cadW']]) $(este).addEventListener('change', () => {
  if (!C.L || !$(este).value || $(outro).value) return;
  const r = C.L.caixa.w / C.L.caixa.h, v = parseFloat($(este).value);
  const calc = Math.round((este === '#cadW' ? v / r : v * r) * 10) / 10;
  $(outro).value = calc; C.m[outro === '#cadW' ? 'w' : 'h'] = calc; conferirProporcao();
  aviso(`${outro === '#cadW' ? 'Largura' : 'Altura'} calculada pela proporção da foto`);
});
function conferirProporcao() {
  const a = $('#avisoProp'); a.className = 'ajuda'; a.textContent = '';
  const deAuto = C.medAuto && C.m.w === C.medAuto.w && C.m.h === C.medAuto.h ? `Medidas do ${C.medAuto.nome} preenchidas sozinhas (aparelho): confira com o molde. ` : '';
  if (!C.L || !C.m.w || !C.m.h) { a.textContent = deAuto || 'Digite o nome do aparelho que as medidas vêm sozinhas, ou só uma medida que a outra sai da foto. Use a área impressa da capinha (o molde do fornecedor).'; return; }
  const foto = C.L.caixa.w / C.L.caixa.h, mm = C.m.w / C.m.h, dif = Math.abs(foto / mm - 1);
  if (dif > 0.03) { a.className = 'ajuda alerta'; a.textContent = `A proporção da foto (${(foto * 100).toFixed(1)}%) difere ${Math.round(dif * 100)}% das medidas. Confira o recorte ou as medidas: a impressão pode sair deslocada.`; }
  else a.textContent = deAuto + 'Proporção da foto bate com as medidas ✓';
}

let tLimiar;
const ligarFaixa = (id, campo, div, fn) => $(id).oninput = e => { C.m[campo] = e.target.value / div; atualizarRotulosCad(); fn(); };
ligarFaixa('#cadLimiar', 'limiar', 1, () => { clearTimeout(tLimiar); tLimiar = setTimeout(() => { if (C.L) { C.L.modelo = C.m; C.L.ignorarFixa = true; Motor.recalcularMascara(C.L); conferirProporcao(); desenharCad(); } }, 120); });
ligarFaixa('#cadRaio', 'raio', 1, () => luzCad());
ligarFaixa('#cadSombra', 'sombra', 100, () => luzCad());
ligarFaixa('#cadBrilho', 'brilho', 100, () => luzCad());
let tLimpar; ligarFaixa('#cadLimpar', 'limpar', 1, () => { clearTimeout(tLimpar); tLimpar = setTimeout(luzCad, 120); });
$('#ckTeste').onchange = desenharCad;
function luzCad() { if (C.L) { C.L.modelo = C.m; Motor.recalcularLuz(C.L); } desenharCad(); }
function atualizarRotulosCad() {
  $('#vLimiar').textContent = C.m.limiar; $('#vRaio').textContent = C.m.raio + '%';
  $('#vSombra').textContent = Math.round(C.m.sombra * 100) + '%'; $('#vBrilho').textContent = Math.round(C.m.brilho * 100) + '%';
  $('#vLimpar').textContent = (C.m.limpar ?? 70) + '%';
  $('#vCamLimiar').textContent = Math.round((C.m.camLimiar ?? 0.6) * 100) + '%'; $('#vCamFolga').textContent = C.m.camFolga ?? 6;
}
function listarCams() {
  const box = $('#listaCams');
  $('#linhaRaio').hidden = !C.m.cams.length;
  box.innerHTML = '';
  C.m.cams.forEach((c, i) => {
    const d = document.createElement('div'); d.className = 'item';
    d.innerHTML = `<span>Área extra ${i + 1}${i === C.sel ? ' · selecionada' : ''}</span><button title="Remover">✕</button>`;
    if (i === C.sel) d.style.outline = '2px solid #3a7bff';
    d.querySelector('span').style.cursor = 'pointer';
    d.querySelector('span').onclick = () => { C.sel = i; listarCams(); desenharCad(); };
    d.querySelector('button').onclick = () => { C.m.cams.splice(i, 1); C.sel = null; listarCams(); C.L.modelo = C.m; recalcCams(); desenharCad(); };
    box.appendChild(d);
  });
  (C.m.camPontos || []).forEach((p, i) => {
    const d = document.createElement('div'); d.className = 'item';
    d.innerHTML = `<span>Furo marcado ${i + 1}</span><button title="Remover">✕</button>`;
    d.querySelector('button').onclick = () => { C.m.camPontos.splice(i, 1); if (C.L) { C.L.modelo = C.m; recalcCams(); } listarCams(); infoCams(); desenharCad(); };
    box.appendChild(d);
  });
}

function estampaTeste() {
  if (C.teste) return C.teste;
  const c = Motor.novoCanvas(600, 1200), x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 600, 1200);
  g.addColorStop(0, '#ff5fa2'); g.addColorStop(.5, '#7b5cff'); g.addColorStop(1, '#27c4e8');
  x.fillStyle = g; x.fillRect(0, 0, 600, 1200);
  x.globalAlpha = .25; x.fillStyle = '#fff';
  for (let i = 0; i < 1800; i += 60) { x.save(); x.translate(i - 600, 0); x.rotate(.5); x.fillRect(0, 0, 22, 1600); x.restore(); }
  x.globalAlpha = 1; x.font = '800 90px Montserrat, sans-serif'; x.textAlign = 'center'; x.fillStyle = '#fff';
  x.fillText('TESTE', 300, 640);
  return C.teste = c;
}

function desenharCad() {
  const cv = $('#cvCad');
  if (!C.L) { cv.width = 600; cv.height = 900; const x = cv.getContext('2d'); x.fillStyle = '#f0edf4'; x.fillRect(0, 0, 600, 900); x.fillStyle = '#6b6578'; x.font = '600 22px Montserrat'; x.textAlign = 'center'; x.fillText('Escolha a foto da capinha lisa', 300, 450); return; }
  C.L.modelo = C.m;
  const teste = $('#ckTeste').checked;
  let tf = null, arte = null;
  if (teste) { arte = estampaTeste(); const s = Motor.escalaCobrir(C.L, arte, 0); tf = { x: C.L.caixa.cx, y: C.L.caixa.cy, s, rot: 0, flip: false }; }
  Motor.compor(C.L, cv, arte ? { arte, tf } : null, true);
  const x = cv.getContext('2d');
  if (!teste) { // mostra o que ficou de fora do recorte
    const t = C.L.tmpB, tc = t.getContext('2d');
    tc.globalCompositeOperation = 'source-over'; tc.clearRect(0, 0, t.width, t.height);
    tc.fillStyle = 'rgba(216,27,122,.45)'; tc.fillRect(0, 0, t.width, t.height);
    tc.globalCompositeOperation = 'destination-out'; tc.drawImage(C.L.mascara, 0, 0); tc.globalCompositeOperation = 'source-over';
    x.drawImage(t, 0, 0);
  }
  // número das câmeras e retângulo sendo desenhado
  x.save(); x.font = `700 ${Math.round(C.L.W / 30)}px Montserrat`; x.fillStyle = '#d81b7a';
  const esc = C.L.W / Math.max(1, cv.getBoundingClientRect().width || C.L.W); // px da foto por px de tela
  C.m.cams.forEach((c, i) => {
    const rx = c.x * C.L.W, ry = c.y * C.L.H, rw = c.w * C.L.W, rh = c.h * C.L.H, sel = i === C.sel;
    x.fillText(i + 1, rx + 6, ry - 8);
    x.lineWidth = (sel ? 3 : 2) * esc; x.strokeStyle = sel ? '#3a7bff' : 'rgba(216,27,122,.9)';
    x.setLineDash(sel ? [] : [6 * esc, 4 * esc]); x.strokeRect(rx, ry, rw, rh); x.setLineDash([]);
    if (sel) { // alças dos cantos
      x.fillStyle = '#fff'; x.strokeStyle = '#3a7bff'; x.lineWidth = 2 * esc;
      for (const [hx, hy] of [[rx, ry], [rx + rw, ry], [rx, ry + rh], [rx + rw, ry + rh]]) { x.beginPath(); x.rect(hx - 6 * esc, hy - 6 * esc, 12 * esc, 12 * esc); x.fill(); x.stroke(); }
      x.fillStyle = '#d81b7a';
    }
  });
  if (C.arrasto && C.arrasto.tipo === 'novo') { const r = C.arrasto; x.strokeStyle = '#d81b7a'; x.lineWidth = 3 * esc; x.strokeRect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0); }
  x.restore();
  if (!C.vista || C.vista.L !== C.L) C.vista = { L: C.L, z: 1, cx: C.L.W / 2, cy: C.L.H / 2 };
  enquadrar(cv, $('#palcoCad'), C.L, C.vista);
  $('#zoomCad').hidden = false; $('#vZoomCad').textContent = Math.round(C.vista.z * 100) + '%';
}
// ---- zoom do cadastro ----
function zoomCad(fator, sx, sy) { // sx, sy: ponto da tela (px dentro do palco) que fica parado
  const v = C.vista, pal = $('#palcoCad'); if (!v) return;
  const pw = pal.clientWidth, ph = pal.clientHeight, s0 = Math.min(pw / C.L.W, ph / C.L.H) * 0.96;
  sx ??= pw / 2; sy ??= ph / 2;
  const bx = v.cx + (sx - pw / 2) / (s0 * v.z), by = v.cy + (sy - ph / 2) / (s0 * v.z);
  v.z = Math.min(12, Math.max(1, v.z * fator));
  v.cx = bx - (sx - pw / 2) / (s0 * v.z); v.cy = by - (sy - ph / 2) / (s0 * v.z);
  desenharCad();
}
function verInteiroCad() { if (!C.L) return; C.vista = { L: C.L, z: 1, cx: C.L.W / 2, cy: C.L.H / 2 }; desenharCad(); }
function verCameraCad() {
  if (!C.L || !C.L.camMasc) return;
  const { W, H } = C.L, d = C.L.camMasc.getContext('2d').getImageData(0, 0, W, H).data;
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) { // sem câmera marcada: aproxima no topo da capinha, onde ficam as câmeras
    const k = C.L.caixa; x0 = k.x; y0 = k.y; x1 = k.x + k.w * 0.6; y1 = k.y + k.h * 0.3;
  }
  const pal = $('#palcoCad'), pw = pal.clientWidth, ph = pal.clientHeight, s0 = Math.min(pw / W, ph / H) * 0.96;
  const bw = (x1 - x0) * 1.5 + 40, bh = (y1 - y0) * 1.5 + 40;
  C.vista = { L: C.L, z: Math.min(12, Math.max(1, Math.min(pw / bw, ph / bh) / s0)), cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
  desenharCad();
}

// Enquadramento: o canvas fica na resolução da foto; muda só a posição/escala na tela.
// Editor: a capinha sempre ocupa a mesma altura (tamanho padrão entre modelos).
// Cadastro: vista com zoom (C.vista) — roda do mouse, arrastar com o botão direito ou espaço.
function enquadrar(cvEl, palcoEl, L, vista) {
  if (!L || cvEl.hidden) return;
  const pw = palcoEl.clientWidth, ph = palcoEl.clientHeight;
  if (!pw || !ph) return;
  let s, cx, cy;
  if (vista) { s = Math.min(pw / L.W, ph / L.H) * 0.96 * vista.z; cx = vista.cx; cy = vista.cy; }
  else { s = Math.min(ph * 0.86 / L.caixa.h, pw * 0.86 / L.caixa.w); cx = L.caixa.cx; cy = L.caixa.cy; }
  cvEl.classList.add('enq');
  Object.assign(cvEl.style, { width: L.W * s + 'px', height: L.H * s + 'px', left: pw / 2 - cx * s + 'px', top: ph / 2 - cy * s + 'px' });
}
addEventListener('resize', () => { if (E.L) enquadrar($('#cv'), $('#palco'), E.L); if (C.L) enquadrar($('#cvCad'), $('#palcoCad'), C.L, C.vista); });

function pontoCanvas(cv, e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height }; }
{
  const cv = $('#cvCad');
  let mover = null, espaco = false;
  addEventListener('keydown', e => { if (e.code === 'Space' && !$('#cadastro').hidden && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { espaco = true; cv.style.cursor = 'grab'; e.preventDefault(); } });
  addEventListener('keyup', e => { if (e.code === 'Space') { espaco = false; cv.style.cursor = ''; } });
  addEventListener('keydown', e => {
    if ((e.key === 'Delete' || e.key === 'Backspace') && !$('#cadastro').hidden && C.sel != null && C.m.cams[C.sel]
        && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      e.preventDefault(); C.m.cams.splice(C.sel, 1); C.sel = null; listarCams(); C.L.modelo = C.m; recalcCams(); desenharCad();
    }
  });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('wheel', e => {
    if (!C.L) return; e.preventDefault();
    const r = $('#palcoCad').getBoundingClientRect();
    zoomCad(Math.exp(-e.deltaY * 0.0018), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  cv.addEventListener('pointerdown', e => {
    if (!C.L) return;
    try { cv.setPointerCapture(e.pointerId); } catch { }
    if (e.button === 2 || e.button === 1 || espaco) { mover = { x: e.clientX, y: e.clientY, cx: C.vista.cx, cy: C.vista.cy }; return; }
    const p = pontoCanvas(cv, e), esc = C.L.W / cv.getBoundingClientRect().width, tol = 10 * esc;
    const ret = i => { const c = C.m.cams[i]; return { x: c.x * C.L.W, y: c.y * C.L.H, w: c.w * C.L.W, h: c.h * C.L.H }; };
    // 1) alça de canto do selecionado
    if (C.sel != null && C.m.cams[C.sel]) {
      const r = ret(C.sel), cantos = [[r.x, r.y, 'nw'], [r.x + r.w, r.y, 'ne'], [r.x, r.y + r.h, 'sw'], [r.x + r.w, r.y + r.h, 'se']];
      const k = cantos.find(([hx, hy]) => Math.abs(p.x - hx) <= tol && Math.abs(p.y - hy) <= tol);
      if (k) { C.arrasto = { tipo: 'canto', canto: k[2], r0: r, x0: p.x, y0: p.y }; return; }
    }
    // 2) dentro de um retângulo: seleciona e move
    for (let i = C.m.cams.length - 1; i >= 0; i--) {
      const r = ret(i);
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) { C.sel = i; C.arrasto = { tipo: 'mover', r0: r, x0: p.x, y0: p.y }; listarCams(); desenharCad(); return; }
    }
    // 3) fora: novo retângulo (arrastando) ou varinha (clique)
    C.sel = null; C.arrasto = { tipo: 'novo', x0: p.x, y0: p.y, x1: p.x, y1: p.y };
  });
  cv.addEventListener('pointermove', e => {
    if (mover) {
      const s = cv.getBoundingClientRect().width / C.L.W;
      C.vista.cx = mover.cx - (e.clientX - mover.x) / s; C.vista.cy = mover.cy - (e.clientY - mover.y) / s;
      enquadrar(cv, $('#palcoCad'), C.L, C.vista); return;
    }
    if (!C.arrasto) return;
    const p = pontoCanvas(cv, e), a = C.arrasto;
    if (a.tipo === 'novo') { a.x1 = p.x; a.y1 = p.y; desenharCad(); return; }
    const c = C.m.cams[C.sel]; if (!c) return;
    let { x, y, w, h } = a.r0; const dx = p.x - a.x0, dy = p.y - a.y0;
    if (a.tipo === 'mover') { x += dx; y += dy; }
    else {
      if (a.canto.includes('w')) { x += dx; w -= dx; } else w += dx;
      if (a.canto.includes('n')) { y += dy; h -= dy; } else h += dy;
      if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; }
    }
    Object.assign(c, { x: x / C.L.W, y: y / C.L.H, w: Math.max(4, w) / C.L.W, h: Math.max(4, h) / C.L.H });
    a.mudou = true; desenharCad(); // o recorte é recalculado ao soltar (mais leve)
  });
  cv.addEventListener('pointerup', () => {
    if (mover) { mover = null; return; }
    const r = C.arrasto; C.arrasto = null; if (!r) return;
    if (r.tipo !== 'novo') { if (r.mudou) { C.L.modelo = C.m; recalcCams(); desenharCad(); } else desenharCad(); return; }
    const x = Math.min(r.x0, r.x1), y = Math.min(r.y0, r.y1), w = Math.abs(r.x1 - r.x0), h = Math.abs(r.y1 - r.y0);
    if (w > 8 && h > 8) { C.m.cams.push({ x: x / C.L.W, y: y / C.L.H, w: w / C.L.W, h: h / C.L.H }); C.sel = C.m.cams.length - 1; listarCams(); C.L.modelo = C.m; recalcCams(); desenharCad(); aviso('Retângulo criado: arraste para mover, puxe os cantos para ajustar'); }
    else if (w <= 4 && h <= 4) { // clique simples = varinha: acrescenta o furo clicado no formato exato
      C.m.camPontos = C.m.camPontos || [];
      C.m.camPontos.push({ x: r.x0 / C.L.W, y: r.y0 / C.L.H });
      C.L.modelo = C.m; recalcCams(); listarCams(); infoCams(); desenharCad();
      aviso('Furo acrescentado');
    }
    else desenharCad();
  });
}

$('#btSalvar').onclick = async () => {
  const m = C.m;
  if (!m.base) return aviso('Escolha a foto da capinha lisa');
  if (!m.nome) return aviso('Dê um nome ao modelo');
  if (!(m.w > 20 && m.h > 40)) return aviso('Preencha a largura e a altura em mm');
  if (C.L && !C.L.temCam && !confirm('Nenhuma câmera marcada. Salvar assim mesmo?')) return;
  if (!(m.base instanceof Blob)) return aviso('Foto inválida');
  m.criado = m.criado || Date.now(); m.atualizado = Date.now();
  // congela o recorte de câmera aprovado (melhorias futuras da detecção não mexem neste modelo)
  m.camFixa = C.L && (C.L.camAuto || (C.L.camBlocos || []).length) ? await Motor.mascaraParaBlob(Motor.mascaraCongelada(C.L), C.L.W, C.L.H) : null;
  await DB.salvar(m); cacheCamadas.delete(m.id);
  await carregarModelos(); fecharCadastro(); listarModelos(); aviso('Modelo salvo'); ModelosNuvem.sincronizar();
  // a tela de criação passa a usar o modelo recém-salvo (antes ficava com a cópia antiga até recarregar)
  if (E.L && E.L.modelo.id === m.id) { const tf = E.tf && { ...E.tf }; E.L = null; await trocarModelo(); if (tf) { E.tf = tf; sincronizarControles(); desenharEditor(); } }
};

// ---------------- editor ----------------
const cv = $('#cv');
$('#selModelo').onchange = async () => { localStorageSet('ultimoModelo', $('#selModelo').value); await trocarModelo(); };

async function trocarModelo() {
  const id = $('#selModelo').value;
  const antes = E.L && E.L.caixa;
  E.L = id ? await camadas(id) : null;
  if (E.arte && E.L) encaixar();
  // textos acompanham a troca de modelo (mesma posição relativa na capinha)
  if (antes && E.L) {
    const k = E.L.caixa.w / antes.w;
    for (const t of E.textos) { t.x = E.L.caixa.cx + (t.x - antes.cx) * k; t.y = E.L.caixa.cy + (t.y - antes.cy) * k; t.tam *= k; }
  }
  painelTexto();
  desenharEditor(); desenharAbas(); desenharSeletor();
}

function encaixar() {
  const rot = E.tf ? E.tf.rot : 0, flip = E.tf ? E.tf.flip : false;
  E.s0 = Motor.escalaCobrir(E.L, E.arte, 0);
  E.tf = { x: E.L.caixa.cx, y: E.L.caixa.cy, s: Motor.escalaCobrir(E.L, E.arte, rot), rot, flip };
  sincronizarControles();
}

async function abrirFoto(arquivo) {
  if (!arquivo || !arquivo.type.startsWith('image/')) return aviso('Isso não é uma imagem');
  try { E.foto = await Motor.carregarImagem(arquivo); } catch (e) { return aviso(e.message); }
  E.arte = E.foto; E.fotoBlob = arquivo; E.alfa = null; E.desfazer = []; E.pincel = null; E.antesIA = null; E.somentePrevia = false; E.antesAmpliar = null; E.ajuste = Ajustes.novo(); sincronizarAjustes();
  $('#btDesfazerIA').hidden = true; $('#barraIA').hidden = true; $('#btVoltarAmpliar').hidden = true;
  $('#opcRecorte').hidden = true; $('#btRecortar').hidden = false; $('#barraRecorte').hidden = true; marcarPincel();
  E.arteNome = (arquivo.name || '').replace(/\.[^.]+$/, '');
  E.tf = null;
  if (!E.L) await trocarModelo();
  if (E.L) encaixar(); else aviso('Foto carregada: agora escolha o modelo do celular');
  $('#ajustes').hidden = false;
  desenharEditor(); if (typeof desenharAbas === 'function') desenharAbas();
}
$('#inFoto').onchange = e => { const f = e.target.files[0]; e.target.value = ''; abrirFoto(f); };

// arrastar arquivo e colar (Ctrl+V do WhatsApp Web)
const palco = $('#palco');
palco.addEventListener('dragover', e => { e.preventDefault(); palco.classList.add('solta'); });
palco.addEventListener('dragleave', () => palco.classList.remove('solta'));
palco.addEventListener('drop', e => { e.preventDefault(); palco.classList.remove('solta'); abrirFoto(e.dataTransfer.files[0]); });
document.addEventListener('paste', e => {
  if ($('#tela-editor').hidden) return;
  const it = [...(e.clipboardData?.items || [])].find(i => i.type.startsWith('image/'));
  if (it) { abrirFoto(it.getAsFile()); aviso('Foto colada'); }
});

let quadro = 0;
function desenharEditor() {
  cancelAnimationFrame(quadro);
  quadro = requestAnimationFrame(() => {
    const tem = Motor.temConteudo(conteudo());
    $('#vazioEditor').hidden = tem;
    $('#dicaPalco').hidden = !tem;
    $('#saidas').hidden = !tem;
    // sem modelo escolhido: só a silhueta leve (nada é carregado até escolher)
    $('#silhueta').toggleAttribute('hidden', !!E.L); cv.hidden = !E.L; // SVG não tem .hidden: usa o atributo
    $('#vazioEditor').querySelector('p').innerHTML = E.L ? '<b>Arraste a foto do cliente aqui</b><br>ou clique em “Enviar foto”'
      : '<b>Escolha o modelo do celular</b><br>ou busque o pedido ao lado';
    if (!E.L) { $('#vazioEditor').hidden = false; return; }
    Motor.compor(E.L, cv, conteudo(), $('#ckGuias').checked && tem);
    enquadrar(cv, $('#palco'), E.L);
    if (E.cursorPincel) {
      const x = cv.getContext('2d'), c = E.cursorPincel;
      x.save(); x.lineWidth = Math.max(2, cv.width / 500);
      x.strokeStyle = E.pincel === 'apagar' ? '#d6342c' : '#1f9d55';
      x.beginPath(); x.arc(c.x, c.y, c.r, 0, Math.PI * 2); x.stroke(); x.restore();
    }
    atualizarQualidade();
    if (typeof Rascunho !== 'undefined') Rascunho.agendar();
    barraAcao();
  });
}
// barra fixa no rodapé do painel: a ação principal sempre à vista
function barraAcao() {
  const tem = !$('#saidas').hidden, ped = !!E.pedido;
  $('#barraAcao').hidden = !tem; $('#barraEnvio').hidden = !ped; $('#btBarAprov').hidden = ped;
}
$('#btBarAprov').onclick = () => $('#btAprov').click();

function atualizarQualidade() {
  const box = $('#qual');
  if (!E.arte || !E.L) { box.hidden = true; return; }
  if (E.somentePrevia) { box.hidden = false; box.className = "qual meio"; $("#qualTxt").textContent = "Imagem do catálogo: só para a prévia"; $("#qualDpi").textContent = "Para imprimir, use o arquivo original da estampa."; return; }
  const dpi = Math.round(Motor.dpiEfetivo(E.L, E.tf));
  let cls = '', txt = 'Ótima para imprimir';
  if (dpi < 110) { cls = 'ruim'; txt = 'Vai sair borrada: peça foto maior'; }
  else if (dpi < 170) { cls = 'meio'; txt = 'Aceitável, pode perder nitidez'; }
  else if (dpi < 240) txt = 'Boa para imprimir';
  box.hidden = false; box.className = 'qual ' + cls;
  // oferece a ampliação quando a foto está abaixo do ideal (e ainda cabe na memória do navegador)
  const lado = Math.max(E.foto.naturalWidth, E.foto.naturalHeight);
  $('#btAmpliar').hidden = !(dpi < 240 && lado <= 1500 && !E.antesAmpliar && $('#barraAmpliar').hidden);
  // foto tremida/escura/sem contraste: o farol acompanha o pior problema
  const probs = Qualidade.problemas(E.foto);
  if (probs.some(p => p.grave)) { box.className = 'qual ruim'; txt = probs.find(p => p.id === 'borrada' && p.grave) ? 'Foto borrada: peça outra ao cliente' : 'Foto muito escura: acerte a luz'; }
  else if (probs.length && !cls) box.className = 'qual meio';
  $('#qualTxt').textContent = txt;
  $('#qualDpi').textContent = `${dpi} dpi no tamanho real · foto de ${E.foto.naturalWidth}×${E.foto.naturalHeight}px`;
  desenharProblemas(probs);
}
function desenharProblemas(probs) {
  const box = $('#qualProb'), chave = JSON.stringify([probs, E.ajuste.nitidez, Ajustes.ativo(E.ajuste)]);
  if (box._chave === chave) return; box._chave = chave;
  box.hidden = !probs.length; if (!probs.length) { box.innerHTML = ''; return; }
  const feito = { borrada: E.ajuste.nitidez >= 30, luz: E.ajuste.brilho !== 100 || E.ajuste.contraste !== 100 };
  box.innerHTML = probs.map(p => `<div class="${p.grave ? 'grave' : ''}"><span>⚠ ${p.txt}</span>${feito[p.id]
    ? '<small>✓ correção aplicada: confira na prévia</small>'
    : `<button type="button" class="btn mini-btn" data-conserto="${p.id}">${p.id === 'borrada' ? '✨ Aplicar nitidez' : '✨ Acertar luz'}</button>`}</div>`).join('');
  box.querySelectorAll('[data-conserto]').forEach(b => b.onclick = () => {
    if (b.dataset.conserto === 'borrada') { E.ajuste.nitidez = Math.max(E.ajuste.nitidez, 45); aviso('Nitidez aplicada: se ainda ficar ruim, peça outra foto ao cliente'); }
    else { E.ajuste = { ...Ajustes.automatico(E.arte), filtro: E.ajuste.filtro, nitidez: E.ajuste.nitidez }; aviso('Luz e contraste acertados'); }
    $('#ajustes').hidden = false; sincronizarAjustes(); desenharEditor();
  });
}

// ---------------- melhorar resolução (IA no navegador) ----------------
let trabAmpliar = null;
$('#btAmpliar').onclick = () => {
  if (!E.foto || !E.tf) return;
  const fw = E.foto.naturalWidth, fh = E.foto.naturalHeight;
  const c = Motor.novoCanvas(fw, fh), x = c.getContext('2d'); x.drawImage(E.foto, 0, 0);
  const rgba = x.getImageData(0, 0, fw, fh).data;
  const barra = $('#barraAmpliar'), txt = barra.querySelector('span'), fill = barra.querySelector('div');
  barra.hidden = false; barra.classList.add('anda'); txt.textContent = 'Iniciando…'; $('#btAmpliar').hidden = true;
  if (!trabAmpliar) trabAmpliar = new Worker('ampliar-worker.js?v=202612171522', { type: 'module' });
  const fotoAtual = E.foto, tfAtual = { ...E.tf };
  trabAmpliar.onmessage = async ({ data: d }) => {
    if (d.tipo === 'baixando') { barra.classList.remove('anda'); fill.style.width = d.pct + '%'; txt.textContent = `Baixando o melhorador (só 1ª vez) ${d.pct}% de ${d.mb} MB`; return; }
    if (d.tipo === 'etapa') { barra.classList.add('anda'); txt.textContent = d.txt; return; }
    if (d.tipo === 'bloco') { barra.classList.remove('anda'); fill.style.width = d.pct + '%'; txt.textContent = `Melhorando (${d.modo}) ${d.pct}% · falta ~${d.falta < 60 ? d.falta + ' s' : Math.round(d.falta / 60) + ' min'}`; return; }
    if (d.tipo === 'semGpu') { localStorageSet('ampliarSemGpu', '1'); return; }
    barra.hidden = true;
    if (d.tipo === 'erro') { aviso('Não consegui melhorar a foto: ' + d.txt); console.error(d.txt); desenharEditor(); return; }
    if (E.foto !== fotoAtual) return;
    // a foto ampliada entra no lugar, no mesmo tamanho e posição na capinha
    const out = Motor.novoCanvas(d.w, d.h); out.getContext('2d').putImageData(new ImageData(d.rgba, d.w, d.h), 0, 0);
    const blob = await new Promise(ok => out.toBlob(ok, 'image/jpeg', 0.95));
    E.antesAmpliar = { foto: E.foto, blob: E.fotoBlob, tf: tfAtual, alfa: E.alfa };
    const f = d.w / fotoAtual.naturalWidth;
    E.foto = await Motor.carregarImagem(blob); E.fotoBlob = blob; E.alfa = null;
    $('#opcRecorte').hidden = true; $('#btRecortar').hidden = false;
    E.arte = E.foto; E.tf = { ...tfAtual, s: tfAtual.s / f }; E.s0 = E.s0 / f;
    $('#btVoltarAmpliar').hidden = false;
    sincronizarControles(); desenharEditor();
    aviso(`Foto melhorada (${d.w}×${d.h}px) em ${Math.round(d.ms / 1000)} s`);
  };
  trabAmpliar.postMessage({ rgba: new Uint8ClampedArray(rgba), w: fw, h: fh, semGpu: localStorageGet('ampliarSemGpu') === '1' });
};
$('#btVoltarAmpliar').onclick = () => {
  const a = E.antesAmpliar; if (!a) return;
  const f = E.foto.naturalWidth / a.foto.naturalWidth;
  E.foto = a.foto; E.fotoBlob = a.blob; E.alfa = a.alfa; E.arte = E.foto; E.tf = a.tf; E.s0 = E.s0 * f; E.antesAmpliar = null;
  $('#opcRecorte').hidden = !E.alfa; $('#btRecortar').hidden = !!E.alfa; gerarArte();
  $('#btVoltarAmpliar').hidden = true; sincronizarControles(); desenharEditor();
};

// ---------------- ajustes da foto ----------------
E.ajuste = Ajustes.novo();
const CAMPOS_AJ = [['ajBrilho', 'brilho', 100], ['ajContraste', 'contraste', 100], ['ajSaturacao', 'saturacao', 100], ['ajTemperatura', 'temperatura', 0], ['ajNitidez', 'nitidez', 0], ['ajVinheta', 'vinheta', 0]];
function sincronizarAjustes() {
  for (const [id, campo, base] of CAMPOS_AJ) {
    $('#' + id).value = E.ajuste[campo];
    const v = E.ajuste[campo] - base; $('#v' + id[0].toUpperCase() + id.slice(1)).textContent = v > 0 ? '+' + v : v;
  }
  $('#ajFiltros').innerHTML = Object.entries(Ajustes.FILTROS).map(([k, [n]]) => `<button type="button" class="chip ${E.ajuste.filtro === k ? 'sel' : ''}" data-filtro="${k}">${n}</button>`).join('');
  $('#ajFiltros').querySelectorAll('[data-filtro]').forEach(b => b.onclick = () => { E.ajuste.filtro = b.dataset.filtro; sincronizarAjustes(); desenharEditor(); });
  $('#ajFoto').classList.toggle('com-ajuste', Ajustes.ativo(E.ajuste));
}
let tAjuste;
for (const [id, campo] of CAMPOS_AJ) {
  $('#' + id).oninput = e => {
    E.ajuste[campo] = +e.target.value; E.ajusteRapido = true; // enquanto arrasta, pula a nitidez (mais pesada)
    sincronizarAjustes(); desenharEditor();
    clearTimeout(tAjuste); tAjuste = setTimeout(() => { E.ajusteRapido = false; desenharEditor(); }, 250);
  };
}
$('#ajAuto').onclick = () => { if (!E.arte) return; E.ajuste = { ...Ajustes.automatico(E.arte), filtro: E.ajuste.filtro }; sincronizarAjustes(); desenharEditor(); aviso('Brilho e contraste acertados automaticamente'); };
$('#ajQuente').onclick = () => { E.ajuste.temperatura = Math.min(50, E.ajuste.temperatura + 15); sincronizarAjustes(); desenharEditor(); };
$('#ajFrio').onclick = () => { E.ajuste.temperatura = Math.max(-50, E.ajuste.temperatura - 15); sincronizarAjustes(); desenharEditor(); };
$('#ajDesfazer').onclick = () => { E.ajuste = Ajustes.novo(); sincronizarAjustes(); desenharEditor(); };
sincronizarAjustes();

function sincronizarControles() {
  if (!E.tf) return;
  const z = Math.round(E.tf.s / E.s0 * 100);
  $('#rgZoom').value = Math.min(400, Math.max(5, z)); $('#vZoom').textContent = z + '%';
  let g = Math.round(E.tf.rot * 180 / Math.PI); g = ((g + 180) % 360 + 360) % 360 - 180;
  $('#rgGiro').value = g; $('#vGiro').textContent = g + '°';
}

$('#rgZoom').oninput = e => { if (!E.tf) return; E.tf.s = E.s0 * e.target.value / 100; sincronizarControles(); desenharEditor(); };
$('#rgGiro').oninput = e => { if (!E.tf) return; E.tf.rot = e.target.value * Math.PI / 180; sincronizarControles(); desenharEditor(); };
$('#btCobrir').onclick = () => { if (!E.tf) return; E.tf.s = Motor.escalaCobrir(E.L, E.arte, E.tf.rot); E.tf.x = E.L.caixa.cx; E.tf.y = E.L.caixa.cy; sincronizarControles(); desenharEditor(); };
$('#btGiro90').onclick = () => { if (!E.tf) return; E.tf.rot = Math.round(E.tf.rot / (Math.PI / 2) + 1) * Math.PI / 2; E.tf.s = Motor.escalaCobrir(E.L, E.arte, E.tf.rot); E.tf.x = E.L.caixa.cx; E.tf.y = E.L.caixa.cy; sincronizarControles(); desenharEditor(); };
$('#btEspelhar').onclick = () => { if (!E.tf) return; E.tf.flip = !E.tf.flip; desenharEditor(); };
$('#btCentro').onclick = () => { if (!E.tf) return; E.tf.x = E.L.caixa.cx; E.tf.y = E.L.caixa.cy; desenharEditor(); };
$('#ckGuias').onchange = desenharEditor;
// ---------------- preencher com IA (grátis, no navegador) ----------------
// Pega a foto do jeito que está posicionada, vê o que fica descoberto na capinha (com sangria)
// e pede à IA para completar só essas partes. O resto continua com os pixels originais da foto.
let trabIA = null;
function montarAreaIA() {
  const L = E.L, k = L.caixa, m = k.w * 0.04;
  const R = { x: k.x - m, y: k.y - m, w: k.w + 2 * m, h: k.h + 2 * m };
  // resolução: a da própria foto (sem inventar pixels), limitada para não pesar
  const q = Math.min(1 / E.tf.s, 2400 / R.h, 4);
  const W = Math.round(R.w * q), H = Math.round(R.h * q);
  const c = Motor.novoCanvas(W, H), x = c.getContext('2d');
  x.scale(q, q); x.translate(-R.x, -R.y);
  x.translate(E.tf.x, E.tf.y); x.rotate(E.tf.rot); x.scale(E.tf.s * (E.tf.flip ? -1 : 1), E.tf.s);
  x.drawImage(E.foto, -E.foto.naturalWidth / 2, -E.foto.naturalHeight / 2);
  const px = c.getContext('2d').getImageData(0, 0, W, H).data;
  let buracos = 0; for (let i = 3; i < px.length; i += 4) if (px[i] < 250) buracos++;
  return { R, q, c, W, H, buracos: buracos / (W * H) };
}

$('#btPreencherIA').onclick = async () => {
  if (!E.foto || !E.tf) return;
  if ($('#ckRecorte').checked && E.alfa) { $('#ckRecorte').checked = false; gerarArte(); }
  const A = montarAreaIA();
  if (A.buracos < 0.002) return aviso('A foto já cobre a capinha inteira: nada para preencher');
  const LADO = 512, N = LADO * LADO;
  // imagem em 512×512 (esticada)
  const p = Motor.novoCanvas(LADO, LADO), pc = p.getContext('2d');
  pc.drawImage(A.c, 0, 0, LADO, LADO);
  const atual = new Uint8ClampedArray(pc.getImageData(0, 0, LADO, LADO).data);
  // distância (em px de 512) de cada buraco até a foto: preenche em faixas, de fora para dentro,
  // assim a IA sempre continua o que está do lado (em vez de inventar um cenário novo)
  const dist = new Float32Array(N).fill(Infinity), fila = new Int32Array(N); let fi = 0, ff = 0;
  for (let i = 0; i < N; i++) if (atual[i * 4 + 3] >= 250) { dist[i] = 0; fila[ff++] = i; }
  while (fi < ff) {
    const i = fila[fi++], x = i % LADO;
    for (const j of [x > 0 ? i - 1 : -1, x < LADO - 1 ? i + 1 : -1, i - LADO, i + LADO])
      if (j >= 0 && j < N && dist[j] === Infinity) { dist[j] = dist[i] + 1; fila[ff++] = j; }
  }
  // 1) longe da foto: estica as cores da borda (cada buraco pega a cor do ponto da foto mais perto) e suaviza
  const origem = new Int32Array(N).fill(-1);
  for (let i = 0; i < N; i++) if (dist[i] === 0) origem[i] = i;
  for (let k = 0; k < ff; k++) {
    const i = fila[k], x = i % LADO;
    for (const j of [x > 0 ? i - 1 : -1, x < LADO - 1 ? i + 1 : -1, i - LADO, i + LADO])
      if (j >= 0 && j < N && dist[j] === dist[i] + 1 && origem[j] < 0) origem[j] = origem[i];
  }
  const esticado = new Uint8ClampedArray(atual);
  for (let i = 0; i < N; i++) if (dist[i] > 0 && origem[i] >= 0) {
    const o = origem[i] * 4; esticado[i * 4] = atual[o]; esticado[i * 4 + 1] = atual[o + 1]; esticado[i * 4 + 2] = atual[o + 2]; esticado[i * 4 + 3] = 255;
  }
  {
    const ce = Motor.novoCanvas(LADO, LADO), cx = ce.getContext('2d');
    cx.putImageData(new ImageData(esticado, LADO, LADO), 0, 0);
    const bl = Motor.novoCanvas(LADO, LADO), bx = bl.getContext('2d');
    bx.filter = 'blur(14px)'; bx.drawImage(ce, 0, 0); bx.filter = 'blur(28px)'; bx.globalAlpha = .6; bx.drawImage(ce, 0, 0);
    const bd = bx.getImageData(0, 0, LADO, LADO).data;
    for (let i = 0; i < N; i++) if (dist[i] > 0) {
      const t = Math.min(1, dist[i] / 40); // perto da foto mantém mais detalhe, longe fica mais suave
      for (let c = 0; c < 3; c++) atual[i * 4 + c] = esticado[i * 4 + c] * (1 - t) + bd[i * 4 + c] * t;
      atual[i * 4 + 3] = 255;
    }
  }
  // 2) IA só na faixa da emenda: cria textura e transição natural a partir da foto
  const FAIXA = 90, passos = 1, limites = [FAIXA];

  const barra = $('#barraIA'), txt = barra.querySelector('span'), fill = barra.querySelector('div');
  barra.hidden = false; barra.classList.add('anda'); txt.textContent = 'Iniciando…';
  $('#btPreencherIA').disabled = true;
  if (!trabIA) trabIA = new Worker('preencher-worker.js?v=202612171522', { type: 'module' });
  const fotoAtual = E.foto, tfAtual = { ...E.tf };
  const rodar = (rgba, mascara, passo) => new Promise((ok, falha) => {
    trabIA.onmessage = ({ data: d }) => {
      if (d.tipo === 'progresso') { barra.classList.remove('anda'); fill.style.width = d.pct + '%'; txt.textContent = `Baixando preenchedor (só 1ª vez) ${d.pct}% de ${d.mb} MB`; }
      else if (d.tipo === 'etapa') { barra.classList.add('anda'); txt.textContent = passos > 1 && /Preenchendo/.test(d.txt) ? `Preenchendo com IA (parte ${passo} de ${passos})…` : d.txt; }
      else if (d.tipo === 'erro') falha(new Error(d.txt));
      else ok(d);
    };
    trabIA.postMessage({ rgba, mascara });
  });
  let ms = 0;
  try {
    for (let k = 0; k < passos; k++) {
      // máscara desta faixa (um pouco maior para a emenda sumir); o que já foi preenchido vira "conhecido"
      const mascara = new Uint8Array(N);
      for (let i = 0; i < N; i++) if (dist[i] > 0 && dist[i] <= limites[k]) mascara[i] = 255;
      const envio = new Uint8ClampedArray(atual);
      const d = await rodar(envio, mascara, k + 1);
      ms += d.ms;
      for (let i = 0; i < N; i++) if (mascara[i]) {
        const w = dist[i] <= FAIXA * 0.6 ? 1 : (FAIXA - dist[i]) / (FAIXA * 0.4); // final da faixa se mistura ao esticado
        for (let c = 0; c < 3; c++) atual[i * 4 + c] = d.rgba[i * 4 + c] * w + atual[i * 4 + c] * (1 - w);
        atual[i * 4 + 3] = 255;
      }
    }
  } catch (er) {
    $('#btPreencherIA').disabled = false; barra.hidden = true;
    aviso('Não consegui preencher: ' + er.message); console.error(er); return;
  }
  $('#btPreencherIA').disabled = false; barra.hidden = true;
  const d = { ms };
  {
    if (E.foto !== fotoAtual) return;
    // resultado 512 → tamanho real; foto original por cima, com emenda suave
    const r = Motor.novoCanvas(LADO, LADO); r.getContext('2d').putImageData(new ImageData(atual, LADO, LADO), 0, 0);
    const fim = Motor.novoCanvas(A.W, A.H), fc = fim.getContext('2d');
    fc.imageSmoothingQuality = 'high'; fc.drawImage(r, 0, 0, A.W, A.H);
    const orig = Motor.novoCanvas(A.W, A.H), oc = orig.getContext('2d');
    oc.drawImage(A.c, 0, 0);
    // encolhe a borda da foto original e suaviza, para misturar com o preenchido
    const enc = Math.max(2, A.W * 0.006);
    const so = Motor.novoCanvas(A.W, A.H), sc = so.getContext('2d');
    sc.drawImage(A.c, 0, 0); sc.globalCompositeOperation = 'destination-in';
    for (let a = 0; a < 8; a++) sc.drawImage(A.c, Math.cos(a / 4 * Math.PI) * enc, Math.sin(a / 4 * Math.PI) * enc);
    const suave = Motor.novoCanvas(A.W, A.H), svc = suave.getContext('2d');
    svc.filter = `blur(${enc}px)`; svc.drawImage(so, 0, 0); svc.filter = 'none';
    oc.globalCompositeOperation = 'destination-in'; oc.drawImage(suave, 0, 0);
    fc.drawImage(orig, 0, 0);
    // vira a nova "foto" (dá para recortar, mover e voltar atrás)
    E.antesIA = { foto: E.foto, blob: E.fotoBlob, tf: tfAtual, alfa: E.alfa };
    const blob = await new Promise(ok => fim.toBlob(ok, 'image/jpeg', 0.93));
    E.foto = await Motor.carregarImagem(blob); E.fotoBlob = blob; E.alfa = null;
    $('#opcRecorte').hidden = true; $('#btRecortar').hidden = false;
    E.arte = E.foto;
    E.tf = { x: A.R.x + A.R.w / 2, y: A.R.y + A.R.h / 2, s: 1 / A.q, rot: 0, flip: false };
    E.s0 = Motor.escalaCobrir(E.L, E.foto, 0);
    $('#btDesfazerIA').hidden = false;
    sincronizarControles(); desenharEditor();
    aviso(`Preenchido em ${(d.ms / 1000).toFixed(1)} s`);
  }
};
$('#btDesfazerIA').onclick = () => {
  const a = E.antesIA; if (!a) return;
  E.foto = a.foto; E.fotoBlob = a.blob; E.tf = a.tf; E.alfa = a.alfa; E.antesIA = null;
  $('#opcRecorte').hidden = !E.alfa; $('#btRecortar').hidden = !!E.alfa;
  gerarArte(); E.s0 = Motor.escalaCobrir(E.L, E.foto, 0);
  $('#btDesfazerIA').hidden = true; sincronizarControles(); desenharEditor();
};

$('#btTirarFoto').onclick = () => { E.arte = E.foto = E.alfa = null; E.tf = null; E.pincel = null; marcarPincel(); $('#ajustes').hidden = true; desenharEditor(); };

// ---------------- remover fundo ----------------
let trabalhador = null;
$('#btRecortar').onclick = () => {
  if (!E.fotoBlob) return;
  const barra = $('#barraRecorte'), txt = barra.querySelector('span'), fill = barra.querySelector('div');
  barra.hidden = false; barra.classList.remove('anda'); fill.style.width = '0'; txt.textContent = 'Iniciando…';
  $('#btRecortar').disabled = true;
  if (!trabalhador) trabalhador = new Worker('recorte-worker.js?v=202612171522', { type: 'module' });
  const fotoAtual = E.foto;
  trabalhador.onmessage = async ({ data: d }) => {
    if (d.tipo === 'progresso') { barra.classList.remove('anda'); fill.style.width = d.pct + '%'; txt.textContent = `Baixando recortador (só 1ª vez) ${d.pct}% de ${d.mb} MB`; }
    else if (d.tipo === 'etapa') { barra.classList.add('anda'); txt.textContent = d.txt; }
    else if (d.tipo === 'semGpu') localStorageSet('recorteSemGpu', '1');
    else if (d.tipo === 'erro') { barra.hidden = true; $('#btRecortar').disabled = false; aviso('Não consegui recortar: ' + d.txt); console.error(d.txt); }
    else if (d.tipo === 'pronto') {
      $('#btRecortar').disabled = false; barra.hidden = true;
      if (E.foto !== fotoAtual) return; // trocaram a foto no meio
      const m = Motor.novoCanvas(d.w, d.h), mc = m.getContext('2d'), id = mc.createImageData(d.w, d.h);
      for (let i = 0; i < d.w * d.h; i++) { id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = 255; id.data[i * 4 + 3] = d.alfa[i]; }
      mc.putImageData(id, 0, 0);
      const fw = E.foto.naturalWidth, fh = E.foto.naturalHeight;
      E.alfa = Motor.novoCanvas(fw, fh); E.alfa.getContext('2d').drawImage(m, 0, 0, fw, fh);
      E.desfazer = [];
      $('#ckRecorte').checked = true; $('#opcRecorte').hidden = false; $('#btRecortar').hidden = true;
      if (!E.fundo) { E.fundo = '#ffffff'; painelTexto(); }
      gerarArte(); desenharEditor();
      aviso(`Fundo removido em ${(d.ms / 1000).toFixed(1)} s`);
    }
  };
  trabalhador.postMessage({ blob: E.fotoBlob, semGpu: localStorageGet('recorteSemGpu') === '1' });
};

// monta a imagem final da foto: recorte + borda tipo adesivo + sombra
function gerarArte(rapido) {
  if (!E.foto) return;
  if (!E.alfa || !$('#ckRecorte').checked) { E.arte = E.foto; return; }
  const fw = E.foto.naturalWidth, fh = E.foto.naturalHeight, lado = Math.max(fw, fh);
  const corte = Motor.novoCanvas(fw, fh), cc = corte.getContext('2d');
  cc.drawImage(E.foto, 0, 0); cc.globalCompositeOperation = 'destination-in'; cc.drawImage(E.alfa, 0, 0);
  const borda = +$('#rgBorda').value * lado / 1000, sombra = $('#ckSombraRecorte').checked;
  if (rapido || (!borda && !sombra)) { E.arte = corte; return; }
  const desf = sombra ? lado * 0.02 : 0, pad = Math.ceil(borda + desf * 2.5);
  const out = Motor.novoCanvas(fw + 2 * pad, fh + 2 * pad), oc = out.getContext('2d');
  let silhueta = corte;
  if (borda) {
    silhueta = Motor.novoCanvas(out.width, out.height);
    const sc = silhueta.getContext('2d');
    for (let a = 0; a < 32; a++) sc.drawImage(corte, pad + Math.cos(a / 16 * Math.PI) * borda, pad + Math.sin(a / 16 * Math.PI) * borda);
    sc.drawImage(corte, pad, pad);
    sc.globalCompositeOperation = 'source-in'; sc.fillStyle = $('#corBorda').value; sc.fillRect(0, 0, out.width, out.height);
  }
  if (sombra) { oc.shadowColor = 'rgba(0,0,0,.35)'; oc.shadowBlur = desf; oc.shadowOffsetY = desf * 0.5; }
  if (borda) oc.drawImage(silhueta, 0, 0); else oc.drawImage(corte, pad, pad);
  oc.shadowColor = 'transparent';
  oc.drawImage(corte, pad, pad);
  E.arte = out;
}
let tArte;
const refazerArte = () => { gerarArte(true); desenharEditor(); clearTimeout(tArte); tArte = setTimeout(() => { gerarArte(); desenharEditor(); }, 200); };
$('#ckRecorte').onchange = () => { gerarArte(); desenharEditor(); };
$('#rgBorda').oninput = refazerArte;
$('#corBorda').oninput = refazerArte;
$('#ckSombraRecorte').onchange = () => { gerarArte(); desenharEditor(); };

// pincel de retoque
function marcarPincel() {
  document.querySelectorAll('[data-pincel]').forEach(b => b.classList.toggle('ativo', b.dataset.pincel === E.pincel));
  cv.classList.toggle('pincel', !!E.pincel);
  if (!E.pincel) E.cursorPincel = null;
}
document.querySelectorAll('[data-pincel]').forEach(b => b.onclick = () => { E.pincel = E.pincel === b.dataset.pincel ? null : b.dataset.pincel; marcarPincel(); desenharEditor(); });
$('#btDesfazer').onclick = () => {
  const ant = E.desfazer.pop(); if (!ant) return aviso('Nada para desfazer');
  const c = E.alfa.getContext('2d'); c.globalCompositeOperation = 'copy'; c.drawImage(ant, 0, 0); c.globalCompositeOperation = 'source-over';
  gerarArte(); desenharEditor();
};
function pontoNaFoto(p) {
  const tf = E.tf, dx = p.x - tf.x, dy = p.y - tf.y, r = -tf.rot;
  let lx = dx * Math.cos(r) - dy * Math.sin(r), ly = dx * Math.sin(r) + dy * Math.cos(r);
  lx /= tf.s * (tf.flip ? -1 : 1); ly /= tf.s;
  return { x: lx + E.foto.naturalWidth / 2, y: ly + E.foto.naturalHeight / 2 };
}
const raioPincelBase = () => +$('#rgPincel').value / 2 * (cv.width / cv.getBoundingClientRect().width);
function pincelar(p, inicio) {
  if (inicio) {
    const copia = Motor.novoCanvas(E.alfa.width, E.alfa.height); copia.getContext('2d').drawImage(E.alfa, 0, 0);
    E.desfazer.push(copia); if (E.desfazer.length > 15) E.desfazer.shift();
  }
  const q = pontoNaFoto(p), r = raioPincelBase() / E.tf.s;
  const c = E.alfa.getContext('2d');
  const g = c.createRadialGradient(q.x, q.y, r * 0.6, q.x, q.y, r);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.globalCompositeOperation = E.pincel === 'apagar' ? 'destination-out' : 'source-over';
  c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y, r, 0, Math.PI * 2); c.fill();
  c.globalCompositeOperation = 'source-over';
  gerarArte(true);
}

// arrastar / pinça / roda — mexe no texto tocado ou, fora dele, na foto
{
  const ponteiros = new Map(); let ini = null, alvo = null, ultimo = null;
  const textoSel = () => E.textos.find(t => t.id === E.sel);
  const estado = () => {
    const ps = [...ponteiros.values()];
    if (ps.length >= 2) { const [a, b] = ps; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y), ang: Math.atan2(b.y - a.y, b.x - a.x) }; }
    return { x: ps[0].x, y: ps[0].y };
  };
  const reiniciar = () => {
    if (!ponteiros.size) { ini = null; return; }
    const t = alvo === 'texto' ? textoSel() : null;
    ini = { ...estado(), tf: E.tf && { ...E.tf }, t: t && { x: t.x, y: t.y, tam: t.tam, rot: t.rot || 0 } };
  };
  cv.addEventListener('pointerdown', e => {
    if (!E.L) return;
    const p = pontoCanvas(cv, e);
    if (!ponteiros.size && E.pincel && E.alfa && E.tf && $('#ckRecorte').checked) {
      alvo = 'pincel'; ultimo = p; try { cv.setPointerCapture(e.pointerId); } catch { } ponteiros.set(e.pointerId, p);
      pincelar(p, true); desenharEditor(); return;
    }
    if (!ponteiros.size) {
      const t = [...E.textos].reverse().find(t => t.txt && Motor.acertaTexto(t, p.x, p.y));
      if (t) { alvo = 'texto'; if (E.sel !== t.id) { E.sel = t.id; painelTexto(); } }
      else if (E.tf) alvo = 'foto';
      else { alvo = null; if (E.sel) { E.sel = null; painelTexto(); desenharEditor(); } return; }
    }
    try { cv.setPointerCapture(e.pointerId); } catch { } ponteiros.set(e.pointerId, p); reiniciar(); cv.classList.add('arrastando');
  });
  cv.addEventListener('pointermove', e => {
    if (E.pincel && E.alfa && $('#ckRecorte').checked) {
      const p = pontoCanvas(cv, e);
      E.cursorPincel = { x: p.x, y: p.y, r: raioPincelBase() };
      if (alvo === 'pincel' && ponteiros.has(e.pointerId)) {
        // preenche o caminho entre um evento e outro para o traço sair contínuo
        const dist = Math.hypot(p.x - ultimo.x, p.y - ultimo.y), passo = Math.max(1, raioPincelBase() / 3);
        for (let d = passo; d < dist; d += passo) pincelar({ x: ultimo.x + (p.x - ultimo.x) * d / dist, y: ultimo.y + (p.y - ultimo.y) * d / dist });
        pincelar(p); ultimo = p;
      }
      desenharEditor(); return;
    }
    if (!ponteiros.has(e.pointerId) || !ini) return;
    ponteiros.set(e.pointerId, pontoCanvas(cv, e));
    const s = estado(), dx = s.x - ini.x, dy = s.y - ini.y, pinca = s.d && ini.d;
    if (alvo === 'texto' && ini.t) {
      const t = textoSel(); if (!t) return;
      t.x = ini.t.x + dx; t.y = ini.t.y + dy;
      // gruda no centro da capinha
      E.guiaCentro = Math.abs(t.x - E.L.caixa.cx) < E.L.caixa.w * 0.015;
      if (E.guiaCentro) t.x = E.L.caixa.cx;
      if (pinca) { t.tam = ini.t.tam * s.d / ini.d; t.rot = ini.t.rot + (s.ang - ini.ang); }
      controlesTexto();
    } else if (alvo === 'foto' && ini.tf) {
      E.tf.x = ini.tf.x + dx; E.tf.y = ini.tf.y + dy;
      if (pinca) { E.tf.s = ini.tf.s * s.d / ini.d; E.tf.rot = ini.tf.rot + (s.ang - ini.ang); }
      // guia de centro: mostra a cruz do meio e gruda quando o centro da foto chega perto do centro da capinha
      const k = E.L.caixa;
      E.cruz = true;
      E.guiaCentro = Math.abs(E.tf.x - k.cx) < k.w * 0.02; if (E.guiaCentro) E.tf.x = k.cx;
      E.guiaMeio = Math.abs(E.tf.y - k.cy) < k.h * 0.015; if (E.guiaMeio) E.tf.y = k.cy;
      sincronizarControles();
    }
    desenharEditor();
  });
  cv.addEventListener('pointerleave', () => { if (E.cursorPincel) { E.cursorPincel = null; desenharEditor(); } });
  const solta = e => {
    ponteiros.delete(e.pointerId);
    if (alvo === 'pincel') { alvo = null; gerarArte(); desenharEditor(); if (!ponteiros.size) return; }
    reiniciar();
    if (!ponteiros.size) { cv.classList.remove('arrastando'); if (E.guiaCentro || E.guiaMeio || E.cruz) { E.guiaCentro = E.guiaMeio = E.cruz = false; desenharEditor(); } }
  };
  cv.addEventListener('pointerup', solta); cv.addEventListener('pointercancel', solta);
  cv.addEventListener('wheel', e => {
    if (!E.L) return;
    const p = pontoCanvas(cv, e), f = Math.exp(-e.deltaY * 0.0015);
    const t = textoSel();
    if (t && Motor.acertaTexto(t, p.x, p.y)) { e.preventDefault(); t.tam *= f; controlesTexto(); desenharEditor(); return; }
    if (!E.tf) return; e.preventDefault();
    E.tf.x = p.x + (E.tf.x - p.x) * f; E.tf.y = p.y + (E.tf.y - p.y) * f; E.tf.s *= f;
    sincronizarControles(); desenharEditor();
  }, { passive: false });
  document.addEventListener('keydown', e => {
    const t = textoSel();
    if (!t || $('#tela-editor').hidden || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    const passo = e.shiftKey ? 10 : 2;
    const mov = { ArrowLeft: [-passo, 0], ArrowRight: [passo, 0], ArrowUp: [0, -passo], ArrowDown: [0, passo] }[e.key];
    if (mov) { e.preventDefault(); t.x += mov[0]; t.y += mov[1]; desenharEditor(); }
    else if (e.key === 'Delete') { removerTexto(); }
  });
}

// ---------------- texto ----------------
const FONTES = [
  ['Montserrat', 800, 'Montserrat Negrito'], ['Great Vibes', 400, 'Great Vibes (cursiva)'], ['Dancing Script', 700, 'Dancing Script (cursiva)'],
  ['Pacifico', 400, 'Pacifico'], ['Sacramento', 400, 'Sacramento (fina)'], ['Allura', 400, 'Allura (elegante)'], ['Satisfy', 400, 'Satisfy'],
  ['Lobster', 400, 'Lobster'], ['Playfair Display', 700, 'Playfair Itálico'], ['Cinzel', 700, 'Cinzel (clássica)'],
  ['Bebas Neue', 400, 'Bebas Neue'], ['Anton', 400, 'Anton'], ['Bungee', 400, 'Bungee'], ['Fredoka', 600, 'Fredoka (redonda)'],
  ['Baloo 2', 800, 'Baloo (infantil)'], ['Caveat', 700, 'Caveat (à mão)'], ['Amatic SC', 700, 'Amatic'], ['Permanent Marker', 400, 'Marcador'],
];
const CORES_TEXTO = ['#ffffff', '#111111', '#d81b7a', '#c9a227', '#f4a6c1', '#1f3a93', '#e53935', '#2e7d32', '#7b1fa2', '#ff8a00'];
const CORES_FUNDO = [null, '#ffffff', '#111111', '#f8d7e3', '#e6dcf5', '#d6e9fb', '#d4f1e4', '#f3e9dc', '#fff3b0', '#d81b7a',
  'g:#ff9a9e,#fad0c4', 'g:#a18cd1,#fbc2eb', 'g:#fbc2eb,#a6c1ee', 'g:#84fab0,#8fd3f4', 'g:#f6d365,#fda085', 'g:#d81b7a,#3a7bff', 'g:#30cfd0,#330867', 'g:#434343,#111111'];
const corCss = c => c && c.startsWith('g:') ? `linear-gradient(160deg,${c.slice(2)})` : c;

$('#selFonte').innerHTML = FONTES.map(([f, p, n], i) => `<option value="${i}" style="font-family:'${f}';font-weight:${p}">${n}</option>`).join('');

function paleta(box, cores, atual, aoEscolher, personalizada = true) {
  box.innerHTML = '';
  for (const c of cores) {
    const b = document.createElement('button'); b.className = 'cor' + (c ? '' : ' nenhum') + (c === atual ? ' sel' : '');
    b.title = c ? (c.startsWith('g:') ? 'Degradê' : c) : 'Sem fundo'; if (c) b.style.background = corCss(c);
    b.onclick = () => aoEscolher(c); box.appendChild(b);
  }
  if (personalizada) {
    const i = document.createElement('input'); i.type = 'color'; i.title = 'Outra cor';
    i.value = atual && !cores.includes(atual) && !atual.startsWith('g:') ? atual : '#888888';
    i.oninput = () => aoEscolher(i.value); box.appendChild(i);
  }
}
const textoAtual = () => E.textos.find(t => t.id === E.sel);
const mmPorPx = () => E.L ? E.L.modelo.w / E.L.caixa.w : 0.1;

$('#btAddTexto').onclick = () => {
  if (!E.L) return aviso('Escolha um modelo primeiro');
  const ult = textoAtual();
  const t = {
    id: 't' + Date.now(), txt: 'Nome', fonte: ult ? ult.fonte : 'Great Vibes', peso: ult ? ult.peso : 400,
    tam: E.L.caixa.w * 0.16, cor: ult ? ult.cor : '#ffffff', contorno: 0, corContorno: '#111111', sombra: true, esp: 0, rot: 0,
    x: E.L.caixa.cx, y: E.L.caixa.y + E.L.caixa.h * 0.72,
  };
  E.textos.push(t); E.sel = t.id; painelTexto(); desenharEditor();
  const tx = $('#txTexto'); tx.focus(); tx.select();
};

function painelTexto() {
  const box = $('#chipsTexto'); box.innerHTML = '';
  for (const t of E.textos) {
    const b = document.createElement('button'); b.className = 'chip' + (t.id === E.sel ? ' sel' : '');
    b.textContent = (t.txt || '(vazio)').replace(/\n/g, ' '); b.style.fontFamily = `'${t.fonte}'`;
    b.onclick = () => { E.sel = E.sel === t.id ? null : t.id; painelTexto(); desenharEditor(); };
    box.appendChild(b);
  }
  const t = textoAtual();
  $('#edTexto').hidden = !t;
  paleta($('#coresFundo'), CORES_FUNDO, E.fundo, c => { E.fundo = c; painelTexto(); desenharEditor(); });
  if (!t) return;
  $('#txTexto').value = t.txt;
  $('#selFonte').value = FONTES.findIndex(f => f[0] === t.fonte);
  $('#selFonte').style.fontFamily = `'${t.fonte}'`;
  $('#rgContorno').value = t.contorno; $('#corContorno').value = t.corContorno;
  $('#ckSombraTexto').checked = !!t.sombra;
  paleta($('#coresTexto'), CORES_TEXTO, t.cor, c => { t.cor = c; painelTexto(); desenharEditor(); });
  controlesTexto();
}
function controlesTexto() {
  const t = textoAtual(); if (!t || !E.L) return;
  const pct = t.tam / E.L.caixa.w * 100;
  $('#rgTam').value = pct; $('#vTam').textContent = (t.tam * mmPorPx()).toFixed(0) + ' mm';
  $('#rgEsp').value = t.esp; $('#vEsp').textContent = t.esp;
  let g = Math.round((t.rot || 0) * 180 / Math.PI); g = ((g + 180) % 360 + 360) % 360 - 180;
  $('#rgGiroTexto').value = g; $('#vGiroTexto').textContent = g + '°';
}
function mudarTexto(fn) { const t = textoAtual(); if (!t) return; fn(t); controlesTexto(); desenharEditor(); }
$('#txTexto').oninput = e => { mudarTexto(t => t.txt = e.target.value); const c = $('#chipsTexto .chip.sel'); if (c) c.textContent = e.target.value.replace(/\n/g, ' ') || '(vazio)'; };
$('#selFonte').onchange = async e => {
  const [f, p] = FONTES[e.target.value];
  await document.fonts.load(`${p} 40px "${f}"`).catch(() => { });
  mudarTexto(t => { t.fonte = f; t.peso = p; }); painelTexto();
};
$('#rgTam').oninput = e => mudarTexto(t => t.tam = E.L.caixa.w * e.target.value / 100);
$('#rgContorno').oninput = e => mudarTexto(t => t.contorno = +e.target.value);
$('#corContorno').oninput = e => mudarTexto(t => { t.corContorno = e.target.value; if (!t.contorno) { t.contorno = 6; $('#rgContorno').value = 6; } });
$('#rgEsp').oninput = e => mudarTexto(t => t.esp = +e.target.value);
$('#rgGiroTexto').oninput = e => mudarTexto(t => t.rot = e.target.value * Math.PI / 180);
$('#ckSombraTexto').onchange = e => mudarTexto(t => t.sombra = e.target.checked);
$('#btCentroTexto').onclick = () => mudarTexto(t => t.x = E.L.caixa.cx);
$('#btDuplicar').onclick = () => {
  const t = textoAtual(); if (!t) return;
  const n = { ...t, id: 't' + Date.now(), y: t.y + t.tam * 1.3 };
  E.textos.push(n); E.sel = n.id; painelTexto(); desenharEditor();
};
function removerTexto() {
  E.textos = E.textos.filter(t => t.id !== E.sel); E.sel = null; painelTexto(); desenharEditor();
}
$('#btRemoverTexto').onclick = removerTexto;
// redesenha quando as fontes terminarem de carregar
document.fonts.ready.then(() => desenharEditor());
Promise.all(FONTES.map(([f, p]) => document.fonts.load(`${p} 40px "${f}"`).catch(() => { }))).then(() => desenharEditor());

// ---------------- exportar ----------------
const nomeArquivo = tipo => `${tipo}-${slug($('#inNome').value || E.arteNome || 'cliente')}-${slug(E.L.modelo.nome)}-${hoje()}.png`;
$('#btAprov').onclick = async () => {
  if (!E.L || !Motor.temConteudo(conteudo(false))) return;
  if (!$('#ckPrevia').checked) {
    const c = Motor.novoCanvas(E.L.W, E.L.H);
    Motor.compor(E.L, c, conteudo(false), false);
    // enquadra na capinha com margem fixa: todos os modelos saem do mesmo tamanho
    const k = E.L.caixa, m = k.h * 0.08, alt = Math.round(k.h + 2 * m), larg = Math.round(alt * 0.62);
    const o = Motor.novoCanvas(larg, alt), ox = o.getContext('2d');
    ox.drawImage(c, k.cx - larg / 2, k.y - m, larg, alt, 0, 0, larg, alt);
    return baixar(await new Promise(ok => o.toBlob(ok, 'image/png')), nomeArquivo('mockup'));
  }
  const b = $('#btAprov'); b.disabled = true;
  try {
    const c = await montarPrevia();
    baixar(await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.92)), nomeArquivo('previa').replace(/\.png$/, '.jpg'));
  } catch (e) { console.error(e); aviso('Não consegui montar a prévia'); }
  b.disabled = false;
};
// prévia apresentável (usada no download e no envio ao cliente)
async function montarPrevia() {
  if (E.itens.length > 1) {
    const lista = capinhasProntas();
    if (lista.length > 1) {
      const modelosTxt = [...new Set(lista.map(c => c.L.modelo.nome.replace(/\s*\(.*\)$/, '')))].join(' · ');
      return Previa.gerar(lista.map(c => ({ L: c.L, conteudo: c.conteudo })), null, {
        cliente: $('#inNome').value.trim(), modelo: modelosTxt, tipo: `${lista.length} capinhas`, data: new Date().toLocaleDateString('pt-BR'),
      });
    }
  }
  const temFoto = !!E.arte, temTexto = E.textos.some(t => t.txt.trim());
  const nomes = E.textos.filter(t => t.txt.trim()).map(t => t.txt.trim().replace(/\n/g, ' '));
  const tipo = E.tipoPedido || (temFoto && temTexto ? 'Foto + ' + (nomes[0].length > 14 ? 'texto' : '“' + nomes[0] + '”')
    : temFoto ? 'Com foto' : temTexto ? 'Nome “' + nomes[0] + '”' : 'Personalizada');
  return Previa.gerar(E.L, conteudo(false), {
    cliente: $('#inNome').value.trim(), modelo: E.L.modelo.nome.replace(/\s*\(.*\)$/, ''), tipo,
    data: new Date().toLocaleDateString('pt-BR'),
  });
}
$('#btImpr').onclick = async () => {
  if (!E.L || !Motor.temConteudo(conteudo(false))) return;
  const dpi = E.arte ? Motor.dpiEfetivo(E.L, E.tf) : 999;
  if (dpi < 110 && !confirm(`A foto vai sair com ${Math.round(dpi)} dpi (borrada). Gerar mesmo assim?`)) return;
  if (E.foto && !E.somentePrevia && Qualidade.problemas(E.foto).some(p => p.id === 'borrada' && p.grave) && E.ajuste.nitidez < 30
    && !confirm('A foto está tremida ou desfocada e vai sair borrada na capinha. Gerar mesmo assim?')) return;
  const c = Motor.impressao(E.L, conteudo(false), { sangria: parseFloat($('#inSangria').value) || 0, espelhar: $('#ckEspelhoImp').checked, marcas: $('#ckMarcas').checked });
  baixar(await Motor.pngComDpi(c, Motor.DPI), nomeArquivo('impressao'));
  aviso(`Arquivo ${c.width}×${c.height}px (300 dpi)`);
};

// ---------------- app instalável e versão nova ----------------
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
let pedidoInstalar = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedidoInstalar = e; $('#btInstalar').hidden = false; });
$('#btInstalar').onclick = async () => { if (!pedidoInstalar) return; pedidoInstalar.prompt(); await pedidoInstalar.userChoice; pedidoInstalar = null; $('#btInstalar').hidden = true; };
addEventListener('appinstalled', () => { $('#btInstalar').hidden = true; aviso('App instalado'); });

async function conferirVersao() {
  if (window.VERSAO === 'dev') return;
  try {
    const { v } = await (await fetch('versao.json?x=' + Date.now(), { cache: 'no-store' })).json();
    if (!v || v === window.VERSAO) return;
    // sem trabalho aberto: recarrega direto; com trabalho: pergunta antes, para não perder o mockup
    if (!Motor.temConteudo(conteudo(false)) && !E.arte) { location.reload(); return; }
    if (document.getElementById('btAtualizar')) return;
    const b = document.createElement('button'); b.id = 'btAtualizar'; b.className = 'atualizar';
    b.textContent = 'Versão nova disponível · atualizar (o que você está fazendo fica guardado)';
    b.onclick = async () => { await Rascunho.salvarAgora(); if (E.pedido && E.pedido.id) location.href = location.pathname + '?pedido=' + E.pedido.id; else location.reload(); };
    document.body.appendChild(b);
  } catch { }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) conferirVersao(); });
setInterval(conferirVersao, 20 * 60 * 1000);
conferirVersao();


// ---------------- várias capinhas no mesmo pedido ----------------
// Cada aba guarda o estado completo de uma capinha (modelo, foto, posição, textos, fundo, ajustes, recorte).
// A aba aberta usa as variáveis de sempre (E.*); ao trocar de aba o estado é guardado e o da outra é carregado.
const CAMPOS_SLOT = ['L', 'foto', 'fotoBlob', 'arte', 'alfa', 'tf', 's0', 'textos', 'sel', 'fundo', 'ajuste', 'antesIA', 'antesAmpliar', 'somentePrevia', 'arteNome', 'desfazer'];
E.itens = [null]; E.atual = 0;
function slotVazio(L) {
  return { L: L || null, foto: null, fotoBlob: null, arte: null, alfa: null, tf: null, s0: 1, textos: [], sel: null, fundo: null, ajuste: Ajustes.novo(),
    antesIA: null, antesAmpliar: null, somentePrevia: false, arteNome: '', desfazer: [], recorte: { on: true, borda: 0, cor: '#ffffff', sombra: false } };
}
function guardarSlot() {
  const s = {}; for (const k of CAMPOS_SLOT) s[k] = E[k];
  s.recorte = { on: $('#ckRecorte').checked, borda: +$('#rgBorda').value, cor: $('#corBorda').value, sombra: $('#ckSombraRecorte').checked };
  E.itens[E.atual] = s;
}
function aplicarSlot(s) {
  for (const k of CAMPOS_SLOT) E[k] = s[k];
  E.pincel = null; marcarPincel();
  $('#ckRecorte').checked = s.recorte.on; $('#rgBorda').value = s.recorte.borda; $('#corBorda').value = s.recorte.cor; $('#ckSombraRecorte').checked = s.recorte.sombra;
  $('#selModelo').value = E.L ? E.L.modelo.id : ''; desenharSeletor();
  $('#ajustes').hidden = !E.arte; $('#opcRecorte').hidden = !E.alfa; $('#btRecortar').hidden = !!E.alfa;
  $('#btDesfazerIA').hidden = !E.antesIA; $('#btVoltarAmpliar').hidden = !E.antesAmpliar;
  $('#barraIA').hidden = $('#barraRecorte').hidden = $('#barraAmpliar').hidden = true;
  sincronizarControles(); painelTexto(); sincronizarAjustes(); desenharEditor(); desenharAbas();
}
function irCapinha(i) { if (i === E.atual) return; guardarSlot(); E.atual = i; aplicarSlot(E.itens[i] || slotVazio(E.L)); }
// prepara n capinhas (pedido com qtd > 1): a 1ª é a que já está aberta, as outras começam vazias no mesmo modelo
function definirCapinhas(n) {
  guardarSlot();
  const L = E.itens[0] && E.itens[0].L;
  E.itens = Array.from({ length: Math.max(1, n) }, (_, i) => (i === 0 ? E.itens[0] : slotVazio(L)));
  E.atual = 0; aplicarSlot(E.itens[0]);
}
function desenharAbas() {
  const box = $('#abasCapinhas'), n = E.itens.length;
  box.hidden = false;
  box.innerHTML = `<div class="rotlinha"><label class="rot">Capinhas ${n > 1 ? 'do pedido' : ''}</label><button class="btn mini-btn" type="button" id="btMaisCapinha" title="Acrescentar outra capinha (outra arte ou outro modelo)">+ Capinha</button></div>
    ${n > 1 ? `<div class="abas-cap">${E.itens.map((s, i) => {
      const st = i === E.atual ? { arte: E.arte, L: E.L } : (s || {});
      return `<button type="button" class="aba-cap ${i === E.atual ? 'sel' : ''} ${st.arte ? 'pronta' : ''}" data-cap="${i}" title="${st.L ? st.L.modelo.nome : 'sem modelo'}">${i + 1}</button>`;
    }).join('')}</div>
    <div class="grade4">${E.atual > 0 ? `<button class="btn" type="button" id="btIgualAnterior">Igual à capinha ${E.atual}</button>` : '<span></span>'}<button class="btn perigo" type="button" id="btTirarCapinha">Tirar capinha ${E.atual + 1}</button></div>` : ''}`;
  box.querySelectorAll('[data-cap]').forEach(b => b.onclick = () => irCapinha(+b.dataset.cap));
  $('#btMaisCapinha').onclick = () => { guardarSlot(); E.itens.push(slotVazio(E.L)); irCapinha(E.itens.length - 1); aviso(`Capinha ${E.itens.length} criada: escolha o modelo e a foto`); };
  if ($('#btIgualAnterior')) $('#btIgualAnterior').onclick = () => {
    const a = E.itens[E.atual - 1]; if (!a) return;
    const copia = { ...a, textos: a.textos.map(t => ({ ...t, id: 't' + Date.now() + Math.random() })), tf: a.tf && { ...a.tf }, ajuste: { ...a.ajuste }, recorte: { ...a.recorte }, desfazer: [] };
    E.itens[E.atual] = copia; aplicarSlot(copia); aviso(`Capinha ${E.atual + 1} igual à ${E.atual}`);
  };
  if ($('#btTirarCapinha')) $('#btTirarCapinha').onclick = () => {
    if (!confirm(`Tirar a capinha ${E.atual + 1} deste mockup?`)) return;
    E.itens.splice(E.atual, 1); E.atual = Math.max(0, E.atual - 1); aplicarSlot(E.itens[E.atual] || slotVazio(E.L));
  };
}
// todas as capinhas para a prévia / envio (a aberta entra com o estado atual)
function capinhasProntas() {
  guardarSlot();
  return E.itens.map((s, i) => ({ i, s })).filter(({ s }) => s && s.L && (s.arte || (s.textos || []).some(t => t.txt && t.txt.trim()) || s.fundo))
    .map(({ i, s }) => ({ n: i + 1, L: s.L, slot: s, conteudo: { arte: s.arte ? Ajustes.aplicar(s.arte, s.ajuste, false) : null, tf: s.tf, textos: s.textos, fundo: s.fundo } }));
}

// ---------------- ajuste fino: botões − e + em todo controle deslizante ----------------
// Um clique = 1 passo; segurar apertado repete. Dispara o mesmo evento do arrasto, então tudo funciona igual.
function botoesFinos(raiz = document) {
  raiz.querySelectorAll('input[type=range]').forEach(r => {
    if (r.dataset.fino) return; r.dataset.fino = '1';
    const passo = () => parseFloat(r.step) || 1;
    const mudar = dir => {
      const min = parseFloat(r.min), max = parseFloat(r.max), v = parseFloat(r.value) + dir * passo();
      const novo = Math.min(max, Math.max(min, Math.round(v / passo()) * passo()));
      if (novo === parseFloat(r.value)) return;
      r.value = novo; r.dispatchEvent(new Event('input', { bubbles: true }));
    };
    const botao = (txt, dir, titulo) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'fino'; b.textContent = txt; b.title = titulo;
      let t1, t2;
      const parar = () => { clearTimeout(t1); clearInterval(t2); };
      b.addEventListener('pointerdown', e => { e.preventDefault(); mudar(dir); t1 = setTimeout(() => { t2 = setInterval(() => mudar(dir), 70); }, 400); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, parar));
      b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mudar(dir); } });
      return b;
    };
    r.before(botao('−', -1, 'Diminuir 1 ponto (segure para repetir)'));
    r.after(botao('+', 1, 'Aumentar 1 ponto (segure para repetir)'));
  });
}
botoesFinos();

// ---------------- início ----------------
(async () => { await carregarModelos(); await trocarModelo(); setTimeout(() => Rascunho.oferecerLivre(), 600); })();
