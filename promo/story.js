// The cartoon. Everything on screen is a function of the time t: render.py asks for a frame and takes a screenshot.
// Characters are the game's own pictures (art/), the phone shows the real game filmed by capture.py (frames/).
'use strict';
const stage = document.getElementById('stage');
const INK = '#0b3a66', TITLE_COLORS = ['#ff7a59', '#ffb02e', '#35b8e0', '#4fc97a', '#a57cf5', '#ff7fae', '#35b8e0'];
const LEN = 48;                                         // seconds; 120 beats a minute, a bar is 2 s, cuts fall on bars

// ---------------------------------------------------------------- time helpers
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const eOut = x => 1 - (1 - clamp(x)) ** 3;
const eIn = x => clamp(x) ** 2;
const eIO = x => { x = clamp(x); return x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2; };
const back = x => { x = clamp(x) - 1; return 1 + 2.7 * x ** 3 + 1.7 * x ** 2; };
const rnd = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
function key(t, pts, ease = eIO) {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, va] = pts[i - 1], [b, vb] = pts[i]; return lerp(va, vb, ease((t - a) / (b - a))); }
  return pts[pts.length - 1][1];
}
function hops(t, times, height = 90, dur = .42) {
  let y = 0, sx = 1, sy = 1;
  for (const t0 of times) {
    const u = (t - t0) / dur;
    if (u > -.14 && u < 0) { const q = 1 - Math.abs(u / .07 + 1); sy *= 1 - .1 * q; sx *= 1 + .08 * q; }
    if (u >= 0 && u <= 1) { y = Math.max(y, height * 4 * u * (1 - u)); const s = Math.sin(u * Math.PI); sy *= 1 + .07 * s; sx *= 1 - .05 * s; }
    if (u > 1 && u < 1.35) { const q = Math.sin((u - 1) / .35 * Math.PI); sy *= 1 - .09 * q; sx *= 1 + .08 * q; }
  }
  return { y, sx, sy };
}

