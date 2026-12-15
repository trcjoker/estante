/* Estante: interface, rotas, sessão guiada, aulas, avaliações e evolução. */
(() => {
const {M, A, S, T} = E;
const esc = T.esc, today = T.today;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
let C = null;
let active = [];
const mount = (el, name, cfg, ctx) => { if (!T[name]) { el.innerHTML = '<p class="hint">Ferramenta indisponível.</p>'; return null; } const i = T[name](el, cfg || {}, ctx || {}); if (i) active.push(i); return i; };
const cleanup = () => { active.forEach(i => { try { i.stop && i.stop(); } catch (e) {} }); active = []; try { E.A.cancel(); } catch (e) {} };
const toast = msg => { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); };
const fmtDate = d => { const [y, m, dd] = String(d).split('-'); return dd + '/' + m; };
const plural = (n, a, b) => n + ' ' + (n === 1 ? a : b);

const I = {
  hoje: '<path d="M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/><circle cx="12" cy="12" r="4"/>',
  formacao: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
  lab: '<path d="M3 12h3l3-7 4 14 3-7h5"/>',
  biblioteca: '<path d="M5 4h4v16H5zM10 4h4v16h-4zM15.5 5l3.8-1 3 15.6-3.8.8z"/>',
  avaliacoes: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16.5 9.5"/>',
  evolucao: '<path d="M4 19V5M4 19h16"/><path d="M7 15l4-4 3 3 5-6"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  tuner: '<path d="M12 21a8 8 0 1 1 8-8"/><path d="M12 13l4-6"/>',
  metro: '<path d="M8 21l3-18h2l3 18zM7 21h10M12 14l5-6"/>',
  neck: '<path d="M2 8h20M2 12h20M2 16h20M7 6v12M12 6v12M17 6v12"/>',
  chord: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M5 8h14M5 13h14M10 3v18M14 3v18"/><circle cx="12" cy="10.5" r="1.3"/>',
  wave: '<path d="M2 12c2-5 4-5 6 0s4 5 6 0 4-5 6 0"/>',
  grid: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7.5 5v14M12 5v14M16.5 5v14M3 12h18"/>',
  ear: '<path d="M7 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-6 0"/><path d="M10 9a2 2 0 0 1 4 0"/>',
  read: '<path d="M3 7h18M3 10h18M3 13h18M3 16h18"/><circle cx="9" cy="16" r="2"/><path d="M11 16V6"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  cards: '<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="15" r="1"/><circle cx="15" cy="9" r="1"/><circle cx="9" cy="15" r="1"/>',
  clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
  vl: '<path d="M4 6h5l6 12h5M4 18h5l6-12h5"/>',
  pin: '<circle cx="12" cy="10" r="3"/><path d="M12 21s7-6.5 7-11a7 7 0 0 0-14 0c0 4.5 7 11 7 11z"/>',
  logo: '<path d="M4 20V4M20 20V4M4 7h16M4 11h16M4 15h16" /><circle cx="12" cy="13" r="2.2" fill="currentColor" stroke="none"/>'
};
const ic = (n, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ''}</svg>`;

const LABS = [
  ['afinador','Afinador','tuner','Pelo microfone ou por notas de referência','tuner',{}],
  ['metronomo','Metrônomo','metro','Subdivisões, acentos, 2 e 4, some e volta','metronome',{bpm: 80, sub: 2}],
  ['braco','Explorador do braço','neck','Escalas, modos, CAGED, 3 notas por corda, arpejos','fretboard',{explorer: true, scale: 'maior', root: 7, labels: 'degrees', from: 0, to: 15}],
  ['voicings','Laboratório de voicings','chord','Tríades, shells, drop 2, drop 3, quartais','voicings',{}],
  ['conducao','Condução de vozes','vl','Veja cada voz andar entre os acordes','voicelead',{}],
  ['acompanhamento','Acompanhamento','wave','Progressões em loop para improvisar e levar','backing',{prog: 'Dm7 | G7 | C7M | A7(b9)', bpm: 80, style: 'bossa'}],
  ['levadas','Grade de levadas','grid','Monte levadas em camadas: baixo, acordes, acento','groove',{preset: 'vazio', save: 'livre'}],
  ['percepcao','Percepção','ear','Intervalos, acordes, graus e inversões','ear',{}],
  ['leitura','Leitura à primeira vista','read','Uma linha nova a cada vez','reading',{}],
  ['gps','GPS do braço','pin','Achar notas contra o relógio','gps',{free: true, strings: [6,5,4,3,2,1], acc: true}],
  ['gravador','Gravador','mic','Grave, ouça devagar, repita em loop','recorder',{title: 'Laboratório', all: true}],
  ['flashcards','Revisão espaçada','cards','Notas, fórmulas e campo harmônico','flashcards',{}],
  ['roleta','Roleta de tonalidades','dice','Sorteio e ciclo de quartas','roulette',{}],
  ['cronometro','Cronômetro','clock','Cronômetro e contagem regressiva','timer',{}],
  ['gerador','Gerador de exercícios','spark','Exercícios equivalentes, para variar','generator',{}],
  ['desafio','Desafio surpresa','dice','Restrições criativas de 2 minutos','dare',{}]
];

// ---------- dados ----------
const axis = id => C.axes.find(a => a.id === id) || {id: 'N', n: 'Geral', c: '#0f3b46'};
const lessonById = id => C.lessons[id];
const assessById = id => C.assessments.find(a => a.id === id);
const sessionsDone = () => S.list('done/');
const isDone = sid => !!S.get('done/' + sid);
const nextSession = () => C.sessions.find(s => !isDone(s.id)) || null;
const modLevel = id => (S.get('mod/' + id) || {}).s || 0;
const axisPct = ax => { const ms = C.modules.filter(m => m.ax === ax); return ms.length ? Math.round(ms.reduce((s, m) => s + modLevel(m.id), 0) / (ms.length * 4) * 100) : 0; };
const LV = ['Ainda não', 'Saber', 'Achar', 'Usar', 'Soar'];
const LVX = ['Ainda não começou este módulo.', 'Entende e explica o conceito.', 'Encontra no braço, pensando.', 'Usa numa música real, com esforço.', 'Sai sem pensar, a serviço da música.'];
const EARN = {interval: 'intervalos', chord: 'qualidade dos acordes', degree: 'graus na tonalidade', inversion: 'inversões'};
const blockLabel = b => ({free: 'Abertura livre', gps: 'GPS do braço', review: 'Revisão espaçada', core: 'Música-núcleo', close: 'Fechamento', pause: 'Pausa', reading: 'Leitura à primeira vista'})[b.k]
  || (b.k === 'lesson' ? ((b.practice ? 'Prática: ' : '') + ((lessonById(b.id) || {}).title || b.id)) : b.k === 'assess' ? (assessById(b.id) || {}).title : b.k === 'ear' ? 'Percepção: ' + EARN[b.mode] : b.k);
const blockAx = b => b.k === 'lesson' ? (lessonById(b.id) || {}).ax || 'N' : b.k === 'assess' ? (assessById(b.id) || {}).ax || 'N' : ({gps: 'B', ear: 'P', review: 'P', reading: 'P', core: 'C'})[b.k] || 'N';
const sessionMin = blocks => blocks.reduce((s, b) => s + b.min, 0);
function buildBlocks(s, mode) {
  if (mode === 'full') { const bl = s.blocks.slice(); if (sessionMin(bl) >= 45 && !bl.some(b => b.k === 'pause')) bl.splice(3, 0, {k: 'pause', min: 3}); return bl; }
  const main = s.blocks.filter(b => !['free', 'close', 'pause'].includes(b.k)).sort((a, b) => b.min - a.min);
  if (mode === '45') { const keep = main.slice(0, 3).map(b => ({...b, min: Math.max(5, Math.round(b.min * 0.45))})); return [{k: 'free', min: 3}, ...keep, {k: 'close', min: 3}]; }
  return mode === '20' ? [{k: 'free', min: 3}, {...main[0], min: 14}, {k: 'close', min: 3}] : [{k: 'free', min: 2}, {...main[0], min: 6}, {k: 'close', min: 2}];
}
const stationOf = s => s.cycle ? 'c' + s.cycle : 'f0';
const stations = () => [{id: 'f0', short: 'F0', name: 'Retomada', phase: 0}].concat(C.plan.cycles.map(c => ({id: 'c' + c.n, short: 'C' + c.n, name: c.short, phase: c.phase})));
const cycleOf = id => C.plan.cycles.find(c => 'c' + c.n === id);
const recent = (id, t, kind, ax) => S.set('recent/' + id, {id, t, kind, ax, at: Date.now()});

// ---------- shell ----------
const NAV = [['hoje','Hoje'],['formacao','Formação'],['lab','Laboratório'],['biblioteca','Biblioteca'],['avaliacoes','Avaliações'],['evolucao','Evolução']];
function shell() {
  document.body.innerHTML = `<div class="app"><nav class="nav" aria-label="Seções"><div class="brand">${ic('logo')}Estante</div>
    ${NAV.map(([k, t]) => `<a href="#${k}" data-nav="${k}">${ic(k)}<span>${t}</span></a>`).join('')}
    <div class="navfoot" id="syncfoot"></div></nav><main id="view"></main></div>`;
  S.onStatus(st => { const f = $('#syncfoot'); if (f) f.textContent = st.msg; });
  $('#syncfoot').textContent = S.status().msg;
}
const top = kicker => `<div class="top"><div class="kicker">${esc(kicker)}</div><button class="gear" data-settings aria-label="Ajustes">${ic('gear')}</button></div>`;

// ---------- rotas ----------
function route() {
  cleanup();
  const h = (location.hash || '#hoje').slice(1), base = h.split('-')[0];
  const navOf = {aula: 'formacao', eixo: 'formacao', av: 'avaliacoes', lab: 'lab'};
  $$('[data-nav]').forEach(a => { const on = a.dataset.nav === base || a.dataset.nav === navOf[base]; on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  const v = $('#view');
  if (h.startsWith('aula-')) viewLesson(v, h.slice(5));
  else if (h.startsWith('lab-')) viewLabTool(v, h.slice(4));
  else if (h.startsWith('av-')) viewAssess(v, h.slice(3));
  else if (h.startsWith('eixo-')) viewEixo(v, h.slice(5));
  else ({hoje: viewHoje, formacao: viewFormacao, lab: viewLab, biblioteca: viewBiblioteca, avaliacoes: viewAvaliacoes, evolucao: viewEvolucao}[h] || viewHoje)(v);
  window.scrollTo(0, 0);
}

// ---------- HOJE ----------
const DOW = ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
function timeline(bl) {
  const tot = sessionMin(bl);
  const segs = bl.map(b => `<i style="width:${b.min / tot * 100}%;background:${b.k === 'pause' || b.k === 'free' || b.k === 'close' ? 'rgba(255,255,255,.35)' : 'color-mix(in srgb,var(--ax-' + blockAx(b) + ') 55%,#fff)'}"></i>`).join('');
  const axes = [...new Set(bl.map(blockAx).filter(a => a !== 'N'))];
  return `<div class="tl">${segs}</div><div class="tl-l">${axes.map(a => `<span style="--c:color-mix(in srgb,var(--ax-${a}) 55%,#fff)">${esc(axis(a).n)}</span>`).join('')}</div>`;
}
function viewHoje(v) {
  const s = nextSession(), res = S.get('resume'), d = new Date();
  const hr = d.getHours(), greet = hr < 12 ? 'Bom dia' : hr < 18 ? 'Boa tarde' : 'Boa noite';
  const rs = res && C.sessions.find(x => x.id === res.sid);
  let hero = '';
  if (s) {
    const bl = buildBlocks(s, 'full'), mins = sessionMin(bl), ax = s.axis || 'N';
    const where = s.cycle ? `Ciclo ${s.cycle} · semana ${s.week}` : `Fase 0 · semana ${s.week} de 4`;
    hero = `<section class="dayhero ax-${ax}">${T.motif(ax === 'N' ? 'B' : ax, 'rgba(255,255,255,.9)', 0.14)}
      <div class="kick">${esc(where)} · ${esc(s.dayName || DOW[d.getDay()])}</div><h1>${esc(s.headline || s.title)}</h1><p>${esc(s.goal)}</p>
      ${timeline(bl)}
      <div class="row" style="margin:0"><button class="btn hot big" data-start="full">Começar · ${mins} min</button>${mins > 50 ? '<button class="btn ghost" data-start="45">45 min</button>' : ''}<button class="btn ghost" data-start="20">20 min</button><button class="btn ghost" data-start="10">10 min</button></div></section>`;
  } else hero = `<section class="dayhero ax-C">${T.motif('C', 'rgba(255,255,255,.9)', 0.14)}<div class="kick">Formação concluída</div><h1>Você chegou ao fim do primeiro ano</h1><p>Toda a formação está feita. Revise na Formação, crie no Laboratório e monte o segundo ano a partir do seu resumo de evolução.</p></section>`;
  const cyc = s && s.cycle ? cycleOf('c' + s.cycle) : null, nuc = S.get('nucleo');
  const nucName = nuc && nuc.name ? nuc.name : (cyc ? cyc.nucleo.genre : 'Escolha na semana 3');
  const wk = s ? C.sessions.filter(x => x.cycle === s.cycle && x.week === s.week) : [];
  const due = T.dueCount();
  v.innerHTML = `<div class="page">${top(greet + '. ' + d.toLocaleDateString('pt-BR', {weekday: 'long', day: 'numeric', month: 'long'}))}
    ${rs ? `<div class="resume"><span>Continuar de onde parou: ${esc(rs.headline || rs.title)}, bloco ${res.i + 1}</span><button class="btn" data-resume>Continuar</button></div>` : ''}
    <div class="today rise">${hero}<div class="side">
      <button class="nuc ax-C" data-nucleo>${T.motif('C', 'rgba(255,255,255,.9)', 0.16)}<small>Música-núcleo${cyc ? ' · ciclo ' + cyc.n : ''}</small><b>${esc(nucName)}</b><small>${nuc && nuc.name ? 'Toque para ver anotações' : 'Toque para definir'}</small></button>
      <div class="card"><div class="row" style="justify-content:space-between;margin:0"><b>Revisão espaçada</b><span class="hint">${due ? plural(due, 'cartão', 'cartões') : 'em dia'}</span></div><div class="row"><button class="btn" data-go="lab-flashcards">Revisar agora</button><button class="btn" data-go="lab-afinador">Afinar</button></div></div>
    </div></div>
    ${wk.length ? `<div class="sec-h"><h2>Esta semana</h2><a class="hint" href="#formacao">Ver a jornada</a></div><div class="week7">${wk.map(x => `<button class="w7 ax-${x.axis || 'N'}${isDone(x.id) ? ' done' : ''}${s && x.id === s.id ? ' now' : ''}" data-ses="${x.id}"><i>${isDone(x.id) ? '✓' : x.day}</i>${esc((x.dayName || '').slice(0, 3))}<span>${esc(axis(x.axis).n.split(' ')[0])}</span></button>`).join('')}</div>` : ''}
    <div class="sec-h"><h2>Ferramentas à mão</h2><a class="hint" href="#lab">Laboratório</a></div>
    <div class="strip">${[['lab-metronomo','metro','Metrônomo','ax-T'],['lab-braco','neck','Braço','ax-B'],['lab-voicings','chord','Voicings','ax-H'],['lab-levadas','grid','Levadas','ax-R'],['lab-acompanhamento','wave','Acompanhamento','ax-I'],['lab-percepcao','ear','Percepção','ax-P']].map(([h, i, t, a]) => `<button class="qk ${a}" data-go="${h}" style="border-color:color-mix(in srgb,var(--axc) 30%,var(--line))"><span style="color:var(--axc)">${ic(i)}</span><span>${t}</span></button>`).join('')}</div>
  </div>`;
  v.onclick = e => {
    const t = e.target.closest('button,a'); if (!t) return;
    if (t.dataset.start) runSession(s, t.dataset.start);
    else if ('resume' in t.dataset) runSession(rs, res.mode, res);
    else if (t.dataset.go) location.hash = t.dataset.go;
    else if (t.dataset.ses) sesSheet(t.dataset.ses);
    else if ('nucleo' in t.dataset) nucleoSheet(cyc);
  };
}
function nucleoSheet(cyc) {
  const n = S.get('nucleo', {name: '', notes: ''});
  sheet(`<h2>Música-núcleo</h2><p class="hint">A música que serve de espinha ao ciclo: técnica, harmonia, levada, solo e leitura do ciclo são aplicados nela.</p>
    ${cyc ? `<div class="blk-tip"><span>Ciclo ${cyc.n}: ${esc(cyc.nucleo.genre)}. ${esc(cyc.nucleo.why)}${cyc.nucleo.ideas ? ' Ideias: ' + esc(cyc.nucleo.ideas) + '.' : ''}</span></div>` : ''}
    <label class="sel grow" style="margin-top:12px">Música e artista<input id="nn" value="${esc(n.name)}"></label>
    <label class="sel grow" style="margin-top:10px">Tom, forma, o que estudar nela<textarea id="nt" rows="5">${esc(n.notes)}</textarea></label>
    <div class="row"><button class="btn primary" data-save>Salvar</button></div>`, el => {
    el.onclick = e => { if (e.target.closest('[data-save]')) { S.set('nucleo', {name: $('#nn', el).value, notes: $('#nt', el).value, cycle: cyc ? cyc.n : 0}); closeSheet(); route(); } };
  });
}

// ---------- sessão guiada (modo foco) ----------
let R = null;
function runSession(s, mode, resume) {
  cleanup();
  const blocks = buildBlocks(s, mode);
  R = {s, mode, blocks, i: resume ? resume.i : 0, left: 0, end: 0, on: false, tick: null, sec: resume ? resume.sec || 0 : 0, mood: 0, line: '', started: Date.now(), active: []};
  const f = document.createElement('div'); f.className = 'focus'; f.id = 'focus';
  f.innerHTML = `<div class="fh"><div class="in"><div class="fbar"></div><div class="ftop"><div><small id="fk"></small><h2 id="ft"></h2></div><div class="fclock" id="fc">00:00</div></div>
    <div class="fctl"><button class="btn hot" data-play>Iniciar</button><button class="btn" data-plus>+1 min</button><button class="btn" data-prev>Anterior</button><button class="btn" data-next>Próximo</button><button class="btn" data-exit>Sair</button></div></div></div><div class="fbody" id="fb"></div>`;
  document.body.appendChild(f); document.body.style.overflow = 'hidden';
  f.onclick = e => {
    const t = e.target.closest('.fctl button'); if (!t) return; const d = t.dataset;
    if ('play' in d) togglePlay();
    else if ('plus' in d) { R.left += 60000; if (R.on) R.end += 60000; drawClock(); }
    else if ('prev' in d) { if (R.i > 0) loadBlock(R.i - 1); }
    else if ('next' in d) { if (R.i < R.blocks.length - 1) loadBlock(R.i + 1); else finishSession(); }
    else if ('exit' in d) exitSession();
  };
  loadBlock(R.i, resume ? resume.left : null);
}
function stopRunTools() { R.active.forEach(i => { try { i.stop && i.stop(); } catch (e) {} }); R.active = []; try { A.cancel(); } catch (e) {} }
function saveResume() { if (!R) return; S.set('resume', {sid: R.s.id, mode: R.mode, i: R.i, left: R.on ? Math.max(0, R.end - Date.now()) : R.left, sec: R.sec, at: Date.now()}); }
function togglePlay() {
  A.ctx();
  if (R.on) { R.left = Math.max(0, R.end - Date.now()); R.on = false; clearInterval(R.tick); }
  else { if (R.left <= 0) R.left = 60000; R.end = Date.now() + R.left; R.on = true; R.tick = setInterval(() => { R.left = Math.max(0, R.end - Date.now()); if (R.left <= 0) { R.on = false; clearInterval(R.tick); A.beep(); } drawClock(); }, 250); }
  drawClock(); saveResume();
}
function drawClock() {
  const s = Math.ceil(R.left / 1000), c = $('#fc'); if (!c) return;
  c.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); c.classList.toggle('end', R.left <= 0);
  $('#focus .fctl [data-play]').textContent = R.on ? 'Pausar' : R.left <= 0 ? 'Tempo! Mais 1 min' : 'Iniciar';
}
function loadBlock(i, left) {
  stopRunTools(); clearInterval(R.tick); R.on = false; R.i = i;
  const b = R.blocks[i]; R.left = left ?? b.min * 60000;
  $('#focus .fbar').innerHTML = R.blocks.map((x, k) => `<i class="${k < i ? 'done' : k === i ? 'cur' : ''}"></i>`).join('');
  $('#fk').textContent = `${R.s.headline || R.s.title} · bloco ${i + 1} de ${R.blocks.length} · ${b.min} min`;
  $('#focus .fh').className = 'fh ax-' + blockAx(b);
  $('#ft').textContent = blockLabel(b);
  $('#focus .fctl [data-next]').textContent = i === R.blocks.length - 1 ? 'Concluir' : 'Próximo';
  const fb = $('#fb'); fb.innerHTML = ''; fb.scrollTop = 0; $('#focus').scrollTop = 0;
  const add = (name, cfg, ctx) => { const el = document.createElement('div'); el.className = 'tool'; fb.appendChild(el); const inst = T[name](el, cfg || {}, ctx || {}); R.active.push(inst); return el; };
  if (b.k === 'free') {
    fb.innerHTML = `<div class="lesson"><p class="goal">Toque algo que você gosta. Sem metrônomo, sem regra, sem cobrança. Ideia de hoje: <b>${esc(pick(['uma ciranda que você sabe de cor','um R&B ou neo-soul que você tocava','a última música que você transcreveu','uma toada de boi','um samba ou pagode antigo seu','qualquer coisa: só deixa a mão andar']))}</b>.</p><p class="hint">Se quiser um empurrão, sorteie um desafio.</p></div>`;
    add('dare', {});
  } else if (b.k === 'pause') {
    fb.innerHTML = `<div class="lesson"><p class="goal">Pausa. Levante, beba água, solte ombros, punhos e dedos. Olhe para longe por um minuto.</p><p class="hint">Pausas curtas mantêm a atenção e protegem os tendões.</p></div>`;
  } else if (b.k === 'close') {
    fb.innerHTML = `<div class="lesson stack"><p class="goal">Toque livre por 2 minutos. Depois registre como foi.</p><h3>Vontade de tocar hoje</h3><div class="mood">${[1,2,3,4,5].map(n => `<button data-mood="${n}">${n}</button>`).join('')}</div>
      <label class="sel grow">Uma linha sobre hoje<input id="fline" placeholder="o que fluiu, o que travou"></label><button class="btn primary big" data-finish>Concluir sessão</button></div>`;
    fb.onclick = e => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.mood) { R.mood = +t.dataset.mood; $$('[data-mood]', fb).forEach(x => x.classList.toggle('on', x === t)); } if ('finish' in t.dataset) finishSession(); };
    fb.oninput = e => { if (e.target.id === 'fline') R.line = e.target.value; };
  } else if (b.k === 'lesson') {
    const L = lessonById(b.id); renderLesson(fb, L, {guided: true, practice: b.practice, hideAll: false, start: R.sec, onStep: k => { R.sec = k; saveResume(); }, sink: R.active});
  } else if (b.k === 'assess') {
    renderAssess(fb, assessById(b.id), {sink: R.active});
  } else if (b.k === 'gps') {
    fb.innerHTML = '<div class="lesson"><p class="goal">Ache a nota pedida em qualquer casa daquela corda, diga o nome em voz alta e aperte Achei. O tempo de cada nota é medido.</p></div>';
    add('gps', {strings: b.strings, acc: b.acc});
  } else if (b.k === 'ear') {
    fb.innerHTML = `<div class="lesson"><p class="goal">Percepção: ${EARN[b.mode]}. Responda pelo ouvido, sem o violão. Ouça quantas vezes precisar.</p></div>`;
    add('ear', {mode: b.mode, fixed: true});
  } else if (b.k === 'reading') {
    fb.innerHTML = '<div class="lesson"><p class="blk-goal">Leitura à primeira vista: olhe 20 segundos, ligue o metrônomo e leia sem parar. Errou, segue.</p></div>';
    add('reading', {bpm: 60});
  } else if (b.k === 'review') {
    fb.innerHTML = '<div class="lesson"><p class="goal">Revisão espaçada: o que você sabe volta em dias, o que você erra volta amanhã.</p></div>';
    add('flashcards', {});
  } else if (b.k === 'core') {
    const n = S.get('nucleo'), cy = R.s.cycle ? C.plan.cycles.find(c => c.n === R.s.cycle) : null;
    if (b.task) fb.insertAdjacentHTML('beforeend', `<div class="blk-tip" style="margin-bottom:12px"><span><b>Hoje na música-núcleo:</b> ${esc(b.task)}</span></div>`);
    if (cy && !(n && n.name && n.cycle === cy.n)) fb.insertAdjacentHTML('beforeend', `<div class="blk-tip" style="margin-bottom:12px"><span>Ciclo ${cy.n}: ${esc(cy.nucleo.genre)}. ${esc(cy.nucleo.why)}</span></div>`);
    fb.innerHTML += n && n.name ? `<div class="lesson"><p class="goal">Aplique o conteúdo do dia em <b>${esc(n.name)}</b>: o voicing, a levada, a escala ou o exercício técnico de hoje dentro da música.</p>${n.notes ? `<p class="hint">${esc(n.notes)}</p>` : ''}</div>`
      : `<div class="lesson"><p class="goal">A música-núcleo ainda não foi escolhida. Use este tempo para tocar uma das suas candidatas, aplicando o que estudou hoje.</p><button class="btn" data-nuc>Definir música-núcleo</button></div>`;
    fb.onclick = e => { if (e.target.closest('[data-nuc]')) nucleoSheet(); };
    add('recorder', {title: 'Música-núcleo'});
  }
  drawClock(); saveResume();
}
function finishSession() {
  stopRunTools(); clearInterval(R.tick);
  const min = Math.max(1, Math.round((Date.now() - R.started) / 60000));
  const planned = sessionMin(R.blocks);
  S.set('done/' + R.s.id, {sid: R.s.id, date: today(), mode: R.mode, min: Math.min(min, planned + 20), planned, mood: R.mood, line: R.line, at: Date.now()});
  S.del('resume');
  const nx = nextSession();
  $('#focus .fbar').innerHTML = R.blocks.map(() => '<i class="done"></i>').join('');
  $('#ft').textContent = 'Sessão feita'; $('#fk').textContent = R.s.title; $('#fc').textContent = '';
  $('#focus .fctl').innerHTML = '<button class="btn hot" data-exit>Voltar ao início</button>';
  $('#fb').innerHTML = `<div class="lesson stack"><p class="goal">${R.mode === 'full' ? 'Sessão completa.' : 'Versão curta feita: conta como dia cumprido.'} ${nx ? 'Próxima: ' + esc(nx.title) + '.' : 'Fase 0 concluída.'}</p><p class="hint">O que vale é voltar amanhã, mesmo que seja na versão de 10 minutos.</p></div>`;
  R.done = true;
}
function exitSession() {
  if (R && !R.done) saveResume();
  if (R) { stopRunTools(); clearInterval(R.tick); }
  const f = $('#focus'); if (f) f.remove(); document.body.style.overflow = ''; R = null; route();
}
const pick = a => a[Math.floor(Math.random() * a.length)];

// ---------- AULA ----------
const AXI = {B: 'neck', H: 'chord', R: 'grid', I: 'wave', T: 'metro', P: 'ear', C: 'read', X: 'spark', N: 'spark'};
const secTitle = s => ({goal: 'Objetivo', steps: s.h || 'Prática', criteria: 'Como saber que está bom', errors: 'Erros comuns', apply: 'Aplicação', challenge: 'Desafio', quiz: 'Teste rápido', log: 'Registro', field: s.label, materials: 'Materiais', layers: 'Sua camada', tip: 'Dica', compare: s.title || 'Comparação'})[s.t]
  || (s.t === 'text' || s.t === 'concept' ? s.h || 'Conceito' : s.t === 'ex' ? (s.cfg && s.cfg.title) || 'Demonstração' : s.t === 'tool' ? ({metronome: 'Metrônomo', fretboard: 'Braço', chords: 'Acordes', voicings: 'Voicings', voicelead: 'Condução', backing: 'Acompanhamento', groove: 'Levada', ear: 'Percepção', reading: 'Leitura', recorder: 'Gravação', gps: 'GPS do braço', roulette: 'Roleta', dare: 'Desafio', timer: 'Cronômetro'})[s.tool] || 'Ferramenta' : 'Seção');
const PRACTICE = new Set(['ex', 'compare', 'tool', 'steps', 'log', 'challenge', 'criteria']);
function sectionHTML(L, s, k) {
  const t = s.t;
  if (t === 'goal') return `<p class="blk-goal">${esc(s.text)}</p>`;
  if (t === 'text' || t === 'concept') return `<div class="blk-concept"><span class="ci">${ic(AXI[L.ax] || 'spark')}</span><div>${s.h ? `<h3>${esc(s.h)}</h3>` : ''}${(s.p || []).length > 1 ? `<div class="bits">${s.p.map(p => `<div class="bit">${esc(p)}</div>`).join('')}</div>` : (s.p || []).map(p => `<p>${esc(p)}</p>`).join('')}</div></div>`;
  if (t === 'tip') return `<div class="blk-tip"><span>${esc(s.p)}</span></div>`;
  if (t === 'ex' || t === 'compare') return `<div class="blk-stage" data-tool="${k}"></div>`;
  if (t === 'steps') { const st = (S.get('les/' + L.id) || {}).steps || {}; return `<div class="blk-practice"><h3>${esc(s.h || 'Prática')}</h3><ol class="steps" data-sec="${k}">${s.items.map((x, i) => `<li data-i="${i}" class="${st[k + '-' + i] ? 'ok' : ''}${s.ex && s.ex[i] ? ' has-ex' : ''}"><span class="st-txt">${esc(x)}</span>${s.ex && s.ex[i] ? `<div class="step-ex" data-sx="${k}-${i}"></div>` : ''}</li>`).join('')}</ol><p class="hint">Toque no texto de um passo para marcar como feito.${s.ex ? ' Os passos com execução trazem a tablatura, a partitura e o braço para tocar junto.' : ''}</p></div>`; }
  if (t === 'tool') return `<div class="tool" data-tool="${k}"></div>`;
  if (t === 'criteria') return `<h3>Como saber que está bom</h3><ul class="checks">${s.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  if (t === 'errors') return `<h3>Erros comuns</h3><div class="fixes">${s.items.map(([a, b]) => `<div class="fix"><span class="p">${esc(a)}</span><span class="s">${esc(b)}</span></div>`).join('')}</div>`;
  if (t === 'apply') return `<div class="blk-apply"><h3>Aplicação musical</h3><p>${esc(s.p)}</p></div>`;
  if (t === 'challenge') return `<div class="blk-tip" style="font-size:1.05rem"><span><b>Desafio.</b> ${esc(s.p)}</span></div>`;
  if (t === 'quiz') return `<h3>Teste rápido</h3><div class="quiz" data-quiz="${k}">${s.q.map((q, i) => `<div class="qq"><p><b>${esc(q.q)}</b></p>${q.o.map((o, j) => `<button class="qo" data-q="${i}" data-o="${j}">${esc(o)}</button>`).join('')}<p class="hint qwhy" data-w="${i}"></p></div>`).join('')}</div>`;
  if (t === 'log') { const hist = S.list('bpm/' + s.ex + '/').sort((a, b) => b.at - a.at).slice(0, 5); return `<div class="blk-practice"><h3>Registro</h3><div class="ctrls"><label class="sel">${esc(s.label)}<input type="number" min="20" max="300" data-log="${esc(s.ex)}" inputmode="numeric"></label><button class="btn" data-logsave="${esc(s.ex)}">Salvar</button></div><p class="hint">${hist.length ? 'Últimos: ' + hist.map(h => h.bpm + ' (' + fmtDate(h.date) + ')').join(', ') : 'Sem registros ainda.'}</p></div>`; }
  if (t === 'field') return `<h3>${esc(s.label)}</h3><textarea data-field="${esc(s.id)}" rows="4">${esc((S.get('field/' + s.id) || {}).text || '')}</textarea><p class="hint">Salva sozinho.</p>`;
  if (t === 'materials') return `<h3>Materiais complementares</h3>${s.ids.map(id => C.materials.find(m => m.id === id)).filter(Boolean).map(m => `<a class="li" href="${esc(m.url)}" target="_blank" rel="noopener"><div class="grow"><b>${esc(m.t)}</b><small>${esc(m.d)}</small></div><span class="hint">abrir</span></a>`).join('')}`;
  if (t === 'layers') return `<h3>Em que camada você está?</h3>${L.mods.map(id => { const m = C.modules.find(x => x.id === id); if (!m) return ''; const lv = modLevel(id); return `<p><b>${esc(m.t)}</b></p><div class="layers" data-mod="${id}">${LV.map((l, j) => `<button class="${j === lv ? 'on' : ''}" data-lv="${j}">${l}</button>`).join('')}</div>`; }).join('')}<p class="hint">Saber: explica. Achar: encontra pensando. Usar: aplica numa música. Soar: sai sem pensar.</p>`;
  return '';
}
function renderLesson(el, L, o = {}) {
  if (!L) { el.innerHTML = '<p class="empty">Aula não encontrada.</p>'; return; }
  let secs = L.sections.map((s, k) => ({...s, _k: k}));
  if (o.practice) { const p = secs.filter(s => PRACTICE.has(s.t)); if (p.length) secs = p; }
  const groups = []; for (let k = 0; k < secs.length; k++) { if (secs[k].t === 'goal' && k + 1 < secs.length) { groups.push([k, k + 1]); k++; } else groups.push([k]); }
  let step = o.guided ? Math.min(o.start || 0, groups.length - 1) : 0, guided = !!o.guided;
  const seen = new Set(S.get('les/' + L.id, {}).seen || []);
  const sink = o.sink || active;
  const mountTools = root => {
    $$('[data-sx]', root).forEach(div => { const [sk, si] = div.dataset.sx.split('-').map(Number); const cfg = (L.sections[sk].ex || {})[si]; if (cfg) { const inst = T.ex(div, cfg); if (inst) sink.push(inst); } });
    $$('[data-tool]', root).forEach(div => { const s = L.sections[+div.dataset.tool]; const name = s.t === 'ex' ? 'ex' : s.t === 'compare' ? 'compare' : s.tool; const cfg = s.t === 'compare' ? s : (s.cfg || {}); const inst = T[name] && T[name](div, cfg, {}); if (inst) sink.push(inst); });
  };
  const draw = () => {
    sink.forEach(i => { try { i.stop && i.stop(); } catch (e) {} }); sink.length = 0;
    const show = guided ? groups[step] : secs.map((_, i) => i);
    const rail = `<nav class="lrail">${guided ? groups.map((g, i) => `<button class="${i === step ? 'on' : ''}${seen.has(i) ? ' seen' : ''}" data-go="${i}">${i + 1}. ${esc(secTitle(secs[g[g.length - 1]]))}</button>`).join('') : secs.map((s, i) => `<button data-jump="${i}">${esc(secTitle(s))}</button>`).join('')}</nav>`;
    const body = show.map(i => `<section class="ls" id="sec-${i}">${sectionHTML(L, secs[i], secs[i]._k)}</section>`).join('');
    el.innerHTML = `<div class="lwrap ax-${L.ax}">${rail}<article class="lesson ax-${L.ax}" style="max-width:860px">${body}
      ${guided ? `<div class="guided-nav"><button class="btn" data-gp ${step === 0 ? 'disabled' : ''}>Anterior</button><span class="hint">Etapa ${step + 1} de ${groups.length}</span>${step < groups.length - 1 ? '<button class="btn primary" data-gn>Próxima etapa</button>' : '<button class="btn hot" data-ldone>Concluir aula</button>'}</div>${o.hideAll ? '' : '<p><button class="btn ghost" data-all>Ver a aula inteira</button></p>'}`
        : `<div class="row"><button class="btn hot" data-ldone>Marcar aula como estudada</button><button class="btn ghost" data-guide>Estudar em etapas</button></div>`}</article></div>`;
    mountTools(el);
    if (guided) { seen.add(step); const cur = S.get('les/' + L.id, {}); S.set('les/' + L.id, {...cur, seen: [...seen], at: Date.now()}); }
  };
  el.onclick = e => {
    const t = e.target.closest('button,li'); if (!t) return; const d = t.dataset;
    if ('gn' in d) { step++; o.onStep && o.onStep(step); draw(); (o.scroller || el).scrollIntoView({block: 'start', behavior: 'smooth'}); return; }
    if ('gp' in d) { step = Math.max(0, step - 1); o.onStep && o.onStep(step); draw(); return; }
    if (d.go !== undefined && t.closest('.lrail')) { step = +d.go; o.onStep && o.onStep(step); draw(); return; }
    if (d.jump !== undefined) { const s = $('#sec-' + d.jump, el); s && s.scrollIntoView({behavior: 'smooth', block: 'start'}); return; }
    if ('all' in d) { guided = false; draw(); return; }
    if ('guide' in d) { guided = true; draw(); return; }
    if ('ldone' in d) { const cur = S.get('les/' + L.id, {}); S.set('les/' + L.id, {...cur, done: true, count: (cur.count || 0) + 1, at: Date.now()}); t.textContent = 'Aula registrada'; t.disabled = true; toast('Aula registrada. Marque sua camada no fim da aula quando quiser.'); o.onDone && o.onDone(); return; }
    if (e.target.closest('.step-ex')) return;
    if (t.tagName === 'LI' && t.closest('.steps')) { const k = t.closest('.steps').dataset.sec + '-' + t.dataset.i; const cur = S.get('les/' + L.id, {}); const steps = {...(cur.steps || {})}; steps[k] = !steps[k]; S.set('les/' + L.id, {...cur, steps}); t.classList.toggle('ok'); return; }
    if (d.q !== undefined && d.o !== undefined) {
      const qz = t.closest('[data-quiz]'), s = L.sections[+qz.dataset.quiz], q = s.q[+d.q], ok = +d.o === q.a;
      $$(`[data-q="${d.q}"]`, qz).forEach(b => { b.classList.toggle('right', +b.dataset.o === q.a); if (b === t && !ok) b.classList.add('wrong'); });
      $(`[data-w="${d.q}"]`, qz).textContent = (ok ? 'Certo. ' : 'Não. ') + (q.why || '');
      S.set('quiz/' + L.id + '/' + qz.dataset.quiz + '-' + d.q, {ok, at: Date.now(), date: today()}); return;
    }
    if (d.logsave) { const inp = $(`[data-log="${d.logsave}"]`, el), b = +inp.value; if (b > 0) { S.set('bpm/' + d.logsave + '/' + Date.now(), {ex: d.logsave, bpm: b, date: today(), at: Date.now()}); toast('Registrado: ' + b + ' BPM'); inp.value = ''; } return; }
    if (d.lv !== undefined && t.closest('[data-mod]')) { const id = t.closest('[data-mod]').dataset.mod; const cur = S.get('mod/' + id, {}); S.set('mod/' + id, {...cur, s: +d.lv, at: Date.now()}); $$('button', t.parentNode).forEach(b => b.classList.toggle('on', b === t)); return; }
  };
  let ft = null;
  el.oninput = e => { const f = e.target.dataset.field; if (f) { clearTimeout(ft); const v = e.target.value; ft = setTimeout(() => S.set('field/' + f, {id: f, text: v, at: Date.now()}), 600); } };
  draw();
}
function viewLesson(v, id) {
  const L = lessonById(id); if (!L) { v.innerHTML = `<div class="page">${top('Aula')}<p class="empty">Aula não encontrada.</p></div>`; return; }
  const fav = S.get('fav/aula-' + id), mods = L.mods.map(m => (C.modules.find(x => x.id === m) || {}).t).filter(Boolean);
  recent('aula-' + id, L.title, 'Aula', L.ax);
  const lsn = S.get('les/' + id, {});
  v.innerHTML = `<div class="page">${top('Aula')}<a class="back" href="#eixo-${L.ax}">← ${esc(axis(L.ax).n)}</a>
    <header class="lhero ax-${L.ax}">${T.motif(L.ax, 'rgba(255,255,255,.95)', 0.16)}<span class="tag">${esc(axis(L.ax).n)} · ${L.min} min${lsn.done ? ' · estudada' : ''}</span><h1>${esc(L.title)}</h1><p style="opacity:.9;max-width:60ch">${esc(L.summary || '')}</p>
      ${mods.length ? `<p class="tag" style="margin:6px 0 12px">Módulo: ${esc(mods.join(' · '))}</p>` : ''}
      <div class="row" style="margin:0"><button class="btn hot" data-lmode="guided">Estudar em etapas</button><button class="btn ghost" data-lmode="all">Ver tudo</button><button class="btn ghost" data-fav aria-label="Favoritar">${fav ? '★ Favorita' : '☆ Favoritar'}</button></div></header><div id="lsn"></div></div>`;
  const lsnEl = $('#lsn', v);
  renderLesson(lsnEl, L, {guided: false});
  v.onclick = e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.lmode) { renderLesson(lsnEl, L, {guided: t.dataset.lmode === "guided", scroller: lsnEl}); lsnEl.scrollIntoView({behavior: 'smooth'}); }
    if ('fav' in t.dataset) { const f = !S.get('fav/aula-' + id); f ? S.set('fav/aula-' + id, {id: 'aula-' + id, t: L.title, ax: L.ax, at: Date.now()}) : S.del('fav/aula-' + id); t.textContent = f ? '★ Favorita' : '☆ Favoritar'; }
  };
}

