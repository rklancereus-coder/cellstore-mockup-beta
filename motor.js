// Motor de camadas: a partir da foto da capinha lisa gera máscara, sombra e brilho,
// e compõe a arte do cliente por cima como se estivesse impressa.
const Motor = (() => {
  // o mockup é montado nesta resolução (lado maior): fotos de modelo pequenas são ampliadas para a arte
  // do cliente não ser reduzida e depois esticada (ficava borrada na tela e na prévia)
  const ALVO_LADO = 2400;
  const DPI = 300;

  function novoCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  function carregarImagem(fonte) {
    return new Promise((ok, erro) => {
      const img = new Image();
      img.onload = () => ok(img);
      img.onerror = () => erro(new Error('Não consegui abrir essa imagem.'));
      img.src = typeof fonte === 'string' ? fonte : URL.createObjectURL(fonte);
    });
  }

  // caminho das câmeras (retângulos de cantos redondos), coordenadas normalizadas 0..1
  function caminhoCams(ctx, cams, W, H, raioPct) {
    ctx.beginPath();
    for (const c of cams) {
      const x = c.x * W, y = c.y * H, w = c.w * W, h = c.h * H;
      const r = Math.min(w, h) * (raioPct / 100);
      ctx.roundRect(x, y, w, h, r);
    }
  }

  // ---------- detecção da capinha ----------
  function detectarMascara(dados, W, H, limiar) {
    const px = dados.data, N = W * H;
    const m = new Uint8Array(N); // 1 = capinha
    // fundo transparente?
    const cantos = [0, W - 1, (H - 1) * W, N - 1];
    if (cantos.every(i => px[i * 4 + 3] < 128)) {
      for (let i = 0; i < N; i++) m[i] = px[i * 4 + 3] >= 128 ? 1 : 0;
      return ilhaCentral(m, W, H);
    }
    // 1ª tentativa: o fundo cresce a partir das bordas pegando quem é parecido com o vizinho
    let r1 = crescerFundo(px, W, H, limiar, null);
    const area = r => { let n = 0; for (let i = 0; i < N; i++) n += r[i]; return n; };
    // 2ª tentativa (capinha transparente em fundo claro, sem borda nítida): além de parecido com o vizinho,
    // o pixel precisa ter a cor do fundo (média das bordas da foto) para ser fundo
    if (area(r1) < N * 0.05) {
      let sr = 0, sg = 0, sb = 0, n = 0;
      const soma = i => { sr += px[i * 4]; sg += px[i * 4 + 1]; sb += px[i * 4 + 2]; n++; };
      for (let x = 0; x < W; x++) { soma(x); soma((H - 1) * W + x); }
      for (let y = 0; y < H; y++) { soma(y * W); soma(y * W + W - 1); }
      const r2 = crescerFundo(px, W, H, limiar, { r: sr / n, g: sg / n, b: sb / n, lim: limiar * 1.6 });
      if (area(r2) > area(r1)) r1 = r2;
    }
    return r1;
  }

  function crescerFundo(px, W, H, limiar, cor) {
    const N = W * H, m = new Uint8Array(N);
    const passo = Math.max(3, limiar * 0.35);
    const lim2 = passo * passo, limCor2 = cor ? cor.lim * cor.lim : 0;
    const pareceFundo = j => { if (!cor) return true; const dr = px[j * 4] - cor.r, dg = px[j * 4 + 1] - cor.g, db = px[j * 4 + 2] - cor.b; return dr * dr + dg * dg + db * db < limCor2; };
    const fundo = new Uint8Array(N);
    const fila = new Int32Array(N);
    let ini = 0, fim = 0;
    const borda = i => { if (!fundo[i]) { fundo[i] = 1; fila[fim++] = i; } };
    for (let x = 0; x < W; x++) { borda(x); borda((H - 1) * W + x); }
    for (let y = 0; y < H; y++) { borda(y * W); borda(y * W + W - 1); }
    while (ini < fim) {
      const i = fila[ini++], x = i % W;
      const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2];
      const viz = [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W];
      for (const j of viz) {
        if (j < 0 || j >= N || fundo[j]) continue;
        const dr = px[j * 4] - r, dg = px[j * 4 + 1] - g, db = px[j * 4 + 2] - b;
        if (dr * dr + dg * dg + db * db < lim2 && pareceFundo(j)) { fundo[j] = 1; fila[fim++] = j; }
      }
    }
    for (let i = 0; i < N; i++) m[i] = fundo[i] ? 0 : 1;
    return ilhaCentral(m, W, H);
  }

  // fica só com a região ligada ao centro (descarta sujeiras soltas) e fecha buracos
  function ilhaCentral(m, W, H) {
    const N = W * H;
    let semente = Math.floor(H / 2) * W + Math.floor(W / 2);
    if (!m[semente]) {
      // procura o pixel de capinha mais perto do centro numa espiral simples
      let achou = -1;
      for (let r = 1; r < Math.min(W, H) / 2 && achou < 0; r += 2)
        for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r]]) {
          const j = semente + dy * W + dx;
          if (j >= 0 && j < N && m[j]) { achou = j; break; }
        }
      if (achou < 0) return m;
      semente = achou;
    }
    const out = new Uint8Array(N), fila = new Int32Array(N);
    let ini = 0, fim = 0;
    out[semente] = 1; fila[fim++] = semente;
    while (ini < fim) {
      const i = fila[ini++], x = i % W;
      for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) {
        if (j < 0 || j >= N || out[j] || !m[j]) continue;
        out[j] = 1; fila[fim++] = j;
      }
    }
    // fecha buracos: tudo que não é capinha e não toca a borda vira capinha
    const fora = new Uint8Array(N); ini = 0; fim = 0;
    const add = i => { if (!out[i] && !fora[i]) { fora[i] = 1; fila[fim++] = i; } };
    for (let x = 0; x < W; x++) { add(x); add((H - 1) * W + x); }
    for (let y = 0; y < H; y++) { add(y * W); add(y * W + W - 1); }
    while (ini < fim) {
      const i = fila[ini++], x = i % W;
      for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) {
        if (j < 0 || j >= N) continue; add(j);
      }
    }
    for (let i = 0; i < N; i++) out[i] = fora[i] ? 0 : 1;
    return out;
  }

  // ---------- preparação das camadas de um modelo ----------
  async function preparar(modelo) {
    const img = await carregarImagem(modelo.base);
    const esc = Math.min(3, ALVO_LADO / Math.max(img.naturalWidth, img.naturalHeight));
    const W = Math.round(img.naturalWidth * esc), H = Math.round(img.naturalHeight * esc);
    const base = novoCanvas(W, H), bx = base.getContext('2d');
    bx.imageSmoothingQuality = 'high'; bx.drawImage(img, 0, 0, W, H);
    const L = { W, H, base, modelo, tmpA: novoCanvas(W, H), tmpB: novoCanvas(W, H), fonte: img, esc };
    L.dados = base.getContext('2d').getImageData(0, 0, W, H);
    // recorte de câmera aprovado e salvo no cadastro: usado como está (não muda com melhorias da detecção)
    if (modelo.camFixa) { try { L.camFixa = await lerMascara(modelo.camFixa, W, H); } catch { L.camFixa = null; } }
    recalcularMascara(L);
    return L;
  }

  function recalcularMascara(L) {
    const { W, H, modelo } = L;
    // A capinha é achada na resolução ORIGINAL da foto (bordas nítidas). Na foto ampliada para o mockup as bordas
    // ficam suaves e o "fundo" atravessava a borda do celular (ex.: capinha transparente em fundo branco).
    let m;
    if (L.esc > 1.05 && L.fonte) {
      const w0 = L.fonte.naturalWidth, h0 = L.fonte.naturalHeight;
      const c0 = novoCanvas(w0, h0), x0c = c0.getContext('2d'); x0c.drawImage(L.fonte, 0, 0);
      const m0 = detectarMascara(x0c.getImageData(0, 0, w0, h0), w0, h0, modelo.limiar ?? 40);
      const t = novoCanvas(w0, h0), tc = t.getContext('2d'), id = tc.createImageData(w0, h0);
      for (let i = 0; i < w0 * h0; i++) id.data[i * 4 + 3] = m0[i] ? 255 : 0;
      tc.putImageData(id, 0, 0);
      const g = novoCanvas(W, H), gc = g.getContext('2d'); gc.imageSmoothingQuality = 'high'; gc.drawImage(t, 0, 0, W, H);
      const gd = gc.getImageData(0, 0, W, H).data; m = new Uint8Array(W * H);
      for (let i = 0; i < W * H; i++) m[i] = gd[i * 4 + 3] >= 128 ? 1 : 0;
    } else m = detectarMascara(L.dados, W, H, modelo.limiar ?? 40);
    L.m = m;
    // caixa da capinha
    let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[y * W + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    if (x1 <= x0) { x0 = 0; y0 = 0; x1 = W - 1; y1 = H - 1; }
    L.caixa = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, cx: (x0 + x1 + 1) / 2, cy: (y0 + y1 + 1) / 2 };
    // máscara suavizada
    const bruta = novoCanvas(W, H), bc = bruta.getContext('2d');
    const id = bc.createImageData(W, H);
    for (let i = 0; i < W * H; i++) { id.data[i * 4 + 3] = m[i] ? 255 : 0; }
    bc.putImageData(id, 0, 0);
    const masc = novoCanvas(W, H), mc = masc.getContext('2d');
    mc.filter = 'blur(0.8px)'; mc.drawImage(bruta, 0, 0); mc.filter = 'none';
    L.mascara = masc;
    detectarCams(L);
  }

  // ---------- câmeras: detecção automática do formato exato ----------
  // Numa capinha branca, a câmera (furo ou bloco) é a área escura dentro da capinha.
  function detectarCams(L) {
    const { W, H, m, modelo, caixa } = L, px = L.dados.data, N = W * H;
    L.camAuto = null; L.camAutoN = 0; L.camBlocos = []; const partes = [];
    if (L.camFixa && !L.ignorarFixa) { L.camAuto = L.camFixa; L.camAutoN = 1; L.fixa = true; recalcularLuz(L); return; }
    L.fixa = false;
    if (modelo.camAuto !== false || modelo.camBloco === true) { // o bloco único precisa achar as lentes, mesmo com a detecção desligada
      // tom do branco da capinha
      const hist = new Uint32Array(256); let total = 0;
      const lum = new Uint8Array(N);
      for (let i = 0; i < N; i++) {
        const l = (0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]) | 0;
        lum[i] = l; if (m[i]) { hist[l]++; total++; }
      }
      let acc = 0, ref = 230;
      for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= total * 0.6) { ref = Math.max(40, v); break; } }
      const lim = ref * (modelo.camLimiar ?? 0.6);
      // miolo da capinha (ignora a borda curva, que é naturalmente mais escura)
      const e = Math.max(3, Math.round(caixa.w * 0.025));
      const t = novoCanvas(W, H), tc = t.getContext('2d');
      tc.filter = `blur(${e}px)`; tc.drawImage(L.mascara, 0, 0); tc.filter = 'none';
      const miolo = tc.getImageData(0, 0, W, H).data;
      const escuro = new Uint8Array(N);
      for (let i = 0; i < N; i++) escuro[i] = m[i] && miolo[i * 4 + 3] >= 250 && lum[i] < lim ? 1 : 0;
      // regiões escuras ligadas; fica com as de tamanho de câmera na metade de cima
      const visto = new Uint8Array(N), fila = new Int32Array(N), out = new Uint8Array(N);
      const areaMin = caixa.w * caixa.h * 0.0008, areaMax = caixa.w * caixa.h * 0.35;
      for (let s = 0; s < N; s++) {
        if (!escuro[s] || visto[s]) continue;
        let ini = 0, fim = 0, bx0 = W, by0 = H, bx1 = 0, by1 = 0;
        visto[s] = 1; fila[fim++] = s;
        while (ini < fim) {
          const i = fila[ini++], x = i % W, y = (i / W) | 0;
          if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
          for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W])
            if (j >= 0 && j < N && escuro[j] && !visto[j]) { visto[j] = 1; fila[fim++] = j; }
        }
        const cy = (by0 + by1) / 2;
        if (fim < areaMin || fim > areaMax || cy > caixa.y + caixa.h * 0.6) continue;
        // marca a região e fecha os buracos dela (reflexos das lentes)
        const comp = new Uint8Array((bx1 - bx0 + 3) * (by1 - by0 + 3)), cw = bx1 - bx0 + 3, ch = by1 - by0 + 3;
        for (let k = 0; k < fim; k++) { const i = fila[k]; comp[((i / W | 0) - by0 + 1) * cw + (i % W) - bx0 + 1] = 1; }
        const fora = new Uint8Array(cw * ch), f2 = new Int32Array(cw * ch); let a = 0, b = 0;
        fora[0] = 1; f2[b++] = 0;
        while (a < b) {
          const i = f2[a++], x = i % cw;
          for (const j of [x > 0 ? i - 1 : -1, x < cw - 1 ? i + 1 : -1, i - cw, i + cw])
            if (j >= 0 && j < cw * ch && !comp[j] && !fora[j]) { fora[j] = 1; f2[b++] = j; }
        }
        for (let y = 1; y < ch - 1; y++) for (let x = 1; x < cw - 1; x++)
          if (!fora[y * cw + x]) out[(y - 1 + by0) * W + (x - 1 + bx0)] = 1;
        L.camAutoN++;
        partes.push({ x0: bx0, y0: by0, x1: bx1, y1: by1 });
      }
      if (L.camAutoN) L.camAuto = out;
      // Lentes próximas = um bloco de câmera só (iPhone, Samsung...): o recorte cobre o bloco inteiro,
      // incluindo flash, microfone e sensor, que são claros e não aparecem como "escuro".
      const perto = caixa.w * 0.08, grupos = partes.map(p => [p]);
      const dist = (a, b) => Math.max(0, Math.max(a.x0, b.x0) - Math.min(a.x1, b.x1), Math.max(a.y0, b.y0) - Math.min(a.y1, b.y1));
      for (let mudou = true; mudou;) {
        mudou = false;
        for (let a = 0; a < grupos.length && !mudou; a++) for (let b = a + 1; b < grupos.length && !mudou; b++)
          if (grupos[a].some(p => grupos[b].some(q => dist(p, q) < perto))) { grupos[a].push(...grupos[b]); grupos.splice(b, 1); mudou = true; }
      }
      // Furos em volta das lentes (flash, sensor, microfone, o próprio furo da capinha): tudo que, perto das
      // lentes, tem cor diferente do material da capinha. Pega o formato real do furo.
      const ccor = corDoMaterial(px, m, miolo, out, N);
      const difere = new Uint8Array(N);
      for (let i = 0; i < N; i++) {
        if (!m[i] || miolo[i * 4 + 3] < 250 || out[i]) continue;
        const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2], l = lum[i];
        const escurece = ccor.l - l > Math.max(10, ccor.l * 0.07);
        const tom = Math.hypot((r - l) - (ccor.r - ccor.l), (g - l) - (ccor.g - ccor.l), (b - l) - (ccor.b - ccor.l)) > 22;
        if (escurece || tom) difere[i] = 1;
      }
      const marg = caixa.w * 0.035, zonaM = caixa.w * 0.3, areaFlash = caixa.w * caixa.h * 0.00015;
      for (const g of (modelo.camFuro === false ? [] : grupos)) {
        const gx0 = Math.min(...g.map(p => p.x0)), gy0 = Math.min(...g.map(p => p.y0));
        const gx1 = Math.max(...g.map(p => p.x1)), gy1 = Math.max(...g.map(p => p.y1));
        const zx0 = Math.max(0, Math.round(gx0 - zonaM)), zy0 = Math.max(0, Math.round(gy0 - zonaM));
        const zx1 = Math.min(W - 1, Math.round(gx1 + zonaM)), zy1 = Math.min(H - 1, Math.round(gy1 + zonaM));
        let acrescentou = 0;
        const vis = new Uint8Array(N);
        for (let y = zy0; y <= zy1; y++) for (let x = zx0; x <= zx1; x++) {
          const s = y * W + x; if (!difere[s] || vis[s]) continue;
          let a = 0, b = 0, toca = false, bx0 = x, by0 = y, bx1 = x, by1 = y; const itens = [];
          vis[s] = 1; fila[b++] = s;
          while (a < b) {
            const i = fila[a++], ix = i % W, iy = (i / W) | 0; itens.push(i);
            if (ix <= zx0 || ix >= zx1 || iy <= zy0 || iy >= zy1) toca = true;
            if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix; if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
            for (const j of [ix > zx0 ? i - 1 : -1, ix < zx1 ? i + 1 : -1, iy > zy0 ? i - W : -1, iy < zy1 ? i + W : -1])
              if (j >= 0 && difere[j] && !vis[j]) { vis[j] = 1; fila[b++] = j; }
          }
          // vazou até a borda da zona = sombra/reflexo da capinha, não é furo
          if (toca || itens.length < areaFlash || itens.length > caixa.w * caixa.h * 0.15) continue;
          const caixaC = { x0: bx0, y0: by0, x1: bx1, y1: by1 };
          if (!g.some(p => dist(p, caixaC) < perto)) continue;
          for (const i of itens) out[i] = 1;
          acrescentou += itens.length;
        }
        if (acrescentou) fecharBuracos(out, W, zx0, zy0, zx1, zy1);
        g.furo = acrescentou > 0;
      }
      if (partes.length) L.camAuto = out;
      // bloco retangular só quando não deu para ver o furo (bloco da mesma cor da capinha)
      // "Forçar bloco único": UM bloco em volta de todas as lentes (com flash e sensores dentro), em qualquer capinha
      if (modelo.camBloco === true && partes.length) {
        const x0 = Math.min(...partes.map(p => p.x0)) - marg, y0 = Math.min(...partes.map(p => p.y0)) - marg;
        const x1 = Math.max(...partes.map(p => p.x1)) + marg, y1 = Math.max(...partes.map(p => p.y1)) + marg;
        L.camBlocos = [{ x: x0, y: y0, w: x1 - x0, h: y1 - y0 }];
      } else L.camBlocos = [];
      if (modelo.camAuto === false) { L.camAuto = null; L.camAutoN = partes.length; } // detecção desligada: fica só o bloco
    }
    // varinha mágica: furos marcados com um clique no cadastro
    for (const p of modelo.camPontos || []) {
      if (!L.camAuto) L.camAuto = new Uint8Array(N);
      varinha(L, p, L.camAuto);
    }
    recalcularLuz(L);
  }

  // cor típica do material da capinha (mediana por canal), sem câmera
  function corDoMaterial(px, m, miolo, out, N) {
    const hr = new Uint32Array(256), hg = new Uint32Array(256), hb = new Uint32Array(256); let n = 0;
    for (let i = 0; i < N; i += 3) if (m[i] && miolo[i * 4 + 3] >= 250 && !out[i]) { hr[px[i * 4]]++; hg[px[i * 4 + 1]]++; hb[px[i * 4 + 2]]++; n++; }
    const med = h => { let a = 0; for (let v = 0; v < 256; v++) { a += h[v]; if (a >= n / 2) return v; } return 200; };
    const r = med(hr), g = med(hg), b = med(hb);
    return { r, g, b, l: 0.299 * r + 0.587 * g + 0.114 * b };
  }

  // fecha buracos de uma máscara dentro de um retângulo (o que não alcança a borda do retângulo vira parte)
  function fecharBuracos(mk, W, x0, y0, x1, y1) {
    const w = x1 - x0 + 1, h = y1 - y0 + 1, fora = new Uint8Array(w * h), f = new Int32Array(w * h); let a = 0, b = 0;
    const add = (x, y) => { const k = y * w + x; if (!fora[k] && !mk[(y + y0) * W + x + x0]) { fora[k] = 1; f[b++] = k; } };
    for (let x = 0; x < w; x++) { add(x, 0); add(x, h - 1); }
    for (let y = 0; y < h; y++) { add(0, y); add(w - 1, y); }
    while (a < b) {
      const k = f[a++], x = k % w, y = (k / w) | 0;
      if (x > 0) add(x - 1, y); if (x < w - 1) add(x + 1, y); if (y > 0) add(x, y - 1); if (y < h - 1) add(x, y + 1);
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!fora[y * w + x]) mk[(y + y0) * W + x + x0] = 1;
  }

  // varinha: a partir do ponto clicado, pega a região de cor parecida (o furo) e fecha os buracos dela
  function varinha(L, p, mk) {
    const { W, H, m, caixa } = L, px = L.dados.data;
    const sx = Math.round(p.x * W), sy = Math.round(p.y * H), s = sy * W + sx;
    if (sx < 0 || sy < 0 || sx >= W || sy >= H || !m[s]) return;
    const r0 = px[s * 4], g0 = px[s * 4 + 1], b0 = px[s * 4 + 2], tol = (p.tol || 34) ** 2, raio2 = (caixa.w * 0.18) ** 2;
    const vis = new Uint8Array(W * H), f = [s]; vis[s] = 1;
    let bx0 = sx, by0 = sy, bx1 = sx, by1 = sy;
    while (f.length) {
      const i = f.pop(), x = i % W, y = (i / W) | 0;
      mk[i] = 1;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) {
        if (j < 0 || j >= W * H || vis[j] || !m[j]) continue;
        const jx = j % W, jy = (j / W) | 0;
        if ((jx - sx) ** 2 + (jy - sy) ** 2 > raio2) continue;
        const dr = px[j * 4] - r0, dg = px[j * 4 + 1] - g0, db = px[j * 4 + 2] - b0;
        if (dr * dr + dg * dg + db * db < tol) { vis[j] = 1; f.push(j); }
      }
    }
    fecharBuracos(mk, W, Math.max(0, bx0 - 1), Math.max(0, by0 - 1), Math.min(W - 1, bx1 + 1), Math.min(H - 1, by1 + 1));
  }

  // junta câmeras detectadas + retângulos desenhados numa máscara só (com folga) e o contorno dela
  function montarCams(L) {
    const { W, H, modelo, caixa } = L;
    const base = novoCanvas(W, H), bc = base.getContext('2d');
    if (L.camAuto) {
      const id = bc.createImageData(W, H);
      for (let i = 0; i < W * H; i++) id.data[i * 4 + 3] = L.camAuto[i] ? 255 : 0;
      bc.putImageData(id, 0, 0);
    }
    bc.fillStyle = '#000'; caminhoCams(bc, modelo.cams || [], W, H, modelo.raio ?? 22); bc.fill();
    for (const b of L.camBlocos || []) { bc.beginPath(); bc.roundRect(b.x, b.y, b.w, b.h, Math.min(b.w, b.h) * 0.28); bc.fill(); }
    const folga = (modelo.camFolga ?? 6) * caixa.w / 1000;
    const masc = novoCanvas(W, H), mc = masc.getContext('2d');
    mc.filter = 'blur(0.7px)';
    if (folga > 0.5) for (let k = 0; k < 16; k++) mc.drawImage(base, Math.cos(k * Math.PI / 8) * folga, Math.sin(k * Math.PI / 8) * folga);
    mc.drawImage(base, 0, 0); mc.filter = 'none';
    L.camMasc = masc;
    // contorno (para guia na tela e marcas da impressão)
    const lw = Math.max(2, W / 400);
    const er = novoCanvas(W, H), ec = er.getContext('2d');
    ec.drawImage(masc, 0, 0); ec.globalCompositeOperation = 'destination-in';
    for (let k = 0; k < 8; k++) ec.drawImage(masc, Math.cos(k * Math.PI / 4) * lw, Math.sin(k * Math.PI / 4) * lw);
    const borda = novoCanvas(W, H), oc = borda.getContext('2d');
    oc.drawImage(masc, 0, 0); oc.globalCompositeOperation = 'destination-out'; oc.drawImage(er, 0, 0);
    oc.globalCompositeOperation = 'source-in'; oc.fillStyle = '#d81b7a'; oc.fillRect(0, 0, W, H);
    L.camBorda = borda;
    L.temCam = !!L.camAuto || (modelo.cams || []).length > 0 || (L.camBlocos || []).length > 0;
  }

  // preenche os buracos (valido=0) puxando a luz das bordas para dentro, em pirâmide (push-pull):
  // funciona para buraco de qualquer tamanho e dá uma transição lisa.
  function preencherBuracos(val, valido, w, h) {
    const niveis = [];
    let cw = w, chh = h, v = new Float32Array(w * h), p = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (valido[i]) { v[i] = val[i]; p[i] = 1; }
    niveis.push({ w: cw, h: chh, v, p });
    while (cw > 1 || chh > 1) {
      const nw = Math.max(1, Math.ceil(cw / 2)), nh = Math.max(1, Math.ceil(chh / 2));
      const nv = new Float32Array(nw * nh), np = new Float32Array(nw * nh);
      for (let y = 0; y < chh; y++) for (let x = 0; x < cw; x++) {
        const i = y * cw + x, j = (y >> 1) * nw + (x >> 1);
        nv[j] += v[i]; np[j] += p[i];
      }
      cw = nw; chh = nh; v = nv; p = np; niveis.push({ w: cw, h: chh, v, p });
    }
    // de cima para baixo: onde não há dado, usa o nível mais grosso (interpolado)
    let ant = niveis[niveis.length - 1], cheio = new Float32Array(1);
    cheio[0] = ant.p[0] ? ant.v[0] / ant.p[0] : 128;
    for (let k = niveis.length - 2; k >= 0; k--) {
      const n = niveis[k], f = new Float32Array(n.w * n.h);
      for (let y = 0; y < n.h; y++) for (let x = 0; x < n.w; x++) {
        const i = y * n.w + x;
        const gx = Math.min(ant.w - 1, Math.max(0, (x - 0.5) / 2)), gy = Math.min(ant.h - 1, Math.max(0, (y - 0.5) / 2));
        const x0 = gx | 0, y0 = gy | 0, x1 = Math.min(ant.w - 1, x0 + 1), y1 = Math.min(ant.h - 1, y0 + 1), ax = gx - x0, ay = gy - y0;
        const g = (cheio[y0 * ant.w + x0] * (1 - ax) + cheio[y0 * ant.w + x1] * ax) * (1 - ay) + (cheio[y1 * ant.w + x0] * (1 - ax) + cheio[y1 * ant.w + x1] * ax) * ay;
        const pe = Math.min(1, n.p[i]);
        f[i] = n.p[i] ? (n.v[i] / n.p[i]) * pe + g * (1 - pe) : g;
      }
      ant = n; cheio = f;
    }
    return cheio;
  }

  // "Limpar": apaga da luz só os traços finos do aparelho (logo, letras, "50MP") com um filtro de mediana.
  // Reflexos largos, brilho e curvatura da capinha passam intactos (a mediana preserva o que é largo e suave).
  function suavizarLuz(L, lum, camPx) {
    const { W, H, m, caixa, modelo } = L, N = W * H;
    const forca = (modelo.limpar ?? 70) / 100;
    if (forca <= 0) return;
    // trabalha em meia resolução (rápido) e volta
    const sc = W > 700 ? 0.5 : 1, w2 = Math.round(W * sc), h2 = Math.round(H * sc), N2 = w2 * h2;
    const l2 = new Uint8Array(N2), ok2 = new Uint8Array(N2);
    for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) {
      const i = Math.min(H - 1, Math.round(y / sc)) * W + Math.min(W - 1, Math.round(x / sc));
      l2[y * w2 + x] = lum[i]; ok2[y * w2 + x] = m[i] && !camPx[i * 4 + 3] ? 1 : 0;
    }
    const r = Math.max(2, Math.round(caixa.w * sc * 0.06 * forca));
    // mediana por janela deslizante (histograma), só com os pixels marcados como válidos
    function mediana(valido, reserva) {
      const med = new Uint8Array(N2), hist = new Int32Array(256);
      for (let y = 0; y < h2; y++) {
        hist.fill(0); let cont = 0;
        const y0 = Math.max(0, y - r), y1 = Math.min(h2 - 1, y + r);
        const col = (x, s) => { if (x < 0 || x >= w2) return; for (let yy = y0; yy <= y1; yy++) { const j = yy * w2 + x; if (valido[j]) { hist[l2[j]] += s; cont += s; } } };
        for (let x = -r; x < r; x++) col(x, 1);
        for (let x = 0; x < w2; x++) {
          col(x + r, 1); col(x - r - 1, -1);
          const i = y * w2 + x;
          if (!ok2[i] || !cont) { med[i] = reserva ? reserva[i] : l2[i]; continue; }
          let a = 0, v = 0; const meio = cont / 2;
          for (; v < 256; v++) { a += hist[v]; if (a >= meio) break; }
          med[i] = v;
        }
      }
      return med;
    }
    // 1ª passada: acha o que destoa do entorno (logo, letras) e amplia um pouco a área (pega a borda suave)
    const med1 = mediana(ok2);
    const det = new Uint8Array(N2);
    for (let i = 0; i < N2; i++) det[i] = ok2[i] && Math.abs(l2[i] - med1[i]) > 4 ? 1 : 0;
    const rd = 3, dil = new Uint8Array(N2);
    for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) {
      if (!det[y * w2 + x]) continue;
      for (let yy = Math.max(0, y - rd); yy <= Math.min(h2 - 1, y + rd); yy++)
        for (let xx = Math.max(0, x - rd); xx <= Math.min(w2 - 1, x + rd); xx++) dil[yy * w2 + xx] = 1;
    }
    // 2ª passada: luz do entorno calculada SEM o logo (senão o próprio logo vira referência)
    const semLogo = new Uint8Array(N2);
    for (let i = 0; i < N2; i++) semLogo[i] = ok2[i] && !dil[i] ? 1 : 0;
    const med = preencherBuracos(l2, semLogo, w2, h2);
    // área a trocar, com borda macia
    const dc = novoCanvas(w2, h2), dx = dc.getContext('2d'), did = dx.createImageData(w2, h2);
    for (let i = 0; i < N2; i++) did.data[i * 4 + 3] = dil[i] ? 255 : 0;
    dx.putImageData(did, 0, 0);
    const ds = novoCanvas(w2, h2), dsx = ds.getContext('2d');
    dsx.filter = 'blur(1.5px)'; dsx.drawImage(dc, 0, 0);
    const area = dsx.getImageData(0, 0, w2, h2).data;
    // peso: miolo 1, faixa da borda curva 0 (lá a luz original fica)
    // REGRA PADRÃO (todos os modelos): a luz da foto fica idêntica à original (brilhos do aro, dos botões,
    // do contorno da câmera, reflexos). Só onde há um traço que destoa do entorno (logo, letras) no miolo
    // da capinha é que a luz é trocada pela do entorno — assim o logo do aparelho nunca aparece na arte.
    const faixa = Math.max(3, caixa.w * 0.035);
    const mi = novoCanvas(W, H), mx = mi.getContext('2d');
    mx.filter = `blur(${faixa}px)`; mx.drawImage(L.mascara, 0, 0);
    const md = mx.getImageData(0, 0, W, H).data;
    // perto da câmera também não mexe (é onde ficam os brilhos do contorno elevado)
    const pc = novoCanvas(W, H), pcx = pc.getContext('2d');
    pcx.filter = `blur(${Math.max(3, caixa.w * 0.03)}px)`;
    for (let k = 0; k < 3; k++) pcx.drawImage(L.camMasc, 0, 0);
    const perto = pcx.getImageData(0, 0, W, H).data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (!m[i]) continue;
      let w = Math.min(1, Math.max(0, (md[i * 4 + 3] / 255 - 0.55) / 0.35));
      w *= 1 - Math.min(1, perto[i * 4 + 3] / 60);
      if (w <= 0) continue;
      // mediana em meia resolução, amostrada com interpolação
      const fx = Math.min(w2 - 1.001, x * sc), fy = Math.min(h2 - 1.001, y * sc), ix = fx | 0, iy = fy | 0, ax = fx - ix, ay = fy - iy;
      const j = iy * w2 + ix;
      const bil = a => (a[j] * (1 - ax) + a[j + 1] * ax) * (1 - ay) + (a[j + w2] * (1 - ax) + a[j + w2 + 1] * ax) * ay;
      const s = ((area[j * 4 + 3] * (1 - ax) + area[(j + 1) * 4 + 3] * ax) * (1 - ay) + (area[(j + w2) * 4 + 3] * (1 - ax) + area[(j + w2 + 1) * 4 + 3] * ax) * ay) / 255;
      if (s <= 0) continue; // fora do logo: luz idêntica à foto
      const mv = bil(med);
      lum[i] = lum[i] * (1 - w * s) + mv * w * s;
    }
  }

  // sombra (multiplicar) e brilho (clarear) tirados da própria foto
  function recalcularLuz(L) {
    const { W, H, modelo, m } = L, px = L.dados.data;
    montarCams(L);
    // pixels das câmeras não entram na conta
    const camPx = L.camMasc.getContext('2d').getImageData(0, 0, W, H).data;
    const lum = new Float32Array(W * H);
    const hist = new Uint32Array(256); let total = 0;
    for (let i = 0; i < W * H; i++) {
      const l = 0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2];
      lum[i] = l;
      if (m[i] && !camPx[i * 4 + 3]) { hist[l | 0]++; total++; }
    }
    // referência = tom mais comum do branco da capinha (percentil 60)
    let acc = 0, ref = 230;
    for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= total * 0.6) { ref = Math.max(40, v); break; } }
    suavizarLuz(L, lum, camPx);
    const kS = modelo.sombra ?? 0.85, kB = modelo.brilho ?? 0.7;
    const sombra = novoCanvas(W, H), luz = novoCanvas(W, H);
    const sd = sombra.getContext('2d').createImageData(W, H), ld = luz.getContext('2d').createImageData(W, H);
    for (let i = 0; i < W * H; i++) {
      const l = lum[i];
      const s = 255 * (1 - kS * (1 - Math.min(1, l / ref)));
      sd.data[i * 4] = sd.data[i * 4 + 1] = sd.data[i * 4 + 2] = s; sd.data[i * 4 + 3] = 255;
      const b = Math.max(0, Math.min(1, (l - ref) / Math.max(8, 255 - ref))) * kB;
      ld.data[i * 4] = ld.data[i * 4 + 1] = ld.data[i * 4 + 2] = 255; ld.data[i * 4 + 3] = b * 255;
    }
    sombra.getContext('2d').putImageData(sd, 0, 0);
    luz.getContext('2d').putImageData(ld, 0, 0);
    L.sombra = sombra; L.luz = luz; L.ref = ref;
  }

  // ---------- composição ----------
  function desenharArte(ctx, arte, tf) {
    ctx.save();
    ctx.translate(tf.x, tf.y);
    ctx.rotate(tf.rot);
    ctx.scale(tf.s * (tf.flip ? -1 : 1), tf.s);
    const w = arte.naturalWidth || arte.width, h = arte.naturalHeight || arte.height;
    ctx.drawImage(arte, -w / 2, -h / 2);
    ctx.restore();
  }

  // ---------- textos ----------
  const ALT_LINHA = 1.15;
  function fonteCss(t) { return `${t.peso || 400} ${t.tam}px "${t.fonte}"`; }
  let ctxMedida;
  function medirTexto(t) {
    ctxMedida = ctxMedida || novoCanvas(4, 4).getContext('2d');
    ctxMedida.font = fonteCss(t);
    if ('letterSpacing' in ctxMedida) ctxMedida.letterSpacing = (t.esp || 0) * t.tam / 100 + 'px';
    const linhas = (t.txt || ' ').split('\n');
    const w = Math.max(...linhas.map(l => ctxMedida.measureText(l).width), t.tam * 0.3);
    const borda = (t.contorno || 0) * t.tam / 100;
    return { w: w + borda * 2, h: linhas.length * t.tam * ALT_LINHA + borda * 2, linhas };
  }
  function desenharTexto(ctx, t) {
    const { linhas } = medirTexto(t);
    ctx.save();
    ctx.translate(t.x, t.y); ctx.rotate(t.rot || 0);
    ctx.font = fonteCss(t);
    if ('letterSpacing' in ctx) ctx.letterSpacing = (t.esp || 0) * t.tam / 100 + 'px';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const lh = t.tam * ALT_LINHA, y0 = -(linhas.length - 1) * lh / 2;
    const borda = (t.contorno || 0) * t.tam / 100;
    const sombra = () => { ctx.shadowColor = 'rgba(0,0,0,.38)'; ctx.shadowBlur = t.tam * 0.12; ctx.shadowOffsetY = t.tam * 0.05; };
    const semSombra = () => { ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; };
    if (borda > 0) {
      ctx.lineJoin = 'round'; ctx.lineWidth = borda * 2; ctx.strokeStyle = t.corContorno || '#fff';
      if (t.sombra) sombra();
      linhas.forEach((l, i) => ctx.strokeText(l, 0, y0 + i * lh));
      semSombra();
    } else if (t.sombra) sombra();
    ctx.fillStyle = t.cor || '#000';
    linhas.forEach((l, i) => ctx.fillText(l, 0, y0 + i * lh));
    ctx.restore();
  }
  // ponto (em px da foto base) cai dentro do texto?
  function acertaTexto(t, x, y) {
    const { w, h } = medirTexto(t), r = -(t.rot || 0);
    const dx = x - t.x, dy = y - t.y;
    const lx = dx * Math.cos(r) - dy * Math.sin(r), ly = dx * Math.sin(r) + dy * Math.cos(r);
    return Math.abs(lx) <= w / 2 + t.tam * 0.15 && Math.abs(ly) <= h / 2 + t.tam * 0.1;
  }

  // fundo + foto + textos, no sistema de coordenadas da foto base
  function desenharConteudo(ctx, L, c) {
    if (c.fundo) {
      const k = L.caixa;
      if (c.fundo.startsWith('g:')) { // degradê "g:#cor1,#cor2" de cima para baixo
        const [a, b] = c.fundo.slice(2).split(',');
        const g = ctx.createLinearGradient(k.x, k.y, k.x + k.w * 0.35, k.y + k.h);
        g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g;
      } else ctx.fillStyle = c.fundo;
      ctx.fillRect(k.x - 50, k.y - 50, k.w + 100, k.h + 100);
    }
    if (c.arte) desenharArte(ctx, c.arte, c.tf);
    for (const t of c.textos || []) if (t.txt) desenharTexto(ctx, t);
  }
  const temConteudo = c => c && (c.arte || c.fundo || (c.textos || []).some(t => t.txt));

  // compõe no canvas de saída (mesmo tamanho da foto base)
  function compor(L, saida, c, guias) {
    const { W, H, modelo } = L;
    if (saida.width !== W) saida.width = W;
    if (saida.height !== H) saida.height = H;
    const ctx = saida.getContext('2d');
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(L.base, 0, 0);
    if (temConteudo(c)) {
      const a = L.tmpA.getContext('2d'), b = L.tmpB.getContext('2d');
      a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, W, H);
      desenharConteudo(a, L, c);
      a.globalCompositeOperation = 'destination-in'; a.drawImage(L.mascara, 0, 0);
      a.globalCompositeOperation = 'destination-out'; a.drawImage(L.camMasc, 0, 0);
      b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, W, H); b.drawImage(L.tmpA, 0, 0);
      a.globalCompositeOperation = 'multiply'; a.drawImage(L.sombra, 0, 0);
      a.globalCompositeOperation = 'destination-in'; a.drawImage(L.tmpB, 0, 0);
      a.globalCompositeOperation = 'source-atop'; a.drawImage(L.luz, 0, 0);
      a.globalCompositeOperation = 'source-over';
      ctx.drawImage(L.tmpA, 0, 0);
    }
    const lw = Math.max(2, W / 400);
    if (guias && L.temCam) ctx.drawImage(L.camBorda, 0, 0);
    // texto selecionado e guia de centro (só na tela, nunca no arquivo)
    const sel = c && c.sel && (c.textos || []).find(t => t.id === c.sel);
    if (sel) {
      const { w, h } = medirTexto(sel);
      ctx.save(); ctx.translate(sel.x, sel.y); ctx.rotate(sel.rot || 0);
      ctx.lineWidth = lw; ctx.setLineDash([lw * 3, lw * 2]); ctx.strokeStyle = '#3a7bff';
      ctx.strokeRect(-w / 2 - sel.tam * 0.1, -h / 2 - sel.tam * 0.05, w + sel.tam * 0.2, h + sel.tam * 0.1);
      ctx.restore();
    }
    // guias de centro: cruz fraca enquanto arrasta a foto; linha azul forte quando está centralizado (e grudou)
    if (c && (c.cruz || c.guiaCentro || c.guiaMeio)) {
      const k = L.caixa;
      const linha = (forte, x0, y0, x1, y1) => {
        ctx.save(); ctx.lineWidth = forte ? lw * 1.2 : lw * 0.8;
        ctx.strokeStyle = forte ? '#3a7bff' : 'rgba(255,255,255,.75)';
        if (!forte) { ctx.setLineDash([lw * 4, lw * 3]); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 3; }
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore();
      };
      if (c.cruz || c.guiaCentro) linha(!!c.guiaCentro, k.cx, k.y, k.cx, k.y + k.h);
      if (c.cruz || c.guiaMeio) linha(!!c.guiaMeio, k.x, k.cy, k.x + k.w, k.cy);
      if (c.guiaCentro && c.guiaMeio) { // centro exato: marquinha no meio
        ctx.save(); ctx.fillStyle = '#3a7bff'; ctx.beginPath(); ctx.arc(k.cx, k.cy, lw * 4, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
    }
  }

  // escala para a arte cobrir a capinha inteira
  function escalaCobrir(L, arte, rot) {
    const w = arte.naturalWidth || arte.width, h = arte.naturalHeight || arte.height;
    const c = Math.abs(Math.cos(rot)), s = Math.abs(Math.sin(rot));
    const bw = w * c + h * s, bh = w * s + h * c;
    // 7% a mais para a arte passar da borda e cobrir a sangria da impressão
    return Math.max(L.caixa.w / bw, L.caixa.h / bh) * 1.07;
  }

  // dpi efetivo da foto do cliente no tamanho real impresso
  function dpiEfetivo(L, tf) {
    const mmPorPx = L.modelo.w / L.caixa.w;
    return 25.4 / (tf.s * mmPorPx);
  }

  // ---------- arquivo de impressão ----------
  function impressao(L, conteudo, op) {
    const { modelo, caixa } = L;
    const dpmm = DPI / 25.4, sg = op.sangria || 0;
    const Pw = Math.round((modelo.w + 2 * sg) * dpmm), Ph = Math.round((modelo.h + 2 * sg) * dpmm);
    const c = novoCanvas(Pw, Ph), ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, Pw, Ph);
    const k = (modelo.w * dpmm) / caixa.w;
    ctx.save();
    if (op.espelhar) { ctx.translate(Pw, 0); ctx.scale(-1, 1); }
    ctx.translate(Pw / 2, Ph / 2); ctx.scale(k, k); ctx.translate(-caixa.cx, -caixa.cy);
    ctx.imageSmoothingQuality = 'high';
    desenharConteudo(ctx, L, conteudo);
    if (op.marcas) {
      ctx.lineWidth = 2 / k; ctx.strokeStyle = '#d81b7a';
      ctx.strokeRect(caixa.x, caixa.y, caixa.w, caixa.h);
      ctx.drawImage(L.camBorda, 0, 0);
    }
    ctx.restore();
    return c;
  }

  // ---------- PNG com 300 dpi gravado no arquivo ----------
  const tabelaCRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc(bytes) { let c = 0xffffffff; for (const b of bytes) c = tabelaCRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  async function pngComDpi(canvas, dpi) {
    const blob = await new Promise(ok => canvas.toBlob(ok, 'image/png'));
    const buf = new Uint8Array(await blob.arrayBuffer());
    const ppm = Math.round(dpi / 0.0254);
    const ch = new Uint8Array(21), dv = new DataView(ch.buffer);
    dv.setUint32(0, 9); ch.set([112, 72, 89, 115], 4); // pHYs
    dv.setUint32(8, ppm); dv.setUint32(12, ppm); ch[16] = 1;
    dv.setUint32(17, crc(ch.subarray(4, 17)));
    const fimIHDR = 8 + 25;
    const out = new Uint8Array(buf.length + 21);
    out.set(buf.subarray(0, fimIHDR), 0); out.set(ch, fimIHDR); out.set(buf.subarray(fimIHDR), fimIHDR + 21);
    return new Blob([out], { type: 'image/png' });
  }

  // máscara de câmera <-> PNG (para guardar o recorte aprovado no modelo)
  // tudo o que é câmera (detectado + bloco forçado) numa máscara só, para congelar ao salvar
  function mascaraCongelada(L) {
    const { W, H } = L, c = novoCanvas(W, H), x = c.getContext('2d'), id = x.createImageData(W, H);
    if (L.camAuto) for (let i = 0; i < W * H; i++) id.data[i * 4 + 3] = L.camAuto[i] ? 255 : 0;
    x.putImageData(id, 0, 0);
    x.fillStyle = '#000';
    for (const b of L.camBlocos || []) { x.beginPath(); x.roundRect(b.x, b.y, b.w, b.h, Math.min(b.w, b.h) * 0.28); x.fill(); }
    const d = x.getImageData(0, 0, W, H).data, mk = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) mk[i] = d[i * 4 + 3] > 127 ? 1 : 0;
    return mk;
  }
  function mascaraParaBlob(mk, W, H) {
    const c = novoCanvas(W, H), x = c.getContext('2d'), id = x.createImageData(W, H);
    for (let i = 0; i < W * H; i++) id.data[i * 4 + 3] = mk[i] ? 255 : 0;
    x.putImageData(id, 0, 0);
    return new Promise(ok => c.toBlob(ok, 'image/png'));
  }
  async function lerMascara(blob, W, H) {
    const img = await carregarImagem(blob), c = novoCanvas(W, H), x = c.getContext('2d');
    x.drawImage(img, 0, 0, W, H);
    const d = x.getImageData(0, 0, W, H).data, mk = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) mk[i] = d[i * 4 + 3] > 127 ? 1 : 0;
    return mk;
  }

  return { mascaraCongelada, mascaraParaBlob, medirTexto, acertaTexto, temConteudo, preparar, recalcularMascara, detectarCams, recalcularLuz, compor, escalaCobrir, dpiEfetivo, impressao, pngComDpi, carregarImagem, caminhoCams, novoCanvas, DPI };
})();