// ---------------------------------------------------------------- the pool of things on stage
const pool = new Map(); let used, pending;
function el(id, make) {
  let e = pool.get(id);
  if (!e) { e = make(); stage.appendChild(e); pool.set(id, e); }
  used.add(id); e.style.display = e.dataset.disp || 'block';
  return e;
}
function setSrc(img, src) { if (img.dataset.src !== src) { img.dataset.src = src; img.src = src; pending.push(img.decode().catch(() => {})); } }
const aspect = k => SIZES[k][0] / SIZES[k][1];
function spr(id, k, p) {
  if (!(p.h >= 1)) return;
  const e = el(id, () => { const i = new Image(); i.className = 'a'; return i; });
  setSrc(e, `art/${k}.png`);
  const h = p.h, w = h * aspect(k), ox = p.ox ?? .5, oy = p.oy ?? 1;
  e.style.width = w + 'px'; e.style.height = h + 'px';
  e.style.transformOrigin = `${ox * 100}% ${oy * 100}%`;
  e.style.transform = `translate(${p.x - w * ox}px, ${p.y - h * oy}px) rotate(${p.r || 0}deg) scale(${(p.flip ? -1 : 1) * (p.sx ?? 1)}, ${p.sy ?? 1})`;
  e.style.opacity = p.o ?? 1; e.style.zIndex = p.z ?? Math.round(12 + p.y / 100);
}
function text(id, str, p) {
  const e = el(id, () => { const d = document.createElement('div'); d.className = 'tx'; d.innerHTML = '<div class="st"></div><div class="fi"></div>'; return d; });
  if (e.dataset.s !== str) {
    e.dataset.s = str;
    const html = [...str].map(c => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('');
    e.children[0].innerHTML = html; e.children[1].innerHTML = html;
  }
  e.style.fontSize = p.size + 'px';
  const st = e.children[0].children, fi = e.children[1].children, n = fi.length;
  for (let i = 0; i < n; i++) {
    const L = p.letter ? p.letter(i, n) : null;
    const tf = L ? `translateY(${L.dy || 0}px) rotate(${L.r || 0}deg) scale(${L.s ?? 1})` : '';
    st[i].style.transform = fi[i].style.transform = tf;
    st[i].style.opacity = fi[i].style.opacity = L && L.o !== undefined ? L.o : 1;
    fi[i].style.color = p.colors ? p.colors[i % p.colors.length] : (p.color || INK);
  }
  e.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) rotate(${p.r || 0}deg) scale(${p.k ?? 1})`;
  e.style.opacity = p.o ?? 1; e.style.zIndex = p.z ?? 40;
}
// x, y — the tip of the tail; tail — where along the bubble it hangs
function bubble(id, t, t0, t1, str, x, y, { tail = .5, size = 50, z = 50 } = {}) {
  if (t < t0 || t > t1) return;
  const e = el(id, () => { const d = document.createElement('div'); d.className = 'bub'; d.innerHTML = '<span></span><svg viewBox="0 0 42 30"><path d="M0 0 H42 L21 30Z" fill="#fff"/></svg>'; return d; });
  if (e.dataset.s !== str) { e.dataset.s = str; e.firstChild.textContent = str; }
  e.style.fontSize = size + 'px';
  const w = e.offsetWidth, h = e.offsetHeight, left = clamp(x - w * tail, 18, 1062 - w), top = y - h - 27;
  const tip = clamp(x - left, 40, w - 40);
  e.lastChild.style.left = tip - 21 + 'px';
  const k = back((t - t0) / .24) * (1 - eIn((t - (t1 - .16)) / .16));
  e.style.transformOrigin = `${tip}px ${h + 27}px`;
  e.style.transform = `translate(${left}px, ${top}px) scale(${k})`;
  e.style.zIndex = z;
}
function caption(t, t0, t1, l1, l2, { y1 = 170, y2 = 285, s1 = 84, s2 = 52 } = {}) {
  if (t < t0 || t > t1) return;
  const out = eIn((t - (t1 - .25)) / .25);
  const lt = (i, n, d) => { const u = (t - t0 - d - i * .018) / .34; return { dy: (1 - back(u)) * 60 - out * 200, s: lerp(.4, 1, back(u)), o: clamp(u * 3) * (1 - out) }; };
  const id = 'cap' + t0;
  text(id + 'a', l1, { x: 540, y: y1, size: s1, colors: TITLE_COLORS, letter: (i, n) => lt(i, n, 0) });
  if (l2) text(id + 'b', l2, { x: 540, y: y2, size: s2, color: '#ffe14d', letter: (i, n) => lt(i, n, .22) });
}
function chip(id, t, t0, t1, str, img, y) {
  if (t < t0 || t > t1) return;
  const e = el(id, () => { const d = document.createElement('div'); d.className = 'chip'; d.innerHTML = '<img alt=""><span></span>'; d.dataset.disp = 'flex'; return d; });
  if (e.dataset.s !== str) { e.dataset.s = str; e.lastChild.textContent = str; }
  setSrc(e.firstChild, `art/${img}.png`);
  const k = back((t - t0) / .3) * (1 - eIn((t - (t1 - .2)) / .2));
  e.style.transformOrigin = '0% 50%';
  e.style.transform = `translate(110px, ${y}px) scale(${k})`;
  e.style.zIndex = 45;
}

// ---------------------------------------------------------------- the sea
function sea(t) {
  const bg = document.getElementById('bg');
  bg.style.transform = `scale(${1.06 + .03 * Math.sin(t * .25)}) translate(${14 * Math.sin(t * .2)}px, ${-6 * t}px)`;
  for (let i = 0; i < 4; i++) {
    const e = el('ray' + i, () => { const d = document.createElement('div'); d.className = 'ray'; return d; });
    e.style.transform = `translate(${90 + i * 290 + 40 * Math.sin(t * .4 + i)}px, -240px) rotate(${-16 + i * 4 + 3 * Math.sin(t * .3 + i * 2)}deg)`;
    e.style.opacity = .3 + .2 * Math.sin(t * .7 + i * 1.7);
  }
  for (let i = 0; i < 18; i++) {
    const e = el('bubb' + i, () => { const d = document.createElement('div'); d.className = 'bubb'; return d; });
    const period = 5 + rnd(i) * 5, ph = ((t + rnd(i + 9) * period) % period) / period, s = 14 + rnd(i + 3) * 30;
    e.style.width = e.style.height = s + 'px';
    e.style.transform = `translate(${rnd(i + 5) * 1040 + 30 * Math.sin(t * 2 + i)}px, ${1960 - ph * 2000}px)`;
    e.style.opacity = .6 * Math.min(1, ph * 6, (1 - ph) * 6);
  }
}

// ---------------------------------------------------------------- the phone with the real game
const PHONE_TOP = 492;
const FILMS = [                                         // take, from, to (video time), offset in the take
  ['menu', 16, 18.6, .4], ['mate', 18.5, 24.2, 1.6], ['result', 24.1, 26.6, .2], ['feed', 26.5, 35.6, .3], ['boss', 35.9, 42, 1.2],
];
const pad5 = n => String(n).padStart(5, '0');
function phone(t) {
  const e = document.getElementById('phone');
  const y = key(t, [[16, 2100], [16.5, PHONE_TOP], [42, PHONE_TOP], [42.45, 2100]], x => x < .5 ? eIO(x) : back(x));
  if (y >= 2000) { e.style.display = 'none'; return; }
  e.style.display = 'block'; used.add('#phone');
  e.style.transform = `translateY(${y}px) rotate(${key(t, [[16, -4], [16.5, 0]])}deg)`;
  const live = FILMS.filter(f => t >= f[1] && t <= f[2]);
  const [a, b] = [document.getElementById('f1'), document.getElementById('f2')];
  const frame = f => `frames/${f[0]}/${pad5(Math.min(TAKES[f[0]] - 1, Math.round((t - f[1] + f[3]) * 30)))}.jpg`;
  if (live.length) { setSrc(a, frame(live[0])); a.style.opacity = 1; }
  if (live.length > 1) { setSrc(b, frame(live[1])); b.style.display = 'block'; b.style.opacity = clamp((t - live[1][1]) / .2); } else b.style.display = 'none';
}

// ---------------------------------------------------------------- the heroine
function heroPose(t) {
  const x = key(t, [[0, -420], [1.7, 540], [7.6, 540], [8.4, 390], [15.6, 390], [16.4, 330], [41.6, 330], [42.6, 540]]);
  const y = key(t, [[0, 1080], [7.6, 1080], [8.4, 1560], [15.6, 1560], [16.4, 1910], [41.6, 1910], [42.6, 1180]]);
  const h = key(t, [[0, 500], [7.6, 500], [8.4, 300], [15.6, 300], [16.4, 250], [41.6, 250], [42.6, 500]]);
  return { x, y, h };
}
function hero(t) {
  const P = heroPose(t);
  const H = hops(t, [4.1, 9.4, 12.4, 24.3, 25.3, 33.5, 43.2, 44.6, 46], 60 + P.h * .07);
  const kind = t < 3.6 ? 'heroProfile' : t < 7.8 ? 'heroHappy' : t < 16 ? 'heroTeacher' : t < 24.1 ? 'heroTeacher' : t < 26.5 ? 'heroHappy'
    : t < 29.5 ? 'heroLastBite' : t < 35.8 ? 'heroEat' : t < 42 ? 'heroSneaky' : 'heroHappy';
  const bob = 16 * Math.sin(t * 1.7), sway = 2.5 * Math.sin(t * 2.1);
  spr('hero', kind, { x: P.x, y: P.y - H.y + bob, h: P.h, sx: H.sx, sy: H.sy, r: sway, flip: t >= 16 && t < 41.6, z: 30 });
  return P;
}

// the friends: they come in one by one at the start, leave while the phone is on and gather around at the end
// nobody stands under the heroine's mouth: she is a shark and it reads as "about to be eaten"
const FRIENDS = [
  ['eel', 190, 1520, 260, false, 170, 1480, 260], ['crab', 890, 1540, 280, true, 900, 1500, 280], ['ray', 170, 620, 170, false, 190, 600, 180],
  ['barr', 900, 560, 140, true, 900, 560, 140], ['shark', 540, 1650, 230, false, 540, 1470, 230],
];
function friends(t) {
  const end = t >= 42;
  FRIENDS.forEach(([k, x, y, h, flip, x2, y2, h2], i) => {
    const t0 = 2 + i * .45, u = back((t - t0) / .45);
    if (t < t0) return;
    const away = t > 8 && t < 42 ? eIn((t - 8) / .6) : 0;                     // they swim off while the phone is on
    const back2 = t >= 42 ? back((t - 42.2 - i * .12) / .5) : 0;
    const k2 = away >= 1 ? back2 : u * (1 - away);
    if (k2 <= .01) return;
    spr(k, k, { x: (end ? x2 : x) + (1 - k2) * (flip ? 500 : -500), y: (end ? y2 : y) + 14 * Math.sin(t * 1.6 + i * 2), h: (end ? h2 : h) * (.6 + .4 * k2), r: 3 * Math.sin(t * 2 + i), flip, z: end ? 34 + i : 26 + i });
  });
}

// little fish that swim through the whole film
function fish(t) {
  for (let i = 0; i < 5; i++) {
    const period = 9 + i * 2.3, ph = ((t + i * 3.7) % period) / period, dir = i % 2 === 0;
    const k = ['clown', 'butterfly', 'angel', 'cardinal', 'damsel'][i];
    const x = dir ? lerp(-200, 1280, ph) : lerp(1280, -200, ph);
    const y = 300 + i * 260 + 60 * Math.sin(t * 1.3 + i) - (t > 8 && t < 42 ? 0 : 0);
    spr('fish' + i, k, { x, y, h: 90 + 20 * (i % 3), r: 6 * Math.sin(t * 3 + i), flip: !dir, z: 8 });
  }
}

function title(t, t0, t1, y1, y2) {
  caption(t, t0, t1, 'Волшебные шахматы 2', 'Подводный мир', { y1, y2, s1: 74, s2: 54 });
}

// ---------------------------------------------------------------- the film
function draw(t) {
  used = new Set(); pending = [];
  sea(t);
  fish(t);
  const P = hero(t);
  friends(t);

  title(t, 3.6, 8, 300, 420);
  bubble('hello', t, 2.2, 7.6, 'Привет! Я Молотуша!', P.x + 120, P.y - P.h * .9, { tail: .35, size: 54 });

  chip('chip1', t, 9.2, 15.7, '68 уроков в 7 разделах', 'angel', 560);
  chip('chip2', t, 10.6, 15.7, '5 друзей на рифе', 'crab', 740);
  chip('chip3', t, 12.0, 15.7, '5 акул-боссов', 'boss1', 920);
  bubble('teach', t, 9.0, 15.6, 'Научу играть\nв шахматы!', P.x + 150, P.y - P.h * .85, { tail: .3, size: 48 });

  phone(t);
  caption(t, 16.4, 26.3, 'Учись играть', 'и получай монетки!', { y1: 150, y2: 265, s1: 88, s2: 56 });
  caption(t, 26.6, 35.7, 'Корми друзей', 'на рифе!', { y1: 150, y2: 265, s1: 88, s2: 56 });
  caption(t, 36, 41.9, 'Победи акул', 'и съешь тунца!', { y1: 150, y2: 265, s1: 88, s2: 56 });
  if (t > 24.2 && t < 26.4) bubble('wow', t, 24.3, 26.3, 'Ура! Три звезды!', P.x + 160, P.y - P.h * .85, { tail: .3, size: 46 });

  title(t, 42.8, 48.5, 230, 335);
  chip('chip4', t, 43.6, 48.5, 'Играй бесплатно в браузере', 'heroAvatar', 1600);
  if (t > 44) text('link', 'xitromu.github.io/chess-2', { x: 540, y: 1800, size: 60, color: '#ffe14d', letter: (i, n) => { const u = (t - 44 - i * .02) / .3; return { dy: (1 - back(u)) * 40, o: clamp(u * 3) }; } });

  const flash = document.getElementById('flash');
  flash.style.opacity = Math.max(0, 1 - Math.abs(t - 8) / .35, 1 - Math.abs(t - 42) / .35) * .8;
  for (const [id, e] of pool) if (!used.has(id)) e.style.display = 'none';
}

window.renderAt = async t => { draw(t); await Promise.all(pending); };
window.CUES = [
  [.2, 'fx:bubbleup', .5], [3.7, 'fx:sparkle', .35], [7.8, 'fx:whoosh', .5],
  [9.2, 'fx:pop', .5], [10.6, 'fx:pop', .5], [12.0, 'fx:pop', .5],
  [16, 'fx:whoosh', .6], [24.3, 'fx:sparkle', .4], [26.4, 'fx:whoosh', .35], [35.9, 'fx:whoosh', .35],
  [42, 'fx:whoosh', .5], [43.2, 'fx:sparkle', .5], [44, 'fx:bubbleup', .4],
];
window.FILM_LIST = FILMS;
window.VIDEO_LEN = LEN;
