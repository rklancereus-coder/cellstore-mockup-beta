// Remove o fundo da foto no próprio navegador (sem servidor, sem custo).
// Modelo BiRefNet lite (licença MIT): pessoas, pets e objetos. Baixa ~115 MB na 1ª vez e fica guardado no navegador.
import { pipeline, env, RawImage } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2';

env.allowLocalModels = false;
// ordem de tentativa: placa de vídeo → processador com o mesmo arquivo → processador com o arquivo completo
// placa de vídeo: BiRefNet lite 1024 px (melhor borda). Processador: BiRefNet lite 512 px (o de 1024 estoura a memória).
const MODOS = [
  { device: 'webgpu', dtype: 'fp16', nome: 'placa de vídeo', modelo: 'onnx-community/BiRefNet_lite-ONNX' },
  { device: 'wasm', dtype: 'fp16', nome: 'processador', modelo: 'studioludens/birefnet-lite-512' },
];
let seg = null, atual = -1;

function progresso(p) {
  if (p.status === 'progress' && p.total) {
    progresso.arq[p.file] = [p.loaded, p.total];
    let l = 0, t = 0; for (const [a, b] of Object.values(progresso.arq)) { l += a; t += b; }
    postMessage({ tipo: 'progresso', pct: Math.round(l / t * 100), mb: Math.round(t / 1e6) });
  }
}
progresso.arq = {};

async function carregar(i) {
  if (seg && atual === i) return;
  if (seg) { try { await seg.dispose(); } catch { } seg = null; }
  const m = MODOS[i];
  progresso.arq = {};
  seg = await pipeline('background-removal', m.modelo, { device: m.device, dtype: m.dtype, progress_callback: progresso });
  atual = i;
}

onmessage = async e => {
  const img = await RawImage.fromBlob(e.data.blob);
  let i = Math.max(atual, 0);
  if (i === 0 && (e.data.semGpu || !(self.navigator && navigator.gpu && await navigator.gpu.requestAdapter().catch(() => null)))) i = 1;
  let ultimoErro;
  for (; i < MODOS.length; i++) {
    try {
      postMessage({ tipo: 'etapa', txt: 'Preparando o recorte…' });
      await carregar(i);
      postMessage({ tipo: 'etapa', txt: `Recortando (${MODOS[i].nome})…` });
      const t0 = performance.now();
      const saida = await seg(img);
      const r = Array.isArray(saida) ? saida[0] : saida;
      const n = r.width * r.height, alfa = new Uint8ClampedArray(n);
      if (r.channels === 4) for (let k = 0; k < n; k++) alfa[k] = r.data[k * 4 + 3];
      else if (r.channels === 1) alfa.set(r.data.subarray(0, n));
      else throw new Error('formato inesperado do recorte');
      postMessage({ tipo: 'pronto', w: r.width, h: r.height, alfa, ms: Math.round(performance.now() - t0), modo: MODOS[i].device }, [alfa.buffer]);
      return;
    } catch (err) {
      ultimoErro = err;
      console.warn(`recorte falhou em ${MODOS[i].device}/${MODOS[i].dtype}`, err);
      if (MODOS[i].device === 'webgpu') postMessage({ tipo: 'semGpu' });
      if (seg) { try { await seg.dispose(); } catch { } seg = null; atual = -1; }
    }
  }
  postMessage({ tipo: 'erro', txt: String(ultimoErro && ultimoErro.message || ultimoErro) });
};
