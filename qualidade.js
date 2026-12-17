// Checagem da foto do cliente antes de produzir: tremida/desfocada, escura, clara demais ou sem contraste.
// Borrão: medida de Crete (compara a foto com ela mesma borrada; foto já borrada quase não muda).
// Olha só os trechos mais nítidos da foto, para retrato com fundo desfocado não ser acusado à toa.
// Calibrado: nítida 0,17–0,31 · levemente borrada ~0,35 · borrada 0,58+.
const Qualidade = (() => {
  const cache = new WeakMap();
  const LADO = 1200, T = 48, R = 4;

  function analisar(img) {
    if (!img) return null;
    if (cache.has(img)) return cache.get(img);
    const w0 = img.naturalWidth || img.width, h0 = img.naturalHeight || img.height;
    const e = Math.min(1, LADO / Math.max(w0, h0)), w = Math.max(1, Math.round(w0 * e)), h = Math.max(1, Math.round(h0 * e));
    const c = Motor.novoCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(img, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data, g = new Float32Array(w * h), hist = new Uint32Array(256);
    let soma = 0, n = 0;
    for (let i = 0; i < w * h; i++) {
      if (d[i * 4 + 3] < 128) continue; // parte transparente (recorte) não conta
      const v = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
      g[i] = v; hist[v | 0]++; soma += v; n++;
    }
    for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] < 128) g[i] = NaN;
    const tx = Math.floor((w - 1) / T), ty = Math.floor((h - 1) / T), nt = tx * ty;
    const sF = [new Float64Array(nt), new Float64Array(nt)], sV = [new Float64Array(nt), new Float64Array(nt)];
    const gb = new Float32Array(w * h), lo = new Float32Array(nt).fill(255), hi = new Float32Array(nt);
    // contraste de cada trecho (o borrão não apaga o contraste, só a nitidez das bordas)
    for (let y = 1; y < ty * T + 1 && y < h; y++) for (let xx = 1; xx < tx * T + 1 && xx < w; xx++) {
      const v = g[y * w + xx]; if (!(v >= 0)) continue;
      const t = Math.floor((y - 1) / T) * tx + Math.floor((xx - 1) / T); if (v < lo[t]) lo[t] = v; if (v > hi[t]) hi[t] = v;
    }
    [[1, 0], [0, 1]].forEach(([dx, dy], eixo) => {
      // média móvel de 9 pixels ao longo do eixo
      if (dx) for (let y = 0; y < h; y++) { const o = y * w; for (let xx = 0; xx < w; xx++) { let s = 0, k = 0; for (let j = Math.max(0, xx - R); j <= Math.min(w - 1, xx + R); j++) { s += g[o + j]; k++; } gb[o + xx] = s / k; } }
      else for (let xx = 0; xx < w; xx++) for (let y = 0; y < h; y++) { let s = 0, k = 0; for (let j = Math.max(0, y - R); j <= Math.min(h - 1, y + R); j++) { s += g[j * w + xx]; k++; } gb[y * w + xx] = s / k; }
      for (let y = 1; y < ty * T + 1 && y < h; y++) for (let xx = 1; xx < tx * T + 1 && xx < w; xx++) {
        const i = y * w + xx, ant = i - (dy * w + dx);
        const DF = Math.abs(g[i] - g[ant]), DB = Math.abs(gb[i] - gb[ant]);
        if (!(DF >= 0) || !(DB >= 0)) continue; // NaN: transparente
        const t = Math.floor((y - 1) / T) * tx + Math.floor((xx - 1) / T);
        sF[eixo][t] += DF; sV[eixo][t] += Math.max(0, DF - DB);
      }
    });
    const vals = [];
    for (let t = 0; t < nt; t++) {
      if (hi[t] - lo[t] < 60 || !sF[0][t] || !sF[1][t]) continue; // trecho liso (céu, parede): não dá para julgar
      vals.push(Math.max((sF[0][t] - sV[0][t]) / sF[0][t], (sF[1][t] - sV[1][t]) / sF[1][t]));
    }
    vals.sort((a, b) => a - b);
    const borrao = vals.length >= 3 ? vals[Math.floor(vals.length * 0.1)] : null;
    const pct = p => { let acc = 0; for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= n * p) return v; } return 255; };
    const r = { borrao, trechos: vals.length, media: n ? soma / n : 128, p5: pct(0.05), p95: pct(0.95) };
    cache.set(img, r);
    return r;
  }

  // lista de problemas para mostrar (com o conserto de um clique quando existe)
  function problemas(img) {
    const a = analisar(img); if (!a) return [];
    const p = [];
    if (a.borrao != null && a.borrao >= 0.5) p.push({ id: 'borrada', grave: true, txt: 'Foto tremida ou desfocada: vai sair borrada. Melhor pedir outra ao cliente.' });
    else if (a.borrao != null && a.borrao >= 0.38) p.push({ id: 'borrada', grave: false, txt: 'Foto um pouco desfocada.' });
    if (a.media < 60) p.push({ id: 'luz', grave: a.media < 40, txt: 'Foto escura: impressa fica ainda mais escura.' });
    else if (a.media > 205 && a.p5 > 120) p.push({ id: 'luz', grave: false, txt: 'Foto clara demais (estourada).' });
    else if (a.p95 - a.p5 < 90) p.push({ id: 'luz', grave: false, txt: 'Foto sem contraste (apagada).' });
    return p;
  }
  return { analisar, problemas };
})();