// ---------- AVALIAÇÕES ----------
function renderAssess(el, a, o = {}) {
  if (!a) { el.innerHTML = '<p class="empty">Avaliação não encontrada.</p>'; return; }
  const key = 'dx/' + a.id, cur = S.get(key, {}), sink = o.sink || active;
  const prev = cur.result ? `<p class="hint">Último resultado: ${esc(resultText(a, cur))} em ${fmtDate(cur.date)}.</p>` : '';
  let html = `<article class="lesson"><h2>${esc(a.title)}</h2><div class="lh"><span class="tag"><span class="dot" style="background:${axis(a.ax).c}"></span>${esc(axis(a.ax).n)}</span>${a.dx ? '<span class="tag">· diagnóstico</span>' : ''}</div><p class="goal">${esc(a.p)}</p>${a.why ? `<p class="hint">Por que: ${esc(a.why)}</p>` : ''}${prev}`;
  if (a.kind === 'form') {
    html += (a.tool ? '<div class="tool" data-atool></div>' : '') + a.f.map((f, i) => `<label class="sel grow" style="margin:12px 0"><span>${esc(f)}</span><input data-af="${i}" value="${esc((cur.answers || {})[i] || '')}"></label>`).join('') + `<div class="row"><button class="btn hot" data-adone>Concluir</button></div><p class="hint">As respostas salvam sozinhas.</p>`;
  } else if (a.kind === 'gps' || a.kind === 'ear') html += '<div class="tool" data-atool></div>';
  else if (a.kind === 'theory') html += '<div class="quiz" data-th></div>';
  else if (a.kind === 'record') html += `<div class="tool" data-atool></div><h3 style="margin-top:20px">Rubrica (1 a 5)</h3>${a.rubric.map((r, i) => `<p><b>${esc(r)}</b></p><div class="layers" data-rub="${i}">${[1,2,3,4,5].map(n => `<button class="${(cur.rubric || {})[i] === n ? 'on' : ''}" data-rv="${n}">${n}</button>`).join('')}</div>`).join('')}<label class="sel grow" style="margin-top:14px">Notas<textarea data-anote>${esc(cur.note || '')}</textarea></label><div class="row"><button class="btn hot" data-adone>Concluir checkpoint</button></div>`;
  el.innerHTML = html + '</article>';
  const tl = $('[data-atool]', el);
  const done = res => { S.set(key, {...S.get(key, {}), result: res, date: today(), at: Date.now()}); toast('Resultado registrado'); };
  if (tl) {
    if (a.kind === 'gps') sink.push(T.gps(tl, {strings: [6,5,4,3,2,1], acc: true, n: a.n}, {onResult: r => done(r)}));
    else if (a.kind === 'ear') sink.push(T.ear(tl, {mode: a.mode, fixed: true, n: a.n}, {onResult: r => done(r)}));
    else if (a.kind === 'record') sink.push(T.recorder(tl, {title: a.title}));
    else if (a.tool) sink.push(T[a.tool.tool](tl, a.tool.cfg || {}, {}));
  }
  if (a.kind === 'theory') {
    const qs = Array.from({length: a.n}, () => T.theoryQ()); let right = 0, ans = 0;
    $('[data-th]', el).innerHTML = qs.map((q, i) => `<div class="qq"><p><b>${i + 1}. ${esc(q.q)}</b></p>${q.o.map((o, j) => `<button class="qo" data-tq="${i}" data-o="${j}">${esc(o)}</button>`).join('')}</div>`).join('') + '<p class="hint" data-tres></p>';
    el.addEventListener('click', e => { const t = e.target.closest('[data-tq]'); if (!t || t.closest('.qq').dataset.done) return; const q = qs[+t.dataset.tq], ok = +t.dataset.o === q.a; t.closest('.qq').dataset.done = 1; ans++; if (ok) right++; $$(`[data-tq="${t.dataset.tq}"]`, el).forEach(b => b.classList.toggle('right', +b.dataset.o === q.a)); if (!ok) t.classList.add('wrong'); $('[data-tres]', el).textContent = `${right} de ${ans} certas`; if (ans === qs.length) done({right, total: qs.length, pct: Math.round(right / qs.length * 100)}); });
  }
  el.addEventListener('input', e => {
    if (e.target.dataset.af !== undefined) { const c = S.get(key, {}); S.set(key, {...c, answers: {...(c.answers || {}), [e.target.dataset.af]: e.target.value}, at: Date.now(), date: today()}); }
    if ('anote' in e.target.dataset) { const c = S.get(key, {}); S.set(key, {...c, note: e.target.value}); }
  });
  el.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.rv) { const i = t.closest('[data-rub]').dataset.rub; const c = S.get(key, {}); S.set(key, {...c, rubric: {...(c.rubric || {}), [i]: +t.dataset.rv}}); $$('button', t.parentNode).forEach(b => b.classList.toggle('on', b === t)); }
    if ('adone' in t.dataset) { const c = S.get(key, {}); done(a.kind === 'record' ? {rubric: c.rubric || {}} : {filled: Object.values(c.answers || {}).filter(Boolean).length, of: a.f.length}); t.textContent = 'Concluído'; o.onDone && o.onDone(); }
  });
}
function resultText(a, cur) {
  const r = cur.result || {};
  if (a.kind === 'gps') return r.avg ? r.avg.toFixed(1).replace('.', ',') + ' s de média' : 'feito';
  if (a.kind === 'ear' || a.kind === 'theory') return r.pct + '% de acerto';
  if (a.kind === 'record') { const v = Object.values(r.rubric || {}); return v.length ? 'rubrica média ' + (v.reduce((s, x) => s + x, 0) / v.length).toFixed(1).replace('.', ',') : 'gravado'; }
  return r.filled != null ? r.filled + ' de ' + r.of + ' respostas' : 'feito';
}
function viewAvaliacoes(v) {
  const dx = C.assessments.filter(a => a.dx), ck = C.assessments.filter(a => !a.dx);
  const row = a => { const c = S.get('dx/' + a.id); return `<a class="li" href="#av-${a.id}"><span class="dot" style="background:${axis(a.ax).c}"></span><div class="grow"><b>${esc(a.title)}</b><small>${c && c.result ? 'Feito · ' + esc(resultText(a, c)) + ' · ' + fmtDate(c.date) : ({form: 'Tarefa guiada', gps: 'Teste automático', ear: 'Teste automático', theory: 'Teste com correção', record: 'Gravação e rubrica'})[a.kind]}</small></div><span class="hint">${c && c.result ? 'refazer' : 'fazer'}</span></a>`; };
  const doneN = dx.filter(a => (S.get('dx/' + a.id) || {}).result).length;
  v.innerHTML = `<div class="page">${top('Avaliações')}<h1>Avaliações</h1><p class="hint" style="font-size:1rem">${doneN} de ${dx.length} etapas do diagnóstico feitas. Os testes automáticos corrigem sozinhos; os práticos usam gravação e autoavaliação guiada, porque o app não analisa a qualidade do som.</p>
    <div class="sec-h"><h2>Diagnóstico</h2></div><div class="card">${dx.map(row).join('')}</div>
    <div class="sec-h"><h2>Checkpoints</h2></div><div class="card">${ck.map(row).join('')}</div>
    <div class="sec-h"><h2>Treinos de prova</h2></div><div class="grid3">${[['interval','Intervalos'],['chord','Qualidade de tétrades'],['degree','Graus na tonalidade'],['inversion','Inversões']].map(([m, t]) => `<a class="labt" href="#lab-percepcao">${ic('ear')}<b>${t}</b><small>Sem limite de perguntas</small></a>`).join('')}</div></div>`;
}
function viewAssess(v, id) {
  v.innerHTML = `<div class="page">${top('Avaliação')}<a class="back" href="#avaliacoes">← Avaliações</a><div id="asx"></div></div>`;
  renderAssess($('#asx', v), assessById(id));
}

