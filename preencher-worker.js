// "Preencher com IA" grátis: completa as partes da capinha que a foto não cobre, no próprio navegador.
// Modelo LaMa (OpenCV Zoo, licença Apache 2.0), entrada fixa 512×512. Baixa ~93 MB na 1ª vez e fica guardado.
import * as ort from 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/ort.wasm.bundle.min.mjs';

ort.env.wasm.wasmPaths = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/';
ort.env.wasm.numThreads = Math.min(4, navigator.hardwareConcurrency || 2);
const URL_MODELO = 'https://huggingface.co/opencv/inpainting_lama/resolve/main/inpainting_lama_2025jan.onnx';
const LADO = 512;
let sessao = null;

async function baixarModelo() {
  const cache = await caches.open('mockup-modelos');
  let r = await cache.match(URL_MODELO);
  if (!r) {
    const resp = await fetch(URL_MODELO);
    if (!resp.ok) throw new Error('não consegui baixar o modelo (' + resp.status + ')');
    const total = +resp.headers.get('content-length') || 93e6;
    const leitor = resp.body.getReader(), partes = []; let lido = 0, ultimo = -1;
    for (;;) {
      const { done, value } = await leitor.read(); if (done) break;
      partes.push(value); lido += value.length;
      const pct = Math.round(lido / total * 100);
      if (pct !== ultimo) { ultimo = pct; postMessage({ tipo: 'progresso', pct, mb: Math.round(total / 1e6) }); }
    }
    const blob = new Blob(partes);
    await cache.put(URL_MODELO, new Response(blob));
    return new Uint8Array(await blob.arrayBuffer());
  }
  return new Uint8Array(await r.arrayBuffer());
}

onmessage = async e => {
  try {
    if (!sessao) {
      postMessage({ tipo: 'etapa', txt: 'Preparando o preenchimento…' });
      sessao = await ort.InferenceSession.create(await baixarModelo(), { executionProviders: ['wasm'] });
    }
    postMessage({ tipo: 'etapa', txt: 'Preenchendo com IA…' });
    const { rgba, mascara } = e.data; // 512×512: RGBA da imagem e máscara (255 = preencher)
    const N = LADO * LADO, img = new Float32Array(3 * N), msk = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const buraco = mascara[i] > 127;
      msk[i] = buraco ? 1 : 0;
      for (let c = 0; c < 3; c++) img[c * N + i] = buraco ? 0 : rgba[i * 4 + c] / 255;
    }
    const t0 = performance.now();
    const nomes = sessao.inputNames;
    const entradas = {
      [nomes.find(n => /image/i.test(n)) || nomes[0]]: new ort.Tensor('float32', img, [1, 3, LADO, LADO]),
      [nomes.find(n => /mask/i.test(n)) || nomes[1]]: new ort.Tensor('float32', msk, [1, 1, LADO, LADO]),
    };
    const saida = (await sessao.run(entradas))[sessao.outputNames[0]];
    const d = saida.data, out = new Uint8ClampedArray(N * 4);
    // saída 0..255 (algumas versões devolvem 0..1). Confere a imagem INTEIRA, nos 3 canais:
    // olhar só o vermelho do topo errava em artes escuras/azuis (sem vermelho) e estourava para o branco.
    let max = 0; for (let i = 0; i < d.length; i++) if (d[i] > max) max = d[i];
    const k = max <= 1.5 ? 255 : 1;
    for (let i = 0; i < N; i++) { for (let c = 0; c < 3; c++) out[i * 4 + c] = d[c * N + i] * k; out[i * 4 + 3] = 255; }
    postMessage({ tipo: 'pronto', rgba: out, ms: Math.round(performance.now() - t0) }, [out.buffer]);
  } catch (err) {
    postMessage({ tipo: 'erro', txt: String(err && err.message || err) });
  }
};
