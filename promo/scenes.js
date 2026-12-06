// What happens in the video: the same buttons a child presses, in the order of the storyboard.
// Runs in the page after the game has loaded; PROMO.step() in clock.js moves the time.
(() => {
  const P = window.PROMO;
  const FPS = 30, MARGIN = 450;                       // each take runs this much longer: the crossfade into the next one

  const sleep = ms => { const g = P.gen; return new Promise((res, rej) => setTimeout(() => (g === P.gen ? res() : rej(new Error('take over'))), ms)); };
  const until = async (cond, what) => { for (let i = 0; i < 4000; i++) { if (cond()) return; await sleep(33); } throw new Error('never happened: ' + what); };
  const tween = (ms, fn) => new Promise(res => {
    const t0 = P.time();
    const step = () => { const u = Math.min(1, (P.time() - t0) / ms); fn(u); if (u >= 1) res(); else setTimeout(step, 16); };
    step();
  });

  // --- the finger ---
  const finger = document.createElement('div');
  finger.textContent = '👆';
  finger.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;font:60px "Segoe UI Emoji";line-height:1;pointer-events:none;' +
    'opacity:0;filter:drop-shadow(0 3px 5px #0a2a4a55);transform-origin:50% 0;will-change:transform';
  document.documentElement.appendChild(finger);
  let fx = 300, fy = 760;
  const place = (x, y, k = 1) => { fx = x; fy = y; finger.style.transform = `translate(${x - 30}px, ${y - 4}px) scale(${k})`; };
  const hide = () => { finger.style.opacity = 0; };
  const centre = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  // the finger comes to the element and presses it, exactly as a press would go: pointerdown, then click
  async function tap(el, { move = 420, hold = 120, at } = {}) {
    if (!el) throw new Error('nothing to tap');
    const [x, y] = at || centre(el), x0 = fx, y0 = fy;
    finger.style.opacity = 1;
    await tween(move, t => place(x0 + (x - x0) * t, y0 + (y - y0) * t));
    place(x, y, .84);
    const under = document.elementFromPoint(x, y) || el;
    under.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y }));
    if (typeof el.click === 'function') el.click();
    await sleep(hold);
    place(x, y, 1);
  }
  const nextBtn = () => document.querySelector('#act .next');
  const pressNext = async () => { await until(nextBtn, 'button Next'); nextBtn().click(); await sleep(40); };
  const foodBtn = id => [...document.querySelectorAll('#reefShop #items .item')].find(b => b.querySelector('b').textContent === FOODS[id].name);

  // --- takes ---
  function rec(name, ms) {
    return new Promise(res => {
      P.gen++;
      P.frame = 0; P.rec = name; P.left = Math.round((ms + MARGIN) / 1000 * FPS); P.t0 = P.time();
      P.onDone = () => { P.onDone = null; P.gen++; res(); };
    });
  }
  async function take(name, ms, body) {
    const done = rec(name, ms);
    body().catch(e => { if (!/take over/.test(e.message)) P.errors.push(name + ': ' + e.message); });
    await done;
    hide();
  }

  // sounds: which one and when, the mix is done afterwards (render.py)
  P.origs = { sfx: window.sfx, foodSfx: window.foodSfx, chomp: window.chomp, drumRoll: window.drumRoll, musicBox: window.musicBox };
  const note = (kind, a) => { if (P.rec) P.sounds.push({ take: P.rec, t: (P.time() - P.t0) / 1000, k: kind + ':' + (a ?? '') }); };
  window.sfx = a => { if (a !== 'chomp') note('sfx', a); };
  window.foodSfx = a => note('food', a);
  window.chomp = () => note('chomp');
  window.drumRoll = () => { note('drum'); return 1300; };
  window.musicBox = () => { note('box'); return 3600; };

  // every sound the game can make, drawn in an offline context by the game's own code: base64 float32
  P.renderSound = async k => {
    const [kind, arg] = k.split(':');
    const ctx = new OfflineAudioContext(1, 44100 * 4, 44100);
    Object.assign(window, P.origs);
    AC = ctx; NB = null;
    try {
      if (kind === 'sfx') sfx(arg); else if (kind === 'food') foodSfx(arg); else if (kind === 'chomp') chomp();
      else if (kind === 'drum') drumRoll(); else if (kind === 'box') musicBox();
    } finally { window.sfx = a => { if (a !== 'chomp') note('sfx', a); }; window.foodSfx = a => note('food', a); window.chomp = () => note('chomp'); window.drumRoll = () => { note('drum'); return 1300; }; window.musicBox = () => { note('box'); return 3600; }; }
    const buf = await ctx.startRendering();
    const bytes = new Uint8Array(buf.getChannelData(0).buffer);
    let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
    return btoa(s);
  };

  function seed() {
    LESSONS.forEach((l, i) => { if (i < 20) S.stars[l.id] = i % 9 === 4 ? 2 : 3; });
    S.coins = 148; save();
  }

  async function tMenu(ms) {
    menu(); say('Привет! Я Молотуша. Выбирай урок!');
    await take('menu', ms, async () => {
      await sleep(1200);
      const max = document.documentElement.scrollHeight - innerHeight;
      await tween(ms - 1800, t => window.scrollTo(0, max * t));
    });
    window.scrollTo(0, 0);
  }

  // a lesson: two mates in one move, then the fish is caught
  async function tMate(ms) {
    runLesson(LESSONS.find(l => l.id === 'mate1q'));
    await pressNext();
    await until(() => MOVE, 'move task');
    await sleep(150);
    await take('mate', ms, async () => {
      for (let k = 0; k < 2; k++) {
        await sleep(850);
        const sol = mateIn1Moves(G.st).find(m => G.st.b[m.from].t === 'Q') || mateIn1Moves(G.st)[0];
        await tap(sqEl(sol.from));
        await sleep(650);
        await tap(sqEl(sol.to));
        if (k === 0) await until(() => MOVE, 'second task');
      }
    });
  }

  // the end of the lesson: stars and coins, as the child sees it
  async function tResult(ms) {
    abortAll(); TAP = MOVE = null; actions([]);
    document.querySelector('#result').classList.remove('on');
    const def = LESSONS.find(l => l.id === 'mate1q');
    L = { def, errors: 0, earned: 7, pet: 'crab', boss: null };
    show('lesson'); document.querySelector('#lTitle').textContent = def.name;
    setPos(QMATE[0][0]);
    await sleep(100);
    await take('result', ms, async () => { await sleep(60); finishLesson().catch(() => {}); });
    document.querySelector('#result').classList.remove('on');
    abortAll(); TAP = MOVE = null; actions([]);
  }

  async function tFeed(ms) {
    S.guest = 'crab'; S.coins = 148; save();
    reef();
    await sleep(100);
    window.scrollTo(0, 0);
    await take('feed', ms, async () => {
      for (const id of ['clown', 'worm', 'wrasse']) {          // the top row only: the page must not scroll to the shop
        const el = foodBtn(id);
        await sleep(350);
        await tap(el);
        await until(() => !TB.busy, 'eaten ' + id);
        await sleep(250);
      }
    });
    await until(() => !TB.busy, 'reef is free');
  }

  async function tBoss(ms) {
    runLesson(LESSONS.find(l => l.id === 'boss1'));
    await pressNext();
    await until(() => MOVE, 'boss game');
    await sleep(150);
    await take('boss', ms, async () => {
      for (let k = 0; k < 3; k++) {
        await sleep(500);
        const m = gBest(G.st, 0, 3);
        await tap(sqEl(m.from));
        await sleep(520);
        await tap(sqEl(m.to));
        if (k < 2) await until(() => MOVE && G.st.turn === 'w', 'boss reply');
      }
    });
    abortAll(); TAP = MOVE = null; actions([]);
  }

  P.stills = async () => {
    seed();
    P.gen++;
    menu(); say('Привет! Я Молотуша. Выбирай урок!'); await sleep(600); await P.shot('menu');
    runLesson(LESSONS.find(l => l.id === 'mate1q')); await pressNext(); await until(() => MOVE, 'move'); await sleep(400); await P.shot('lesson');
    abortAll(); TAP = MOVE = null; actions([]);
    reef(); await sleep(700); await P.shot('reef');
    shop(); await sleep(600); await P.shot('shop');
    P.done = true;
  };
  P.shot = name => { P.want = name; return until(() => !P.want, 'still ' + name); };

  P.run = async only => {
    seed();
    P.gen++;
    const list = [['menu', tMenu, 5000], ['mate', tMate, 10800], ['result', tResult, 3800], ['feed', tFeed, 9600], ['boss', tBoss, 8200]];
    for (const [name, fn, ms] of list) {
      if (only && !only.includes(name)) continue;
      await fn(ms);
    }
    P.done = true;
  };
})();