// ---------- FORMAÇÃO ----------
let selSt = null;
const ring = (pct, label) => { const r = 23, c = 2 * Math.PI * r; return `<svg class="ring" viewBox="0 0 58 58"><circle class="bg" cx="29" cy="29" r="${r}"/><circle class="fg" cx="29" cy="29" r="${r}" stroke-dasharray="${c * pct / 100} ${c}"/><text x="29" y="34">${label ?? pct + '%'}</text></svg>`; };
function stProg(id) { const ss = C.sessions.filter(s => stationOf(s) === id); return {done: ss.filter(s => isDone(s.id)).length, total: ss.length}; }
function journeySVG(sel) {
  const st = stations(), nx = nextSession(), cur = nx ? stationOf(nx) : null, W = 1000, H = 230;
  const X = i => 50 + i * (W - 100) / (st.length - 1), Y = i => 128 + Math.sin(i * 0.95) * 38;
  const pts = st.map((s, i) => [X(i), Y(i)]);
  const path = pts.map((p, i) => (i ? 'S ' + (p[0] - 30) + ' ' + p[1] + ', ' : 'M ') + p[0] + ' ' + p[1]).join(' ');
  const curI = cur ? st.findIndex(s => s.id === cur) : st.length - 1;
  const done = pts.slice(0, curI + 1).map((p, i) => (i ? 'S ' + (p[0] - 30) + ' ' + p[1] + ', ' : 'M ') + p[0] + ' ' + p[1]).join(' ');
  const phases = [[0, 0, 'Fase 0', 'N'], [1, 3, 'Fase 1 · Reconexão', 'B'], [4, 6, 'Fase 2 · Expansão', 'H'], [7, 9, 'Fase 3 · Linguagem', 'I'], [10, 12, 'Fase 4 · Voz própria', 'C']];
  let g = `<svg class="jmap" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mapa da formação">`;
  phases.forEach(([a, b, n, ax]) => { const x1 = X(a) - 38, x2 = X(b) + 38; g += `<rect class="j-band" x="${x1}" y="14" width="${x2 - x1}" height="${H - 24}" rx="18" fill="var(--ax-${ax})"/><text class="j-ph" x="${x1 + 14}" y="36">${n}</text>`; });
  g += `<path class="j-path" d="${path}"/><path class="j-done" d="${done}"/>`;
  st.forEach((s, i) => {
    const p = stProg(s.id), r = 26, c = 2 * Math.PI * r, pct = p.total ? p.done / p.total : 0;
    g += `<g class="j-node${s.id === cur ? ' cur' : ''}${s.id === sel ? ' sel' : ''}" data-st="${s.id}" transform="translate(${X(i)} ${Y(i)})">${s.id === cur ? '<circle class="pulse" r="26"/>' : ''}<circle class="base" r="${r}"/><circle class="arc" r="${r}" stroke-dasharray="${c * pct} ${c}" transform="rotate(-90)"/><text y="5">${s.short}</text><text class="j-lab" y="46">${esc(s.name)}</text></g>`;
  });
  return g + '</svg>';
}
function stationDetail(id) {
  const ss = C.sessions.filter(s => stationOf(s) === id), nx = nextSession(), cyc = cycleOf(id), p = stProg(id);
  const weeks = [...new Set(ss.map(s => s.week))];
  const mods = cyc ? Object.entries(cyc.mods || {}).flatMap(([ax, ids]) => ids.map(mid => ({ax, m: C.modules.find(x => x.id === mid)}))).filter(x => x.m) : [];
  const ck = C.assessments.find(a => a.station === id);
  return `<div class="cyc rise"><div class="cyc-h"><div><span class="tag">${cyc ? 'Fase ' + cyc.phase + ' · ' + p.done + ' de ' + p.total + ' sessões' : 'Retomada · ' + p.done + ' de ' + p.total + ' sessões'}</span><h2 style="margin-top:4px">${esc(cyc ? 'Ciclo ' + cyc.n + ' · ' + cyc.title : 'Fase 0 · Retomada e diagnóstico')}</h2>
      <p class="hint" style="max-width:70ch">${esc(cyc ? cyc.focus : 'Rampa de 30 a 75 minutos por dia, diagnóstico completo, as primeiras aulas de cada eixo e a escolha da música-núcleo.')}</p></div>
      ${cyc ? `<button class="nuc ax-C" style="width:auto;min-height:0;padding:14px 18px" data-nucleo="${cyc.n}"><small>Música-núcleo</small><b style="font-size:1rem">${esc(cyc.nucleo.genre)}</b></button>` : ''}</div>
    <div class="weeks4">${weeks.map(w => `<div class="wk4"><h4>Semana ${w}${(ss.find(s => s.week === w) || {}).weekTitle ? ' · ' + esc(ss.find(s => s.week === w).weekTitle) : ''}</h4>${ss.filter(s => s.week === w).map(s => `<button class="dchip ax-${s.axis || 'N'}${isDone(s.id) ? ' ok' : ''}${nx && nx.id === s.id ? ' nx' : ''}" data-ses="${s.id}"><i></i><span class="grow">${esc(s.headline || s.title)}</span>${isDone(s.id) ? '✓' : ''}</button>`).join('')}</div>`).join('')}</div>
    ${mods.length ? `<h3 style="margin:18px 0 8px">Módulos do ciclo</h3><div class="mods">${mods.map(({ax, m}) => { const lv = modLevel(m.id); return `<button class="mod ax-${ax}" data-mod="${m.id}" style="border-left:4px solid var(--axc)"><span class="tag">${esc(axis(ax).n)} · ${LV[lv]}</span><b>${esc(m.t)}</b><span class="lv4">${[1,2,3,4].map(k => `<i class="${k <= lv ? 'on' : ''}" style="${k <= lv ? 'background:var(--axc)' : ''}"></i>`).join('')}</span></button>`; }).join('')}</div>` : ''}
    ${ck ? `<a class="mrow ax-C" href="#av-${ck.id}" style="margin-top:14px;text-decoration:none"><span class="dot" style="background:var(--hot);width:12px;height:12px"></span><div class="grow"><b>${esc(ck.title)}</b><small class="hint" style="display:block">${(S.get('dx/' + ck.id) || {}).result ? 'Feito' : 'Checkpoint: gravação, testes e rubrica'}</small></div><span class="hint">abrir</span></a>` : ''}</div>`;
}
function viewFormacao(v) {
  const nx = nextSession(); if (!selSt) selSt = nx ? stationOf(nx) : 'c12';
  const doneN = sessionsDone().length;
  const compD = C.modules.filter(m => modLevel(m.id) >= 3), compE = C.modules.filter(m => [1, 2].includes(modLevel(m.id)));
  v.innerHTML = `<div class="page">${top('Formação')}<h1>Sua jornada</h1><p class="hint" style="font-size:1rem;max-width:70ch">${doneN} sessões feitas de ${C.sessions.length}. Toque numa estação para ver o ciclo: semanas, módulos e checkpoint. Você pode abrir e estudar qualquer parte; a sugestão do dia segue a ordem.</p>
    <div class="journey">${journeySVG(selSt)}</div><div id="stdet">${stationDetail(selSt)}</div>
    <div class="sec-h"><h2>Eixos</h2><span class="hint">camadas de domínio</span></div>
    <div class="axgrid">${C.axes.map(a => { const nm = C.modules.find(m => m.ax === a.id && modLevel(m.id) < 4); return `<a class="axt ax-${a.id}" href="#eixo-${a.id}" style="text-decoration:none">${ring(axisPct(a.id))}<b>${esc(a.n)}</b><small>${nm ? 'Agora: ' + esc(nm.t) : 'Tudo em Soar'}</small></a>`; }).join('')}</div>
    <div class="grid2" style="margin-top:22px"><div class="card"><h3>Competências consolidadas</h3><p class="hint">Módulos em Usar ou Soar.</p><div class="compet">${compD.map(m => `<span class="ax-${m.ax}">${esc(m.t)}</span>`).join('') || '<span class="ax-N">Ainda nenhuma: marque sua camada no fim das aulas.</span>'}</div></div>
      <div class="card"><h3>Em desenvolvimento</h3><p class="hint">Módulos em Saber ou Achar.</p><div class="compet">${compE.map(m => `<span class="ax-${m.ax}">${esc(m.t)}</span>`).join('') || '<span class="ax-N">Nada marcado ainda.</span>'}</div></div></div>
    <details class="more"><summary>Como o programa funciona</summary>${howItWorks()}</details></div>`;
  v.onclick = e => {
    const n = e.target.closest('[data-st]'); if (n) { selSt = n.dataset.st; $('.journey', v).innerHTML = journeySVG(selSt); $('#stdet', v).innerHTML = stationDetail(selSt); return; }
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.mod) modSheet(t.dataset.mod);
    else if (t.dataset.ses) sesSheet(t.dataset.ses);
    else if (t.dataset.nucleo) nucleoSheet(cycleOf('c' + t.dataset.nucleo));
  };
}
function howItWorks() {
  const P = C.plan, bar = (label, val, max, color, txt) => `<div class="b"><span>${esc(label)}</span><span class="t"><i style="width:${Math.max(2, Math.round(val / max * 100))}%;background:${color}"></i></span><span class="v">${txt}</span></div>`;
  return `<h3>Sessão de 2 horas</h3><div class="bars">${P.frame.map(f => bar(f[0], f[1], 40, 'var(--river)', f[1] + ' min')).join('')}</div>
    <h3 style="margin-top:18px">Semana típica</h3>${P.week.map(w => `<p><b>${esc(w[0])}:</b> ${esc(w[1])} <span class="hint">· técnica: ${esc(w[2])}</span></p>`).join('')}
    <h3 style="margin-top:18px">Dentro de cada ciclo</h3>${P.cycle.map(c => `<p><b>${esc(c[0])}:</b> ${esc(c[1])}</p>`).join('')}
    <h3 style="margin-top:18px">Tempo por eixo na semana</h3><div class="bars">${P.balance.map(b => bar(axis(b[0]).n, b[1], 165, 'var(--ax-' + b[0] + ')', b[1] + ' min')).join('')}</div>
    <p class="hint">Camadas: Saber (explica), Achar (encontra pensando), Usar (aplica numa música), Soar (sai sem pensar). Versões de 45, 20 e 10 minutos contam como dia cumprido.</p>`;
}
function viewEixo(v, ax) {
  const a = axis(ax), ls = Object.values(C.lessons).filter(L => L.ax === ax);
  v.innerHTML = `<div class="page">${top('Formação')}<a class="back" href="#formacao">← Jornada</a>
    <header class="lhero ax-${ax}">${T.motif(ax, 'rgba(255,255,255,.95)', 0.18)}<span class="tag">Eixo</span><h1>${esc(a.n)}</h1><div class="row" style="margin:0;gap:18px;align-items:center">${ring(axisPct(ax)).replace('class="ring"', 'class="ring" style="--axc:#fff"')}<span style="opacity:.9">${C.modules.filter(m => m.ax === ax).length} módulos · ${ls.length} aulas</span></div></header>
    <div class="axtl ax-${ax}">${[1,2,3,4].map(f => { const ms = C.modules.filter(m => m.ax === ax && m.f === f); if (!ms.length) return ''; return `<p class="ph">Fase ${f}</p>${ms.map(m => { const lv = modLevel(m.id), mls = ls.filter(L => L.mods.includes(m.id)); return `<div class="mrow"><div class="grow"><b>${esc(m.t)}</b><small class="hint" style="display:block">${esc(m.d)}</small>${mls.map(L => `<a class="pill" style="display:inline-flex;align-items:center;margin:8px 6px 0 0;text-decoration:none" href="#aula-${L.id}">${esc(L.title)}</a>`).join('')}</div><button class="pill" data-mod="${m.id}">${LV[lv]}</button></div>`; }).join('')}`; }).join('')}</div></div>`;
  v.onclick = e => { const t = e.target.closest('button'); if (t && t.dataset.mod) modSheet(t.dataset.mod); };
}
function modSheet(id) {
  const m = C.modules.find(x => x.id === id), cur = S.get('mod/' + id, {}), ls = Object.values(C.lessons).filter(L => L.mods.includes(id));
  sheet(`<div class="ax-${m.ax}"><p class="tag"><span class="dot" style="background:var(--axc)"></span>${esc(axis(m.ax).n)} · Fase ${m.f}</p><h2 style="margin:6px 0 8px">${esc(m.t)}</h2><p>${esc(m.d)}</p>
    <p class="hint">Em que camada você está?</p><div class="layers">${LV.map((l, j) => `<button class="${j === (cur.s || 0) ? 'on' : ''}" data-lv="${j}">${l}</button>`).join('')}</div><p class="hint" id="lvx">${LVX[cur.s || 0]}</p>
    <label class="sel grow">Anotações<textarea id="mnote" rows="3">${esc(cur.note || '')}</textarea></label>
    ${ls.length ? `<h3 style="margin-top:16px">Aulas deste módulo</h3>${ls.map(L => `<a class="li" href="#aula-${L.id}" data-close><div class="grow"><b>${esc(L.title)}</b><small>${esc(L.summary)}</small></div></a>`).join('')}` : ''}</div>`, el => {
    el.onclick = e => { const t = e.target.closest('button,a'); if (!t) return; if (t.dataset.lv) { const c = S.get('mod/' + id, {}); S.set('mod/' + id, {...c, s: +t.dataset.lv, at: Date.now()}); $$('.layers button', el).forEach(b => b.classList.toggle('on', b === t)); $('#lvx', el).textContent = LVX[+t.dataset.lv]; } if ('close' in t.dataset) closeSheet(); };
    el.oninput = e => { if (e.target.id === 'mnote') { const c = S.get('mod/' + id, {}); S.set('mod/' + id, {...c, note: e.target.value, at: Date.now()}); } };
  }, () => route());
}
function sesSheet(sid) {
  const s = C.sessions.find(x => x.id === sid), bl = buildBlocks(s, 'full');
  sheet(`<div class="ax-${s.axis || 'N'}"><p class="tag">${s.cycle ? 'Ciclo ' + s.cycle : 'Fase 0'} · semana ${s.week} · ${isDone(sid) ? 'feita' : 'a fazer'}</p><h2 style="margin:6px 0 8px">${esc(s.headline || s.title)}</h2><p>${esc(s.goal)}</p>
    ${bl.map((b, i) => `<div class="li"><span class="dot" style="background:var(--ax-${blockAx(b)})"></span><div class="grow"><b>${esc(blockLabel(b))}</b></div><span class="hint">${b.min} min</span>${b.k === 'lesson' ? `<a class="pill" href="#aula-${b.id}" data-close style="display:inline-flex;align-items:center;text-decoration:none">Aula</a>` : b.k === 'assess' ? `<a class="pill" href="#av-${b.id}" data-close style="display:inline-flex;align-items:center;text-decoration:none">Abrir</a>` : ''}</div>`).join('')}
    <div class="row"><button class="btn hot" data-run="full">Fazer esta sessão · ${sessionMin(bl)} min</button><button class="btn" data-run="20">20 min</button></div></div>`, el => {
    el.onclick = e => { const t = e.target.closest('button,a'); if (!t) return; if (t.dataset.run) { closeSheet(); runSession(s, t.dataset.run); } if ('close' in t.dataset) closeSheet(); };
  });
}

