/* Ferramentas musicais. Cada uma: E.T.<nome>(elemento, cfg, ctx) → {stop()}. Funcionam soltas no Laboratório ou dentro das aulas. */
(() => {
const M = E.M, A = E.A;
const T = {};
const h = (s, ...v) => s.reduce((a, b, i) => a + b + (i < v.length ? v[i] : ''), '');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pick = a => a[Math.floor(Math.random() * a.length)];
const KEYS = [0,7,2,9,4,11,6,1,8,3,10,5];
const keyName = k => M.name(k, M.prefersFlat(k));
const opts = (arr, sel) => arr.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(sel) ? ' selected' : ''}>${esc(t)}</option>`).join('');
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
T.esc = esc; T.today = today; T.uid = uid;

// ---------------- metrônomo ----------------
T.metronome = (el, cfg = {}) => {
  const m = new A.Metro({bpm: cfg.bpm || 60, beats: cfg.beats || 4, sub: cfg.sub || 1});
  m.preset(cfg.mode || 'normal'); let mode = cfg.mode || 'normal', taps = [];
  const draw = () => {
    el.innerHTML = h`<div class="metro">
      <div class="metro-top"><button class="ic" data-d="-5" aria-label="Menos 5">−5</button><button class="ic" data-d="-1" aria-label="Menos 1">−1</button>
      <div class="bpm"><output>${m.bpm}</output><span>BPM</span></div>
      <button class="ic" data-d="1" aria-label="Mais 1">+1</button><button class="ic" data-d="5" aria-label="Mais 5">+5</button></div>
      <div class="beats">${m.acc.map((a, i) => `<button class="beat lv${a}" data-b="${i}" aria-label="Tempo ${i + 1}">${i + 1}</button>`).join('')}</div>
      <div class="seg-row"><span class="lbl">Compasso</span>${[2,3,4,5,6,7].map(b => `<button class="pill${b === m.beats ? ' on' : ''}" data-beats="${b}">${b}/4</button>`).join('')}</div>
      <div class="seg-row"><span class="lbl">Subdivisão</span>${[[1,'♩'],[2,'colcheia'],[3,'tercina'],[4,'semicolcheia']].map(([s, t]) => `<button class="pill${s === m.sub ? ' on' : ''}" data-sub="${s}">${t}</button>`).join('')}</div>
      <div class="seg-row"><span class="lbl">Modo</span>${[['normal','Todos os tempos'],['24','Só 2 e 4'],['gap','Some e volta']].map(([k, t]) => `<button class="pill${k === mode ? ' on' : ''}" data-mode="${k}">${t}</button>`).join('')}</div>
      <div class="row"><button class="btn primary" data-play>${m.on ? '⏹ Parar' : '▶ Tocar'}</button><button class="btn" data-tap>Tap</button></div>
      <p class="hint">Toque nos números dos tempos para trocar entre acento, normal e mudo.</p></div>`;
  };
  m.cb = (b, silent) => { const x = el.querySelectorAll('.beat'); x.forEach((n, i) => n.classList.toggle('now', i === b && !silent)); };
  el.onclick = e => {
    const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
    if (d.d) m.bpm = Math.max(30, Math.min(260, m.bpm + +d.d));
    else if (d.b) { const i = +d.b; m.acc[i] = (m.acc[i] + 2) % 3; }
    else if (d.beats) { m.beats = +d.beats; m.acc = null; m.fixAcc(); m.preset(mode); }
    else if (d.sub) m.sub = +d.sub;
    else if (d.mode) { mode = d.mode; m.preset(mode); }
    else if ('play' in d) { m.on ? m.stop() : m.start(); }
    else if ('tap' in d) { const n = performance.now(); taps = taps.filter(x => n - x < 3000); taps.push(n); if (taps.length > 1) { const iv = (taps[taps.length - 1] - taps[0]) / (taps.length - 1); m.bpm = Math.max(30, Math.min(260, Math.round(60000 / iv))); } }
    draw();
  };
  draw();
  return {stop: () => m.stop(), metro: m};
};

// ---------------- afinador ----------------
T.tuner = el => {
  const tu = new A.Tuner(); let last = null;
  el.innerHTML = h`<div class="tuner"><div class="tn-note">–</div><div class="tn-meter"><i></i><b></b></div><div class="tn-info">Toque uma corda solta</div>
   <div class="row"><button class="btn primary" data-on>Ligar microfone</button></div>
   <p class="lbl">Notas de referência</p><div class="row wrap">${[6,5,4,3,2,1].map(s => `<button class="pill" data-ref="${s}">${s} · ${M.name(M.TUNING[s])}</button>`).join('')}</div>
   <p class="hint">O afinador usa o microfone do aparelho. Afine num lugar silencioso, uma corda por vez.</p></div>`;
  const note = el.querySelector('.tn-note'), needle = el.querySelector('.tn-meter b'), info = el.querySelector('.tn-info');
  el.onclick = async e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.ref) { A.pluck(M.TUNING[+t.dataset.ref], 0, 0.9, 3); return; }
    if ('on' in t.dataset) {
      if (tu.on) { tu.stop(); t.textContent = 'Ligar microfone'; return; }
      try {
        await tu.start(f => {
          if (!f) return;
          const midi = 69 + 12 * Math.log2(f / 440), n = Math.round(midi), cents = Math.round((midi - n) * 100);
          last = last == null ? cents : last * 0.6 + cents * 0.4;
          note.textContent = M.name(n) + ' ' + (Math.floor(n / 12) - 1);
          needle.style.left = (50 + Math.max(-50, Math.min(50, last))) + '%';
          note.classList.toggle('ok', Math.abs(last) < 5);
          info.textContent = f.toFixed(1) + ' Hz · ' + (last > 0 ? '+' : '') + Math.round(last) + ' cents';
        });
        t.textContent = 'Desligar microfone';
      } catch (err) { info.textContent = 'Sem acesso ao microfone. No app instalado, permita o microfone nos ajustes do aparelho.'; }
    }
  };
  return {stop: () => tu.stop()};
};

// ---------------- braço do violão ----------------
function fretSVG(o) {
  const from = o.from ?? 0, to = o.to ?? 15, n = to - from + 1, W = 64 * n + 54, H = 250, top = 22, gap = 36, L0 = 44;
  const x = f => L0 + (f - from) * 64 + (f === 0 ? 0 : 32), y = s => top + (s - 1) * gap;
  let g = `<svg viewBox="0 0 ${W} ${H}" class="fb" style="max-width:${Math.round(W * 1.1)}px" role="img" aria-label="Braço do violão">`;
  g += `<rect x="${L0}" y="${top - 8}" width="${W - L0 - 6}" height="${gap * 5 + 16}" rx="6" class="fb-wood"/>`;
  for (let f = Math.max(from, 1); f <= to; f++) g += `<line x1="${L0 + (f - from + 1) * 64}" x2="${L0 + (f - from + 1) * 64}" y1="${top - 8}" y2="${top + gap * 5 + 8}" class="fb-fret"/>`;
  if (from === 0) g += `<rect x="${L0 + 60}" y="${top - 8}" width="6" height="${gap * 5 + 16}" class="fb-nut"/>`;
  [3,5,7,9,15].forEach(f => { if (f >= from && f <= to) g += `<circle cx="${x(f)}" cy="${top + gap * 2.5}" r="6" class="fb-inlay"/>`; });
  if (12 >= from && 12 <= to) g += `<circle cx="${x(12)}" cy="${top + gap * 1.5}" r="6" class="fb-inlay"/><circle cx="${x(12)}" cy="${top + gap * 3.5}" r="6" class="fb-inlay"/>`;
  for (let s = 1; s <= 6; s++) g += `<line x1="${L0}" x2="${W - 6}" y1="${y(s)}" y2="${y(s)}" class="fb-str" stroke-width="${0.8 + s * 0.35}"/>`;
  for (let f = Math.max(from, 1); f <= to; f++) g += `<text x="${x(f)}" y="${H - 6}" class="fb-num">${f}</text>`;
  for (let s = 1; s <= 6; s++) g += `<text x="10" y="${y(s) + 5}" class="fb-sn">${s}</text>`;
  for (const mk of o.marks || []) {
    if (mk.f < from || mk.f > to) continue;
    g += `<g class="fb-dot ${mk.cls || ''}" data-s="${mk.s}" data-f="${mk.f}" data-k="${mk.s}-${mk.f}"><circle cx="${x(mk.f)}" cy="${y(mk.s)}" r="15"/><text x="${x(mk.f)}" y="${y(mk.s) + 5}">${esc(mk.label)}</text></g>`;
  }
  return g + '</svg>';
}
T.fretSVG = fretSVG;
T.fretboard = (el, cfg = {}) => {
  const st = {root: cfg.root ?? 0, scale: cfg.scale || (cfg.intervals ? null : (cfg.marks || cfg.show ? null : 'maior')), labels: cfg.labels || 'degrees',
    region: cfg.caged ? 0 : -1, nps: -1, from: cfg.from ?? 0, to: cfg.to ?? 15, arp: cfg.arp ?? null, explorer: !!cfg.explorer};
  let timer = null;
  const flat = () => M.prefersFlat(st.root);
  const marks = () => {
    if (cfg.marks) return cfg.marks.map(([s, f, l]) => ({s, f, label: l, cls: 'hl'}));
    let notes;
    if (cfg.show === 'naturals') notes = []
      .concat(...(cfg.strings || [6,5]).map(s => [...Array(13).keys()].map(f => ({s, f, pc: M.pcm(M.midiAt(s, f))})))).filter(n => [0,2,4,5,7,9,11].includes(n.pc)).map(n => ({...n, semi: n.pc}));
    else if (cfg.intervals && !st.scale && st.arp === null) {
      const set = [0,3,4,7,10,11,14].map(M.pcm);
      notes = M.scaleNotes(st.root, 'maior', st.from, st.to, cfg.strings || [1,2,3,4,5,6]).filter(() => false);
      for (const s of (cfg.strings || [1,2,3,4,5,6])) for (let f = st.from; f <= st.to; f++) { const semi = M.pcm(M.midiAt(s, f) - st.root); if (set.includes(semi)) notes.push({s, f, pc: M.pcm(st.root + semi), semi}); }
    } else if (st.arp !== null && M.CH[st.arp]) {
      const set = M.CH[st.arp].i.map(M.pcm);
      notes = []; for (const s of [1,2,3,4,5,6]) for (let f = st.from; f <= st.to; f++) { const semi = M.pcm(M.midiAt(s, f) - st.root); if (set.includes(semi)) notes.push({s, f, pc: M.pcm(st.root + semi), semi, arp: 1}); }
    } else if (st.nps >= 0) notes = M.threeNps(st.root, st.scale, st.nps);
    else notes = M.scaleNotes(st.root, st.scale, st.from, st.to, cfg.strings || [1,2,3,4,5,6]);
    if (st.region >= 0) { const r = M.cagedRegions(st.root)[st.region]; notes = notes.filter(n => n.f >= r.lo && n.f <= r.hi); }
    const set = st.scale ? M.SCALES[st.scale] : null;
    return notes.map(n => ({s: n.s, f: n.f, label: st.labels === 'notes' ? M.name(n.pc, flat()) : (n.arp ? M.chordLabel(st.arp, n.semi) : (cfg.intervals && !set && n.semi === 2 ? '9' : M.degreeLabel(n.semi, set))),
      cls: (n.semi === 0 ? 'root' : '') + ((cfg.targets || []).includes(n.pc) ? ' target' : '')}));
  };
  const view = () => {
    let from = st.from, to = st.to;
    if (st.region >= 0) { const r = M.cagedRegions(st.root)[st.region]; from = Math.max(0, r.lo - 1); to = Math.min(17, r.hi + 1); }
    if (st.nps >= 0) { const ms = M.threeNps(st.root, st.scale, st.nps).map(n => n.f); from = Math.max(0, Math.min(...ms) - 1); to = Math.max(...ms) + 1; }
    return {from, to};
  };
  const ctrls = () => {
    let c = '';
    if (st.explorer || cfg.intervals || cfg.caged) c += `<label class="sel">Tom <select data-k="root">${opts(KEYS.map(k => [k, keyName(k)]), st.root)}</select></label>`;
    if (st.explorer) {
      c += `<label class="sel">Escala <select data-k="scale">${opts([['', '— nenhuma —']].concat(Object.keys(M.SCALES).map(s => [s, s])), st.scale || '')}</select></label>`;
      c += `<label class="sel">Arpejo <select data-k="arp">${opts([['-', '— nenhum —'],['maj','tríade maior'],['m','tríade menor'],['7M','7M'],['7','7'],['m7','m7'],['m7(b5)','m7(b5)'],['dim7','dim7'],['m7M','m7M'],['6','6'],['m6','m6']], st.arp === null ? '-' : (st.arp === '' ? 'maj' : st.arp))}</select></label>`;
      if (st.scale && M.SCALES[st.scale].length === 7) c += `<label class="sel">3 notas por corda <select data-k="nps">${opts([[-1, 'desligado']].concat([...Array(7).keys()].map(d => [d, 'desenho ' + (d + 1)])), st.nps)}</select></label>`;
    }
    if (cfg.caged || st.explorer) c += `<div class="seg-row"><span class="lbl">Região CAGED</span><button class="pill${st.region < 0 ? ' on' : ''}" data-reg="-1">Todas</button>${M.cagedRegions(st.root).map((r, i) => `<button class="pill${st.region === i ? ' on' : ''}" data-reg="${i}">${r.n} · ${r.lo}–${r.hi}</button>`).join('')}</div>`;
    c += `<div class="seg-row"><span class="lbl">Mostrar</span><button class="pill${st.labels === 'degrees' ? ' on' : ''}" data-lab="degrees">Graus</button><button class="pill${st.labels === 'notes' ? ' on' : ''}" data-lab="notes">Notas</button>
      ${(cfg.animate || st.explorer) && !cfg.marks ? '<button class="pill" data-anim>Tocar em ordem</button>' : ''}</div>`;
    return c;
  };
  const draw = () => {
    const v = view();
    el.innerHTML = `<div class="fbw">${cfg.caption ? `<p class="cap">${esc(cfg.caption)}</p>` : ''}<div class="ctrls">${ctrls()}</div><div class="fb-scroll">${fretSVG({from: v.from, to: v.to, marks: marks()})}</div><p class="hint">Toque numa nota para ouvir.</p></div>`;
  };
  el.onclick = e => {
    const dot = e.target.closest('.fb-dot');
    if (dot) { A.pluck(M.midiAt(+dot.dataset.s, +dot.dataset.f)); dot.classList.add('flash'); setTimeout(() => dot.classList.remove('flash'), 300); return; }
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.reg) st.region = +t.dataset.reg;
    else if (t.dataset.lab) st.labels = t.dataset.lab;
    else if ('anim' in t.dataset) return animate();
    draw();
  };
  el.onchange = e => {
    const k = e.target.dataset.k; if (!k) return; let v = e.target.value;
    stopAnim(); if (k === 'root') st.root = +v; else if (k === 'scale') { st.scale = v || null; st.nps = -1; } else if (k === 'nps') { st.nps = +v; st.region = -1; } else if (k === 'arp') st.arp = v === '-' ? null : v === 'maj' ? '' : v;
    draw();
  };
  const animMe = {};
  const stopAnim = (cut = true) => { clearInterval(timer); timer = null; if (cut) A.cancel(animMe); el.querySelectorAll('.fb-dot.flash').forEach(d => d.classList.remove('flash')); const b = el.querySelector('[data-anim]'); if (b) { b.textContent = 'Tocar em ordem'; b.classList.remove('on'); } };
  const animate = () => {
    if (timer) return stopAnim();
    const b = el.querySelector('[data-anim]'); if (b) { b.textContent = '⏹ Parar'; b.classList.add('on'); }
    const ms = marks().map(mk => ({...mk, m: M.midiAt(mk.s, mk.f)})).sort((a, b) => a.m - b.m || a.s - b.s);
    const seen = new Set(), seq = ms.filter(mk => !seen.has(mk.m) && seen.add(mk.m));
    const full = seq.concat(seq.slice(0, -1).reverse());
    let i = 0;
    timer = setInterval(() => {
      el.querySelectorAll('.fb-dot.flash').forEach(d => d.classList.remove('flash'));
      if (i >= full.length) return stopAnim(false);
      const mk = full[i++]; A.with(animMe, () => A.pluck(mk.m, 0, 0.7, 1));
      const d = el.querySelector(`.fb-dot[data-k="${mk.s}-${mk.f}"]`); if (d) d.classList.add('flash');
    }, 360);
  };
  draw();
  return {stop: () => stopAnim()};
};

// ---------------- diagramas de acorde ----------------
function chordSVG(v, title) {
  const fr = v.frets.filter(x => x > 0), lo = fr.length ? Math.min(...fr) : 1, base = lo <= 2 ? 1 : lo;
  const W = 150, H = 190, x = s => 24 + (6 - s) * 22, y = f => 34 + (f - base + 0.5) * 28;
  let g = `<svg viewBox="0 0 ${W} ${H}" class="cd" role="img" aria-label="${esc(title || 'acorde')}">`;
  for (let i = 0; i <= 5; i++) g += `<line x1="24" x2="134" y1="${34 + i * 28}" y2="${34 + i * 28}" class="cd-fret${i === 0 && base === 1 ? ' nut' : ''}"/>`;
  for (let s = 1; s <= 6; s++) g += `<line x1="${x(s)}" x2="${x(s)}" y1="34" y2="174" class="cd-str"/>`;
  if (base > 1) g += `<text x="8" y="${y(base) + 4}" class="cd-base">${base}</text>`;
  for (let s = 1; s <= 6; s++) { const k = v.strings.indexOf(s); if (k < 0) g += `<text x="${x(s)}" y="26" class="cd-x">×</text>`; else if (v.frets[k] === 0) g += `<circle cx="${x(s)}" cy="20" r="6" class="cd-open" data-i="${k}"/>`; }
  v.strings.forEach((s, k) => { const f = v.frets[k]; if (f > 0) g += `<g class="cd-dot${v.labels[k] === '1' ? ' root' : ''}" data-i="${k}"><circle cx="${x(s)}" cy="${y(f)}" r="11"/><text x="${x(s)}" y="${y(f) + 4}">${esc(v.labels[k])}</text></g>`; });
  v.strings.forEach((s, k) => { if (v.frets[k] === 0) g += `<text x="${x(s)}" y="186" class="cd-ol">${esc(v.labels[k])}</text>`; });
  return g + '</svg>';
}
T.chordSVG = chordSVG;
const card = (v, name) => `<figure class="chord"><figcaption>${esc(name || '')}</figcaption>${chordSVG(v, name)}<div class="row tight"><button class="pill" data-strum>Ouvir</button><button class="pill" data-arp>Nota a nota</button></div></figure>`;
function bindChords(el, list) {
  el.onclick = e => {
    const f = e.target.closest('figure.chord'); if (!f) return;
    const v = list[[...el.querySelectorAll('figure.chord')].indexOf(f)]; if (!v) return;
    const dot = e.target.closest('[data-i]');
    if (dot) return A.pluck(v.midis[+dot.dataset.i]);
    if (e.target.closest('[data-arp]')) return A.arp(v.midis);
    A.strum(v.midis);
  };
}
T.chords = (el, cfg = {}) => {
  const list = cfg.set.map(c => ({...M.fromFrets(c.f, cfg.root ?? (M.parseChord(c.n) || {}).root), n: c.n}));
  el.innerHTML = (cfg.caption ? `<p class="cap">${esc(cfg.caption)}</p>` : '') + `<div class="chords">${list.map(v => card(v, v.n)).join('')}</div><p class="hint">Os números são os graus. Toque num ponto para ouvir aquela nota.</p>`;
  bindChords(el, list); return {stop() {}};
};
const DIST = [['triad','Tríades fechadas'],['spread','Tríades abertas'],['shell','Shells'],['drop2','Drop 2'],['drop3','Drop 3'],['drop24','Drop 2+4'],['quartal','Quartais']];
T.voicings = (el, cfg = {}) => {
  const st = {root: cfg.root ?? 0, q: cfg.q || '7M', dist: cfg.dist || 'drop2', set: cfg.set ?? 0};
  const draw = () => {
    const sets = M.SETS[st.dist]; if (st.set >= sets.length) st.set = 0;
    const qs = st.dist === 'triad' || st.dist === 'spread' ? ['', 'm', 'dim', 'aug', 'sus4', 'sus2'] : st.dist === 'quartal' ? ['7sus4'] : ['7M','7','m7','m7(b5)','dim7','m7M','6','m6','7M(9)','m7(9)','7(9)','7(b9)','6/9','7(13)','7(#9)','7(#11)','7(b13)'];
    if (!qs.includes(st.q)) st.q = qs[0];
    const vs = M.voicings(st.root, st.q, st.dist, st.set);
    const fl = M.prefersFlat(st.root), nm = M.letter(st.root, fl) + (st.dist === 'quartal' ? ' quartal' : st.q);
    el.innerHTML = `${cfg.caption ? `<p class="cap">${esc(cfg.caption)}</p>` : ''}<div class="ctrls">
      <label class="sel">Fundamental <select data-k="root">${opts(KEYS.map(k => [k, keyName(k)]), st.root)}</select></label>
      <label class="sel">Qualidade <select data-k="q">${opts(qs.map(q => [q, q || 'maior']), st.q)}</select></label>
      <label class="sel">Distribuição <select data-k="dist">${opts(DIST, st.dist)}</select></label>
      <label class="sel">Cordas <select data-k="set">${opts(sets.map((s, i) => [i, M.SET_NAMES(s)]), st.set)}</select></label></div>
      <div class="chords">${vs.length ? vs.slice(0, 12).map(v => card(v, nm + ' · baixo ' + v.bass)).join('') : '<p class="hint">Nenhuma digitação confortável nesse conjunto de cordas. Tente outro.</p>'}</div>
      <p class="hint">${vs.length} digitações, da mais grave para a mais aguda. Os números são os graus de cada corda.</p>`;
    bindChords(el.querySelector('.chords'), vs);
  };
  el.onchange = e => { const k = e.target.dataset.k; if (!k) return; st[k] = k === 'q' || k === 'dist' ? e.target.value : +e.target.value; if (k === 'dist') st.set = 0; draw(); };
  draw(); return {stop() {}};
};
T.voicelead = (el, cfg = {}) => {
  const st = {prog: cfg.prog || 'Dm7 G7 C7M', dist: cfg.dist || 'drop2', set: cfg.set ?? 1};
  let timer = null;
  const draw = () => {
    const chords = st.prog.split(/[\s|]+/).filter(Boolean).map(M.parseChord).filter(Boolean);
    const path = M.voiceLead(chords, st.dist, st.set);
    let body = '<p class="hint">Não encontrei um caminho nesse conjunto de cordas. Tente outro.</p>';
    if (path) {
      const lines = path[0].strings.map((s, k) => `<li><b>Corda ${s}:</b> ${path.map((v, i) => `${M.name(v.midis[k], chords[i].flat)} <small>(${v.labels[k]})</small>`).join(' → ')}</li>`).join('');
      body = `<div class="chords">${path.map((v, i) => card(v, chords[i].sym)).join('')}</div><ul class="vl">${lines}</ul>`;
    }
    el.innerHTML = `<div class="ctrls"><label class="sel grow">Progressão <input data-k="prog" value="${esc(st.prog)}"></label>
      <label class="sel">Distribuição <select data-k="dist">${opts(DIST.filter(d => ['drop2','drop3','shell','drop24'].includes(d[0])), st.dist)}</select></label>
      <label class="sel">Cordas <select data-k="set">${opts(M.SETS[st.dist].map((s, i) => [i, M.SET_NAMES(s)]), st.set)}</select></label>
      <button class="btn" data-play>${vlOn ? '⏹ Parar' : '▶ Tocar a sequência'}</button></div>${body}<p class="hint">Cada linha mostra o caminho de uma voz. Em parênteses, o grau no acorde.</p>`;
    if (path) bindChords(el.querySelector('.chords'), path);
    el._path = path;
  };
  const vlMe = {}; let vlOn = false, vlT = [];
  const vlStop = () => { vlOn = false; vlT.forEach(clearTimeout); vlT = []; A.cancel(vlMe); el.querySelectorAll('.chords figure.now').forEach(f => f.classList.remove('now')); const b = el.querySelector('[data-play]'); if (b) b.textContent = '▶ Tocar a sequência'; };
  el.addEventListener('click', e => {
    if (!e.target.closest('[data-play]') || !el._path) return;
    if (vlOn) return vlStop();
    vlOn = true; e.target.closest('[data-play]').textContent = '⏹ Parar';
    const c = A.ctx(), t0 = c.currentTime + 0.05, figs = el.querySelectorAll('.chords figure');
    A.with(vlMe, () => el._path.forEach((v, i) => A.strum(v.midis, t0 + i * 1.4)));
    el._path.forEach((v, i) => vlT.push(setTimeout(() => { figs.forEach((f, k) => f.classList.toggle('now', k === i)); }, i * 1400 + 50)));
    vlT.push(setTimeout(vlStop, el._path.length * 1400 + 1200));
  });
  el.onchange = e => { const k = e.target.dataset.k; if (!k) return; vlStop(); st[k] = k === 'prog' ? e.target.value : (k === 'dist' ? e.target.value : +e.target.value); if (k === 'dist') st.set = 0; draw(); };
  draw(); return {stop() { clearTimeout(timer); vlStop(); }};
};

// ---------------- acompanhamento ----------------
T.backing = (el, cfg = {}) => {
  const b = new A.Backing({prog: cfg.prog || 'Dm7 | G7', bpm: cfg.bpm || 80, style: cfg.style || 'balada', loop: cfg.loop !== false});
  const draw = () => {
    const items = A.parseProg(b.prog);
    el.innerHTML = `${cfg.caption ? `<p class="cap">${esc(cfg.caption)}</p>` : ''}<div class="prog">${items.map((it, i) => `<span class="pch" data-i="${i}">${esc(M.letter(M.pcm(it.c.root + b.transpose), M.prefersFlat(M.pcm(it.c.root + b.transpose))) + it.c.q)}</span>`).join('')}</div>
      <div class="ctrls"><label class="sel grow">Acordes <input data-k="prog" value="${esc(b.prog)}"></label>
      <label class="sel">Estilo <select data-k="style">${opts([['balada','Balada'],['bossa','Bossa nova'],['neo','Neo-soul'],['swing','Swing']], b.style)}</select></label>
      <label class="sel">BPM <input data-k="bpm" type="number" min="40" max="220" value="${b.bpm}"></label>
      <label class="sel">Transpor <select data-k="transpose">${opts([...Array(12).keys()].map(k => [k, k ? '+' + k : 'original']), b.transpose)}</select></label></div>
      <div class="row"><button class="btn primary" data-play>${b.on ? '⏹ Parar' : '▶ Tocar'}</button>
      ${[['ch','Acordes'],['bs','Baixo'],['dr','Percussão']].map(([k, t]) => `<button class="pill${b.mute[k] ? '' : ' on'}" data-mute="${k}">${t}</button>`).join('')}</div>`;
  };
  const hl = i => el.querySelectorAll('.pch').forEach((n, k) => n.classList.toggle('now', k === i));
  el.onclick = e => {
    const t = e.target.closest('button'); if (!t) return;
    if ('play' in t.dataset) { b.on ? b.stop() : b.start(hl); }
    else if (t.dataset.mute) b.mute[t.dataset.mute] = !b.mute[t.dataset.mute];
    draw(); if (b.on) hl(-1);
  };
  el.onchange = e => { const k = e.target.dataset.k; if (!k) return; const was = b.on; b.stop(); b.set({[k]: k === 'prog' || k === 'style' ? e.target.value : +e.target.value}); draw(); if (was) { b.start(hl); draw(); } };
  draw(); return {stop: () => b.stop()};
};

// ---------------- grade de levadas ----------------
const GROOVES = {
  bossa: {prog: 'Am7 D7', bpm: 70, rows: {bass: [0,4,8,12], chord: [0,3,6,10,13], acc: []}},
  vazio: {prog: 'Am7 D7', bpm: 80, rows: {bass: [], chord: [], acc: []}}
};
T.groove = (el, cfg = {}, ctx = {}) => {
  const key = 'groove/' + (cfg.save || cfg.preset || 'livre');
  const saved = E.S.get(key);
  const g = JSON.parse(JSON.stringify(saved || GROOVES[cfg.preset] || (cfg.rows ? {prog: cfg.prog || 'Am7 D7', bpm: cfg.bpm || 80, rows: {bass: [], chord: [], acc: [], ...cfg.rows}} : GROOVES.vazio)));
  const six = !!cfg.sixteenth;
  const mute = {}; let on = false, timer = null, step = 0, next = 0;
  const ROWS = [['bass','Baixo (polegar)'],['chord','Acordes (dedos)'],['acc','Acento']];
  const draw = () => {
    el.innerHTML = `${cfg.caption ? `<p class="cap">${esc(cfg.caption)}</p>` : ''}<div class="grid">${ROWS.map(([r, t]) => `<div class="grow-row"><button class="gl${mute[r] ? ' off' : ''}" data-mute="${r}">${t}</button><div class="cells">${[...Array(16).keys()].map(i => `<button class="cell${g.rows[r].includes(i) ? ' on' : ''}${i % 4 === 0 ? ' beat' : ''}${i === 8 ? ' bar' : ''}" data-r="${r}" data-i="${i}" aria-label="${t} ${i + 1}"></button>`).join('')}</div></div>`).join('')}
      <div class="grow-row"><span class="gl ghost"></span><div class="cells count">${[...Array(16).keys()].map(i => `<span>${six ? ['1', 'e', '&', 'a'][i % 4].replace('1', String(Math.floor(i / 4) % 2 + 1)) : i % 2 ? 'e' : (i / 2) % 4 + 1}</span>`).join('')}</div></div></div>
      <div class="ctrls"><label class="sel grow">Acordes (um por compasso) <input data-k="prog" value="${esc(g.prog)}"></label><label class="sel">BPM <input data-k="bpm" type="number" min="40" max="200" value="${g.bpm}"></label></div>
      <div class="row"><button class="btn primary" data-play>${on ? '⏹ Parar' : '▶ Tocar'}</button><button class="btn" data-save>Salvar esta levada</button></div>
      <p class="hint">${six ? 'Cada casa é uma semicolcheia; dois compassos de 2/4.' : 'Cada casa é uma colcheia; dois compassos.'} Toque nas casas para ligar ou desligar ataques, e nos nomes das linhas para silenciar uma camada.</p>`;
  };
  const chords = () => g.prog.split(/\s+/).filter(Boolean).map(M.parseChord).filter(Boolean);
  const me = {};
  const sched = () => A.with(me, () => {
    const c = A.ctx(), eighth = 60 / g.bpm / (six ? 4 : 2);
    while (next < c.currentTime + 0.12) {
      const i = step % 16, cs = chords(), ch = cs[Math.floor(i / 8) % Math.max(1, cs.length)] || M.parseChord('C');
      if (!mute.chord && g.rows.chord.includes(i)) A.strum(chordUpper(ch), next, 0.008, g.rows.acc.includes(i) ? 0.6 : 0.36);
      if (!mute.bass && g.rows.bass.includes(i)) { const bi = g.rows.bass.filter(x => Math.floor(x / 8) === Math.floor(i / 8)).indexOf(i); const r = 40 + M.pcm(ch.root - 4); A.pluck(bi % 2 ? r + 7 - (r + 7 > 52 ? 12 : 0) : r, next, 0.75, 1.2); }
      const d = Math.max(0, (next - c.currentTime) * 1000), ii = i;
      setTimeout(() => el.querySelectorAll('.cells:not(.count)').forEach(row => row.querySelectorAll('.cell').forEach((n, k) => n.classList.toggle('now', k === ii))), d);
      next += eighth; step++;
    }
  });
  el.onclick = e => {
    const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
    if (d.r) { const a = g.rows[d.r], i = +d.i, k = a.indexOf(i); k >= 0 ? a.splice(k, 1) : a.push(i); t.classList.toggle('on'); return; }
    if (d.mute) { mute[d.mute] = !mute[d.mute]; t.classList.toggle('off'); return; }
    if ('play' in d) { if (on) { on = false; clearInterval(timer); A.cancel(me); el.querySelectorAll('.cell.now').forEach(n => n.classList.remove('now')); } else { A.ctx(); on = true; step = 0; next = A.ctx().currentTime + 0.08; timer = setInterval(sched, 25); } }
    if ('save' in d) { E.S.set(key, g); t.textContent = 'Salva'; return; }
    draw();
  };
  el.onchange = e => { const k = e.target.dataset.k; if (k) g[k] = k === 'bpm' ? +e.target.value : e.target.value; };
  draw(); return {stop: () => { on = false; clearInterval(timer); A.cancel(me); }};
};
function chordUpper(c) { const pcs = M.chordPcs(c), out = []; let p = 55; const ord = pcs.slice(1).concat(pcs[0]).slice(0, 3); for (const pc of ord) { while (M.pcm(p) !== pc) p++; out.push(p); p++; } return out; }

// ---------------- GPS do braço ----------------
T.gps = (el, cfg = {}, ctx = {}) => {
  const st = {strings: cfg.strings || [6,5], acc: !!cfg.acc, n: 0, sum: 0, skip: 0, t0: 0, last: '', cur: null, limit: cfg.n || 0, times: []};
  const NAT = [0,2,4,5,7,9,11];
  const draw = () => {
    el.innerHTML = `<div class="gps">${cfg.free ? `<div class="seg-row"><span class="lbl">Cordas</span>${[6,5,4,3,2,1].map(s => `<button class="pill${st.strings.includes(s) ? ' on' : ''}" data-str="${s}">${s}</button>`).join('')}<button class="pill${st.acc ? ' on' : ''}" data-acc>Com # e b</button></div>` : ''}
      <div class="gps-note"></div><div class="gps-str"></div>
      <div class="row"><button class="btn primary big" data-ok>Achei</button><button class="btn" data-skip>Pular</button><button class="btn" data-show>Mostrar</button></div>
      <p class="hint gps-stat"></p><div class="gps-fb"></div></div>`;
    nxt();
  };
  const stat = () => { el.querySelector('.gps-stat').textContent = st.n ? `${st.n}${st.limit ? ' de ' + st.limit : ''} notas · média de ${(st.sum / st.n).toFixed(1).replace('.', ',')} s${st.skip ? ' · ' + st.skip + ' puladas' : ''}` : 'Toque a nota, diga o nome em voz alta e aperte Achei. Vale qualquer casa daquela corda.'; };
  const nxt = () => {
    if (st.limit && st.n + st.skip >= st.limit) return finish();
    let pc, s, k, i = 0; do { pc = st.acc && Math.random() < 0.4 ? pick([1,3,6,8,10]) : pick(NAT); s = pick(st.strings); k = pc + '-' + s; i++; } while (k === st.last && i < 20);
    st.last = k; st.cur = {pc, s}; st.t0 = performance.now();
    el.querySelector('.gps-note').textContent = M.name(pc, st.acc && Math.random() < 0.5 && [1,3,6,8,10].includes(pc));
    el.querySelector('.gps-str').textContent = 'na corda ' + s; el.querySelector('.gps-fb').innerHTML = ''; stat();
  };
  const finish = () => {
    const avg = st.n ? +(st.sum / st.n).toFixed(2) : null;
    E.S.set('gps/' + Date.now(), {date: today(), n: st.n, avg, skip: st.skip, strings: st.strings, acc: st.acc});
    el.querySelector('.gps').innerHTML = `<div class="result"><b>${avg ? avg.toFixed(1).replace('.', ',') + ' s' : '–'}</b><span>média em ${st.n} notas${st.skip ? ', ' + st.skip + ' puladas' : ''}</span></div>`;
    ctx.onResult && ctx.onResult({avg, n: st.n, skip: st.skip});
  };
  el.onclick = e => {
    const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
    if ('ok' in d) { const dt = (performance.now() - st.t0) / 1000; if (dt < 60) { st.n++; st.sum += dt; st.times.push(dt); } A.pluck(nearest(st.cur), 0, 0.6, 1); nxt(); }
    else if ('skip' in d) { st.skip++; nxt(); }
    else if ('show' in d) { const fs = [...Array(13).keys()].filter(f => M.pcm(M.midiAt(st.cur.s, f)) === st.cur.pc); el.querySelector('.gps-fb').innerHTML = fretSVG({from: 0, to: 12, marks: fs.map(f => ({s: st.cur.s, f, label: M.name(st.cur.pc), cls: 'root'}))}); }
    else if (d.str) { const s = +d.str; st.strings = st.strings.includes(s) ? (st.strings.length > 1 ? st.strings.filter(x => x !== s) : st.strings) : st.strings.concat(s); draw(); }
    else if ('acc' in d) { st.acc = !st.acc; draw(); }
  };
  const nearest = c => { for (let f = 0; f < 13; f++) if (M.pcm(M.midiAt(c.s, f)) === c.pc) return M.midiAt(c.s, f); return 60; };
  el.addEventListener('estante:leave', () => { if (st.n && !st.limit) E.S.set('gps/' + Date.now(), {date: today(), n: st.n, avg: +(st.sum / st.n).toFixed(2), skip: st.skip, strings: st.strings, acc: st.acc}); });
  draw();
  return {stop: () => { if (st.n && !st.limit && !st.saved) { st.saved = 1; E.S.set('gps/' + Date.now(), {date: today(), n: st.n, avg: +(st.sum / st.n).toFixed(2), skip: st.skip, strings: st.strings, acc: st.acc}); } }, result: () => st.n ? {avg: st.sum / st.n, n: st.n} : null};
};

// ---------------- percepção ----------------
const INTS = [['2m',1],['2M',2],['3m',3],['3M',4],['4J',5],['trítono',6],['5J',7],['6m',8],['6M',9],['7m',10],['7M',11],['8J',12]];
const EARCH = {1: ['7M','7','m7','m7(b5)','dim7'], 2: ['7M','7','m7','m7(b5)','dim7','m7M','7M(9)','7(9)','m7(9)','7(b9)','7(13)','6/9']};
T.ear = (el, cfg = {}, ctx = {}) => {
  const st = {mode: cfg.mode || 'interval', level: cfg.level || 1, right: 0, total: 0, q: null, answered: false, limit: cfg.n || 0, log: []};
  const modes = [['interval','Intervalos'],['chord','Acordes'],['degree','Graus na tonalidade'],['inversion','Inversões']];
  const newQ = () => {
    st.answered = false;
    if (st.mode === 'interval') { const [n, s] = pick(INTS); const r = 52 + Math.floor(Math.random() * 12); st.q = {ans: n, play: () => { A.arp([r, r + s], 0.7); }, opts: INTS.map(x => x[0])}; }
    else if (st.mode === 'chord') { const q = pick(EARCH[st.level] || EARCH[1]); const r = 48 + Math.floor(Math.random() * 10); const ms = voiceClose(r, q); st.q = {ans: q, play: () => { const t = A.ctx().currentTime; A.strum(ms, t, 0.03); ms.forEach((m, i) => A.pluck(m, t + 1.6 + i * 0.35, 0.6)); }, opts: EARCH[st.level] || EARCH[1]}; }
    else if (st.mode === 'inversion') { const q = pick(['', 'm']), inv = Math.floor(Math.random() * 3), r = 48 + Math.floor(Math.random() * 8); const base = [0, q ? 3 : 4, 7].map(x => r + x); const ms = base.slice(inv).concat(base.slice(0, inv).map(x => x + 12)); st.q = {ans: ['Fundamental','1ª inversão','2ª inversão'][inv], play: () => A.strum(ms, 0, 0.04), opts: ['Fundamental','1ª inversão','2ª inversão']}; }
    else {
      const key = pick(KEYS), tonic = 48 + key - (key > 6 ? 12 : 0), deg = st.level > 1 ? Math.floor(Math.random() * 12) : pick([0,2,4,5,7,9,11]);
      const target = tonic + 12 + deg;
      const cad = [[0,4,7],[5,9,12],[7,11,14],[0,4,7]].map(c => c.map(x => tonic + 12 + x));
      const names = ['1','b2','2','b3','3','4','#4','5','b6','6','b7','7'];
      st.q = {ans: names[deg], target, tonic: tonic + 12, deg,
        play: () => { const t = A.ctx().currentTime; cad.forEach((c, i) => A.strum([tonic + [0,5,7,0][i]].concat(c), t + i * 0.8, 0.02, 0.45)); A.pluck(target, t + 3.6, 0.8, 2); },
        opts: st.level > 1 ? names : ['1','2','3','4','5','6','7']};
    }
    draw(); clearTimeout(earT); earT = setTimeout(() => playQ(), 150);
  };
  const earMe = {}; let earT = null;
  const playQ = () => { A.cancel(earMe); A.with(earMe, () => st.q.play()); };
  const draw = () => {
    el.innerHTML = `<div class="ear">${cfg.fixed ? '' : `<div class="seg-row">${modes.map(([k, t]) => `<button class="pill${k === st.mode ? ' on' : ''}" data-mode="${k}">${t}</button>`).join('')}</div>`}
      ${cfg.fixed || st.mode === 'interval' || st.mode === 'inversion' ? '' : `<div class="seg-row"><span class="lbl">Nível</span><button class="pill${st.level === 1 ? ' on' : ''}" data-lv="1">${st.mode === 'chord' ? 'Tétrades' : 'Diatônico'}</button><button class="pill${st.level === 2 ? ' on' : ''}" data-lv="2">${st.mode === 'chord' ? 'Com extensões' : 'Cromático'}</button></div>`}
      <div class="row"><button class="btn primary" data-again>${st.q ? 'Ouvir de novo' : 'Começar'}</button>${st.mode === 'degree' && st.q ? '<button class="btn" data-only>Só a nota</button>' : ''}</div>
      <div class="answers">${st.q ? st.q.opts.map(o => `<button class="ans" data-a="${esc(o)}">${esc(o)}</button>`).join('') : ''}</div>
      <p class="ear-fb"></p><p class="hint">${st.total ? `${st.right} de ${st.total} certas${st.limit ? ' · ' + st.limit + ' perguntas' : ''}` : (st.mode === 'degree' ? 'Ouça a cadência que estabelece o tom e depois a nota. Cante a resolução até a tônica antes de responder.' : 'Ouça e responda. Pode repetir quantas vezes quiser.')}</p>
      ${st.answered ? '<button class="btn" data-next>Próxima</button>' : ''}</div>`;
  };
  const save = ok => { const k = 'ear/' + st.mode + '/' + today(); const cur = E.S.get(k, {mode: st.mode, date: today(), right: 0, total: 0}); cur.right += ok ? 1 : 0; cur.total += 1; E.S.set(k, cur); };
  el.onclick = e => {
    const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
    if (d.mode) { A.cancel(earMe); st.mode = d.mode; st.q = null; draw(); return; }
    if (d.lv) { st.level = +d.lv; st.q = null; draw(); return; }
    if ('again' in d) { if (!st.q) return newQ(); playQ(); return; }
    if ('only' in d) { A.cancel(earMe); A.with(earMe, () => A.pluck(st.q.target, 0, 0.8, 2)); return; }
    if ('next' in d) { A.cancel(earMe); if (st.limit && st.total >= st.limit) return done(); return newQ(); }
    if (d.a && st.q && !st.answered) {
      st.answered = true; st.total++; const ok = d.a === st.q.ans; if (ok) st.right++; save(ok); st.log.push(ok);
      draw();
      el.querySelectorAll('.ans').forEach(b => { if (b.dataset.a === st.q.ans) b.classList.add('right'); else if (b.dataset.a === d.a) b.classList.add('wrong'); });
      el.querySelector('.ear-fb').textContent = ok ? 'Certo.' : 'Era ' + st.q.ans + '.';
      if (st.mode === 'degree') { A.cancel(earMe); const t0 = A.ctx().currentTime + 0.3, res = resolve(st.q.deg).map(x => st.q.tonic + x); A.with(earMe, () => res.forEach((m, i) => A.pluck(m, t0 + i * 0.4, 0.6, 1))); }
    }
  };
  const done = () => { const r = {right: st.right, total: st.total, pct: Math.round(st.right / st.total * 100)}; el.innerHTML = `<div class="result"><b>${r.pct}%</b><span>${r.right} de ${r.total} certas</span></div>`; ctx.onResult && ctx.onResult(r); };
  draw(); return {stop() { clearTimeout(earT); A.cancel(earMe); }};
};
function resolve(d) { const up = {11: [11, 12], 10: [10, 9, 7, 5, 4, 2, 0], 9: [9, 7, 5, 4, 2, 0], 8: [8, 7, 5, 4, 2, 0], 7: [7, 5, 4, 2, 0], 6: [6, 7, 5, 4, 2, 0], 5: [5, 4, 2, 0], 4: [4, 2, 0], 3: [3, 2, 0], 2: [2, 0], 1: [1, 0], 0: [0]}; return up[d] || [d, 0]; }
function voiceClose(r, q) { const c = M.CH[q]; return c.i.map(x => r + x).sort((a, b) => a - b); }

// ---------------- leitura ----------------
const RK = {C: {sig: [], name: 'Dó maior'}, G: {sig: ['F#'], name: 'Sol maior'}, D: {sig: ['F#','C#'], name: 'Ré maior'}, F: {sig: ['Bb'], name: 'Fá maior'}, Am: {sig: [], name: 'Lá menor'}, Em: {sig: ['F#'], name: 'Mi menor'}};
const LETTERS = 'CDEFGAB', NAT = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11};
T.reading = (el, cfg = {}) => {
  let key = cfg.key || 'C', notes = [], bpm = cfg.bpm || 60, metro = true, names = false, run = null, paused = null;
  const dia = (L, oct) => LETTERS.indexOf(L) + oct * 7;
  const midiOf = d => { const L = LETTERS[((d % 7) + 7) % 7], oct = Math.floor(d / 7); let m = 12 * (oct + 1) + NAT[L]; const sig = RK[key].sig; if (sig.includes(L + '#')) m++; if (sig.includes(L + 'b')) m--; return m; };
  const gen = () => {
    const pats = [[1,1,1,1],[2,1,1],[1,1,2],[0.5,0.5,1,1,1],[1,0.5,0.5,1,1],[1,1,0.5,0.5,1],[2,0.5,0.5,1],[1,1,1,0.5,0.5],[2,2]];
    const lo = dia('D', 4), hi = dia('G', 5); let cur = key.startsWith('A') ? dia('A', 4) : key.startsWith('E') ? dia('E', 4) : dia(key[0], 4);
    if (cur < lo) cur += 7;
    notes = [];
    for (let bar = 0; bar < 8; bar++) {
      const p = bar === 7 ? [2, 2] : pick(pats);
      p.forEach((dur, i) => {
        if (!(bar === 0 && i === 0)) { const step = pick([-1,-1,1,1,-2,2,-1,1,3,-3,0]); cur = Math.max(lo, Math.min(hi, cur + step)); }
        if (bar === 7 && i === 1) { cur = key.startsWith('A') ? dia('A', 4) : key.startsWith('E') ? dia('E', 4) : dia(key[0], 4); if (cur < lo) cur += 7; }
        notes.push({bar, dur, d: cur});
      });
    }
  };
  const draw = () => {
    const W = 980, rowH = 136, perRow = 4, rows = 2, H = rows * rowH + 10, line0 = 40; const tsX = 70 + RK[key].sig.length * 12;
    let g = `<svg viewBox="0 0 ${W} ${H}" class="staff" role="img" aria-label="Leitura">`;
    const yOf = (d, r) => r * rowH + line0 + 4 * 10 - (d - dia('E', 4)) * 5;
    for (let r = 0; r < rows; r++) {
      for (let l = 0; l < 5; l++) g += `<line x1="10" x2="${W - 10}" y1="${r * rowH + line0 + l * 10}" y2="${r * rowH + line0 + l * 10}" class="st-line"/>`;
      g += `<text x="14" y="${r * rowH + line0 + 34}" class="st-clef">𝄞</text><text x="24" y="${r * rowH + line0 + 58}" class="st-8">8</text>`;
      RK[key].sig.forEach((acc, i) => { const L = acc[0], d = acc[1] === '#' ? ({F: dia('F', 5), C: dia('C', 5)})[L] : ({B: dia('B', 4)})[L]; g += `<text x="${52 + i * 12}" y="${yOf(d, r) + 5}" class="st-acc">${acc[1] === '#' ? '♯' : '♭'}</text>`; });
      if (r === 0) g += `<text x="${tsX}" y="${line0 + 18}" class="st-ts">4</text><text x="${tsX}" y="${line0 + 38}" class="st-ts">4</text>`;
      g += `<line x1="${W - 10}" x2="${W - 10}" y1="${r * rowH + line0}" y2="${r * rowH + line0 + 40}" class="st-bar"/>`;
    }
    const x0 = tsX + 30, bw = (W - 10 - x0) / perRow;
    notes.forEach(n => { n.beamStart = false; n.beamed = false; });
    notes.forEach((n, i) => { const nb = notes[i + 1]; if (n.dur === 0.5 && !n.beamed && nb && nb.dur === 0.5 && nb.bar === n.bar) { n.beamStart = true; nb.beamed = true; } });
    notes.forEach((n, i) => {
      const r = Math.floor(n.bar / perRow), b = n.bar % perRow;
      const before = notes.filter((m, k) => k < i && m.bar === n.bar).reduce((s, m) => s + m.dur, 0);
      const x = x0 + b * bw + 16 + before / 4 * (bw - 24), y = yOf(n.d, r); n.x = x; n.y = y; n.r = r;
      const mid = dia('B', 4), up = n.d < mid;
      for (let ld = dia('C', 4); ld >= n.d; ld -= 2) g += `<line x1="${x - 10}" x2="${x + 10}" y1="${yOf(ld, r)}" y2="${yOf(ld, r)}" class="st-line"/>`;
      for (let ld = dia('A', 5); ld <= n.d; ld += 2) g += `<line x1="${x - 10}" x2="${x + 10}" y1="${yOf(ld, r)}" y2="${yOf(ld, r)}" class="st-line"/>`;
      g += `<ellipse cx="${x}" cy="${y}" rx="6.5" ry="4.8" transform="rotate(-20 ${x} ${y})" class="st-head${n.dur >= 2 ? ' open' : ''}" data-n="${i}"/>`;
      g += `<text x="${x}" y="${r * rowH + line0 + 84}" class="st-name" data-nm="${i}">${esc(noteName(n.d))}</text><circle cx="${x}" cy="${y}" r="13" class="st-hit" data-n="${i}"/>`;
      const sx = up ? x + 6 : x - 6, sy2 = up ? y - 32 : y + 32;
      if (!n.beamStart && !n.beamed) g += `<line x1="${sx}" x2="${sx}" y1="${y}" y2="${sy2}" class="st-stem"/>`;
    });
    notes.forEach((n, i) => { if (n.beamStart) { const nb = notes[i + 1]; const up = (n.d + nb.d) / 2 < dia('B', 4); const y = up ? Math.min(n.y, nb.y) - 32 : Math.max(n.y, nb.y) + 32; const sx1 = up ? n.x + 6 : n.x - 6, sx2 = up ? nb.x + 6 : nb.x - 6; g += `<line x1="${sx1}" x2="${sx2}" y1="${y}" y2="${y}" class="st-beam"/>`; g += `<line x1="${sx1}" x2="${sx1}" y1="${n.y}" y2="${y}" class="st-stem"/><line x1="${sx2}" x2="${sx2}" y1="${nb.y}" y2="${y}" class="st-stem"/>`; } });
    for (let b = 1; b < 8; b++) if (b % perRow) g += `<line x1="${x0 + (b % perRow) * bw}" x2="${x0 + (b % perRow) * bw}" y1="${Math.floor(b / perRow) * rowH + line0}" y2="${Math.floor(b / perRow) * rowH + line0 + 40}" class="st-bar"/>`;
    g += '</svg>';
    el.innerHTML = `<div class="ctrls"><label class="sel">Tonalidade <select data-k="key">${opts(Object.entries(RK).map(([k, v]) => [k, v.name]), key)}</select></label>
      <label class="sel">BPM <input data-k="bpm" type="number" value="${bpm}" min="30" max="160" inputmode="numeric"></label>
      <button class="btn" data-new>Nova leitura</button></div>
      <div class="row"><button class="btn primary" data-practice>${btnLabel('practice', 'Praticar com metrônomo')}</button>
      <button class="btn" data-play>${btnLabel('listen', 'Ouvir para conferir')}</button>
      ${run || paused ? '<button class="btn" data-restart>⏮ Do início</button>' : ''}
      <button class="pill${metro ? ' on' : ''}" data-metro>Metrônomo ${metro ? 'ligado' : 'desligado'}</button>
      <button class="pill${names ? ' on' : ''}" data-names>${names ? 'Esconder notas' : 'Mostrar notas'}</button></div>
      <div class="st-scroll${names ? ' names' : ''}">${g}</div>
      <p class="hint st-info">Praticar: um compasso de contagem e o metrônomo; o cursor mostra onde você deveria estar. Ouvir: toca a leitura para conferir. Toque numa nota para ouvir e ver o nome e a digitação.</p>
      <p class="hint">Primeira posição. O violão soa uma oitava abaixo do escrito (o 8 sob a clave).</p>`;
  };
  const flatKey = () => key === 'F';
  function noteName(d) { const m = midiOf(d); return M.name(m, flatKey()); }
  const finger = m => { const open = {1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40}; for (const s of [1,2,3,4,5,6]) { const f = m - open[s]; if (f >= 0 && f <= 4) return {s, f}; } return null; };
  function btnLabel(mode, idle) { if (run && run.mode === mode) return '⏸ Pausar'; if (paused && paused.mode === mode) return '▶ Continuar'; return '▶ ' + idle; }
  const rdMe = {};
  const halt = () => { A.cancel(rdMe); if (!run) return; run.on = false; clearInterval(run.iv); run.to.forEach(clearTimeout); run = null; };
  const stop = () => { halt(); paused = null; el.querySelectorAll('.st-head.now').forEach(h => h.classList.remove('now')); draw(); };
  const pause = () => { if (!run) return; const q = run.q, beat = (A.ctx().currentTime - run.t0) / q - run.count + run.from; const m = run.mode; halt(); paused = {mode: m, beat: Math.max(0, Math.floor(beat))}; draw(); const h = el.querySelectorAll('.st-head')[noteAt(paused.beat)]; h && h.classList.add('now'); };
  const noteAt = beat => { let b = 0; for (let i = 0; i < notes.length; i++) { if (b + notes[i].dur > beat) return i; b += notes[i].dur; } return notes.length - 1; };
  const start = (mode, from = 0) => {
    halt(); paused = null; const c = A.ctx(), q = 60 / bpm, count = 4, total = notes.reduce((s, n) => s + n.dur, 0);
    const evs = []; let b = 0;
    for (let k = 0; k < count; k++) evs.push({t: k, click: k === 0 ? 2 : 1});
    if (metro || mode === 'practice') for (let k = Math.ceil(from); k < total; k++) evs.push({t: count + k - from, click: k % 4 === 0 ? 2 : 1});
    notes.forEach((n, i) => { if (b >= from) evs.push({t: count + b - from, note: i}); b += n.dur; });
    evs.push({t: count + total - from + 0.5, end: true});
    evs.sort((x, y) => x.t - y.t);
    run = {mode, on: true, t0: c.currentTime + 0.15, evs, k: 0, to: [], count, from, q}; draw();
    const heads = () => el.querySelectorAll('.st-head');
    run.iv = setInterval(() => A.with(rdMe, () => {
      if (!run || !run.on) return;
      while (run.k < run.evs.length && run.t0 + run.evs[run.k].t * q < c.currentTime + 0.15) {
        const e = run.evs[run.k++], when = run.t0 + e.t * q, d = Math.max(0, (when - c.currentTime) * 1000);
        if (e.click) A.tone(when, e.click === 2 ? 1560 : 1040, e.click === 2 ? 0.45 : 0.3, 0.05);
        if (e.note != null) { const n = notes[e.note]; if (mode === 'listen') A.pluck(midiOf(n.d) - 12, when, 0.7, n.dur * q + 0.2); run.to.push(setTimeout(() => { heads().forEach(h => h.classList.remove('now')); const h = heads()[e.note]; h && h.classList.add('now'); const sc = el.querySelector('.st-scroll'); if (sc && h) { const r = h.getBoundingClientRect(), sr = sc.getBoundingClientRect(); if (r.right > sr.right - 30) sc.scrollLeft += r.left - sr.left - 60; } }, d)); }
        if (e.end) run.to.push(setTimeout(() => { run && (run.on = false); paused = null; clearInterval(run && run.iv); run = null; el.querySelectorAll('.st-head.now').forEach(h => h.classList.remove('now')); draw(); }, d + 600));
      }
    }), 25);
  };
  el.onclick = e => {
    const hit = e.target.closest('[data-n]');
    if (hit) { const i = +hit.dataset.n, n = notes[i], m = midiOf(n.d), fg = finger(m - 12); A.pluck(m - 12, 0, 0.8, 1.4); const t = el.querySelector(`[data-nm="${i}"]`); if (t) t.classList.add('rev'); const info = el.querySelector('.st-info'); if (info) info.textContent = `Nota ${i + 1}: ${noteName(n.d)}` + (fg ? ` · corda ${fg.s}, ${fg.f ? 'casa ' + fg.f : 'solta'}` : ''); return; }
    const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
    if ('new' in d) { stop(); gen(); draw(); }
    else if ('play' in d || 'practice' in d) { const m = 'play' in d ? 'listen' : 'practice'; if (run && run.mode === m) pause(); else if (paused && paused.mode === m) start(m, paused.beat); else start(m); }
    else if ('restart' in d) { const m = (run || paused || {}).mode || 'practice'; start(m); }
    else if ('metro' in d) { metro = !metro; if (!run) draw(); else { t.classList.toggle('on', metro); t.textContent = 'Metrônomo ' + (metro ? 'ligado' : 'desligado'); } }
    else if ('names' in d) { names = !names; el.querySelector('.st-scroll').classList.toggle('names', names); t.classList.toggle('on', names); t.textContent = names ? 'Esconder notas' : 'Mostrar notas'; }
  };
  el.onchange = e => { const k = e.target.dataset.k; if (k === 'key') { stop(); key = e.target.value; gen(); draw(); } if (k === 'bpm') { bpm = Math.max(30, Math.min(160, +e.target.value || 60)); } };
  gen(); draw(); return {stop};
};

// ---------------- gravador ----------------
T.recorder = (el, cfg = {}) => {
  const r = new A.Recorder(); let on = false, t0 = 0, iv = null; const ctxName = cfg.title || 'Livre';
  const list = () => E.S.list('rec/').filter(x => cfg.all || x.ctx === ctxName).sort((a, b) => b.at - a.at);
  const draw = () => {
    const ls = list();
    el.innerHTML = `<div class="rec"><div class="row"><button class="btn ${on ? 'danger' : 'primary'}" data-rec>${on ? 'Parar gravação' : 'Gravar'}</button><span class="rec-t">${on ? '00:00' : ''}</span></div>
      <div class="recs">${ls.length ? ls.map(x => `<div class="recl" data-id="${x.id}"><div><b>${esc(x.title)}</b><small>${new Date(x.at).toLocaleDateString('pt-BR')} · ${Math.round(x.dur)} s</small></div>
        <div class="row tight"><button class="pill" data-play="${x.id}">Ouvir</button><select data-rate="${x.id}" aria-label="Velocidade">${opts([[0.5,'0,5×'],[0.75,'0,75×'],[1,'1×'],[1.25,'1,25×']], 1)}</select><button class="pill" data-loop="${x.id}">Loop</button><button class="pill" data-del="${x.id}">Apagar</button></div><audio preload="none"></audio></div>`).join('') : '<p class="hint">Nenhuma gravação aqui ainda.</p>'}</div></div>`;
  };
  el.onclick = async e => {
    const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
    if ('rec' in d) {
      if (!on) { try { await r.start(); on = true; t0 = Date.now(); draw(); iv = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); const n = el.querySelector('.rec-t'); if (n) n.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }, 500); } catch (err) { el.querySelector('.recs').innerHTML = '<p class="hint">Sem acesso ao microfone. Permita o microfone nos ajustes do navegador ou do aparelho.</p>'; } }
      else { clearInterval(iv); on = false; const {blob, dur} = await r.stop(); const id = uid(); await E.S.putBlob(id, blob); E.S.set('rec/' + id, {id, title: ctxName + ' · ' + new Date().toLocaleDateString('pt-BR'), ctx: ctxName, at: Date.now(), dur, mime: blob.type}); draw(); }
      return;
    }
    const id = d.play || d.loop || d.del; if (!id) return;
    const row = el.querySelector(`.recl[data-id="${id}"]`), au = row.querySelector('audio');
    if (d.del) { E.S.del('rec/' + id); E.S.delBlob(id); draw(); return; }
    if (!au.src) { const v = E.S.get('rec/' + id); const b = await E.S.fetchRec(v); if (!b) { t.textContent = 'Indisponível'; return; } au.src = URL.createObjectURL(b); au.controls = true; }
    au.playbackRate = +row.querySelector('select').value; if ('preservesPitch' in au) au.preservesPitch = true;
    if (d.loop) { au.loop = !au.loop; t.classList.toggle('on', au.loop); }
    au.play();
  };
  el.onchange = e => { const id = e.target.dataset.rate; if (id) { const au = el.querySelector(`.recl[data-id="${id}"] audio`); au.playbackRate = +e.target.value; } };
  draw(); return {stop: () => { if (on) { clearInterval(iv); r.stop(); } }};
};

// ---------------- roleta, desafio, cronômetro, gerador ----------------
T.roulette = el => {
  let cur = null; const ring = [0,5,10,3,8,1,6,11,4,9,2,7];
  const draw = () => { el.innerHTML = `<div class="roul"><div class="roul-key">${cur === null ? '–' : keyName(cur)}</div><div class="ring">${ring.map(k => `<span class="${k === cur ? 'on' : ''}">${keyName(k)}</span>`).join('')}</div><div class="row"><button class="btn primary" data-spin>Sortear tonalidade</button><button class="btn" data-next>Próxima no ciclo de 4ªs</button></div></div>`; };
  el.onclick = e => { const t = e.target.closest('button'); if (!t) return; if ('spin' in t.dataset) { let k; do { k = pick(ring); } while (k === cur); cur = k; } else cur = cur === null ? 0 : ring[(ring.indexOf(cur) + 1) % 12]; draw(); A.pluck(48 + cur, 0, 0.6, 1.4); };
  draw(); return {stop() {}};
};
const DARES = ['Improvise só com 3 notas.','Toque só nas cordas 2 e 3.','Toque uma música que você ama em outra tonalidade.','Faça uma levada usando só o polegar e um dedo.','Toque uma melodia inteira só na corda 1.','Repita uma frase e mude só o ritmo dela.','Toque um acorde e troque uma nota de cada vez.','Toque a mesma ideia bem baixinho e depois bem forte.','Toque uma ciranda num andamento bem diferente.','Toque sem usar o dedo 1 da mão esquerda.','Invente uma levada com uma batida percussiva no tampo.','Toque um acorde de sétima maior em três regiões do braço.','Faça uma frase que termine na 3ª do acorde.','Toque uma progressão só com shells.','Rearmonize os 4 primeiros compassos de uma música conhecida.','Improvise usando só semínimas, depois só tercinas.'];
T.DARES = DARES;
T.dare = el => { el.innerHTML = `<div class="dare"><p class="dare-t">Sorteie e faça por 2 minutos.</p><button class="btn" data-roll>Sortear desafio</button></div>`; el.onclick = e => { if (e.target.closest('[data-roll]')) el.querySelector('.dare-t').textContent = pick(DARES); }; return {stop() {}}; };
T.timer = (el, cfg = {}) => {
  let on = false, t0 = 0, acc = 0, iv = null, cd = (cfg.min || 0) * 60000;
  const fmt = ms => { const s = Math.max(0, Math.round(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const cur = () => acc + (on ? Date.now() - t0 : 0);
  const draw = () => { el.innerHTML = `<div class="timer"><div class="clock">${cd ? fmt(cd - cur()) : fmt(cur())}</div><div class="row"><button class="btn primary" data-go>${on ? 'Pausar' : 'Iniciar'}</button><button class="btn" data-zero>Zerar</button></div><div class="seg-row"><span class="lbl">Contagem regressiva</span>${[0,2,5,10,15,20].map(m => `<button class="pill${cd === m * 60000 ? ' on' : ''}" data-cd="${m}">${m ? m + ' min' : 'livre'}</button>`).join('')}</div></div>`; };
  el.onclick = e => { const t = e.target.closest('button'); if (!t) return; const d = t.dataset; if ('go' in d) { if (on) { acc += Date.now() - t0; on = false; clearInterval(iv); } else { t0 = Date.now(); on = true; iv = setInterval(() => { const c = el.querySelector('.clock'); if (c) c.textContent = cd ? fmt(cd - cur()) : fmt(cur()); if (cd && cur() >= cd) { on = false; clearInterval(iv); A.beep(); draw(); } }, 250); } } if ('zero' in d) { acc = 0; t0 = Date.now(); } if (d.cd !== undefined) { cd = +d.cd * 60000; acc = 0; on = false; clearInterval(iv); } draw(); };
  draw(); return {stop: () => clearInterval(iv)};
};
const GEN = {
  'Técnica': ['Alternância i-m na corda {s}, semicolcheias a {bpm}.','Arpejo p-i-m-a-m-i em {k} maior, a {bpm}.','Ligados {par} na corda {s}, um por tempo a {bpm}.','Escala de {k} maior numa região, i-m apoyando, a {bpm}.'],
  'Braço': ['Ache todos os {n} do braço em 15 segundos.','Toque a 3ª e a 7ª de {kc}7M nas cordas 6, 5 e 4.','{k} maior na região {r} do CAGED, subindo e descendo.','{k} maior numa corda só, a corda {s}, da casa 0 à 12.'],
  'Harmonia': ['II–V–I em {k} com shells.','As 4 inversões de {kc}7M em drop 2 nas cordas 2 a 5.','{kc}7 em três voicings diferentes, comparando o som.','Rearmonize 4 compassos em {k} com uma dominante secundária.'],
  'Ritmo': ['Bossa em {kc}m7 com metrônomo só no 2 e 4, a {bpm}.','Uma levada sua com o acento deslocado para o contratempo.','Pirâmide rítmica a {bpm}: colcheia, tercina, semicolcheia.'],
  'Improvisação': ['Improvise 2 minutos sobre II–V em {k} mirando 3ªs.','Um motivo de 3 notas em {k}, desenvolvido por 8 compassos.','Pergunta e resposta em {k}: a pergunta termina na 5ª, a resposta na tônica.']
};
T.generator = el => {
  let cat = 'Técnica', txt = '';
  const fill = s => s.replace('{kc}', (k => M.letter(k, M.prefersFlat(k)))(pick(KEYS))).replace('{k}', keyName(pick(KEYS))).replace('{s}', pick([1,2,3])).replace('{bpm}', pick([60,64,68,72,76,80])).replace('{par}', pick(['1-2','2-3','3-4','1-3','2-4'])).replace('{n}', M.name(pick([0,2,4,5,7,9,11]))).replace('{r}', pick(['C','A','G','E','D']));
  const draw = () => { el.innerHTML = `<div class="gen"><div class="seg-row">${Object.keys(GEN).map(c => `<button class="pill${c === cat ? ' on' : ''}" data-c="${c}">${c}</button>`).join('')}</div><p class="gen-t">${esc(txt || 'Escolha uma área e gere um exercício equivalente.')}</p><button class="btn primary" data-go>Gerar exercício</button></div>`; };
  el.onclick = e => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.c) cat = t.dataset.c; if ('go' in t.dataset) txt = fill(pick(GEN[cat])); draw(); };
  draw(); return {stop() {}};
};

// ---------------- flashcards com revisão espaçada ----------------
const BOX = [0, 1, 2, 4, 8, 16, 32];
function decks() {
  const out = [];
  for (const s of [6,5,4,3,2,1]) for (const f of [1,3,5,7,8,10,12]) out.push({id: `n-${s}-${f}`, deck: 'Notas no braço', q: `Corda ${s}, casa ${f}`, a: M.name(M.midiAt(s, f))});
  for (const q of ['7M','7','m7','m7(b5)','dim7','m7M','6','m6','7M(9)','7(9)','m7(9)','6/9','7(13)','7(b9)','7(#9)']) out.push({id: 'c-' + q, deck: 'Fórmulas de acordes', q: 'Graus do acorde ' + q, a: M.CH[q].l.join(' – ')});
  for (const k of [0,7,2,5,10,3,9,4]) { const fl = M.prefersFlat(k), f = M.fieldOf(k); out.push({id: 'v-' + k, deck: 'Campo harmônico', q: `V7 de ${M.name(k, fl)} maior`, a: M.letter(f[4].root, fl) + '7'}); out.push({id: 'ii-' + k, deck: 'Campo harmônico', q: `IIm7 de ${M.name(k, fl)} maior`, a: M.letter(f[1].root, fl) + 'm7'}); out.push({id: 'sv-' + k, deck: 'Campo harmônico', q: `SubV de ${M.letter(f[4].root, fl)}7`, a: M.letter(f[4].root + 6, true) + '7'}); }
  return out;
}
T.decks = decks;
T.dueCount = () => { const now = Date.now(); return decks().filter(c => { const s = E.S.get('card/' + c.id); return !s || s.due <= now; }).length; };
T.flashcards = (el, cfg = {}, ctx = {}) => {
  let deck = cfg.deck || 'todos', cur = null, show = false, done = 0;
  const all = decks();
  const due = () => { const now = Date.now(); return all.filter(c => deck === 'todos' || c.deck === deck).filter(c => { const s = E.S.get('card/' + c.id); return !s || s.due <= now; }); };
  const nxt = () => { const d = due(); cur = d.length ? pick(d.slice(0, 20)) : null; show = false; draw(); };
  const draw = () => {
    const names = ['todos', ...new Set(all.map(c => c.deck))];
    el.innerHTML = `<div class="cards"><div class="seg-row">${names.map(n => `<button class="pill${n === deck ? ' on' : ''}" data-deck="${esc(n)}">${n === 'todos' ? 'Todos' : esc(n)}</button>`).join('')}</div>
      ${cur ? `<div class="flash"><p class="lbl">${esc(cur.deck)}</p><p class="fq">${esc(cur.q)}</p>${show ? `<p class="fa">${esc(cur.a)}</p><div class="row"><button class="btn" data-g="0">Errei</button><button class="btn" data-g="1">Difícil</button><button class="btn primary" data-g="2">Sabia</button></div>` : '<button class="btn primary" data-show>Mostrar resposta</button>'}</div>` : `<div class="result"><b>Em dia</b><span>Nenhum cartão para revisar agora${done ? ' · ' + done + ' revisados' : ''}.</span></div>`}
      <p class="hint">${due().length} para revisar. Quem você sabe volta em dias; quem você erra volta amanhã.</p></div>`;
  };
  el.onclick = e => {
    const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
    if (d.deck) { deck = d.deck; return nxt(); }
    if ('show' in d) { show = true; return draw(); }
    if (d.g !== undefined) { const s = E.S.get('card/' + cur.id, {box: 0}); let box = +d.g === 0 ? 1 : +d.g === 1 ? Math.max(1, s.box) : Math.min(6, s.box + 1); E.S.set('card/' + cur.id, {box, due: Date.now() + BOX[box] * 864e5 - 36e5, at: Date.now()}); done++; nxt(); }
  };
  nxt(); return {stop() {}};
};

// ---------------- teoria (teste com correção) ----------------
T.theoryQ = () => {
  const k = pick([0,7,2,9,5,10,3,8]), fl = M.prefersFlat(k), f = M.fieldOf(k), kn = M.name(k, fl);
  const L = pc => M.letter(pc, fl);
  const types = [
    () => ({q: `Qual é o V7 de ${kn} maior?`, a: L(f[4].root) + '7', w: [L(f[3].root) + '7', L(f[1].root) + '7', L(k) + '7']}),
    () => ({q: `Qual é o IIm7 de ${kn} maior?`, a: L(f[1].root) + 'm7', w: [L(f[2].root) + 'm7', L(f[5].root) + 'm7', L(f[4].root) + 'm7']}),
    () => { const d = pick([1,2,3,5]); const tgt = f[d]; return {q: `Em ${kn} maior, qual é a dominante secundária que resolve em ${L(tgt.root) + tgt.q}?`, a: L(tgt.root + 7) + '7', w: [L(tgt.root + 5) + '7', L(tgt.root + 2) + '7', L(tgt.root - 1) + '7']}; },
    () => ({q: `Qual é o subV de ${L(f[4].root)}7?`, a: M.letter(f[4].root + 6, true) + '7', w: [M.letter(f[4].root + 5, true) + '7', M.letter(f[4].root + 7, true) + '7', M.letter(f[4].root + 1, true) + '7']}),
    () => { const d = pick([0,1,2,3,4,5,6]); const c = f[d]; const fn = [0,2,5].includes(d) ? 'Tônica' : [1,3].includes(d) ? 'Subdominante' : 'Dominante'; return {q: `Em ${kn} maior, qual é a função de ${L(c.root) + c.q}?`, a: fn, w: ['Tônica','Subdominante','Dominante'].filter(x => x !== fn)}; },
    () => { const q = pick(['7M','7','m7','m7(b5)']); const r = pick([0,2,4,5,7,9,10,3]); const flr = M.prefersFlat(r); const notes = M.CH[q].i.map(x => M.name(r + x, flr)).join(', '); const wrong = q === '7M' ? '7' : q === '7' ? '7M' : q === 'm7' ? 'm7(b5)' : 'm7'; return {q: `Quais notas formam ${M.letter(r, flr) + q}?`, a: notes, w: [M.CH[wrong].i.map(x => M.name(r + x, flr)).join(', '), M.CH[q].i.map(x => M.name(r + x + (x === 7 ? 1 : 0), flr)).join(', ')].filter(x => x !== notes)}; },
    () => ({q: `Qual é o relativo menor de ${kn} maior?`, a: M.name(k + 9, fl) + ' menor', w: [M.name(k + 4, fl) + ' menor', M.name(k + 2, fl) + ' menor']})
  ];
  const t = pick(types)(); const o = [t.a, ...[...new Set(t.w)].filter(x => x !== t.a)].sort(() => Math.random() - 0.5); return {q: t.q, o, a: o.indexOf(t.a)};
};

E.T = T;
})();
