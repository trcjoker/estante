/* Áudio: som de violão (Karplus-Strong), metrônomo, afinador, gravador, acompanhamento. Tudo offline. */
(() => {
const A = {};
let ctx = null, master = null;
A.ctx = () => {
  if (!ctx) {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.9;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    master.connect(comp); comp.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
};
A.out = () => { A.ctx(); return master; };

// --- dono de cada som: permite parar na hora o que uma ferramenta já agendou ---
const live = new Set(); let owner = null;
A.with = (o, fn) => { const p = owner; owner = o; try { return fn(); } finally { owner = p; } };
const reg = (node, g) => { const r = {node, g, owner}; live.add(r); node.onended = () => live.delete(r); };
A.liveCount = () => live.size;
A.cancel = o => {
  if (!ctx) return; const now = ctx.currentTime;
  live.forEach(r => { if (o === undefined || r.owner === o) { try { r.g.gain.cancelScheduledValues(now); r.g.gain.setValueAtTime(r.g.gain.value, now); r.g.gain.setTargetAtTime(0.0001, now, 0.012); r.node.stop(now + 0.06); } catch (e) {} live.delete(r); } });
};

// --- corda dedilhada ---
const ks = new Map();
function ksBuffer(midi) {
  if (ks.has(midi)) return ks.get(midi);
  const c = A.ctx(), sr = c.sampleRate, f = 440 * Math.pow(2, (midi - 69) / 12);
  const N = Math.max(2, Math.round(sr / f)), len = Math.floor(sr * 2.4);
  const buf = c.createBuffer(1, len, sr), d = buf.getChannelData(0), ring = new Float32Array(N);
  for (let i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
  for (let p = 0; p < 3; p++) for (let i = 1; i < N; i++) ring[i] = (ring[i] + ring[i - 1]) * 0.5; // ataque macio de nylon
  const decay = 0.9985 - Math.max(0, midi - 52) * 0.00012;
  let idx = 0, peak = 0;
  for (let i = 0; i < len; i++) {
    const nx = (idx + 1) % N, v = ring[idx];
    d[i] = v; ring[idx] = decay * 0.5 * (v + ring[nx]); idx = nx;
    if (Math.abs(v) > peak) peak = Math.abs(v);
  }
  const g = 0.55 / (peak || 1); for (let i = 0; i < len; i++) d[i] *= g;
  ks.set(midi, buf); return buf;
}
A.pluck = (midi, when = 0, vel = 0.7, dur = 2.2) => {
  const c = A.ctx(), t = when || c.currentTime;
  const s = c.createBufferSource(); s.buffer = ksBuffer(Math.round(midi));
  const g = c.createGain(); g.gain.setValueAtTime(vel, t); g.gain.setTargetAtTime(0.0001, t + dur, 0.06);
  s.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.4); reg(s, g);
  return t;
};
A.strum = (midis, when = 0, gap = 0.028, vel = 0.6) => { const t = when || A.ctx().currentTime; midis.forEach((m, i) => A.pluck(m, t + i * gap, vel)); };
A.arp = (midis, gap = 0.32) => { const t = A.ctx().currentTime; midis.forEach((m, i) => A.pluck(m, t + i * gap, 0.7)); };
A.tone = (t, f, v, len, type = 'sine') => {
  const c = A.ctx(), o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + len + 0.02); reg(o, g);
};
A.beep = () => { const t = A.ctx().currentTime + 0.02; A.tone(t, 880, 0.4, 0.18); A.tone(t + 0.22, 1320, 0.4, 0.25); };
let noiseBuf = null;
A.hat = (t, v = 0.15, len = 0.04) => {
  const c = A.ctx();
  if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate * 0.3, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = c.createBufferSource(); s.buffer = noiseBuf; const h = c.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 7000;
  const g = c.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(h); h.connect(g); g.connect(master); s.start(t); s.stop(t + len + 0.02); reg(s, g);
};
A.kick = (t, v = 0.5) => {
  const c = A.ctx(), o = c.createOscillator(), g = c.createGain();
  o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.3); reg(o, g);
};
A.bass = (midi, t, dur, v = 0.45) => {
  const c = A.ctx(), o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
  o.type = 'triangle'; o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
  f.type = 'lowpass'; f.frequency.value = 900;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.01); g.gain.setTargetAtTime(0.0001, t + dur * 0.85, 0.05);
  o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.3); reg(o, g);
};

