/* Demonstrações: frases geradas (arpejo, escala, notas, acordes) tocadas com tablatura, partitura,
   dedos das duas mãos e braço do violão em sincronia, com velocidade ajustável, loop e passo a passo.
   Também as capas e motivos visuais de cada eixo. */
(() => {
const M = E.M, A = E.A, T = E.T, esc = T.esc;
const EX = {};
// evento: {t (tempos), s, f, d (duração em tempos), rh, lh, lig}
EX.build = cfg => {
  const ev = build0(cfg);
  if (cfg.accent && ev.length) { const ts = [...new Set(ev.map(e => e.t))].sort((a, b) => a - b), ev2 = cfg.accent.every || 4, off = cfg.accent.offset || 0; ev.forEach(e => { const k = ts.indexOf(e.t); if ((k - off) % ev2 === 0 && k >= off) e.acc = true; }); }
  return ev;
};
function build0(cfg) {
  const g = cfg.gen || 'notes';
  if (g === 'notes') return (cfg.n || []).map(([t, s, f, d, rh, lh, lig, acc, lab, ghost]) => ({t, s, f, d: d || 0.5, rh: rh || '', lh: lh || '', lig: !!lig, acc: !!acc, lab: lab || undefined, ghost: !!ghost}));
  if (g === 'arp') {
    const out = []; let t = 0;
    for (const step of (cfg.seq || [{f: cfg.chord}])) {
      const dur = step.dur || cfg.dur || 0.5;
      const fr = step.f, played = fr.map((x, k) => x === 'x' ? null : 6 - k).filter(Boolean);
      const bass = step.bass || played[0];
      const map = Object.assign({p: bass, i: 3, m: 2, a: 1}, cfg.map || {});
      const toks = String(step.pat || cfg.pat || 'p i m a').split(/\s+/);
      for (let r = 0; r < (step.reps || cfg.reps || 2); r++) for (const tk of toks) {
        const fs = tk.split('+'); // "p+a" = pinça
        for (const fg of fs) { const s = map[fg]; const f = fr[6 - s]; if (f === 'x' || f == null) continue; out.push({t, s, f: +f, d: step.ring ? Math.max(dur, step.ring) : dur, rh: fg, lh: ''}); }
        t += dur;
      }
    }
    return out;
  }
  if (g === 'scale') {
    let notes;
    const root = cfg.root ?? 0, sc = cfg.scale || 'maior';
    if (String(cfg.region).startsWith('nps')) notes = M.threeNps(root, sc, +String(cfg.region).split(':')[1] || 0);
    else {
      let lo = 0, hi = 4;
      if (String(cfg.region).startsWith('caged')) { const r = M.cagedRegions(root)[+cfg.region.split(':')[1] || 0]; lo = r.lo; hi = r.hi; }
      else if (String(cfg.region).startsWith('pos')) { [lo, hi] = cfg.region.split(':')[1].split('-').map(Number); }
      const cand = M.scaleNotes(root, sc, lo, hi);
      const by = new Map();
      for (const n of cand) { const m = M.midiAt(n.s, n.f); const cur = by.get(m); if (!cur || n.s > cur.s) by.set(m, n); }
      notes = [...by.entries()].sort((a, b) => a[0] - b[0]).map(x => x[1]);
      if (cfg.fromRoot) { const i = notes.findIndex(n => n.semi === 0); const j = notes.map(n => n.semi).lastIndexOf(0); notes = notes.slice(Math.max(0, i), j + 1); }
      notes.forEach(n => n.lh = String(Math.min(4, Math.max(1, n.f - lo + (lo === 0 ? 0 : 1)))));
    }
    let seq = notes.slice(); if ((cfg.dir || 'updown') === 'updown') seq = seq.concat(notes.slice(0, -1).reverse());
    if (cfg.dir === 'down') seq = notes.slice().reverse();
    const rh = (cfg.rh || 'i m').split(/\s+/), d = cfg.dur || 0.5;
    return seq.map((n, k) => ({t: k * d, s: n.s, f: n.f, d, rh: rh[k % rh.length], lh: n.lh || '', semi: n.semi}));
  }
  if (g === 'chords') {
    const chords = cfg.prog.split(/[\s|]+/).filter(Boolean).map(M.parseChord).filter(Boolean);
    const path = M.voiceLead(chords, cfg.dist || 'drop2', cfg.set ?? 1); if (!path) return [];
    const out = [], beats = cfg.beats || 4, hits = cfg.hits || [0];
    path.forEach((v, i) => hits.forEach(h => v.strings.forEach((s, k) => out.push({t: i * beats + h, s, f: v.frets[k], d: hits.length > 1 ? 1 : beats, rh: ['p','i','m','a'][k] || 'a', lh: '', chord: chords[i].sym, lab: v.labels[k]}))));
    return out;
  }
  return [];
}
EX.notesToMidi = ev => ev.map(e => M.midiAt(e.s, e.f));

// --- notação (uma voz) ---
const DIA = {0: [0,0], 1: [0,1], 2: [1,0], 3: [1,1], 4: [2,0], 5: [3,0], 6: [3,1], 7: [4,0], 8: [4,1], 9: [5,0], 10: [5,1], 11: [6,0]};
const DIAF = {0: [0,0], 1: [1,-1], 2: [1,0], 3: [2,-1], 4: [2,0], 5: [3,0], 6: [4,-1], 7: [4,0], 8: [5,-1], 9: [5,0], 10: [6,-1], 11: [6,0]};
function staffSVG(ev, W, x, flat) {
  const groups = []; ev.forEach(e => { const g = groups.find(q => Math.abs(q.t - e.t) < 1e-6); g ? g.n.push(e) : groups.push({t: e.t, d: e.d, n: [e]}); });
  const H = 150, l0 = 40, yOf = d => l0 + 40 - (d - 30) * 5; // E4 = diatônico 30 na linha de baixo
  let g = `<svg viewBox="0 0 ${W} ${H}" class="staff ex-staff" style="--w:${W}px" preserveAspectRatio="xMinYMid meet">`;
  for (let i = 0; i < 5; i++) g += `<line x1="0" x2="${W}" y1="${l0 + i * 10}" y2="${l0 + i * 10}" class="st-line"/>`;
  g += `<text x="6" y="${l0 + 34}" class="st-clef">𝄞</text><text x="16" y="${l0 + 58}" class="st-8">8</text>`;
  groups.forEach(gr => {
    gr.n.forEach(e => {
      const w = M.midiAt(e.s, e.f) + 12, pc = M.pcm(w), oct = Math.floor(w / 12) - 1, [L, acc] = (flat ? DIAF : DIA)[pc], d = L + oct * 7, y = yOf(d), xx = x(gr.t);
      for (let ld = 28; ld >= d; ld -= 2) g += `<line x1="${xx - 9}" x2="${xx + 9}" y1="${yOf(ld)}" y2="${yOf(ld)}" class="st-line"/>`;
      for (let ld = 40; ld <= d; ld += 2) g += `<line x1="${xx - 9}" x2="${xx + 9}" y1="${yOf(ld)}" y2="${yOf(ld)}" class="st-line"/>`;
      if (acc) g += `<text x="${xx - 16}" y="${y + 5}" class="st-acc sm">${acc > 0 ? '♯' : '♭'}</text>`;
      g += `<ellipse cx="${xx}" cy="${y}" rx="6" ry="4.5" transform="rotate(-20 ${xx} ${y})" class="st-head${e.d >= 2 ? ' open' : ''}" data-ev="${ev.indexOf(e)}"/>`;
    });
    const ys = gr.n.map(e => { const w = M.midiAt(e.s, e.f) + 12; const [L] = DIA[M.pcm(w)]; return yOf(L + (Math.floor(w / 12) - 1) * 7); });
    if (gr.d < 4) { const up = Math.max(...ys) > l0 + 20, xx = x(gr.t) + (up ? 6 : -6); const y1 = up ? Math.max(...ys) : Math.min(...ys), y2 = up ? Math.min(...ys) - 30 : Math.max(...ys) + 30;
      g += `<line x1="${xx}" x2="${xx}" y1="${y1}" y2="${y2}" class="st-stem"/>`;
      if (gr.d <= 0.5) g += `<path d="M${xx} ${y2} q 9 ${up ? 8 : -8} 6 ${up ? 18 : -18}" class="st-flag"/>`;
      if (gr.d <= 0.25) g += `<path d="M${xx} ${y2 + (up ? 7 : -7)} q 9 ${up ? 8 : -8} 6 ${up ? 18 : -18}" class="st-flag"/>`; }
  });
  return g + '</svg>';
}
EX.staffSVG = staffSVG;

// --- player ---
const RHC = {g: 'var(--ax-C)', p: 'var(--ax-T)', i: 'var(--ax-R)', m: 'var(--ax-H)', a: 'var(--ax-I)', c: 'var(--ax-P)', '↓': 'var(--ax-X)', '↑': 'var(--ax-X)'};
T.ex = (el, cfg = {}) => {
  const ev = EX.build(cfg).sort((a, b) => a.t - b.t || b.s - a.s);
  if (!ev.length) { el.innerHTML = '<p class="hint">Exemplo indisponível.</p>'; return {stop() {}}; }
  const total = Math.max(...ev.map(e => e.t + e.d)), bpm = cfg.bpm || 70;
  let speed = cfg.speed || 0.75, loop = !!cfg.loop, playing = false, timers = [], stepI = -1, count = cfg.count !== false, pausedAt = null, t0 = 0, from = 0;
  const me = {};
  const gaps = [...new Set(ev.map(e => e.t))].sort((a, b) => a - b).map((t, k, a) => k ? t - a[k - 1] : 9).filter(g => g > 0.05), PX = cfg.px || Math.round(Math.min(110, Math.max(54, 26 / Math.min(1, ...gaps)))), W = Math.max(360, total * PX + 70), x = t => 54 + t * PX;
  const fs = ev.map(e => e.f), lo = Math.max(0, Math.min(...fs) - 1), hi = Math.max(lo + 4, Math.max(...fs) + 1);
  const single = new Set(ev.map(e => e.t)).size === ev.length && !ev.some(e => e.ghost);
  const flat = cfg.flat ?? (cfg.root != null && M.prefersFlat(cfg.root));
  const tab = () => {
    let g = `<svg viewBox="0 0 ${W} 196" class="tab" style="--w:${W}px" preserveAspectRatio="xMinYMid meet">`;
    for (let s = 1; s <= 6; s++) g += `<line x1="40" x2="${W - 6}" y1="${40 + (s - 1) * 18}" y2="${40 + (s - 1) * 18}" class="tb-line"/>`;
    g += `<text x="10" y="70" class="tb-t">T</text><text x="10" y="94" class="tb-t">A</text><text x="10" y="118" class="tb-t">B</text>`;
    for (let b = (cfg.beatsPerBar || 4); b < total; b += (cfg.beatsPerBar || 4)) g += `<line x1="${x(b) - 14}" x2="${x(b) - 14}" y1="40" y2="130" class="tb-bar"/>`;
    ev.forEach((e, i) => {
      const y = 40 + (e.s - 1) * 18;
      g += `<g class="tb-n${e.ghost ? ' ghost' : ''}" data-ev="${i}"><rect x="${x(e.t) - 10}" y="${y - 9}" width="20" height="18" rx="5"/><text x="${x(e.t)}" y="${y + 5}">${e.ghost ? 'x' : e.f}</text></g>`;
      if (e.lig) g += `<path d="M${x(e.t) - 22} ${y - 12} q 11 -10 22 0" class="tb-lig"/>`;
      if (e.rh) g += `<text x="${x(e.t)}" y="${152 + (ev.filter(q => q.t === e.t).indexOf(e)) * 0}" class="tb-rh" style="fill:${RHC[e.rh] || 'var(--mute)'}">${esc(e.rh)}</text>`;
      if (e.lh) g += `<text x="${x(e.t)}" y="28" class="tb-lh">${esc(e.lh)}</text>`;
      if (e.acc && !ev.slice(0, i).some(q => q.acc && q.t === e.t)) g += `<text x="${x(e.t)}" y="13" class="tb-acc">&gt;</text>`;
    });
    const chordsAt = []; ev.forEach(e => { if (e.chord && !chordsAt.find(c => c.t === e.t)) chordsAt.push({t: e.t, c: e.chord}); });
    chordsAt.forEach(c => g += `<text x="${x(c.t)}" y="182" class="tb-ch">${esc(c.c)}</text>`);
    g += `<line class="tb-ph" x1="${x(0)}" x2="${x(0)}" y1="24" y2="160"/>`;
    return g + '</svg>';
  };
  const marks = () => { const seen = new Set(); return ev.filter(e => !e.ghost).filter(e => { const k = e.s + '-' + e.f; if (seen.has(k)) return false; seen.add(k); return true; }).map(e => ({s: e.s, f: e.f, label: e.lab || (cfg.labels === 'notes' ? M.name(M.midiAt(e.s, e.f), flat) : e.semi != null ? M.degreeLabel(e.semi, M.SCALES[cfg.scale]) : (e.lh || M.name(M.midiAt(e.s, e.f), flat))), cls: e.semi === 0 ? 'root' : ''})); };
  const draw = () => {
    el.innerHTML = `<div class="ex">${cfg.title ? `<div class="ex-h"><b>${esc(cfg.title)}</b>${cfg.caption ? `<span>${esc(cfg.caption)}</span>` : ''}</div>` : ''}
      <div class="ex-stage">${cfg.board !== false ? `<div class="fb-scroll ex-board">${T.fretSVG({from: lo, to: hi, marks: marks()})}</div>` : ''}
      ${cfg.staff !== false && single ? `<div class="st-scroll">${staffSVG(ev, W, x, flat)}</div>` : ''}
      <div class="st-scroll">${tab()}</div></div>
      <div class="ex-ctl"><button class="btn primary" data-play>${playing ? '⏸ Pausar' : pausedAt != null ? '▶ Continuar' : '▶ Tocar'}</button>${playing || pausedAt != null ? '<button class="btn" data-restart>⏮ Início</button>' : ''}
        <div class="seg">${[0.5, 0.75, 1, 1.25].map(s => `<button class="pill${s === speed ? ' on' : ''}" data-sp="${s}">${Math.round(bpm * s)}</button>`).join('')}<span class="lbl">BPM</span></div>
        <button class="pill${loop ? ' on' : ''}" data-loop>Loop</button><button class="pill${count ? ' on' : ''}" data-count>Contagem</button><button class="pill" data-step>Passo a passo</button></div>
      <p class="hint ex-legend"><span style="color:${RHC.p}">p</span> polegar · <span style="color:${RHC.i}">i</span> indicador · <span style="color:${RHC.m}">m</span> médio · <span style="color:${RHC.a}">a</span> anelar${ev.some(e => e.lh) ? ' · números em cima: dedos da mão esquerda' : ''}${ev.some(e => e.acc) ? ' · &gt; nota acentuada' : ''}${ev.some(e => e.rh === '↓') ? ' · ↓ ↑ palhetada para baixo e para cima' : ''}${ev.some(e => e.lig) ? ' · arco: ligado ou slide (só a mão esquerda)' : ''}${ev.some(e => e.ghost) ? ' · x: nota abafada ou golpe, sem altura' : ''}</p></div>`;
  };
  const light = i => {
    el.querySelectorAll('.tb-n.now,.fb-dot.flash,.st-head.now').forEach(n => n.classList.remove('now', 'flash'));
    if (i < 0) return;
    const t = ev[i].t, same = ev.map((e, k) => e.t === t ? k : -1).filter(k => k >= 0);
    same.forEach(k => { const n = el.querySelector(`.tb-n[data-ev="${k}"]`); n && n.classList.add('now'); const h = el.querySelector(`.st-head[data-ev="${k}"]`); h && h.classList.add('now'); const d = el.querySelector(`.fb-dot[data-k="${ev[k].s}-${ev[k].f}"]`); d && d.classList.add('flash'); });
    const ph = el.querySelector('.tb-ph'); if (ph) { ph.setAttribute('x1', x(t)); ph.setAttribute('x2', x(t)); }
    const sc = ph && ph.closest('.st-scroll'), k = sc ? sc.scrollWidth / W : 1, px = x(t) * k;
    if (sc && (px > sc.scrollLeft + sc.clientWidth * 0.7 || px < sc.scrollLeft)) el.querySelectorAll('.st-scroll').forEach(n => n.scrollLeft = px - 60 * k);
  };
  const halt = () => { playing = false; timers.forEach(clearTimeout); timers = []; A.cancel(me); };
  const stop = () => { halt(); pausedAt = null; light(-1); };
  const spb = () => 60 / (bpm * speed);
  const pause = () => { const t = Math.max(0, (A.ctx().currentTime - t0) / spb()); halt(); const ts = [...new Set(ev.map(e => e.t))].filter(q => q <= t); pausedAt = ts.length ? ts[ts.length - 1] : 0; draw(); const k = ev.findIndex(e => e.t === pausedAt); light(k); };
  const play = (start = 0, withCount = count) => {
    halt(); pausedAt = null; from = start;
    const c = A.ctx(), q = spb(); let s0 = c.currentTime + 0.12;
    A.with(me, () => {
      if (withCount) { for (let k = 0; k < (cfg.beatsPerBar || 4); k++) A.tone(s0 + k * q, k ? 1000 : 1500, 0.35, 0.05); s0 += (cfg.beatsPerBar || 4) * q; }
      t0 = s0 - start * q; playing = true;
      ev.forEach((e, i) => { if (e.t < start) return; const when = t0 + e.t * q; if (e.ghost) { A.hat(when, 0.12, 0.04); timers.push(setTimeout(() => light(i), (when - c.currentTime) * 1000)); return; } A.pluck(M.midiAt(e.s, e.f), when, Math.min(1, (e.lig ? 0.45 : (e.rh === 'p' ? 0.75 : 0.62)) + (e.acc ? 0.25 : 0)), Math.max(0.4, e.d * q + 0.3)); timers.push(setTimeout(() => light(i), (when - c.currentTime) * 1000)); });
    });
    timers.push(setTimeout(() => { if (!playing) return; if (loop) play(0, false); else { playing = false; timers = []; light(-1); draw(); } }, (t0 + total * q - c.currentTime) * 1000 + 250));
  };
  el.onclick = e => {
    const dot = e.target.closest('.fb-dot'); if (dot) { A.pluck(M.midiAt(+dot.dataset.s, +dot.dataset.f)); return; }
    const n = e.target.closest('.tb-n'); if (n) { const k = +n.dataset.ev; A.pluck(M.midiAt(ev[k].s, ev[k].f)); light(k); return; }
    const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
    if ('play' in d) { if (playing) pause(); else { const st = pausedAt; stepI = -1; play(st ?? 0, count); draw(); } return; }
    if ('restart' in d) { stop(); play(0, count); draw(); return; }
    if (d.sp) { const was = playing; if (was) pause(); speed = +d.sp; if (was) play(pausedAt ?? 0, false); draw(); return; }
    if ('loop' in d) { loop = !loop; t.classList.toggle('on', loop); return; }
    if ('count' in d) { count = !count; t.classList.toggle('on', count); return; }
    if ('step' in d) { stop(); const times = [...new Set(ev.map(q => q.t))]; const curT = stepI >= 0 ? ev[stepI].t : -1; const nt = times.find(q => q > curT) ?? times[0]; stepI = ev.findIndex(q => q.t === nt); ev.filter(q => q.t === nt).forEach(q => A.pluck(M.midiAt(q.s, q.f), 0, 0.7, 1.2)); light(stepI); t.textContent = 'Próxima nota'; return; }
  };
  let syncing = false; el.addEventListener('scroll', e => { const sc = e.target; if (syncing || !sc.classList || !sc.classList.contains('st-scroll')) return; syncing = true; el.querySelectorAll('.st-scroll').forEach(n => { if (n !== sc) n.scrollLeft = sc.scrollLeft; }); requestAnimationFrame(() => syncing = false); }, true);
  draw();
  return {stop};
};

// --- comparação lado a lado ---
T.compare = (el, cfg = {}) => {
  el.innerHTML = `<div class="cmp">${cfg.items.map((it, i) => `<div class="cmp-i"><p class="cmp-l">${esc(it.label)}</p>${it.note ? `<p class="hint">${esc(it.note)}</p>` : ''}<div data-ci="${i}"></div></div>`).join('')}</div>`;
  const inst = cfg.items.map((it, i) => { const d = el.querySelector(`[data-ci="${i}"]`); return it.ex ? T.ex(d, {...it.ex, board: it.ex.board ?? false}) : it.chords ? T.chords(d, it.chords) : null; });
  return {stop: () => inst.forEach(x => x && x.stop && x.stop())};
};

// --- capas e motivos de cada eixo ---
const MOTIF = {
  B: (c) => [0,1,2,3,4,5].map(i => `<line x1="0" x2="200" y1="${30 + i * 22}" y2="${30 + i * 22}" stroke="${c}" stroke-width="${1 + i * 0.5}"/>`).join('') + [40,90,140,190].map(x => `<line x1="${x}" x2="${x}" y1="22" y2="148" stroke="${c}" stroke-width="2"/>`).join('') + `<circle cx="115" cy="96" r="9" fill="${c}"/>`,
  H: (c) => [[60,60],[100,45],[140,70],[80,105],[125,115]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${16 + i * 3}" fill="none" stroke="${c}" stroke-width="3"/>`).join(''),
  R: (c) => [...Array(32).keys()].map(i => { const on = [0,3,6,10,12,16,19,22,26,28].includes(i); return `<rect x="${12 + (i % 8) * 23}" y="${24 + Math.floor(i / 8) * 30}" width="16" height="16" rx="4" fill="${on ? c : 'none'}" stroke="${c}" stroke-width="2"/>`; }).join(''),
  I: (c) => `<path d="M0 100 C 30 40, 60 40, 80 90 S 130 150, 150 80 S 190 30, 210 70" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/><circle cx="80" cy="90" r="7" fill="${c}"/><circle cx="150" cy="80" r="7" fill="${c}"/>`,
  T: (c) => [0,1,2,3].map(i => `<path d="M${50 + i * 32} 150 L${56 + i * 30} ${60 - (i === 1 || i === 2 ? 20 : 0)}" stroke="${c}" stroke-width="12" stroke-linecap="round" fill="none"/>`).join('') + `<path d="M20 140 Q 40 110 52 100" stroke="${c}" stroke-width="12" stroke-linecap="round" fill="none"/>`,
  P: (c) => [0,1,2].map(i => `<path d="M${70 + i * 26} 40 a ${50 + i * 26} ${50 + i * 26} 0 0 1 0 ${100 + i * 0}" fill="none" stroke="${c}" stroke-width="4" opacity="${1 - i * 0.25}"/>`).join('') + `<circle cx="60" cy="90" r="10" fill="${c}"/>`,
  C: (c) => [0,1,2,3,4].map(i => `<line x1="0" x2="200" y1="${50 + i * 14}" y2="${50 + i * 14}" stroke="${c}" stroke-width="2"/>`).join('') + [[50,92],[85,78],[120,64],[155,85]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="8" transform="rotate(-20 ${x} ${y})" fill="${c}"/><line x1="${x + 10}" x2="${x + 10}" y1="${y}" y2="${y - 44}" stroke="${c}" stroke-width="3"/>`).join(''),
  X: (c) => `<path d="M100 30 C 150 30, 165 60, 140 110 C 125 140, 110 150, 100 150 C 90 150, 75 140, 60 110 C 35 60, 50 30, 100 30 Z" fill="none" stroke="${c}" stroke-width="5"/>`
};
T.motif = (ax, color, op = 0.35) => `<svg class="motif" viewBox="0 0 200 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g opacity="${op}">${(MOTIF[ax] || MOTIF.C)(color)}</g></svg>`;
T.cover = (ax, title, sub, kind) => `<div class="cover ax-${ax}">${T.motif(ax, 'var(--axc-ink)', 0.28)}<div class="cover-t"><span class="cover-k">${esc(kind || '')}</span><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div></div>`;
E.EX = EX;
})();
