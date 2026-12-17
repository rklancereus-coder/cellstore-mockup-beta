// "Melhorar resolução": amplia a foto 4× com IA, no próprio navegador (sem servidor, sem custo).
// Modelo Swin2SR real-world (Apache 2.0), feito para fotos reais com compressão/desfoque (ex.: WhatsApp).
// Processa em pedaços (blocos) para não estourar a memória e para mostrar o progresso.
import { pipeline, env, RawImage } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2';

env.allowLocalModels = false;
const MODELO = 'Xenova/swin2SR-realworld-sr-x4-64-bsrgan-psnr';
const ESC = 4, BLOCO = 128, BORDA = 12;
let sr = null, modo = '';

function progresso(p) {
  if (p.status === 'progress' && p.total) {
    progresso.arq[p.file] = [p.loaded, p.total];
    let l = 0, t = 0; for (const [a, b] of Object.values(progresso.arq)) { l += a; t += b; }
    postMessage({ tipo: 'baixando', pct: Math.round(l / t * 100), mb: Math.round(t / 1e6) });
  }
}
progresso.arq = {};

async function carregar(semGpu) {
  if (sr) return;
  const gpu = !semGpu && self.navigator && navigator.gpu && await navigator.gpu.requestAdapter().catch(() => null);
  if (gpu) {
    try { sr = await pipeline('image-to-image', MODELO, { device: 'webgpu', dtype: 'fp32', progress_callback: progresso }); modo = 'placa de vídeo'; return; }
    catch (e) { console.warn('webgpu falhou, usando processador', e); }
  }
  sr = await pipeline('image-to-image', MODELO, { device: 'wasm', dtype: 'fp32', progress_callback: progresso });
  modo = 'processador';
}

async function ampliarBloco(rgba, w, h) {
  const img = new RawImage(rgba, w, h, 4).rgb();
  const r = await sr(img);
  const o = Array.isArray(r) ? r[0] : r;
  return o; // RawImage RGB (w*4 × h*4)
}

onmessage = async e => {
  const { rgba, w, h, semGpu } = e.data;
  try {
    postMessage({ tipo: 'etapa', txt: 'Preparando…' });
    await carregar(semGpu);
    const W = w * ESC, H = h * ESC, saida = new Uint8ClampedArray(W * H * 4);
    const passo = BLOCO - 2 * BORDA;
    const nx = Math.ceil(w / passo), ny = Math.ceil(h / passo), total = nx * ny;
    let feito = 0, t0 = performance.now();
    for (let by = 0; by < ny; by++) for (let bx = 0; bx < nx; bx++) {
      // bloco com uma margem em volta (evita emenda); só o miolo vai para a saída
      const x0 = bx * passo, y0 = by * passo;
      const sx = Math.max(0, x0 - BORDA), sy = Math.max(0, y0 - BORDA);
      const ex = Math.min(w, x0 + passo + BORDA), ey = Math.min(h, y0 + passo + BORDA);
      const bw = ex - sx, bh = ey - sy, pedaco = new Uint8ClampedArray(bw * bh * 4);
      for (let y = 0; y < bh; y++) pedaco.set(rgba.subarray(((sy + y) * w + sx) * 4, ((sy + y) * w + sx + bw) * 4), y * bw * 4);
      const o = await ampliarBloco(pedaco, bw, bh), c = o.channels;
      const mx0 = (x0 - sx) * ESC, my0 = (y0 - sy) * ESC;
      const mw = Math.min(passo, w - x0) * ESC, mh = Math.min(passo, h - y0) * ESC;
      for (let y = 0; y < mh; y++) {
        const oy = my0 + y; if (oy >= o.height) break;
        for (let x = 0; x < mw; x++) {
          const ox = mx0 + x; if (ox >= o.width) break;
          const i = (oy * o.width + ox) * c, j = ((y0 * ESC + y) * W + x0 * ESC + x) * 4;
          saida[j] = o.data[i]; saida[j + 1] = o.data[i + 1]; saida[j + 2] = o.data[i + 2]; saida[j + 3] = 255;
        }
      }
      feito++;
      const seg = (performance.now() - t0) / 1000, falta = Math.round(seg / feito * (total - feito));
      postMessage({ tipo: 'bloco', pct: Math.round(feito / total * 100), falta, modo });
    }
    postMessage({ tipo: 'pronto', rgba: saida, w: W, h: H, ms: Math.round(performance.now() - t0), modo }, [saida.buffer]);
  } catch (err) {
    if (modo === 'placa de vídeo') { sr = null; postMessage({ tipo: 'semGpu' }); }
    postMessage({ tipo: 'erro', txt: String(err && err.message || err) });
  }
};
