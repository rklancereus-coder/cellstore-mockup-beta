// Prévia para aprovação do cliente (1080×1350), estilo limpo pedido pelo Ricardo (inspiração: apresentação
// com fundo branco, faixa degradê no topo, rótulo magenta espaçado, título condensado azul-marinho,
// cartões lilás com borda magenta). O produto é o protagonista, sem nada por cima.
const Previa = (() => {
  const W = 1080, H = 1350, X = 72;
  const MARINHO = '#1d1850', ROXO = '#4b2a8a', MAG = '#d81b7a', LILAS = '#f4f1fb', CINZA = '#4a4560', LINHA = '#e4dff0';
  let logo;
  const carregar = src => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });

  async function preparar() {
    if (!logo) logo = await carregar('previa/logo-case.png');
    await Promise.all(['400 60px "Bebas Neue"', '800 24px Montserrat', '600 24px Montserrat', '500 22px Montserrat']
      .map(f => document.fonts.load(f).catch(() => { })));
  }
  function logoCor(cor, largura) {
    const h = largura * logo.naturalHeight / logo.naturalWidth;
    const c = Motor.novoCanvas(Math.round(largura), Math.round(h)), x = c.getContext('2d');
    x.drawImage(logo, 0, 0, c.width, c.height);
    x.globalCompositeOperation = 'source-in'; x.fillStyle = cor; x.fillRect(0, 0, c.width, c.height);
    return c;
  }
  function capinha(L, conteudo) {
    const comp = Motor.novoCanvas(L.W, L.H);
    Motor.compor(L, comp, conteudo, false);
    const k = L.caixa, m = 4;
    const c = Motor.novoCanvas(k.w + 2 * m, k.h + 2 * m), x = c.getContext('2d');
    x.drawImage(L.mascara, -k.x + m, -k.y + m);
    x.globalCompositeOperation = 'source-in';
    x.drawImage(comp, -k.x + m, -k.y + m);
    return c;
  }
  function caber(x, texto, fonte, max, largura) {
    let t = max;
    for (; t > 14; t -= 1) { x.font = fonte(t); if (x.measureText(texto).width <= largura) break; }
    return t;
  }
  function espacado(x, texto, px, py, esp) { // letter-spacing manual (funciona em qualquer navegador)
    let cx = px;
    for (const ch of texto) { x.fillText(ch, cx, py); cx += x.measureText(ch).width + esp; }
    return cx - esp - px;
  }

  // L pode ser uma lista [{L, conteudo}] (pedido com várias capinhas): aparecem lado a lado, numeradas
  async function gerar(L, conteudo, info) {
    await preparar();
    const itens = Array.isArray(L) ? L : [{ L, conteudo }], n = itens.length;
    const c = Motor.novoCanvas(W, H), x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    x.textBaseline = 'alphabetic';

    // faixa degradê no topo
    const g = x.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, MARINHO); g.addColorStop(0.55, ROXO); g.addColorStop(1, MAG);
    x.fillStyle = g; x.fillRect(0, 0, W, 16);

    // rótulo + logo
    x.fillStyle = MAG; x.font = '800 22px Montserrat';
    espacado(x, 'PRÉVIA PARA APROVAÇÃO', X, 84, 6);
    const lg = logoCor(MARINHO, 200); x.drawImage(lg, W - X - lg.width, 40); // logo Cellstore Case

    // título
    x.fillStyle = MARINHO;
    const titulo = n > 1 ? `SUAS ${n} CAPINHAS PERSONALIZADAS` : 'SUA CAPINHA PERSONALIZADA';
    caber(x, titulo, t => `400 ${t}px "Bebas Neue"`, 92, W - 2 * X - lg.width - 30);
    x.fillText(titulo, X, 176);

    // palco do produto
    const py = 214, ph = 790;
    x.fillStyle = LILAS; x.beginPath(); x.roundRect(X, py, W - 2 * X, ph, 28); x.fill();
    const caps = itens.map(it => capinha(it.L, it.conteudo));
    const gapC = 34, rotulo = n > 1 ? 44 : 0, largUtil = W - 2 * X - 60;
    const somaAsp = caps.reduce((a, c) => a + c.width / c.height, 0);
    const chh = Math.min(ph - 80 - rotulo, (largUtil - gapC * (n - 1)) / somaAsp);
    const totalW = caps.reduce((a, c) => a + chh * c.width / c.height, 0) + gapC * (n - 1);
    let cxx = (W - totalW) / 2; const cyy = py + (ph - chh - rotulo) / 2;
    caps.forEach((cap, i) => {
      const cww = chh * cap.width / cap.height;
      x.save();
      x.shadowColor = 'rgba(29,24,80,.22)'; x.shadowBlur = 50; x.shadowOffsetY = 26; x.drawImage(cap, cxx, cyy, cww, chh);
      x.shadowColor = 'rgba(29,24,80,.18)'; x.shadowBlur = 8; x.shadowOffsetY = 4; x.drawImage(cap, cxx, cyy, cww, chh);
      x.restore();
      if (n > 1) {
        x.fillStyle = ROXO; x.font = '400 30px "Bebas Neue"'; x.textAlign = 'center';
        x.fillText(`CAPINHA ${i + 1}`, cxx + cww / 2, cyy + chh + 36); x.textAlign = 'left';
      }
      cxx += cww + gapC;
    });

    // três cartões com os dados (borda magenta no topo)
    const cards = [['CLIENTE / PEDIDO', info.cliente || '—'], ['CELULAR', info.modelo], ['PERSONALIZAÇÃO', info.tipo]];
    const gap = 24, cw = (W - 2 * X - 2 * gap) / 3, cy = py + ph + 30, chc = 132;
    cards.forEach(([rot, val], i) => {
      const cx = X + i * (cw + gap);
      x.save();
      x.beginPath(); x.roundRect(cx, cy, cw, chc, 20); x.clip();
      x.fillStyle = LILAS; x.fillRect(cx, cy, cw, chc);
      x.fillStyle = MAG; x.fillRect(cx, cy, cw, 5);
      x.restore();
      x.fillStyle = ROXO; x.font = '400 30px "Bebas Neue"';
      espacado(x, rot, cx + 24, cy + 52, 1);
      x.fillStyle = CINZA;
      caber(x, val, t => `600 ${t}px Montserrat`, 26, cw - 48);
      x.fillText(val, cx + 24, cy + 98);
    });

    // chamada + observação
    const by = cy + chc + 26, bh = 72;
    x.fillStyle = MARINHO; x.beginPath(); x.roundRect(X, by, W - 2 * X, bh, 14); x.fill();
    x.fillStyle = '#fff'; x.font = '800 24px Montserrat';
    const cta = 'RESPONDA “OK” PARA APROVAR';
    const larg = (() => { let s = 0; for (const ch of cta) s += x.measureText(ch).width + 4; return s - 4; })();
    espacado(x, cta, (W - larg) / 2, by + 46, 4);
    const nota = `Confira nome, foto e posição · as cores podem variar um pouco na impressão · ${info.data}`;
    x.fillStyle = '#8a84a0'; caber(x, nota, t => `500 ${t}px Montserrat`, 22, W - 2 * X); x.textAlign = 'center';
    x.fillText(nota, W / 2, H - 32);
    x.textAlign = 'left';
    return c;
  }

  return { gerar };
})();