// --- metrônomo ---
// cfg: bpm, beats, sub (1-4), acc[] (2 acento, 1 normal, 0 mudo), gapOn, gapOff (compassos)
class Metro {
  constructor(cfg = {}) { Object.assign(this, {bpm: 60, beats: 4, sub: 1, acc: null, gapOn: 0, gapOff: 0, vol: 0.8}, cfg); this.on = false; this.cb = null; this.fixAcc(); }
  fixAcc() { if (!this.acc || this.acc.length !== this.beats) this.acc = Array.from({length: this.beats}, (_, i) => i === 0 ? 2 : 1); }
  preset(mode) {
    this.fixAcc();
    if (mode === '24') { this.acc = Array.from({length: this.beats}, (_, i) => i % 2 ? 1 : 0); this.gapOn = 0; this.gapOff = 0; }
    else if (mode === 'gap') { this.acc = Array.from({length: this.beats}, (_, i) => i === 0 ? 2 : 1); this.gapOn = 2; this.gapOff = 2; }
    else { this.acc = Array.from({length: this.beats}, (_, i) => i === 0 ? 2 : 1); this.gapOn = 0; this.gapOff = 0; }
  }
  start() {
    const c = A.ctx(); this.next = c.currentTime + 0.08; this.step = 0; this.on = true;
    clearInterval(this.timer); this.timer = setInterval(() => this.sched(), 25);
  }
  stop() { this.on = false; clearInterval(this.timer); A.cancel(this); }
  sched() { A.with(this, () => this._sched()); }
  _sched() {
    const c = A.ctx(), spb = 60 / this.bpm / this.sub;
    while (this.next < c.currentTime + 0.12) {
      const per = this.beats * this.sub, inBar = this.step % per, bar = Math.floor(this.step / per);
      const beat = Math.floor(inBar / this.sub), subi = inBar % this.sub;
      const silent = this.gapOff > 0 && (bar % (this.gapOn + this.gapOff)) >= this.gapOn;
      const lvl = this.acc[beat] ?? 1;
      if (!silent) {
        if (subi === 0 && lvl > 0) A.tone(this.next, lvl === 2 ? 1560 : 1040, (lvl === 2 ? 0.55 : 0.36) * this.vol, 0.05);
        else if (subi > 0 && lvl > 0) A.tone(this.next, 760, 0.16 * this.vol, 0.03);
      }
      if (subi === 0 && this.cb) { const d = Math.max(0, (this.next - c.currentTime) * 1000); const b = beat, s = silent; setTimeout(() => this.cb && this.cb(b, s), d); }
      this.next += spb; this.step++;
    }
  }
}
A.Metro = Metro;

// --- afinador (autocorrelação) ---
A.Tuner = class {
  async start(onPitch) {
    const c = A.ctx();
    this.stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: false, noiseSuppression: false, autoGainControl: false}});
    this.src = c.createMediaStreamSource(this.stream); this.an = c.createAnalyser(); this.an.fftSize = 4096;
    this.src.connect(this.an); this.buf = new Float32Array(this.an.fftSize); this.on = true;
    let lastT = 0;
    const loop = (now = 0) => { if (!this.on) return; if (now - lastT > 70) { lastT = now; this.an.getFloatTimeDomainData(this.buf); onPitch(detect(this.buf, c.sampleRate)); } this.raf = requestAnimationFrame(loop); };
    loop();
  }
  stop() { this.on = false; cancelAnimationFrame(this.raf); if (this.stream) this.stream.getTracks().forEach(t => t.stop()); try { this.src && this.src.disconnect(); } catch (e) {} }
};
function detect(b, sr) {
  let rms = 0; for (let i = 0; i < b.length; i++) rms += b[i] * b[i]; rms = Math.sqrt(rms / b.length);
  if (rms < 0.008) return null;
  let r1 = 0, r2 = b.length - 1; const th = 0.2;
  for (let i = 0; i < b.length / 2; i++) if (Math.abs(b[i]) < th) { r1 = i; break; }
  for (let i = 1; i < b.length / 2; i++) if (Math.abs(b[b.length - i]) < th) { r2 = b.length - i; break; }
  const x = b.slice(r1, r2), n = Math.min(x.length, Math.ceil(sr / 45) + 2), c = new Float32Array(n), L = x.length;
  for (let lag = 0; lag < n; lag++) { let s = 0; for (let i = 0; i < L - lag; i++) s += x[i] * x[i + lag]; c[lag] = s; }
  let d = 0; while (d < n - 1 && c[d] > c[d + 1]) d++;
  let mx = -1, mp = -1; for (let i = d; i < n; i++) if (c[i] > mx) { mx = c[i]; mp = i; }
  if (mp <= 0) return null;
  const x1 = c[mp - 1], x2 = c[mp], x3 = c[mp + 1] ?? x2, a = (x1 + x3 - 2 * x2) / 2, bb = (x3 - x1) / 2;
  const T0 = a ? mp - bb / (2 * a) : mp, f = sr / T0;
  return f > 50 && f < 1400 ? f : null;
}

// --- gravador ---
A.Recorder = class {
  async start() {
    this.stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: false, noiseSuppression: false, autoGainControl: false}});
    const types = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'];
    this.mime = types.find(t => window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
    this.rec = new MediaRecorder(this.stream, this.mime ? {mimeType: this.mime} : undefined);
    this.chunks = []; this.rec.ondataavailable = e => e.data.size && this.chunks.push(e.data);
    this.t0 = Date.now(); this.rec.start(500);
  }
  stop() {
    return new Promise(res => {
      this.rec.onstop = () => { this.stream.getTracks().forEach(t => t.stop()); res({blob: new Blob(this.chunks, {type: this.rec.mimeType || this.mime || 'audio/webm'}), dur: (Date.now() - this.t0) / 1000}); };
      this.rec.stop();
    });
  }
};

