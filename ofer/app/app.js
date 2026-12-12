// Ofer's English: home (the train line of days) and one day with five tabs.
// Adapted from barnoy99/shay-english. Data comes from data.js (generated); progress lives in
// localStorage on his phone. Everything is silent practice: he can't speak aloud on the train.
(() => {
const L = window.LESSONS || [];
const NM = window.NAMES || {};
const KEY = 'oferen1';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const PLAY = '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>';
const PAUSE = '<svg viewBox="0 0 24 24"><path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z" fill="currentColor"/></svg>';
const TABS = [['listen','האזנה'],['talk','השיחה'],['phrases','ביטויים'],['drill','תורך'],['reply','תגובה']];

let st = {days:{}, lessons:{}, drills:{}};
try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
const les = n => (st.lessons[n] = st.lessons[n] || {});
const dkey = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const today = () => dkey(new Date());
const touch = () => { if (!st.days[today()]) { st.days[today()] = 1; save(); } };
const fmt = s => { s = Math.max(0, Math.round(s || 0)); return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`; };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- audio ---------- */
const ep = $('ep'), clip = $('clip');
let epLesson = 0, lastSave = 0, listened = 0, lastT = 0;
let seqId = 0, seqTimer = 0;
function playClip(src, onend, inSeq) {
  if (!inSeq) stopSeq();
  ep.pause();
  clip.onended = onend || null;
  clip.src = src; clip.currentTime = 0;
  clip.play().catch(() => {});
}
function stopSeq() { seqId++; clearTimeout(seqTimer); }
// Play clips and silences in order: [{a: src, say: label}, {ms, say: label}]; say() shows each step's label.
function playSeq(steps, say) {
  stopSeq(); const id = seqId; let i = 0;
  const step = () => {
    if (id !== seqId) return;
    if (i >= steps.length) { say && say(''); return; }
    const s = steps[i++]; say && say(s.say || '');
    if (s.a) playClip(s.a, step, true); else seqTimer = setTimeout(step, s.ms);
  };
  step();
}
// Hebrew → think → English → say it in your head → English → again. Same as the audio lesson.
const pattern = (x, withHebrew) => [
  ...(withHebrew ? [{a: x.ah, say: 'בעברית'}, {ms: x.p1 * 1000, say: 'איך אומרים את זה באנגלית?'}] : []),
  {a: x.a || x.ae, say: 'באנגלית'}, {ms: x.p2 * 1000, say: 'תגיד את זה בלב'},
  {a: x.a || x.ae, say: 'שוב באנגלית'}, {ms: x.p2 * 1000, say: 'ושוב בלב'},
];
function loadEp(n) {
  if (epLesson === n) return;
  epLesson = n; const l = L[n-1];
  ep.src = l.ep; ep.preload = 'metadata';
  const pos = les(n).pos || 0;
  ep.addEventListener('loadedmetadata', () => { if (pos && pos < l.dur - 5) ep.currentTime = pos; }, {once:true});
  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({title:`יום ${n}: ${l.he}`, artist:'האנגלית של עופר', artwork:[{src:'icon-512.png', sizes:'512x512', type:'image/png'}]});
    const ms = navigator.mediaSession;
    ms.setActionHandler('play', () => ep.play());
    ms.setActionHandler('pause', () => ep.pause());
    ms.setActionHandler('seekbackward', () => { ep.currentTime = Math.max(0, ep.currentTime - 15); });
    ms.setActionHandler('seekforward', () => { ep.currentTime = Math.min(ep.duration || 1e9, ep.currentTime + 15); });
  }
}
ep.addEventListener('timeupdate', () => {
  const n = epLesson; if (!n) return;
  const t = ep.currentTime, d = ep.duration || L[n-1].dur;
  if (t > lastT && t - lastT < 2) listened += t - lastT;
  lastT = t;
  if (listened > 60) touch();
  if (Date.now() - lastSave > 4000) { les(n).pos = t; if (t / d > 0.9) les(n).heard = 1; save(); lastSave = Date.now(); }
  if (view.tab === 'listen' && view.n === n) paintPlayer();
});
ep.addEventListener('play', () => { clip.pause(); if (view.tab === 'listen') paintPlayer(); });
ep.addEventListener('pause', () => { if (epLesson) { les(epLesson).pos = ep.currentTime; save(); } if (view.tab === 'listen') paintPlayer(); });
ep.addEventListener('ended', () => { les(epLesson).heard = 1; les(epLesson).pos = 0; touch(); save(); if (view.tab === 'listen') paintPlayer(); });
clip.addEventListener('play', () => ep.pause());

/* ---------- routing ---------- */
let view = {n:0, tab:'listen'};
function route() {
  const m = location.hash.match(/^#l(\d)(?:-(\w+))?$/);
  if (m && L[+m[1]-1]) { view = {n:+m[1], tab: TABS.some(t => t[0] === m[2]) ? m[2] : 'listen'}; lesson(); }
  else { view = {n:0, tab:''}; home(); }
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
const isDone = n => { const s = st.lessons[n] || {}; return !!(s.heard || s.drilled); };

/* ---------- home ---------- */
function home() {
  stopSeq(); clip.pause();
  const now = new Date(), sun = new Date(now); sun.setDate(now.getDate() - now.getDay());
  const names = ['א','ב','ג','ד','ה','ו','ש'];
  let count = 0;
  const dots = names.map((nm, i) => {
    const d = new Date(sun); d.setDate(sun.getDate() + i);
    const on = !!st.days[dkey(d)]; if (on) count++;
    return `<span class="day${on ? ' on' : ''}${i === now.getDay() ? ' today' : ''}">${nm}</span>`;
  }).join('');
  $('head').innerHTML = `<h1>האנגלית של עופר</h1><div class="sub">תרגול שקט ברכבת, 4–5 פעמים בשבוע</div>
    <div class="week">${dots}<span class="weektxt">השבוע: ${count} ${count === 1 ? 'יום' : 'ימים'} · היעד 4–5</span></div>`;
  const next = L.find(l => !isDone(l.n));
  $('main').innerHTML = `<p class="lead">שבוע ראשון: טיול עם חברים בליסבון. כל יום הוא רגע אחד בשיחה עם אמה ומארק, שאתם פוגשים שם. בכל יום: להאזין (אפשר עם מסך כבוי), ואז לתרגל על המסך. בלי לדבר בקול.</p>
    <div class="route">${L.map(l => {
      const s = st.lessons[l.n] || {}, done = isDone(l.n), nx = next && next.n === l.n;
      const tag = done ? 'הושלם' : nx ? 'התחנה הבאה' : (s.pos || s.drill) ? 'התחלת' : 'חדש';
      return `<button class="stop${done ? ' done' : ''}${nx ? ' next' : ''}" data-n="${l.n}" type="button">
        <h2>יום ${l.n}: ${esc(l.he)}</h2><div class="en" dir="ltr">${esc(l.en)}</div><p>${esc(l.about)}</p>
        <span class="tag">${tag}</span> <span class="tag">${Math.round(l.dur/60)} דק׳ האזנה</span></button>`;
    }).join('')}</div>
    <div class="box"><h3>איך לתרגל ברכבת</h3><ol>
      <li><b>האזנה</b> (כ־11 דק׳): אוזניות, ואפשר לנעול את המסך. כשיש הפסקה, תגיד את המשפט באנגלית בלב.</li>
      <li><b>תורך</b>: בונים את המשפט מהמילים, על המסך.</li>
      <li><b>תגובה</b>: מישהו אומר לך משהו, ואתה בוחר מה לענות. מהר, כמו בשיחה.</li></ol>
      <p>טעויות זה חלק מהעניין. אף אחד לא רואה את התוצאות חוץ ממך.</p></div>`;
  document.querySelectorAll('.stop').forEach(b => b.onclick = () => { location.hash = `l${b.dataset.n}`; });
}

/* ---------- lesson ---------- */
function lesson() {
  const l = L[view.n-1];
  $('head').innerHTML = `<div class="bar"><button class="back" id="back" type="button">→ כל הימים</button></div>
    <h1 style="font-size:clamp(24px,6vw,32px)">יום ${l.n}: ${esc(l.he)}</h1><div class="sub" dir="ltr" style="text-align:right">${esc(l.en)}</div>
    <div class="tabs">${TABS.map(([k, t]) => `<button class="tab${k === view.tab ? ' on' : ''}" data-t="${k}" type="button">${t}</button>`).join('')}</div>`;
  $('back').onclick = () => { location.hash = ''; };
  document.querySelectorAll('.tab').forEach(b => b.onclick = () => { history.replaceState(null, '', `#l${l.n}-${b.dataset.t}`); view.tab = b.dataset.t; stopSeq(); clip.pause(); lesson(); });
  loadEp(l.n);
  ({listen, talk, phrases, drill, reply})[view.tab](l);
}

function listen(l) {
  $('main').innerHTML = `<p class="lead">${esc(l.about)}</p>
    <div class="tip"><b>טיפ ליום הזה</b>${esc(l.tip)}</div>
    <button class="big" id="pp" type="button"></button>
    <div class="prog" id="prog"><div class="tr"></div><div class="fill" id="fill"></div>${l.chapters.map(c => `<div class="tick" style="inset-inline-start:${(100*c.t/l.dur).toFixed(2)}%"></div>`).join('')}<div class="knob" id="knob"></div></div>
    <div class="times"><span id="tcur">0:00</span><span>${fmt(l.dur)}</span></div>
    <div class="ctrls"><button class="btn" id="b15" type="button">15 שנ׳ אחורה</button><button class="btn" id="f15" type="button">15 שנ׳ קדימה</button><button class="btn" id="spd" type="button"></button></div>
    <div class="chaps">${l.chapters.map((c, i) => `<button class="chap" data-i="${i}" type="button"><span>${esc(c.he)}</span><span>${fmt(c.t)}</span></button>`).join('')}</div>
    <p class="note">אפשר לנעול את המסך, ההאזנה ממשיכה. בחלק ״תורך״ יש הפסקה אחרי כל משפט בעברית: תגיד את התשובה באנגלית בלב, ואז תשמע אותה.</p>`;
  $('pp').onclick = () => { if (ep.paused) ep.play().catch(() => {}); else ep.pause(); };
  $('b15').onclick = () => { ep.currentTime = Math.max(0, ep.currentTime - 15); };
  $('f15').onclick = () => { ep.currentTime = Math.min(l.dur, ep.currentTime + 15); };
  $('spd').onclick = () => { ep.playbackRate = ep.playbackRate === 1 ? 0.85 : 1; paintPlayer(); };
  document.querySelectorAll('.chap').forEach(b => b.onclick = () => { ep.currentTime = l.chapters[+b.dataset.i].t; ep.play().catch(() => {}); });
  const prog = $('prog');
  const seek = e => { const r = prog.getBoundingClientRect(); let f = (r.right - e.clientX) / r.width; f = Math.min(1, Math.max(0, f)); ep.currentTime = f * l.dur; paintPlayer(); };
  prog.onpointerdown = e => { prog.setPointerCapture(e.pointerId); seek(e); prog.onpointermove = seek; };
  prog.onpointerup = () => { prog.onpointermove = null; };
  paintPlayer();
}
function paintPlayer() {
  const l = L[view.n-1], pp = $('pp'); if (!pp) return;
  const t = ep.currentTime || les(l.n).pos || 0, f = Math.min(1, t / l.dur);
  pp.innerHTML = ep.paused ? `${PLAY}<span>${t > 1 ? 'להמשיך' : 'להתחיל'}</span>` : `${PAUSE}<span>הפסקה</span>`;
  $('fill').style.width = `${100*f}%`; $('knob').style.insetInlineStart = `${100*f}%`;
  $('tcur').textContent = fmt(t);
  $('spd').textContent = ep.playbackRate === 1 ? 'מהירות רגילה' : 'מהירות איטית';
  let cur = 0; l.chapters.forEach((c, i) => { if (t >= c.t) cur = i; });
  document.querySelectorAll('.chap').forEach(b => b.classList.toggle('on', +b.dataset.i === cur));
}

function talk(l) {
  const hide = !!st.hideText;
  $('main').innerHTML = `<p class="lead">לחץ על שורה כדי לשמוע אותה. אפשר להסתיר את הטקסט ולנסות להבין רק מהשמיעה.</p>
    <div class="row" style="margin:0 0 14px"><button class="btn go" id="all" type="button">לשמוע את כל השיחה</button><button class="btn" id="hide" type="button">${hide ? 'להציג את הטקסט' : 'להסתיר את הטקסט'}</button></div>
    ${l.scene.map((x, i) => `<button class="line ${x.s === 'O' ? 'S' : ''}" data-i="${i}" type="button"><span class="who">${esc(NM[x.s] || x.s)}</span><span class="t" dir="ltr">${hide ? '· · ·' : esc(x.t)}</span></button>`).join('')}`;
  const mark = i => document.querySelectorAll('.line').forEach(b => b.classList.toggle('playing', +b.dataset.i === i));
  const from = i => { if (i >= l.scene.length) { mark(-1); return; } mark(i); playClip(l.scene[i].a, () => from(i + 1)); };
  document.querySelectorAll('.line').forEach(b => b.onclick = () => { const i = +b.dataset.i; mark(i); playClip(l.scene[i].a, () => mark(-1)); });
  $('all').onclick = () => from(0);
  $('hide').onclick = () => { st.hideText = !hide; save(); talk(l); };
}

function phrases(l) {
  $('main').innerHTML = `<p class="lead">שמונה הביטויים של היום. לחץ ▶: תשמע את הביטוי בעברית, תחשוב איך אומרים אותו באנגלית, ואז תשמע אותו באנגלית פעמיים. אחרי כל פעם, תגיד אותו בלב.</p>
    ${l.phrases.map((p, i) => `<div class="ph"><div class="e" dir="ltr">${esc(p.en)}</div><div class="h">${esc(p.he)}</div><button class="play" data-i="${i}" type="button" aria-label="השמע">${PLAY}</button><div class="cue" id="cue${i}"></div></div>`).join('')}`;
  const cues = () => document.querySelectorAll('.cue').forEach(c => { c.textContent = ''; });
  document.querySelectorAll('.play').forEach(b => b.onclick = () => {
    const i = +b.dataset.i; cues();
    playSeq(pattern(l.phrases[i], true), t => { const c = $(`cue${i}`); if (c) c.textContent = t; });
  });
  document.querySelectorAll('.ph .e').forEach((e, i) => e.onclick = () => { cues(); playClip(l.phrases[i].a); });
}

/* drill: Hebrew prompt → build the English from word tiles → hear it twice */
const PROPER = /^(I|I'm|I've|I'd|I'll|Ofer|Israel|Tel|Aviv|London|Chicago|Lisbon|Sintra|Fauda|WhatsApp|Emma|Mark|Dani)$/;
const tok = s => s.replace(/[.,!?…]/g, '').split(/\s+/).filter(Boolean);
const norm = w => w.toLowerCase().replace(/[’]/g, "'");
function tilesFor(x) {
  const ws = tok(x.en).map((w, i) => i === 0 && !PROPER.test(w) ? w[0].toLowerCase() + w.slice(1) : w);
  return shuffle([...ws, ...(x.x || [])].map((w, i) => ({w, i})));
}
let D = null;
function drill(l) {
  if (!D || D.n !== l.n) D = {n:l.n, items:l.drills.map((_, i) => i), i:0, res:{}};
  if (D.i >= D.items.length) return drillSum(l);
  const x = l.drills[D.items[D.i]];
  if (!D.tiles) { D.tiles = tilesFor(x); D.picked = []; D.done = null; }
  const pickedSet = new Set(D.picked);
  const builtHTML = D.picked.map(i => `<button class="tile" data-i="${i}" type="button" dir="ltr">${esc(D.tiles.find(t => t.i === i).w)}</button>`).join('');
  let after = '';
  if (D.done) {
    after = `<div class="ans"><div class="${D.done === 'ok' ? 'ok' : 'no'}">${D.done === 'ok' ? 'יפה מאוד!' : D.done === 'skip' ? 'ככה אומרים את זה:' : 'כמעט! ככה אומרים את זה:'}</div>
      <div class="e" dir="ltr">${esc(x.en)}</div><div class="cue" id="dcue"></div></div>
      <div class="row"><button class="btn go" id="next" type="button">הבא</button><button class="btn" id="again" type="button">לשמוע שוב</button></div>`;
  } else {
    after = `<div class="tiles" dir="ltr">${D.tiles.map(t => `<button class="tile${pickedSet.has(t.i) ? ' used' : ''}" data-i="${t.i}" type="button">${esc(t.w)}</button>`).join('')}</div>
      <div class="row"><button class="btn amb" id="check" type="button"${D.picked.length ? '' : ' disabled'}>לבדוק</button><button class="btn" id="heb" type="button">לשמוע בעברית</button><button class="btn" id="skip" type="button">לא יודע, תראה לי</button></div>`;
  }
  $('main').innerHTML = `<p class="lead">תקרא את המשפט בעברית ותגיד אותו באנגלית בלב. אחר כך תבנה אותו מהמילים (יש גם מילה או שתיים מיותרות). אחרי הבדיקה תשמע אותו פעמיים.</p>
    <div class="card"><div class="count"><span>${D.i + 1} מתוך ${D.items.length}</span>${x.review ? '<span class="rev">מיום קודם</span>' : ''}</div>
    <div class="prompt">${esc(x.he)}</div>
    <div class="built" id="built" dir="ltr">${builtHTML}</div>${after}</div>`;
  const hear = () => playSeq(pattern(x, false), t => { const c = $('dcue'); if (c) c.textContent = t; });
  const finish = r => {
    const rec = st.drills[x.id] || {n:0};
    st.drills[x.id] = {n: rec.n + 1, r, t: today()}; D.res[D.items[D.i]] = r; touch(); save();
    drill(l); hear();
  };
  if (!D.done) {
    document.querySelectorAll('.tiles .tile').forEach(b => b.onclick = () => { D.picked.push(+b.dataset.i); drill(l); });
    document.querySelectorAll('#built .tile').forEach(b => b.onclick = () => { D.picked = D.picked.filter(i => i !== +b.dataset.i); drill(l); });
    $('check').onclick = () => {
      const got = D.picked.map(i => norm(D.tiles.find(t => t.i === i).w)).join(' ');
      const want = tok(x.en).map(norm).join(' ');
      D.done = got === want ? 'ok' : 'no'; finish(D.done === 'ok' ? 2 : 0);
    };
    $('heb').onclick = () => playClip(x.ah);
    $('skip').onclick = () => { D.done = 'skip'; finish(0); };
  } else {
    $('again').onclick = hear;
    $('next').onclick = () => { stopSeq(); clip.pause(); D.i++; D.tiles = null; drill(l); };
  }
}
function drillSum(l) {
  les(l.n).drilled = 1; save();
  const all = Object.keys(D.res).map(Number), known = all.filter(i => D.res[i] === 2), miss = all.filter(i => D.res[i] < 2);
  $('main').innerHTML = `<div class="card sum"><div class="n">${known.length}/${all.length}</div><p>בנית נכון ${known.length} משפטים מתוך ${all.length}.${known.length >= all.length / 2 ? ' יפה מאוד!' : ' כל ניסיון נחשב.'}</p>
    ${miss.length ? `<div class="list">${miss.map(i => `<div><span dir="ltr">${esc(l.drills[i].en)}</span><br><span style="color:var(--mut)">${esc(l.drills[i].he)}</span></div>`).join('')}</div>` : '<p>כל המשפטים, כל הכבוד.</p>'}
    <div class="row" style="justify-content:center">${miss.length ? '<button class="btn go" id="redo" type="button">לתרגל שוב רק את אלה</button>' : ''}<button class="btn" id="restart" type="button">מההתחלה</button></div></div>`;
  if (miss.length) $('redo').onclick = () => { D = {n:l.n, items:miss, i:0, res:{}}; drill(l); };
  $('restart').onclick = () => { D = null; drill(l); };
}

/* quick reply: someone says something, pick the natural answer */
let R = null;
function reply(l) {
  if (!R || R.n !== l.n) R = {n:l.n, i:0, ok:0, order:null, pick:null};
  if (R.i >= l.replies.length) {
    les(l.n).replied = 1; save();
    $('main').innerHTML = `<div class="card sum"><div class="n">${R.ok}/${l.replies.length}</div><p>ענית נכון ${R.ok} פעמים מתוך ${l.replies.length}.</p><div class="row" style="justify-content:center"><button class="btn go" id="restart" type="button">שוב</button></div></div>`;
    $('restart').onclick = () => { R = null; reply(l); }; return;
  }
  const x = l.replies[R.i];
  if (!R.order) { R.order = shuffle(x.o.map((_, i) => i)); R.pick = null; setTimeout(() => playClip(x.a), 250); }
  const done = R.pick !== null;
  $('main').innerHTML = `<p class="lead">מישהו אומר לך משהו. בחר מה היית עונה, מהר, כמו בשיחה אמיתית.</p>
    <div class="card"><div class="count"><span>${R.i + 1} מתוך ${l.replies.length}</span><span>${esc(NM[x.s] || '')} אומר${x.s === 'E' ? 'ת' : ''}:</span></div>
    <div class="said"><button class="play" id="hear" type="button" aria-label="השמע">${PLAY}</button><div class="t" dir="ltr">${esc(x.t)}</div></div>
    <div class="opts" dir="ltr">${R.order.map(i => `<button class="opt${done && i === 0 ? ' right' : ''}${done && i === R.pick && i !== 0 ? ' wrong' : ''}" data-i="${i}" type="button"${done ? ' disabled' : ''}>${esc(x.o[i])}</button>`).join('')}</div>
    ${done ? `<div class="ans"><div class="${R.pick === 0 ? 'ok' : 'no'}">${R.pick === 0 ? 'נכון!' : 'כמעט. התשובה הטבעית:'}</div><div class="e" dir="ltr">${esc(x.o[0])}</div></div>
      <div class="row"><button class="btn go" id="next" type="button">הבא</button><button class="btn" id="hearans" type="button">לשמוע את התשובה</button></div>` : ''}</div>`;
  $('hear').onclick = () => playClip(x.a);
  if (!done) document.querySelectorAll('.opt').forEach(b => b.onclick = () => { R.pick = +b.dataset.i; if (R.pick === 0) R.ok++; touch(); reply(l); playClip(x.ao); });
  else { $('hearans').onclick = () => playClip(x.ao); $('next').onclick = () => { R.i++; R.order = null; reply(l); }; }
}

route();
})();
