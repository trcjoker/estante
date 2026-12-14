/* Teoria: notas, escalas, acordes, braço, voicings, regiões CAGED, 3 notas por corda. */
window.E = window.E || {};
(() => {
const SH = ['Dó','Dó#','Ré','Ré#','Mi','Fá','Fá#','Sol','Sol#','Lá','Lá#','Si'];
const FL = ['Dó','Réb','Ré','Mib','Mi','Fá','Solb','Sol','Láb','Lá','Sib','Si'];
const LS = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const LF = ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
const FLATKEYS = new Set([1,3,5,8,10]);
const pcm = n => ((n % 12) + 12) % 12;
const name = (pc, flat) => (flat ? FL : SH)[pcm(pc)];
const letter = (pc, flat) => (flat ? LF : LS)[pcm(pc)];
const prefersFlat = root => FLATKEYS.has(pcm(root));
// cordas 1 (Mi agudo) a 6 (Mi grave)
const TUNING = {1:64, 2:59, 3:55, 4:50, 5:45, 6:40};
const midiAt = (s, f) => TUNING[s] + f;

const SCALES = {
  'maior':[0,2,4,5,7,9,11], 'dórico':[0,2,3,5,7,9,10], 'frígio':[0,1,3,5,7,8,10], 'lídio':[0,2,4,6,7,9,11],
  'mixolídio':[0,2,4,5,7,9,10], 'menor natural':[0,2,3,5,7,8,10], 'lócrio':[0,1,3,5,6,8,10],
  'menor harmônica':[0,2,3,5,7,8,11], 'menor melódica':[0,2,3,5,7,9,11], 'lídio b7':[0,2,4,6,7,9,10],
  'alterada':[0,1,3,4,6,8,10], 'pentatônica maior':[0,2,4,7,9], 'pentatônica menor':[0,3,5,7,10],
  'blues':[0,3,5,6,7,10], 'diminuta (tom-semitom)':[0,2,3,5,6,8,9,11], 'diminuta dominante':[0,1,3,4,6,7,9,10],
  'tons inteiros':[0,2,4,6,8,10]
};
const BASE_LABEL = ['1','b2','2','b3','3','4','b5','5','b6','6','b7','7'];
function degreeLabel(semi, set) {
  semi = pcm(semi);
  const has = x => set && set.includes(x);
  if (semi === 6 && has(7)) return '#4';
  if (semi === 8 && has(7) === false && set) return '#5';
  if (semi === 3 && has(4)) return '#2';
  if (semi === 1 && set && set.length === 7 && has(4) && has(3)) return 'b9';
  return BASE_LABEL[semi];
}

const CH = {
  '':{i:[0,4,7],l:['1','3','5']}, 'm':{i:[0,3,7],l:['1','b3','5']}, 'dim':{i:[0,3,6],l:['1','b3','b5']},
  'aug':{i:[0,4,8],l:['1','3','#5']}, 'sus4':{i:[0,5,7],l:['1','4','5']}, 'sus2':{i:[0,2,7],l:['1','2','5']},
  '7M':{i:[0,4,7,11],l:['1','3','5','7']}, '7':{i:[0,4,7,10],l:['1','3','5','b7']},
  'm7':{i:[0,3,7,10],l:['1','b3','5','b7']}, 'm7(b5)':{i:[0,3,6,10],l:['1','b3','b5','b7']},
  'dim7':{i:[0,3,6,9],l:['1','b3','b5','bb7']}, 'm7M':{i:[0,3,7,11],l:['1','b3','5','7']},
  '6':{i:[0,4,7,9],l:['1','3','5','6']}, 'm6':{i:[0,3,7,9],l:['1','b3','5','6']},
  '7sus4':{i:[0,5,7,10],l:['1','4','5','b7']},
  '7M(9)':{i:[4,7,11,14],l:['3','5','7','9'],rootless:1}, '6/9':{i:[0,4,9,14],l:['1','3','6','9']},
  'm7(9)':{i:[3,7,10,14],l:['b3','5','b7','9'],rootless:1}, 'm7(11)':{i:[0,3,10,17],l:['1','b3','b7','11']},
  '7(9)':{i:[4,7,10,14],l:['3','5','b7','9'],rootless:1}, '7(13)':{i:[0,4,10,21],l:['1','3','b7','13']},
  '7(b9)':{i:[4,7,10,13],l:['3','5','b7','b9'],rootless:1}, '7(#9)':{i:[0,4,10,15],l:['1','3','b7','#9']},
  '7(#11)':{i:[0,4,10,18],l:['1','3','b7','#11']}, '7(b13)':{i:[0,4,10,20],l:['1','3','b7','b13']},
  '7M(#11)':{i:[0,4,11,18],l:['1','3','7','#11']}
};
const QUALITIES = Object.keys(CH);
// rótulo de grau de uma classe de altura dentro de um acorde
function chordLabel(q, semi) {
  const c = CH[q]; if (!c) return BASE_LABEL[pcm(semi)];
  const k = c.i.findIndex(x => pcm(x) === pcm(semi));
  if (k >= 0) return c.l[k];
  return BASE_LABEL[pcm(semi)];
}

// Cifra: "Dm7", "A7(b9)", "C6/9", "Bb7(13)", "F#m7(b5)", "C"
function parseChord(sym) {
  const m = String(sym).trim().match(/^([A-G])([#b]?)(.*)$/);
  if (!m) return null;
  let root = LS.indexOf(m[1]) + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  let q = m[3] || '';
  let bass = null;
  const sl = q.match(/^(.*)\/([A-G][#b]?)$/);
  if (sl && !CH[q]) { q = sl[1]; const b = sl[2]; bass = LS.indexOf(b[0]) + (b[1] === '#' ? 1 : b[1] === 'b' ? -1 : 0); }
  const alias = {'maj7':'7M','M7':'7M','7M':'7M','-7':'m7','ø':'m7(b5)','m7b5':'m7(b5)','°':'dim','o7':'dim7','°7':'dim7','69':'6/9','7b9':'7(b9)','7#9':'7(#9)','713':'7(13)','9':'7(9)','m9':'m7(9)','m11':'m7(11)','7M9':'7M(9)','maj9':'7M(9)'};
  if (!CH[q] && alias[q]) q = alias[q];
  if (!CH[q]) {
    // tenta a qualidade-base: corta tensões entre parênteses
    const b = q.replace(/\(.*\)$/, '');
    q = CH[b] ? b : (b.startsWith('m') ? 'm7' : '7');
  }
  return {sym, root: pcm(root), q, bass: bass === null ? null : pcm(bass), flat: /b/.test(m[2]) || prefersFlat(root)};
}
function chordPcs(c) { return CH[c.q].i.map(x => pcm(c.root + x)); }

// Escala no braço: lista de {s,f,pc,semi}
function scaleNotes(root, scale, from = 0, to = 15, strings = [1,2,3,4,5,6]) {
  const set = SCALES[scale] || SCALES['maior']; const out = [];
  for (const s of strings) for (let f = from; f <= to; f++) {
    const semi = pcm(midiAt(s, f) - root);
    if (set.includes(semi)) out.push({s, f, pc: pcm(root + semi), semi});
  }
  return out;
}
// Regiões CAGED da escala maior (janelas de casas relativas ao shape de Mi)
const CAGED = [['E',-1,2],['D',1,5],['C',4,7],['A',6,10],['G',9,12]];
function cagedRegions(root) {
  const f = pcm(root - 4); // casa da fundamental na corda 6
  let regs = CAGED.map(([n, a, b]) => ({n, lo: f + a, hi: f + b}));
  regs = regs.map(r => r.lo > 12 ? {n: r.n, lo: r.lo - 12, hi: r.hi - 12} : r);
  regs = regs.map(r => r.lo < 0 ? {n: r.n, lo: r.lo + 12, hi: r.hi + 12} : r);
  return regs.sort((a, b) => a.lo - b.lo);
}
// 3 notas por corda começando no grau d (0..6) da escala de 7 notas
function threeNps(root, scale, d) {
  const set = SCALES[scale]; if (!set || set.length !== 7) return [];
  let f6 = 0; while (pcm(midiAt(6, f6) - root) !== set[d]) f6++;
  if (f6 < 1 && d !== 0) f6 += 12;
  const out = []; let pitch = midiAt(6, f6);
  for (const s of [6,5,4,3,2,1]) {
    for (let k = 0; k < 3; k++) {
      out.push({s, f: pitch - TUNING[s], pc: pcm(pitch), semi: pcm(pitch - root)});
      do { pitch++; } while (!set.includes(pcm(pitch - root)));
    }
  }
  return out;
}

// ---------- voicings ----------
const SETS = {
  drop2: [[4,3,2,1],[5,4,3,2],[6,5,4,3]], drop3: [[6,4,3,2],[5,3,2,1]], drop24: [[6,5,3,2],[5,4,2,1]],
  closed: [[4,3,2,1],[5,4,3,2]], triad: [[3,2,1],[4,3,2],[5,4,3],[6,5,4]], spread: [[6,4,3],[5,3,2],[4,2,1]],
  shell: [[6,4,3],[5,4,3],[6,5,4]], quartal: [[6,5,4,3],[5,4,3,2],[4,3,2,1]]
};
const SET_NAMES = s => 'cordas ' + s.join('-');
function orders(pcs, dist, labels) {
  // pcs: classes de altura do acorde em ordem fechada a partir do grau mais grave
  const n = pcs.length, out = [];
  const rots = [...Array(n).keys()].map(k => pcs.slice(k).concat(pcs.slice(0, k)));
  for (const r of rots) {
    if (dist === 'closed' || dist === 'triad') out.push(r);
    else if (dist === 'drop2' && n === 4) out.push([r[2], r[0], r[1], r[3]]);
    else if (dist === 'drop3' && n === 4) out.push([r[1], r[0], r[2], r[3]]);
    else if (dist === 'drop24' && n === 4) out.push([r[0], r[2], r[1], r[3]]);
    else if (dist === 'spread' && n === 3) out.push([r[1], r[0], r[2]]);
  }
  return out;
}
// procura casas para uma ordem de classes de altura num conjunto de cordas (grave → agudo)
function place(order, strings, maxSpan = 3, minF = 0, maxF = 15) {
  const res = [];
  const s0 = strings[0];
  for (let f0 = minF; f0 <= maxF; f0++) {
    if (pcm(midiAt(s0, f0)) !== order[0]) continue;
    const frets = [f0]; let prev = midiAt(s0, f0); let ok = true;
    for (let k = 1; k < order.length; k++) {
      const s = strings[k]; let p = prev + 1;
      while (pcm(p) !== order[k]) p++;
      const f = p - TUNING[s];
      if (f < 0 || f > maxF + 3) { ok = false; break; }
      frets.push(f); prev = p;
    }
    if (!ok) continue;
    const fr = frets.filter(x => x > 0);
    if (fr.length && Math.max(...fr) - Math.min(...fr) > maxSpan) continue;
    if (prev - midiAt(s0, f0) > 28) continue;
    res.push(frets);
  }
  return res;
}
// voicings de um acorde: {strings, frets, midis, labels, inv}
function voicings(root, q, dist, setIdx = null) {
  const c = CH[q]; if (!c) return [];
  let pcs, labs;
  if (dist === 'shell') {
    const i3 = c.i.find(x => [3,4,5].includes(pcm(x))) ?? c.i[1];
    const i7 = c.i.find(x => [9,10,11].includes(pcm(x))) ?? c.i[c.i.length - 1];
    const sets = setIdx === null ? SETS.shell : [SETS.shell[setIdx]];
    const out = [];
    for (const st of sets) {
      const ord = st[0] === 6 && st[1] === 4 ? [0, i7, i3] : [0, i3, i7];
      for (const fr of place(ord.map(x => pcm(root + x)), st, 4)) out.push(mk(st, fr, root, q));
    }
    return out;
  }
  if (dist === 'quartal') {
    const sets = setIdx === null ? SETS.quartal : [SETS.quartal[setIdx]];
    const out = [];
    for (const st of sets) {
      const ord = [0,5,10,15].map(x => pcm(root + x));
      for (const fr of place(ord, st, 4)) out.push(mk(st, fr, root, q, true));
    }
    return out;
  }
  const sorted = [...new Set(c.i.map(pcm))].sort((a, b) => a - b);
  if (dist === 'triad' || dist === 'spread') pcs = (CH[q].i.length === 3 ? CH[q].i : CH[q].i.slice(0, 3)).map(pcm).sort((a,b)=>a-b);
  else pcs = sorted.length === 4 ? sorted : null;
  if (!pcs) return [];
  const abs = pcs.map(x => pcm(root + x));
  const sets = setIdx === null ? SETS[dist] : [SETS[dist][setIdx]];
  const out = [];
  for (const st of sets) for (const ord of orders(abs, dist)) for (const fr of place(ord, st, 3)) out.push(mk(st, fr, root, q));
  out.sort((a, b) => a.pos - b.pos);
  return out;
}
function mk(strings, frets, root, q, quartal) {
  const midis = strings.map((s, k) => midiAt(s, frets[k]));
  const labels = midis.map(m => quartal ? BASE_LABEL[pcm(m - root)] : chordLabel(q, pcm(m - root)));
  const fr = frets.filter(x => x > 0);
  return {strings, frets, midis, labels, pos: fr.length ? Math.min(...fr) : 0, bass: labels[0]};
}
// voicing a partir de um array de 6 casas (corda 6 → 1), 'x' = não toca
function fromFrets(arr, root) {
  const strings = [], frets = [];
  arr.forEach((f, k) => { if (f !== 'x' && f !== null) { strings.push(6 - k); frets.push(+f); } });
  const midis = strings.map((s, k) => midiAt(s, frets[k]));
  const labels = midis.map(m => root == null ? name(m) : BASE_LABEL[pcm(m - root)]);
  const fr = frets.filter(x => x > 0);
  return {strings, frets, midis, labels, pos: fr.length ? Math.min(...fr) : 0};
}
// condução de vozes: escolhe, para cada acorde, o voicing mais próximo do anterior
function voiceLead(chords, dist, setIdx) {
  const opts = chords.map(c => voicings(c.root, c.q, dist, setIdx));
  if (opts.some(o => !o.length)) return null;
  let best = null;
  for (const start of opts[0]) {
    const path = [start]; let cost = 0;
    for (let k = 1; k < opts.length; k++) {
      const prev = path[k - 1];
      let pick = null, pc = 1e9;
      for (const v of opts[k]) {
        if (v.strings.join() !== prev.strings.join()) continue;
        const d = v.midis.reduce((s, m, i) => s + Math.abs(m - prev.midis[i]), 0);
        if (d < pc) { pc = d; pick = v; }
      }
      if (!pick) { cost = 1e9; break; }
      path.push(pick); cost += pc;
    }
    const score = cost + Math.abs(start.pos - 5) * 0.3;
    if (!best || score < best.score) best = {path, score};
  }
  return best && best.path;
}

// campo harmônico maior em tétrades
const FIELD = [['7M',0],['m7',2],['m7',4],['7M',5],['7',7],['m7',9],['m7(b5)',11]];
const ROMAN = ['I','II','III','IV','V','VI','VII'];
function fieldOf(root) { return FIELD.map(([q, s], k) => ({root: pcm(root + s), q, deg: ROMAN[k] + (q.startsWith('m') ? (q === 'm7(b5)' ? 'm7(b5)' : 'm7') : q)})); }
const chordName = (c, flat) => letter(c.root, flat) + c.q;

E.M = {SH, FL, LS, LF, pcm, name, letter, prefersFlat, TUNING, midiAt, SCALES, BASE_LABEL, degreeLabel, CH, QUALITIES,
  chordLabel, parseChord, chordPcs, scaleNotes, cagedRegions, threeNps, SETS, SET_NAMES, voicings, fromFrets, voiceLead,
  fieldOf, chordName, ROMAN};
})();