// --- acompanhamento ---
// prog: "Dm7 G7 | C7M" → cada | é um compasso; acordes no mesmo compasso dividem o tempo
function parseProg(str) {
  return String(str).split('|').map(bar => bar.trim().split(/\s+/).filter(Boolean)).filter(b => b.length)
    .flatMap(b => b.map(sym => ({c: E.M.parseChord(sym), beats: 4 / b.length})));
}
function compVoicing(c) {
  const pcs = E.M.chordPcs(c), out = []; let p = 52;
  const ord = [...pcs.slice(1), pcs[0]].slice(0, 4);
  for (const pc of ord) { while (E.M.pcm(p) !== pc) p++; out.push(p); p++; }
  while (out[out.length - 1] > 70) out.forEach((v, i) => out[i] = v - 12);
  return out;
}
const STYLES = {
  // passos de semicolcheia num compasso de 16; ch: ataques de acorde; bs: [passo, nota do acorde (0 fund., 1 terça, 2 quinta, 3 sétima)]; hh: chimbal
  balada: {ch: [0, 8], bs: [[0,0],[8,0]], hh: [0,2,4,6,8,10,12,14], kick: [0, 8]},
  bossa: {two: true, ch: [0,6,12,20,26], bs: [[0,0],[8,2],[16,0],[24,2]], hh: [], shaker: true},
  neo: {ch: [0, 6, 10], bs: [[0,0],[7,0],[10,2]], hh: [0,2,4,6,8,10,12,14], kick: [0, 7, 10], swing16: true},
  swing: {ch: [4, 12], bs: [[0,0],[4,1],[8,2],[12,3]], hh: [4, 12], ride: true, swing: true}
};
A.Backing = class {
  constructor(cfg) { this.set(cfg); this.on = false; }
  set(cfg) { Object.assign(this, {bpm: 80, style: 'balada', transpose: 0, loop: true, mute: {}}, this, cfg); this.items = parseProg(this.prog || 'C7M'); }
  start(onChord) {
    const c = A.ctx(); this.onChord = onChord; this.next = c.currentTime + 0.1; this.step = 0; this.on = true;
    this.timeline = []; let acc = 0; this.items.forEach((it, i) => { this.timeline.push({i, start: acc, len: it.beats * 4}); acc += it.beats * 4; }); this.total = acc;
    clearInterval(this.timer); this.timer = setInterval(() => this.sched(), 25);
  }
  stop() { this.on = false; clearInterval(this.timer); A.cancel(this); }
  sched() { A.with(this, () => this._sched()); }
  _sched() {
    const c = A.ctx(), sixteenth = 60 / this.bpm / 4, st = STYLES[this.style] || STYLES.balada;
    while (this.next < c.currentTime + 0.15) {
      if (this.step >= this.total) { if (!this.loop) { this.on = false; clearInterval(this.timer); this.onChord && this.onChord(-1); return; } this.step = 0; }
      const seg = this.timeline.find(s => this.step >= s.start && this.step < s.start + s.len);
      const it = this.items[seg.i], ch = {...it.c, root: E.M.pcm(it.c.root + this.transpose), bass: it.c.bass == null ? null : E.M.pcm(it.c.bass + this.transpose)};
      const pos = this.step - seg.start, barPos = this.step % 16, cyc = st.two ? this.step % 32 : barPos;
      let t = this.next;
      if ((st.swing && barPos % 4 === 2) || (st.swing16 && barPos % 2 === 1)) t += sixteenth * (st.swing ? 0.33 : 0.18);
      if (pos === 0 && this.onChord) { const d = Math.max(0, (t - c.currentTime) * 1000), idx = seg.i; setTimeout(() => this.onChord && this.on && this.onChord(idx), d); }
      if (!this.mute.ch && st.ch.includes(cyc)) A.strum(compVoicing(ch), t, 0.012, this.style === 'bossa' ? 0.38 : 0.42);
      if (!this.mute.bs) for (const [p, deg] of st.bs) if (p === cyc) { const iv = E.M.CH[ch.q].i, pc = deg === 0 && ch.bass != null ? ch.bass : E.M.pcm(ch.root + (iv[deg] ?? 0)); let m = 40 + E.M.pcm(pc - 4); if (deg > 0 && ch.bass == null) { const r = 40 + E.M.pcm(ch.root - 4); while (m < r) m += 12; if (m > 55) m -= 12; } A.bass(m, t, sixteenth * 3.5); }
      if (!this.mute.dr) {
        if (st.hh.includes(barPos)) A.hat(t, barPos % 4 === 0 ? 0.09 : 0.06);
        if (st.shaker && barPos % 2 === 0) A.hat(t, barPos % 4 === 0 ? 0.05 : 0.035, 0.06);
        if (st.ride && barPos % 4 === 0) A.hat(t, 0.07, 0.12);
        if (st.kick && st.kick.includes(barPos)) A.kick(t, 0.35);
      }
      this.next += sixteenth; this.step++;
    }
  }
};
A.parseProg = parseProg;
E.A = A;
})();
