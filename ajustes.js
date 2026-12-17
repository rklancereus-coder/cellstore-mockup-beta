// Ajustes da foto do cliente (brilho, contraste, saturação, temperatura, nitidez, vinheta e filtros prontos).
// Rodam com os filtros do próprio navegador (placa de vídeo): instantâneos, sem baixar nada.
// O resultado vale para a tela, a prévia e o arquivo de impressão (é aplicado na arte antes de compor).
const Ajustes = (() => {
  const PADRAO = { brilho: 100, contraste: 100, saturacao: 100, temperatura: 0, nitidez: 0, vinheta: 0, filtro: 'nenhum' };
  const FILTROS = {
    nenhum: ['Nenhum', ''],
    vivido: ['Vívido', 'saturate(1.35) contrast(1.08)'],
    pb: ['Preto e branco', 'grayscale(1) contrast(1.05)'],
    sepia: ['Sépia', 'sepia(0.85)'],
    vintage: ['Vintage', 'sepia(0.35) saturate(0.85) contrast(0.92) brightness(1.05)'],
  };
  let cache = { chave: null, fonte: null, canvas: null };

  const novo = () => ({ ...PADRAO });
  const ativo = a => a && Object.keys(PADRAO).some(k => a[k] !== PADRAO[k]);
  const chaveDe = a => JSON.stringify(a);

  // aplica na arte (imagem ou canvas, com ou sem transparência do recorte)
  function aplicar(fonte, a, rapido) {
    if (!fonte || !ativo(a)) return fonte;
    const chave = chaveDe(a) + (rapido ? 'r' : '');
    if (cache.fonte === fonte && cache.chave === chave) return cache.canvas;
    const w = fonte.naturalWidth || fonte.width, h = fonte.naturalHeight || fonte.height;
    const c = Motor.novoCanvas(w, h), x = c.getContext('2d');
    const f = [`brightness(${a.brilho / 100})`, `contrast(${a.contraste / 100})`, `saturate(${a.saturacao / 100})`, FILTROS[a.filtro] ? FILTROS[a.filtro][1] : ''].join(' ');
    x.filter = f; x.drawImage(fonte, 0, 0); x.filter = 'none';
    // temperatura: tinge de laranja (quente) ou azul (frio), só onde há foto
    if (a.temperatura) {
      const t = Math.abs(a.temperatura) / 100;
      x.globalCompositeOperation = 'soft-light';
      x.fillStyle = a.temperatura > 0 ? `rgba(255,140,40,${t * 0.9})` : `rgba(40,120,255,${t * 0.9})`;
      x.fillRect(0, 0, w, h);
      x.globalCompositeOperation = 'destination-in'; x.drawImage(fonte, 0, 0);
      x.globalCompositeOperation = 'source-over';
    }
    // nitidez (máscara de nitidez): original + força × (original − borrado). Mais pesada: pulada enquanto arrasta.
    if (a.nitidez && !rapido) nitidez(c, a.nitidez / 100);
    // vinheta: escurece as bordas da foto
    if (a.vinheta) {
      const g = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.hypot(w, h) / 2);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a.vinheta / 100 * 0.75})`);
      x.globalCompositeOperation = 'source-atop'; x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.globalCompositeOperation = 'source-over';
    }
    cache = { chave, fonte, canvas: c };
    return c;
  }

  function nitidez(c, forca) {
    const w = c.width, h = c.height, x = c.getContext('2d');
    const b = Motor.novoCanvas(w, h), bx = b.getContext('2d');
    bx.filter = `blur(${Math.max(1, Math.round(Math.max(w, h) / 900))}px)`; bx.drawImage(c, 0, 0);
    const o = x.getImageData(0, 0, w, h), d = o.data, bd = bx.getImageData(0, 0, w, h).data, k = forca * 1.6;
    for (let i = 0; i < d.length; i += 4) {
      d[i] = d[i] + k * (d[i] - bd[i]); d[i + 1] = d[i + 1] + k * (d[i + 1] - bd[i + 1]); d[i + 2] = d[i + 2] + k * (d[i + 2] - bd[i + 2]);
    }
    x.putImageData(o, 0, 0);
  }

  // "Automático": estica o histograma (1%–99%) e centraliza o brilho, a partir de uma miniatura
  function automatico(fonte) {
    const w = fonte.naturalWidth || fonte.width, h = fonte.naturalHeight || fonte.height, e = Math.min(1, 256 / Math.max(w, h));
    const c = Motor.novoCanvas(Math.max(1, Math.round(w * e)), Math.max(1, Math.round(h * e))), x = c.getContext('2d');
    x.drawImage(fonte, 0, 0, c.width, c.height);
    const d = x.getImageData(0, 0, c.width, c.height).data, hist = new Uint32Array(256); let n = 0, soma = 0;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 128) continue; const l = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) | 0; hist[l]++; n++; soma += l; }
    if (!n) return novo();
    let a = 0, lo = 0, hi = 255;
    for (let v = 0; v < 256; v++) { a += hist[v]; if (a >= n * 0.01) { lo = v; break; } }
    a = 0; for (let v = 255; v >= 0; v--) { a += hist[v]; if (a >= n * 0.01) { hi = v; break; } }
    const contraste = Math.round(Math.min(160, Math.max(100, 255 / Math.max(40, hi - lo) * 100)));
    const media = soma / n, brilho = Math.round(Math.min(140, Math.max(80, 100 * (128 / Math.max(30, media)) ** 0.5)));
    return { ...PADRAO, brilho, contraste, saturacao: 110 };
  }

  return { PADRAO, FILTROS, novo, ativo, aplicar, automatico };
})();