// ---------- LABORATÓRIO ----------
const LABAX = {afinador: 'T', metronomo: 'T', braco: 'B', voicings: 'H', conducao: 'H', acompanhamento: 'I', levadas: 'R', percepcao: 'P', leitura: 'P', gps: 'B', gravador: 'C', flashcards: 'P', roleta: 'B', cronometro: 'T', gerador: 'C', desafio: 'I'};
function viewLab(v) {
  v.innerHTML = `<div class="page">${top('Laboratório')}<h1>Laboratório</h1><p class="hint" style="font-size:1rem">Todas as ferramentas, para explorar livre. As mesmas aparecem dentro das aulas, já configuradas.</p>
    <div class="labgrid rise" style="margin-top:18px">${LABS.map(([k, t, i, d]) => `<a class="labt ax-${LABAX[k]}" href="#lab-${k}" style="background:var(--axc-soft);border-color:color-mix(in srgb,var(--axc) 25%,var(--line))"><span style="color:var(--axc)">${ic(i)}</span><b>${t}</b><small>${d}</small></a>`).join('')}</div></div>`;
}
function viewLabTool(v, k) {
  const L = LABS.find(x => x[0] === k); if (!L) return viewLab(v);
  recent('lab-' + k, L[1], 'Ferramenta', LABAX[k]);
  v.innerHTML = `<div class="page">${top('Laboratório')}<a class="back" href="#lab">← Laboratório</a><h1 style="margin:6px 0 4px">${L[1]}</h1><p class="hint" style="font-size:1rem">${L[3]}</p><div class="tool" id="lt" style="margin-top:14px"></div></div>`;
  mount($('#lt', v), L[4], L[5]);
}

