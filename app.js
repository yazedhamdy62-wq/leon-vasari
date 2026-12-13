/* Leon Vasari — VHS filmography shelf.
   One rAF loop + Web Animations API. No CSS keyframes, no opacity fades. */
(() => {
'use strict';

const SHEET = {
  covers: ['assets/media/sheets/covers.webp', 1744, 2336],
  spines: ['assets/media/sheets/spines.webp', 2688, 1152],
  fix:    ['assets/media/sheets/fix.webp',    1520, 2688],
  fix2:   ['assets/media/sheets/fix2.webp',   1520, 2688]
};

const CROP = {
  'spine-valley':   ['spines',  266,  31,  189, 1089],
  'spine-bluehour': ['spines',  492,  31,  189, 1089],
  'spine-river':    ['fix',     197,  54,  324, 2566],
  'spine-summer':   ['spines',  937,  31,  188, 1089],
  'spine-green':    ['spines', 1157,  31,  185, 1090],
  'spine-noon':     ['spines',   44,  32,  184, 1088],
  'spine-observer': ['fix2',    371,  15,  349, 2655],
  'spine-birds':    ['spines', 1573,  31,  183, 1089],
  'spine-storm':    ['fix2',    808,  15,  347, 2656],
  'spine-tide':     ['spines', 2012,  31,  188, 1089],
  'spine-war':      ['spines', 2236,  31,  189, 1089],
  'spine-door':     ['spines', 2462,  31,  188, 1089],
  'cover-valley':   ['covers',  497,  72,  344,  659],
  'cover-bluehour': ['covers',  914,  72,  342,  659],
  'cover-river':    ['covers', 1332,  72,  344,  659],
  'cover-summer':   ['covers',   74, 813,  344,  676],
  'cover-green':    ['covers',  497, 815,  344,  674],
  'cover-noon':     ['covers',   74,  72,  347,  659],
  'cover-observer': ['covers',  915, 815,  342,  675],
  'cover-birds':    ['covers', 1331, 815,  345,  675],
  'cover-storm':    ['covers',   74,1571,  345,  681],
  'cover-tide':     ['covers',  496,1577,  343,  678],
  'cover-war':      ['covers',  913,1579,  343,  676],
  'cover-door':     ['covers', 1331,1579,  344,  677]
};

const FILMS = [
  {id:'valley',   title:'The Silent Valley', romaji:'SHIZUKANA TANI',  kanji:'静かな谷', year:1958, genre:'Drama',    mins:104, syn:'A schoolteacher returns to the mountain village that exiled her father, and finds the valley has kept every one of its secrets.'},
  {id:'bluehour', title:'The Blue Hour',     romaji:'AO NO TOKI',      kanji:'青の刻',   year:1962, genre:'Romance',  mins:97,  syn:'Over one long evening in a harbour town, a widow and a stranger trade small lies until the light runs out.'},
  {id:'river',    title:'River of Salt',     romaji:'SHIO NO KAWA',    kanji:'塩の川',   year:1964, genre:'Drama',    mins:121, syn:'Two brothers drag a salt barge downriver to a city that no longer wants anything they carry.'},
  {id:'summer',   title:'The Last Summer',   romaji:'SAIGO NO NATSU',  kanji:'最後の夏', year:1966, genre:'Drama',    mins:109, syn:'The summer before the dam floods their village, three friends set fire to everything they cannot take with them.'},
  {id:'green',    title:'The Green Road',    romaji:'MIDORI NO MICHI', kanji:'緑の道',   year:1969, genre:'Mystery',  mins:101, syn:'A surveyor mapping a forest road keeps finding the same footprints, always one day ahead of him.'},
  {id:'noon',     title:'Noon in Ashes',     romaji:'HAI NO SHOGO',    kanji:'灰の正午', year:1971, genre:'Western',  mins:112, syn:'A rider crosses a white desert to settle an old debt, and learns too late who sent him.'},
  {id:'observer', title:'The Observer',      romaji:'KANSATSUSHA',     kanji:'観察者',   year:1973, genre:'Thriller', mins:96,  syn:'A night watchman begins to suspect that the building he guards has started watching him back.'},
  {id:'birds',    title:'The Fallen Birds',  romaji:'OCHITA TORI',     kanji:'落ちた鳥', year:1975, genre:'Drama',    mins:118, syn:'When the birds stop singing over a frontier town, the mayor\u2019s daughter is the only one who goes looking for the reason.'},
  {id:'storm',    title:'Light in the Storm',romaji:'ARASHI NO HI',    kanji:'嵐の灯',   year:1978, genre:'Drama',    mins:127, syn:'A lighthouse keeper and his son wait out a three-day storm with a shipwrecked sailor who will not give his name.'},
  {id:'tide',     title:'The Long Tide',     romaji:'NAGAI SHIO',      kanji:'長い潮',   year:1981, genre:'Drama',    mins:99,  syn:'A fisherman\u2019s wife counts the tides on the harbour wall while her husband\u2019s boat fails to come home.'},
  {id:'war',      title:'A Quiet War',       romaji:'SHIZUKANA SENSO', kanji:'静かな戦争',year:1985, genre:'Comedy',  mins:103, syn:'Two neighbours fight a silent war over a garden wall for thirty years, and neither will say how it began.'},
  {id:'door',     title:'Red Door',          romaji:'AKAI TOBIRA',     kanji:'赤い扉',   year:1989, genre:'Thriller', mins:114, syn:'A projectionist follows a reel of unknown film through the corridors of a cinema on its final night.'}
];

const N = FILMS.length, COPIES = 3, TOTAL = N * COPIES;

const $ = (s, r = document) => r.querySelector(s);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const smoothstep = x => x * x * (3 - 2 * x);
const mod = (a, n) => ((a % n) + n) % n;
const sign = v => v < 0 ? -1 : 1;
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(pointer: fine)').matches;

const stage = $('#stage'), shelf = $('#shelf'), cursor = $('#cursor');
const detail = $('#detail'), playring = $('#playring'), capEl = $('#caption');
const tabsIn = $('#tabsIn'), tabInd = $('#tabInd'), postimg = $('#postimg');
const inkCircles = [...detail.querySelectorAll('#inkm circle')];
const inkDelays = [0, 120, 220, 300, 360, 420, 180];
const detailMasks = [...detail.querySelectorAll('.dcol .mask')];

/* ---------- state ---------- */
let H = 400, ws = 68, d = 211, gap = 12, W = innerWidth, VH = innerHeight;
let s = 17, T = 17;
let hover = -1;
let active = -1;
let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
let tiltX = 0, tiltY = 0, onCover = false, isOpen = false;
let dragging = false, dragStartX = 0, dragT0 = 0, moved = 0, suppressClick = false;
let wheelTimer = 0, lastT = performance.now();
const tapes = [];

/* ---------- images ---------- */
Object.values(SHEET).forEach(([u]) => { const im = new Image(); im.src = u; });

function applyCrop(el, key){
  const [sheet, x, y, w, h] = CROP[key];
  const [url, SW, SH] = SHEET[sheet];
  el.style.backgroundImage = 'url("' + url + '")';
  el.style.backgroundSize = (SW / w * 100) + '% ' + (SH / h * 100) + '%';
  el.style.backgroundPosition = (x / (SW - w) * 100) + '% ' + (y / (SH - h) * 100) + '%';
}

/* ---------- geometry ---------- */
function measure(){
  W = innerWidth; VH = innerHeight;
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;top:-9999px;left:-9999px;width:0;height:var(--H);visibility:hidden;pointer-events:none';
  document.body.appendChild(probe);
  H = probe.getBoundingClientRect().height;
  probe.remove();
  ws = H * 142 / 840;
  d = H * 474 / 900;
  gap = H * 0.03;
  stage.style.setProperty('--ws', ws + 'px');
  stage.style.setProperty('--d', d + 'px');
  document.documentElement.style.setProperty('--ws', ws + 'px');
  document.documentElement.style.setProperty('--d', d + 'px');
}

/* ---------- build the shelf ---------- */
for (let copy = 0; copy < COPIES; copy++){
  for (let i = 0; i < N; i++){
    const f = FILMS[i];
    const el = document.createElement('div');
    el.className = 'tape';
    el.dataset.film = f.id;
    const sp = document.createElement('div'); sp.className = 'sp';
    const cv = document.createElement('div'); cv.className = 'cv';
    applyCrop(sp, 'spine-' + f.id);
    applyCrop(cv, 'cover-' + f.id);
    el.appendChild(sp); el.appendChild(cv);
    stage.appendChild(el);
    const rec = {el, sp, cv, v: copy * N + i, x: 0, r: 0, o: 0, lift: 0, liftT: 0, hidden: false};
    tapes.push(rec);
  }
}

/* which tape is under a screen point (geometric, so the 3D faces always hit) */
function tapeAt(px, py){
  const sr = shelf.getBoundingClientRect();
  if (py < sr.top || py > sr.bottom) return null;
  let act = null;
  for (const t of tapes){ if (!t.hidden && Math.abs(t.r) < 0.5) act = t; }
  if (act && Math.abs(px - (W / 2 + act.x)) <= (ws + (d - ws) * act.o) / 2) return act;
  let best = null, bestDx = 1e9;
  for (const t of tapes){
    if (t.hidden || t === act) continue;
    const dx = Math.abs(px - (W / 2 + t.x));
    if (dx <= ws / 2 && dx < bestDx){ best = t; bestDx = dx; }
  }
  return best || act;
}



/* ---------- caption ---------- */
function setCaption(dir){
  const f = FILMS[mod(active, N)];
  const rows = [
    ['cap-title', f.title],
    ['cap-sub', f.romaji + ' / ' + f.kanji],
    ['cap-year', String(f.year)]
  ];
  [...capEl.querySelectorAll('.line')].forEach((line, i) => {
    const mask = line.querySelector('.mask');
    const span = document.createElement('span');
    span.className = 'cap ' + rows[i][0];
    span.textContent = rows[i][1];
    const old = [...mask.querySelectorAll('.cap')];
    old.forEach(o => o.classList.add('leaving'));
    mask.appendChild(span);
    if (REDUCE){ old.forEach(o => o.remove()); return; }
    const dur = 650, ease = 'cubic-bezier(.2,.8,.2,1)';
    span.animate(
      [{transform: 'translateY(' + (dir * 105) + '%)'}, {transform: 'translateY(0)'}],
      {duration: dur, easing: ease, fill: 'both'}
    );
    old.forEach(o => {
      const cur = getComputedStyle(o).transform;
      const from = cur && cur !== 'none' ? cur : 'translateY(0)';
      const a = o.animate(
        [{transform: from}, {transform: 'translateY(' + (-dir * 105) + '%)'}],
        {duration: dur, easing: ease, fill: 'both'}
      );
      a.onfinish = () => o.remove();
    });
  });
}

function updateTab(){
  const dec = String(Math.floor(FILMS[mod(active, N)].year / 10) * 10);
  let act = null;
  [...tabsIn.querySelectorAll('.tab')].forEach(t => {
    const on = t.dataset.dec === dec;
    t.classList.toggle('active', on);
    if (on) act = t;
  });
  if (act){
    tabInd.style.width = act.offsetWidth + 'px';
    tabInd.style.transform = 'translateX(' + act.offsetLeft + 'px)';
  }
}

function setActive(dir){
  const a = mod(Math.round(s), N);
  if (a === active) return;
  active = a;
  setCaption(dir);
  updateTab();
}

/* ---------- frame ---------- */
function frameBody(now){
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;

  const k = REDUCE ? 1 : (dragging ? 18 : 5.2);
  s += (T - s) * (1 - Math.exp(-k * dt));
  if (Math.abs(T - s) < 1e-4) s = T;
  if (Math.abs(s) > 4 * TOTAL){ const sh = Math.round(s / TOTAL) * TOTAL; s -= sh; T -= sh; }

  const sr = shelf.getBoundingClientRect();
  const scy = sr.top + sr.height / 2;
  onCover = !isOpen && Math.abs(T - s) < 0.3 &&
            Math.abs(mx - W / 2) < 0.55 * d && Math.abs(my - scy) < 0.55 * H;
  const tY = onCover ? (mx - W / 2) / (0.55 * d) * 9 : (mx - W / 2) / W * 5;
  const tX = onCover ? -(my - scy) / (H / 2) * 6 : 0;
  const tk = 1 - Math.exp(-7 * dt);
  tiltY += (tY - tiltY) * tk;
  tiltX += (tX - tiltX) * tk;

  for (const t of tapes){
    const r = mod(t.v - s + 18, TOTAL) - 18;
    const ar = Math.abs(r);
    const B = ar < 1 ? (r + Math.sin(Math.PI * r) / Math.PI) / 2 : 0.5 * sign(r);
    const x = r * (ws + gap) + (d - ws + 1.6 * gap) * B;
    t.r = r; t.x = x;
    if (Math.abs(x) > W / 2 + 1.5 * d){
      if (!t.hidden){ t.hidden = true; t.el.style.visibility = 'hidden'; }
      continue;
    }
    if (t.hidden){ t.hidden = false; t.el.style.visibility = ''; }
    const o = smoothstep(Math.max(0, 1 - ar));
    t.o = o;
    t.liftT = (!isOpen && hover === t.v && ar > 0.5) ? 1 : 0;
    t.lift += (t.liftT - t.lift) * (REDUCE ? 1 : 1 - Math.exp(-12 * dt));
    const y = -o * 0.025 * H - t.lift * 0.045 * H;
    const z = o * 0.2 * H;
    t.el.style.transform =
      'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,' + z.toFixed(2) + 'px)' +
      ' rotateZ(' + (-4.5 * o).toFixed(3) + 'deg)' +
      ' rotateX(' + (tiltX * o).toFixed(3) + 'deg)' +
      ' rotateY(' + (-90 * o + tiltY * o).toFixed(3) + 'deg)';
    t.el.style.zIndex = String(Math.round(100 - ar * 4));
    t.sp.style.setProperty('--shade', (o * 0.55).toFixed(3));
    t.cv.style.setProperty('--shade', ((1 - o) * 0.5).toFixed(3));
  }

  setActive(sign(T - s));

  const pr = isOpen ? 0 : smoothstep(Math.max(0, 1 - Math.abs(T - s) * 3));
  playring.style.transform = 'scale(' + pr.toFixed(3) + ')';
  playring.style.pointerEvents = pr > 0.05 ? 'auto' : 'none';

  const ck = 1 - Math.exp(-16 * dt);
  cx += (mx - cx) * ck;
  cy += (my - cy) * ck;
  cursor.style.transform = 'translate3d(' + (cx - 29).toFixed(2) + 'px,' + (cy - 29).toFixed(2) + 'px,0)';
}

function frame(now){
  try { frameBody(now); } catch (err) { /* one bad frame must not freeze the page */ }
  requestAnimationFrame(frame);
}

/* ---------- pointer ---------- */
addEventListener('pointermove', e => {
  mx = e.clientX; my = e.clientY;
  if (isOpen){ hover = -1; return; }
  const t = tapeAt(mx, my);
  hover = t ? t.v : -1;
  if (!FINE) return;
  let st = '';
  if (t){
    st = (Math.abs(t.r) < 0.5 && t.o > 0.5) ? 'open' : 'spine';
  } else {
    const el = document.elementFromPoint(mx, my);
    if (el && el.closest('button, a')) st = 'btn';
  }
  cursor.className = 'cursor' + (st ? ' ' + st : '');
}, {passive: true});

let down = false;
shelf.addEventListener('pointerdown', e => {
  if (isOpen) return;
  down = true; moved = 0; dragging = false;
  dragStartX = e.clientX; dragT0 = T;
  try { shelf.setPointerCapture(e.pointerId); } catch (_){}
});
addEventListener('pointermove', e => {
  if (!down) return;
  const dx = e.clientX - dragStartX;
  moved = Math.max(moved, Math.abs(dx));
  if (!dragging && Math.abs(dx) > 5) dragging = true;
  if (dragging) T = dragT0 - dx / (ws + gap);
});
function tapTape(px, py){
  if (isOpen || scr) return;
  const t = tapeAt(px, py);
  if (!t) return;
  if (Math.abs(t.r) < 0.5) openDetail();
  else T = Math.round(T + t.r);
}

addEventListener('pointerup', e => {
  if (!down) return;
  down = false;
  if (dragging){
    T = Math.round(T);
    dragging = false;
    suppressClick = true;
    setTimeout(() => { suppressClick = false; }, 150);
    return;
  }
  if (moved <= 6) tapTape(e.clientX, e.clientY);
});

addEventListener('wheel', e => {
  if (isOpen) return;
  e.preventDefault();
  const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  T += delta / (ws + gap) * 0.5;
  clearTimeout(wheelTimer);
  wheelTimer = setTimeout(() => { T = Math.round(T); }, 160);
}, {passive: false});

addEventListener('keydown', e => {
  if (e.key === 'Escape'){ if (scr) closeScreening(); else if (isOpen) closeDetail(); return; }
  if (isOpen) return;
  if (e.key === 'ArrowLeft') T = Math.round(T) - 1;
  else if (e.key === 'ArrowRight') T = Math.round(T) + 1;
  else if (e.key === 'Enter' && (!document.activeElement || document.activeElement === document.body)) openDetail();
});

/* every control is handled in one place, on both pointerup and click, so a
   suppressed click event or a stray overlay cannot leave a control dead */
let lastActEl = null, lastActAt = 0, downActEl = null;

function runAction(el){
  const a = el.dataset.act;
  if (a === 'tab'){
    const dec = el.dataset.dec;
    const idx = dec === 'all' ? 0 : FILMS.findIndex(f => String(Math.floor(f.year / 10) * 10) === dec);
    if (idx < 0) return;
    T = Math.round(idx + Math.round((s - idx) / N) * N);
  } else if (a === 'prev'){ T = Math.round(T) - 1; }
  else if (a === 'next'){ T = Math.round(T) + 1; }
  else if (a === 'play'){ openDetail(); }
  else if (a === 'close'){ closeDetail(); }
  else if (a === 'watch'){ openScreening(); }
  else if (a === 'scrclose'){ closeScreening(); }
  else if (a === 'back'){ if (scr) closeScreening(); else if (isOpen) closeDetail(); }
}

function onAct(e){
  const el = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
  if (!el) return;
  if (el.tagName === 'A' && e.type === 'click' && e.cancelable) e.preventDefault();
  if (e.type === 'pointerup' && downActEl !== el) return;
  const now = performance.now();
  if (el === lastActEl && now - lastActAt < 450) return;
  lastActEl = el; lastActAt = now;
  runAction(el);
}

document.addEventListener('pointerdown', e => {
  downActEl = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
}, true);
document.addEventListener('pointerup', onAct, true);
document.addEventListener('click', onAct, true);

/* touch fallback: some mobile engines deliver neither pointerup nor click
   reliably; a tap that stays put fires the action from touchend instead */
let touchActEl = null, touchX = 0, touchY = 0;
document.addEventListener('touchstart', e => {
  const t = e.touches && e.touches[0];
  touchX = t ? t.clientX : 0; touchY = t ? t.clientY : 0;
  touchActEl = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
}, {passive: true, capture: true});
document.addEventListener('touchend', e => {
  const el = touchActEl;
  touchActEl = null;
  if (!el) return;
  const t = (e.changedTouches && e.changedTouches[0]) || null;
  if (t && (Math.abs(t.clientX - touchX) > 14 || Math.abs(t.clientY - touchY) > 14)) return;
  const now = performance.now();
  if (el === lastActEl && now - lastActAt < 700) return;
  lastActEl = el; lastActAt = now;
  if (el.tagName === 'A' && e.cancelable) e.preventDefault();
  runAction(el);
}, {passive: true, capture: true});

addEventListener('resize', () => { measure(); updateTab(); });

/* ---------- detail ---------- */
let openAnims = [], inkRaf = 0;

function fillDetail(f){
  detail.querySelector('.dsub').textContent = f.romaji + ' / ' + f.kanji;
  detail.querySelector('.dtitle').textContent = f.title;
  detail.querySelector('.dmeta').textContent = f.year + ' / ' + f.genre.toUpperCase() + ' / ' + f.mins + ' MIN';
  detail.querySelector('.dsyn').textContent = f.syn;
  detail.querySelector('.dcredit').textContent = 'Written and directed by Leon Vasari. 監督作品';
}

function setPoster(f){
  const [sheet, x, y, w, h] = CROP['cover-' + f.id];
  const [url, SW, SH] = SHEET[sheet];
  postimg.setAttribute('href', url);
  postimg.setAttribute('x', String(-x * 474 / w));
  postimg.setAttribute('y', String(-y * 900 / h));
  postimg.setAttribute('width', String(SW * 474 / w));
  postimg.setAttribute('height', String(SH * 900 / h));
  postimg.setAttribute('preserveAspectRatio', 'none');
}

function coverRect(){
  const rec = tapes.find(t => Math.abs(t.r) < 0.5);
  if (rec) return rec.cv.getBoundingClientRect();
  return {left: W / 2 - d / 2, right: W / 2 + d / 2, top: VH / 2 - H / 2, bottom: VH / 2 + H / 2, width: d, height: H};
}

function openDetail(){
  if (isOpen) return;
  isOpen = true;
  T = Math.round(T); s = T;
  const f = FILMS[mod(Math.round(s), N)];
  fillDetail(f);
  setPoster(f);
  inkCircles.forEach(c => c.setAttribute('r', '0'));

  const rect = coverRect();
  detail.style.visibility = 'visible';
  detail.style.transformOrigin = (rect.left + rect.width / 2) + 'px ' + (rect.top + rect.height / 2) + 'px';

  const fromClip = 'inset(' + rect.top + 'px ' + (W - rect.right) + 'px ' + (VH - rect.bottom) + 'px ' + rect.left + 'px round 3px)';
  try {
    const a0 = detail.animate(
      [{clipPath: fromClip, transform: 'rotate(-4.5deg)'}, {clipPath: 'inset(0px 0px 0px 0px round 0px)', transform: 'rotate(0deg)'}],
      {duration: REDUCE ? 1 : 1050, easing: 'cubic-bezier(.76,0,.18,1)', fill: 'both'}
    );
    openAnims.push(a0);
  } catch (_){}

  detailMasks.forEach((m, i) => {
    const child = m.firstElementChild;
    try {
      const a = child.animate(
        [{transform: 'translateY(110%)'}, {transform: 'translateY(0)'}],
        {duration: REDUCE ? 1 : 900, delay: REDUCE ? 0 : 620 + i * 75, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both'}
      );
      openAnims.push(a);
    } catch (_){}
  });

  cancelAnimationFrame(inkRaf);
  const t0 = performance.now();
  const startAt = REDUCE ? t0 - 5000 : t0 + 520;
  const grow = 1250;
  const tick = now => {
    const base = now - startAt;
    inkCircles.forEach((c, i) => {
      const p = clamp((base - inkDelays[i]) / grow, 0, 1);
      c.setAttribute('r', String(720 * (1 - Math.pow(1 - p, 3))));
    });
    if (base < 2400) inkRaf = requestAnimationFrame(tick);
    else inkCircles.forEach(c => c.setAttribute('r', '720'));
  };
  inkRaf = requestAnimationFrame(tick);

  cursor.className = 'cursor';
}

function closeDetail(){
  if (!isOpen) return;
  if (scr) closeScreening();
  isOpen = false;
  cancelAnimationFrame(inkRaf);

  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    detail.style.visibility = 'hidden';
    openAnims.forEach(x => { try { x.cancel(); } catch (_){} });
    openAnims = [];
    inkCircles.forEach(c => c.setAttribute('r', '0'));
  };

  const rect = coverRect();
  detail.style.transformOrigin = (rect.left + rect.width / 2) + 'px ' + (rect.top + rect.height / 2) + 'px';
  const toClip = 'inset(' + rect.top + 'px ' + (W - rect.right) + 'px ' + (VH - rect.bottom) + 'px ' + rect.left + 'px round 3px)';
  const dur = REDUCE ? 1 : 850;
  let a = null;
  try {
    a = detail.animate(
      [{clipPath: 'inset(0px 0px 0px 0px round 0px)', transform: 'rotate(0deg)'}, {clipPath: toClip, transform: 'rotate(-4.5deg)'}],
      {duration: dur, easing: 'cubic-bezier(.76,0,.18,1)', fill: 'both'}
    );
    if (a && a.finished) a.finished.then(finish, finish);
  } catch (_){}
  setTimeout(finish, dur + 260);
}

/* ---------- screening ---------- */
let scr = false, scrRaf = 0;
const screening = $('#screening'), scrFill = $('#scrFill'), scrCover = $('#scrCover');

function openScreening(){
  if (!isOpen || scr) return;
  scr = true;
  const f = FILMS[mod(Math.round(s), N)];
  const [sheet, x, y, w, h] = CROP['cover-' + f.id];
  const [url, SW, SH] = SHEET[sheet];
  scrCover.style.backgroundImage = 'url("' + url + '")';
  scrCover.style.backgroundSize = (SW / w * 100) + '% ' + (SH / h * 100) + '%';
  scrCover.style.backgroundPosition = (x / (SW - w) * 100) + '% ' + (y / (SH - h) * 100) + '%';
  screening.style.visibility = 'visible';
  scrFill.style.width = '0%';
  cancelAnimationFrame(scrRaf);
  const t0 = performance.now();
  const tick = now => {
    const p = Math.min(1, (now - t0) / 8000);
    scrFill.style.width = (p * 100).toFixed(2) + '%';
    if (p < 1) scrRaf = requestAnimationFrame(tick);
  };
  scrRaf = requestAnimationFrame(tick);
}

function closeScreening(){
  if (!scr) return;
  scr = false;
  cancelAnimationFrame(scrRaf);
  screening.style.visibility = 'hidden';
  scrFill.style.width = '0%';
}

/* ---------- boot ---------- */
measure();
console.log('leon-vasari build ' + (document.documentElement.dataset.build || 'unknown'));
active = mod(Math.round(s), N);
setCaption(1);
updateTab();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); updateTab(); });
requestAnimationFrame(now => { lastT = now; requestAnimationFrame(frame); });

})();
