/* Armazenamento local (IndexedDB) e sincronização opcional com Supabase.
   Cada dado é uma chave com updatedAt. Conflitos: vence a edição mais recente (por chave).
   Nada se perde offline: o que muda fica marcado como pendente e sobe quando a conexão volta. */
(() => {
const S = {};
let dbp = null;
const open = () => dbp || (dbp = new Promise((res, rej) => {
  const r = indexedDB.open('estante', 1);
  r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('kv', {keyPath: 'key'}); d.createObjectStore('blobs'); };
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
}));
const tx = (store, mode, fn) => open().then(d => new Promise((res, rej) => {
  const t = d.transaction(store, mode), s = t.objectStore(store); let out; const r = fn(s);
  if (r) r.onsuccess = () => { out = r.result; };
  t.oncomplete = () => res(out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
}));
const cache = new Map(), subs = new Set();
S.ready = (async () => {
  try { (await tx('kv', 'readonly', s => s.getAll()) || []).forEach(r => cache.set(r.key, r)); }
  catch (e) { console.warn('IndexedDB indisponível', e); }
})();
S.get = (k, d) => { const r = cache.get(k); return r && !r.deleted ? r.value : d; };
S.list = p => [...cache.values()].filter(r => r.key.startsWith(p) && !r.deleted).map(r => r.value);
S.keys = p => [...cache.values()].filter(r => r.key.startsWith(p) && !r.deleted).map(r => r.key);
const put = r => { cache.set(r.key, r); tx('kv', 'readwrite', s => s.put(r)).catch(() => {}); subs.forEach(f => f(r.key)); };
S.set = (k, v) => { put({key: k, value: v, updatedAt: Date.now(), dirty: 1, deleted: 0}); soon(); };
S.del = k => { put({key: k, value: null, updatedAt: Date.now(), dirty: 1, deleted: 1}); soon(); };
S.on = f => (subs.add(f), () => subs.delete(f));
S.putBlob = (id, b) => tx('blobs', 'readwrite', s => s.put(b, id));
S.getBlob = id => tx('blobs', 'readonly', s => s.get(id));
S.delBlob = id => tx('blobs', 'readwrite', s => s.delete(id));

// --- backup ---
S.exportAll = () => ({app: 'estante', v: 1, exportedAt: new Date().toISOString(), kv: [...cache.values()].map(({dirty, ...r}) => r)});
S.importAll = data => {
  if (!data || !Array.isArray(data.kv)) throw new Error('Arquivo de backup inválido');
  let n = 0;
  for (const r of data.kv) { const cur = cache.get(r.key); if (!cur || (r.updatedAt || 0) > (cur.updatedAt || 0)) { put({...r, dirty: 1}); n++; } }
  soon(); return n;
};

// --- sincronização ---
const st = {mode: 'local', msg: 'Só neste aparelho', user: null};
const listeners = new Set();
S.status = () => st;
S.onStatus = f => (listeners.add(f), () => listeners.delete(f));
const say = (mode, msg) => { st.mode = mode; st.msg = msg; listeners.forEach(f => f(st)); };
let sb = null, busy = false, timer = null;
S.cfg = () => { try { return JSON.parse(localStorage.getItem('estante-sb') || 'null') || window.ESTANTE_CONFIG || null; } catch (e) { return null; } };
S.saveCfg = c => { localStorage.setItem('estante-sb', JSON.stringify(c)); location.reload(); };
const soon = () => { clearTimeout(timer); timer = setTimeout(() => S.sync(), 2500); };
S.initSync = async () => {
  await S.ready;
  const c = S.cfg();
  if (!c || !c.url || !c.key) return say('local', 'Só neste aparelho. Configure a sincronização em Ajustes.');
  if (!window.supabase) return say('local', 'Biblioteca de sincronização não carregou.');
  sb = window.supabase.createClient(c.url, c.key, {auth: {persistSession: true, autoRefreshToken: true, detectSessionInUrl: true}});
  const {data} = await sb.auth.getSession(); st.user = data.session ? data.session.user : null;
  sb.auth.onAuthStateChange((_e, s) => { st.user = s ? s.user : null; if (st.user) S.sync(); else say('out', 'Configurado. Entre com seu e-mail para sincronizar.'); });
  if (st.user) S.sync(); else say('out', 'Configurado. Entre com seu e-mail para sincronizar.');
  window.addEventListener('online', () => S.sync());
  document.addEventListener('visibilitychange', () => { if (!document.hidden) S.sync(); });
  setInterval(() => S.sync(), 60000);
};
S.login = async email => {
  if (!sb) throw new Error('Configure a sincronização primeiro.');
  const {error} = await sb.auth.signInWithOtp({email, options: {emailRedirectTo: location.origin + location.pathname}});
  if (error) throw error;
};
S.verifyCode = async (email, token) => {
  if (!sb) throw new Error('Configure a sincronização primeiro.');
  const {error} = await sb.auth.verifyOtp({email, token: String(token).replace(/\s/g, ''), type: 'email'});
  if (error) throw error;
};
S.signIn = async (email, password) => {
  if (!sb) throw new Error('Configure a sincronização primeiro.');
  const {error} = await sb.auth.signInWithPassword({email, password});
  if (error) throw error;
};
S.signUp = async (email, password) => {
  if (!sb) throw new Error('Configure a sincronização primeiro.');
  const {data, error} = await sb.auth.signUp({email, password});
  if (error) throw error;
  return !!data.session;
};
S.logout = async () => { if (sb) await sb.auth.signOut(); };
S.sync = async () => {
  if (!sb || !st.user || busy) return;
  if (!navigator.onLine) return say('offline', 'Offline. Tudo salvo aqui; sobe quando a conexão voltar.');
  busy = true; say('sync', 'Sincronizando…');
  try {
    // 1. baixa o que mudou desde a última vez (pela hora do servidor)
    let since = localStorage.getItem('estante-pulled') || '1970-01-01T00:00:00Z';
    for (;;) {
      const {data, error} = await sb.from('kv').select('key,value,deleted,updated_at,synced_at').gt('synced_at', since).order('synced_at').limit(500);
      if (error) throw error;
      for (const row of data) {
        const t = Date.parse(row.updated_at), cur = cache.get(row.key);
        if (!cur || t > (cur.updatedAt || 0)) put({key: row.key, value: row.value, updatedAt: t, dirty: 0, deleted: row.deleted ? 1 : 0});
        else if (cur && t === cur.updatedAt && cur.dirty) put({...cur, dirty: 0});
        since = row.synced_at;
      }
      if (data.length < 500) break;
    }
    localStorage.setItem('estante-pulled', since);
    // 2. envia gravações pendentes
    for (const r of [...cache.values()].filter(r => r.key.startsWith('rec/') && !r.deleted && r.value && !r.value.remote)) {
      const b = await S.getBlob(r.value.id); if (!b) continue;
      const path = st.user.id + '/' + r.value.id;
      const {error} = await sb.storage.from('recordings').upload(path, b, {upsert: true, contentType: b.type || 'audio/webm'});
      if (!error) S.set(r.key, {...r.value, remote: path});
    }
    // 3. envia o que mudou aqui
    const dirty = [...cache.values()].filter(r => r.dirty);
    for (let i = 0; i < dirty.length; i += 200) {
      const chunk = dirty.slice(i, i + 200);
      const rows = chunk.map(r => ({user_id: st.user.id, key: r.key, value: r.value, deleted: !!r.deleted, updated_at: new Date(r.updatedAt).toISOString()}));
      const {error} = await sb.from('kv').upsert(rows, {onConflict: 'user_id,key'});
      if (error) throw error;
      chunk.forEach(r => { const cur = cache.get(r.key); if (cur && cur.updatedAt === r.updatedAt) { cur.dirty = 0; tx('kv', 'readwrite', s => s.put(cur)).catch(() => {}); } });
    }
    say('ok', 'Sincronizado ' + new Date().toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'}));
  } catch (e) {
    console.warn(e); say('err', 'Falha ao sincronizar: ' + (e.message || e) + '. Os dados continuam salvos aqui.');
  } finally { busy = false; }
};
// baixa uma gravação feita em outro aparelho
S.fetchRec = async v => {
  const b = await S.getBlob(v.id); if (b) return b;
  if (!sb || !v.remote) return null;
  const {data, error} = await sb.storage.from('recordings').download(v.remote);
  if (error) return null; await S.putBlob(v.id, data); return data;
};
S.pending = () => [...cache.values()].filter(r => r.dirty).length;
E.S = S;
})();
