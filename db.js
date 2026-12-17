// Guarda os modelos e os rascunhos (mockup em andamento) no IndexedDB do navegador (imagens como Blob).
// Rascunhos ficam num banco separado: assim nenhum banco precisa trocar de versão (troca de versão trava
// enquanto houver outra aba aberta com a versão antiga do app).
const DB = (() => {
  const conexoes = {};
  function abrir(nome, loja) {
    if (conexoes[nome]) return conexoes[nome];
    conexoes[nome] = new Promise((ok, erro) => {
      const r = indexedDB.open(nome); // sem número: abre a versão que existir (cria na 1ª vez)
      r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(loja)) r.result.createObjectStore(loja, { keyPath: 'id' }); };
      r.onsuccess = () => { const db = r.result; db.onversionchange = () => { db.close(); delete conexoes[nome]; }; ok(db); };
      r.onerror = () => { delete conexoes[nome]; erro(r.error); };
    });
    return conexoes[nome];
  }
  async function tx(nome, loja, modo, fn) {
    const db = await abrir(nome, loja);
    return new Promise((ok, erro) => {
      const t = db.transaction(loja, modo);
      const req = fn(t.objectStore(loja));
      t.oncomplete = () => ok(req && req.result);
      t.onerror = () => erro(t.error);
    });
  }
  const M = (modo, fn) => tx('estudio-mockup', 'modelos', modo, fn);
  const R = (modo, fn) => tx('estudio-rascunhos', 'rascunhos', modo, fn);
  return {
    todos: () => M('readonly', s => s.getAll()),
    salvar: m => M('readwrite', s => s.put(m)),
    apagar: id => M('readwrite', s => s.delete(id)),
    rascunho: id => R('readonly', s => s.get(id)),
    guardarRascunho: r => R('readwrite', s => s.put(r)),
    apagarRascunho: id => R('readwrite', s => s.delete(id)),
    rascunhos: () => R('readonly', s => s.getAll()),
  };
})();