// ---------- BIBLIOTECA ----------
let bQ = '', bAx = 'all';
function libItems() {
  const items = [];
  Object.values(C.lessons).forEach(L => items.push({id: 'aula-' + L.id, kind: 'Aula', t: L.title, sub: L.summary, ax: L.ax, href: '#aula-' + L.id}));
  Object.values(C.lessons).forEach(L => L.sections.forEach((s, k) => { if (s.t === 'ex' && s.cfg && s.cfg.title) items.push({id: 'ex-' + L.id + '-' + k, kind: 'Exemplo', t: s.cfg.title, sub: L.title, ax: L.ax, ex: s.cfg}); }));
  C.pdfs.forEach(p => items.push({id: 'pdf-' + p.id, kind: p.kind || 'Apostila', t: p.t, sub: p.d, ax: p.ax || 'N', href: p.file, ext: true}));
  C.materials.forEach(m => items.push({id: 'mat-' + m.id, kind: 'Livro ou app', t: m.t, sub: m.d + ' · ' + m.ph, ax: m.ax, href: m.url, ext: true}));
  return items;
}
const COLS = [['Apostilas e mapas', it => ['Apostila', 'Mapa', 'Guia'].includes(it.kind)], ['Técnica diária', it => it.ax === 'T' && it.kind !== 'Livro ou app'], ['Voicings e harmonia', it => it.ax === 'H' && it.kind !== 'Livro ou app'], ['Levadas', it => it.ax === 'R' && it.kind !== 'Livro ou app'], ['Braço e escalas', it => it.ax === 'B' && it.kind !== 'Livro ou app'], ['Improvisação', it => it.ax === 'I' && it.kind !== 'Livro ou app'], ['Percepção e leitura', it => it.ax === 'P' && it.kind !== 'Livro ou app'], ['Repertório e criação', it => it.ax === 'C' && it.kind !== 'Livro ou app'], ['Livros e apps', it => it.kind === 'Livro ou app']];
const coverLink = it => `<a href="${it.href || '#biblioteca'}"${it.ext ? ' target="_blank" rel="noopener"' : ''} data-item="${esc(it.id)}">${T.cover(it.ax, it.t, it.sub && it.sub.length < 60 ? it.sub : '', it.kind)}</a>`;
function viewBiblioteca(v) {
  const all = libItems(), q = bQ.trim().toLowerCase();
  const filt = all.filter(it => (bAx === 'all' || it.ax === bAx) && (!q || (it.t + ' ' + (it.sub || '')).toLowerCase().includes(q)));
  const rec = S.list('recent/').sort((a, b) => b.at - a.at).slice(0, 10).map(r => all.find(i => i.id === r.id) || (r.id.startsWith('lab-') ? {id: r.id, kind: 'Ferramenta', t: r.t, ax: r.ax, href: '#' + r.id} : null)).filter(Boolean);
  const fav = S.list('fav/').map(f => all.find(i => i.id === f.id)).filter(Boolean);
  const shelf = (title, list) => list.length ? `<section class="libsec"><h2>${esc(title)} <span class="hint">${list.length}</span></h2><div class="shelf">${list.map(coverLink).join('')}</div></section>` : '';
  v.innerHTML = `<div class="page">${top('Biblioteca')}<h1>Biblioteca</h1>
    <div class="search"><input id="bq" type="search" placeholder="Buscar aulas, exemplos, apostilas, livros" value="${esc(bQ)}" aria-label="Buscar"></div>
    <div class="chips"><button class="pill${bAx === 'all' ? ' on' : ''}" data-bax="all">Tudo</button>${C.axes.map(a => `<button class="pill${bAx === a.id ? ' on' : ''}" data-bax="${a.id}"><span class="dot" style="background:var(--ax-${a.id})"></span> ${esc(a.n)}</button>`).join('')}</div>
    ${q || bAx !== 'all' ? `<section class="libsec"><h2>${filt.length} resultados</h2><div class="lgrid">${filt.slice(0, 120).map(coverLink).join('')}</div></section>` :
      shelf('Recentes', rec) + shelf('Favoritos', fav) + COLS.map(([t, f]) => shelf(t, all.filter(f))).join('') +
      `<section class="libsec"><h2>Gravações</h2><div class="card" id="rl"></div></section><section class="libsec"><h2>Anotações</h2><div class="card">${notesHTML()}</div></section>`}
    <p class="hint" style="margin-top:20px">Apostilas em PDF abrem no leitor do aparelho, onde dá para ampliar, anotar e compartilhar; já ficam guardadas no aparelho para uso offline. Livros e apps abrem no site de origem.</p></div>`;
  if ($('#rl', v)) mount($('#rl', v), 'recorder', {title: 'Biblioteca', all: true});
  const bq = $('#bq', v); let tm = null;
  bq.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { bQ = bq.value; cleanup(); viewBiblioteca(v); const n = $('#bq', v); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); };
  v.onclick = e => {
    const t = e.target.closest('button,a'); if (!t) return;
    if (t.dataset.bax) { bAx = t.dataset.bax; cleanup(); viewBiblioteca(v); return; }
    if (t.dataset.item) { const it = all.find(i => i.id === t.dataset.item); if (!it) return; recent(it.id, it.t, it.kind, it.ax); if (it.ex) { e.preventDefault(); sheet(`<div class="ax-${it.ax}"><p class="tag">${esc(it.sub)}</p><h2 style="margin:6px 0 12px">${esc(it.t)}</h2><div class="blk-stage" id="exs"></div></div>`, el => { window.__si = T.ex($("#exs", el), it.ex); }); } }
  };
}
function notesHTML() {
  const fs = S.list('field/').filter(f => f.text), ms = C.modules.filter(m => (S.get('mod/' + m.id) || {}).note);
  return (fs.map(f => `<div class="li"><div class="grow"><b>${esc(f.id)}</b><small>${esc(f.text)}</small></div></div>`).join('') + ms.map(m => `<div class="li"><div class="grow"><b>${esc(m.t)}</b><small>${esc(S.get('mod/' + m.id).note)}</small></div></div>`).join('')) || '<p class="hint">Suas anotações de aulas e módulos aparecem aqui.</p>';
}

// ---------- EVOLUÇÃO ----------
function spark(points, opt = {}) {
  if (!points.length) return '<p class="hint">Sem dados ainda.</p>';
  const W = 320, H = 120, p = 24, vs = points.map(x => x.v), lo = opt.min ?? Math.min(...vs), hi = opt.max ?? Math.max(...vs), rng = hi - lo || 1;
  const X = i => p + (points.length === 1 ? (W - 2 * p) / 2 : i * (W - 2 * p) / (points.length - 1)), Y = v => H - p - (v - lo) / rng * (H - 2 * p);
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><line x1="${p}" x2="${W - p}" y1="${H - p}" y2="${H - p}" class="spark-g"/><path class="spark-l" d="${points.map((x, i) => (i ? 'L' : 'M') + X(i) + ' ' + Y(x.v)).join('')}"/>${points.map((x, i) => `<circle class="spark-d" cx="${X(i)}" cy="${Y(x.v)}" r="3.5"/>`).join('')}<text x="${p}" y="14" class="spark-t">${esc(opt.label || '')} ${dec(hi)}</text><text x="${p}" y="${H - 6}" class="spark-t">${fmtDate(points[0].d)}</text><text x="${W - p}" y="${H - 6}" class="spark-t" text-anchor="end">${fmtDate(points[points.length - 1].d)}</text></svg>`;
}
const dec = n => String(Math.round(n * 10) / 10).replace('.', ',');
function summary() {
  const done = sessionsDone().sort((a, b) => a.at - b.at);
  let t = `ESTANTE · resumo da evolução (${new Date().toLocaleDateString('pt-BR')})\nSessões: ${done.length} de ${C.sessions.length} da Fase 0 · ${done.reduce((s, x) => s + (x.min || 0), 0)} min no total\n`;
  t += '\nDIAGNÓSTICO\n'; C.assessments.forEach(a => { const c = S.get('dx/' + a.id); if (!c) return; t += `- ${a.title}: ${c.result ? resultText(a, c) : 'em andamento'}\n`; if (c.answers && a.f) a.f.forEach((f, i) => { if (c.answers[i]) t += `    ${f}: ${c.answers[i]}\n`; }); if (c.note) t += `    notas: ${c.note}\n`; });
  t += '\nMÓDULOS\n'; C.modules.forEach(m => { const c = S.get('mod/' + m.id); if (c && (c.s || c.note)) t += `- ${m.t}: ${LV[c.s || 0]}${c.note ? ' (' + c.note + ')' : ''}\n`; });
  const bp = {}; S.list('bpm/').forEach(b => (bp[b.ex] = bp[b.ex] || []).push(b)); t += '\nBPM\n'; Object.entries(bp).forEach(([k, v]) => { v.sort((a, b) => a.at - b.at); t += `- ${k}: ${v.map(x => x.bpm).join(' → ')}\n`; });
  const g = S.list('gps/').sort((a, b) => a.date < b.date ? -1 : 1); if (g.length) t += '\nGPS (média s): ' + g.map(x => dec(x.avg || 0)).join(', ') + '\n';
  const er = S.list('ear/'); if (er.length) { t += '\nPERCEPÇÃO\n'; ['interval','chord','degree','inversion'].forEach(m => { const xs = er.filter(x => x.mode === m); if (xs.length) { const r = xs.reduce((s, x) => s + x.right, 0), tt = xs.reduce((s, x) => s + x.total, 0); t += `- ${EARN[m]}: ${Math.round(r / tt * 100)}% em ${tt}\n`; } }); }
  const fs = S.list('field/').filter(f => f.text); if (fs.length) { t += '\nANOTAÇÕES\n'; fs.forEach(f => t += `- ${f.id}: ${f.text}\n`); }
  const n = S.get('nucleo'); if (n && n.name) t += `\nMÚSICA-NÚCLEO: ${n.name}${n.notes ? ' (' + n.notes + ')' : ''}\n`;
  t += '\nDIÁRIO\n'; done.forEach(x => t += `- ${fmtDate(x.date)} ${x.sid} (${x.mode}, ${x.min} min)${x.mood ? ' vontade ' + x.mood + '/5' : ''}${x.line ? ': ' + x.line : ''}\n`);
  const go = S.get('goals'); if (go) t += `\nMETAS\n- curto: ${go.s || ''}\n- médio: ${go.m || ''}\n- longo: ${go.l || ''}\n`;
  return t;
}
function viewEvolucao(v) {
  const done = sessionsDone().sort((a, b) => a.at - b.at);
  const days = new Set(done.map(x => x.date)), mins = done.reduce((s, x) => s + (x.min || 0), 0);
  let streak = 0; { const d = new Date(); if (!days.has(today())) d.setDate(d.getDate() - 1); for (;;) { const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); if (days.has(k)) { streak++; d.setDate(d.getDate() - 1); } else break; } }
  const byDay = {}; done.forEach(x => byDay[x.date] = (byDay[x.date] || 0) + (x.min || 0));
  const cells = []; { const d = new Date(); d.setDate(d.getDate() - 83); for (let i = 0; i < 84; i++) { const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); const m = byDay[k] || 0; cells.push(`<i class="${m >= 60 ? 'l3' : m >= 25 ? 'l2' : m > 0 ? 'l1' : ''}" title="${fmtDate(k)}: ${m} min"></i>`); d.setDate(d.getDate() + 1); } }
  const moods = done.filter(x => x.mood).map(x => ({d: x.date, v: x.mood}));
  const gps = S.list('gps/').filter(x => x.avg).sort((a, b) => a.date < b.date ? -1 : 1).map(x => ({d: x.date, v: x.avg}));
  const bp = {}; S.list('bpm/').forEach(b => (bp[b.ex] = bp[b.ex] || []).push(b));
  const er = S.list('ear/');
  const go = S.get('goals', {s: '', m: '', l: ''});
  const bar = (label, val, max, color, txt) => `<div class="b"><span>${esc(label)}</span><span class="t"><i style="width:${Math.max(2, Math.round(val / max * 100))}%;background:${color}"></i></span><span class="v">${txt}</span></div>`;
  v.innerHTML = `<div class="page">${top('Evolução')}<h1>Evolução</h1>
    <div class="kpis" style="margin-top:16px"><div class="kpi"><b>${days.size}</b><span>dias tocados</span></div><div class="kpi"><b>${Math.round(mins / 60 * 10) / 10}</b><span>horas de estudo</span></div><div class="kpi"><b>${streak}</b><span>dias seguidos</span></div><div class="kpi"><b>${done.length}/${C.sessions.length}</b><span>sessões da Fase 0</span></div></div>
    <div class="grid2" style="margin-top:14px">
      <div class="card"><h3>Últimas 12 semanas</h3><div class="heat" style="margin-top:12px">${cells.join('')}</div><p class="hint">Cada quadrado é um dia; a cor mostra os minutos.</p></div>
      <div class="card"><h3>Camadas de domínio por eixo</h3><div class="bars">${C.axes.filter(a => a.id !== 'X').map(a => bar(a.n, axisPct(a.id), 100, a.c, axisPct(a.id) + '%')).join('')}</div></div>
      <div class="card"><h3>Vontade de tocar</h3>${spark(moods, {min: 1, max: 5, label: 'de 1 a 5 ·'})}</div>
      <div class="card"><h3>GPS do braço</h3>${spark(gps, {min: 0, label: 'segundos ·'})}<p class="hint">Quanto mais baixo, melhor. Meta da Fase 1: 2 segundos.</p></div>
      <div class="card"><h3>BPM limpo por exercício</h3>${Object.keys(bp).length ? Object.entries(bp).map(([k, xs]) => { xs.sort((a, b) => a.at - b.at); return `<p><b>${esc(k)}</b> <span class="hint">${xs.map(x => x.bpm).join(' → ')}</span></p>`; }).join('') : '<p class="hint">Registre o BPM no fim dos exercícios técnicos.</p>'}</div>
      <div class="card"><h3>Percepção</h3>${['interval','chord','degree','inversion'].map(m => { const xs = er.filter(x => x.mode === m); if (!xs.length) return ''; const r = xs.reduce((s, x) => s + x.right, 0), t = xs.reduce((s, x) => s + x.total, 0); return bar(EARN[m], r, t, 'var(--hot)', Math.round(r / t * 100) + '%'); }).join('') || '<p class="hint">Sem exercícios ainda.</p>'}</div>
    </div>
    <div class="sec-h"><h2>Metas</h2></div>
    <div class="grid3">${[['s','Curto prazo (este mês)'],['m','Médio prazo (esta fase)'],['l','Longo prazo (este ano)']].map(([k, t]) => `<label class="sel grow">${t}<textarea data-goal="${k}" rows="3">${esc(go[k] || '')}</textarea></label>`).join('')}</div>
    <div class="sec-h"><h2>Gravações</h2></div><div class="card" id="recs"></div>
    <div class="sec-h"><h2>Resumo para o professor</h2></div>
    <div class="card"><p>Gera um texto com diagnóstico, módulos, BPM, percepção, anotações e diário. Cole na conversa para o próximo ciclo ser montado a partir dele.</p><div class="row"><button class="btn primary" data-copy>Copiar resumo</button></div><textarea id="sumbox" rows="10" hidden readonly></textarea></div></div>`;
  mount($('#recs', v), 'recorder', {title: 'Evolução', all: true});
  let gt = null;
  v.oninput = e => { const k = e.target.dataset.goal; if (k) { clearTimeout(gt); const val = e.target.value; gt = setTimeout(() => S.set('goals', {...S.get('goals', {}), [k]: val}), 500); } };
  v.onclick = e => {
    const t = e.target.closest('button'); if (!t) return;
    if ('copy' in t.dataset) { const txt = summary(), box = $('#sumbox', v); const show = () => { box.hidden = false; box.value = txt; box.focus(); box.select(); }; try { navigator.clipboard.writeText(txt).then(() => toast('Resumo copiado'), show); } catch (err) { show(); } }
   
  };
}

// ---------- AJUSTES ----------
function sheet(html, bind, onClose) {
  closeSheet();
  const s = document.createElement('div'); s.className = 'sheet'; s.id = 'sheet';
  s.innerHTML = `<div class="in" role="dialog" aria-modal="true"><div class="row" style="justify-content:flex-end;margin:0"><button class="btn" data-x>Fechar</button></div>${html}</div>`;
  document.body.appendChild(s);
  s.addEventListener('click', e => { if (e.target === s || e.target.closest('[data-x]')) { closeSheet(); onClose && onClose(); } });
  bind && bind(s.querySelector('.in'));
}
const closeSheet = () => { if (window.__si) { try { window.__si.stop(); } catch (e) {} window.__si = null; } const s = $('#sheet'); if (s) s.remove(); };
function settings() {
  const set = S.get('settings', {}), cfg = S.cfg() || {}, st = S.status();
  sheet(`<h2>Ajustes</h2>
    <h3 style="margin-top:18px">Aparência</h3><div class="seg-row">${[['auto','Automático'],['light','Claro'],['dark','Escuro']].map(([k, t]) => `<button class="pill${(set.theme || 'auto') === k ? ' on' : ''}" data-theme="${k}">${t}</button>`).join('')}</div>
    <div class="seg-row"><button class="pill${set.stand ? ' on' : ''}" data-stand>Modo estante: letras maiores para ler de longe</button></div>
    <h3 style="margin-top:18px">Sincronização</h3><p class="hint">${esc(st.msg)}${S.pending() ? ' · ' + plural(S.pending(), 'alteração pendente', 'alterações pendentes') : ''}</p>
    <label class="sel grow">URL do projeto Supabase<input id="sbu" value="${esc(cfg.url || '')}" placeholder="https://xxxx.supabase.co"></label>
    <label class="sel grow" style="margin-top:8px">Chave pública (publishable)<input id="sbk" value="${esc(cfg.key || '')}"></label>
    <div class="row"><button class="btn" data-sbsave>Salvar configuração</button></div>
    ${cfg.url ? (st.user ? `<p>Conectado como <b>${esc(st.user.email)}</b></p><div class="row"><button class="btn primary" data-sync>Sincronizar agora</button><button class="btn" data-logout>Sair</button></div>`
      : `<label class="sel grow">Seu e-mail<input id="sbe" type="email" autocomplete="email"></label>
        <label class="sel grow" style="margin-top:8px">Senha<input id="sbp" type="password" autocomplete="current-password" minlength="8"></label>
        <div class="row"><button class="btn primary" data-signin>Entrar</button><button class="btn" data-signup>Criar conta (só na primeira vez)</button></div>
        <p class="hint">Crie a conta uma vez, no primeiro aparelho. Nos outros, só Entrar com o mesmo e-mail e senha. Senha com pelo menos 8 caracteres.</p>`) : ''}
    <h3 style="margin-top:18px">Backup</h3><p class="hint">Um arquivo com todo o seu progresso, anotações e resultados. As gravações não vão no arquivo; elas ficam na nuvem quando a sincronização está ligada.</p>
    <div class="row"><button class="btn" data-export>Exportar backup</button><label class="btn" style="cursor:pointer">Importar backup<input type="file" accept="application/json,.json" id="imp" hidden></label></div>
    <h3 style="margin-top:18px">Instalar o app</h3>
    <p><b>iPad e iPhone:</b> no Safari, toque em Compartilhar e depois em Adicionar à Tela de Início.</p><p><b>Android:</b> no Chrome, toque no menu e em Instalar app.</p><p><b>Mac:</b> no Chrome, ícone de instalar na barra de endereço; no Safari, Arquivo e Adicionar ao Dock.</p>
    <h3 style="margin-top:18px">Atualizações</h3><p class="hint">Estante ${window.ESTANTE_VERSION || ''} · ${C.lessonsCount} aulas · ${C.sessions.length} sessões. O app se atualiza sozinho quando você abre ou sai dele, nunca no meio de uma sessão. Progresso, gravações, anotações e ajustes ficam guardados no aparelho e não são apagados.</p><div class="row"><button class="btn" data-update>Procurar atualização</button></div>`, el => {
    el.onclick = async e => {
      const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
      if (d.theme) { S.set('settings', {...S.get('settings', {}), theme: d.theme}); applySettings(); $$('[data-theme]', el).forEach(b => b.classList.toggle('on', b === t)); }
      if ('stand' in d) { const s2 = S.get('settings', {}); S.set('settings', {...s2, stand: !s2.stand}); applySettings(); t.classList.toggle('on'); }
      if ('sbsave' in d) S.saveCfg({url: $('#sbu', el).value.trim(), key: $('#sbk', el).value.trim()});
      if ('signin' in d) { try { await S.signIn($('#sbe', el).value.trim(), $('#sbp', el).value); toast('Conectado. Sincronizando.'); closeSheet(); } catch (err) { toast(err.message === 'Invalid login credentials' ? 'E-mail ou senha incorretos' : (err.message || 'Não foi possível entrar')); } }
      if ('signup' in d) { try { const ok = await S.signUp($('#sbe', el).value.trim(), $('#sbp', el).value); toast(ok ? 'Conta criada. Sincronizando.' : 'Conta criada. Confirme pelo e-mail e depois toque em Entrar.'); if (ok) closeSheet(); } catch (err) { toast(err.message || 'Não foi possível criar a conta'); } }
      if ('logout' in d) { await S.logout(); closeSheet(); }
      if ('sync' in d) { await S.sync(); toast(S.status().msg); }
      if ('export' in d) { const b = new Blob([JSON.stringify(S.exportAll(), null, 1)], {type: 'application/json'}); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'estante-backup-' + today() + '.json'; document.body.appendChild(a); a.click(); a.remove(); }
      if ('update' in d) {
        if (!window.checkUpdate || !navigator.serviceWorker || !navigator.serviceWorker.controller) { toast('A atualização automática funciona no app publicado e instalado.'); return; }
        t.disabled = true; t.textContent = 'Procurando…';
        const r = window.__swreg; await window.checkUpdate().catch(() => {});
        const w = r && (r.installing || r.waiting);
        if (!w) { toast('Você já está na versão mais recente.'); t.disabled = false; t.textContent = 'Procurar atualização'; return; }
        t.textContent = 'Baixando a nova versão…';
        const go = () => { closeSheet(); window.applyUpdate(); };
        if (w.state === 'installed') go(); else w.addEventListener('statechange', () => { if (w.state === 'installed') go(); });
      }
    };
    el.onchange = async e => { if (e.target.id === 'imp' && e.target.files[0]) { try { const n = S.importAll(JSON.parse(await e.target.files[0].text())); toast(plural(n, 'item restaurado', 'itens restaurados')); route(); } catch (err) { toast(err.message); } } };
  });
}
function applySettings() {
  const s = S.get('settings', {});
  if (!s.theme || s.theme === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.dataset.theme = s.theme;
  document.documentElement.dataset.stand = s.stand ? 'on' : 'off';
}

// ---------- início ----------
async function loadContent() {
  let packs = ['fase0'];
  try { const idx = await (await fetch('content/index.json', {cache: 'no-cache'})).json(); packs = idx.packs; } catch (e) {}
  const out = {axes: [], modules: [], lessons: {}, assessments: [], sessions: [], plan: null, materials: [], pdfs: [], packs: []};
  for (const p of packs) {
    const c = await (await fetch('content/' + p + '.json')).json();
    if (!out.axes.length) out.axes = c.axes; if (!out.modules.length) out.modules = c.modules;
    Object.assign(out.lessons, c.lessons || {}); out.assessments.push(...(c.assessments || [])); out.sessions.push(...(c.sessions || []));
    if (c.plan) out.plan = {...(out.plan || {}), ...c.plan};
    if (c.cycles) out.plan = {...(out.plan || {}), cycles: [...((out.plan || {}).cycles || []), ...c.cycles]};
    out.materials.push(...(c.materials || [])); out.pdfs.push(...(c.pdfs || [])); out.packs.push(c.pack || p);
    if (c.notes) out.notes = c.notes;
  }
  out.plan.cycles = out.plan.cycles || [];
  out.lessonsCount = Object.keys(out.lessons).length;
  return out;
}
async function boot() {
  await S.ready; applySettings();
  try { C = await loadContent(); } catch (e) { document.body.innerHTML = '<div class="page"><h1>Não foi possível carregar as aulas</h1><p>Abra o app uma vez com internet para que o conteúdo fique salvo no aparelho.</p></div>'; return; }
  shell(); route();
  try { if (sessionStorage.getItem('estante-updated')) { sessionStorage.removeItem('estante-updated'); toast('Estante atualizada' + (C.notes ? ': ' + C.notes : '.') + ' Seu progresso continua aqui.'); } } catch (e) {}
  window.addEventListener('hashchange', () => { if (!$('#focus')) route(); });
  document.addEventListener('click', e => { if (e.target.closest('[data-settings]')) settings(); }, true);
  S.on(k => { if (k === 'settings') applySettings(); });
  S.initSync();
}
boot();
})();
