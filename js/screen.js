/* Екран саду: лише показує стан, яким керує пульт. */
(function () {
  const $ = (s) => document.querySelector(s);
  const stage = $('#stage'), world = $('#world'), close = $('#close'), clumpSvg = $('#close-clump'),
    bubbles = $('#bubbles'), water = $('#water'), flutter = $('#flutter');
  const mini = new URLSearchParams(location.search).has('mini');
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => mini || media.matches;
  const A = ART, S = A.SMALL, BIG = A.BIG;
  const svg = (inner, cls = '') => `<svg viewBox="0 0 2 2" class="${cls}" aria-hidden="true"><g transform="scale(${S.scale})">${inner}</g></svg>`;
  if (mini) document.body.classList.add('mini');

  /* ---------- Масштаб під будь-яке вікно ---------- */
  function fit() {
    const k = Math.min(innerWidth / 1920, innerHeight / 1080), f = $('#fit').style;
    f.width = 1920 * k + 'px'; f.height = 1080 * k + 'px';
    f.left = (innerWidth - 1920 * k) / 2 + 'px'; f.top = (innerHeight - 1080 * k) / 2 + 'px';
    stage.style.transform = `scale(${k})`;
  }
  addEventListener('resize', fit); fit();

  /* ---------- Іскрик у капелюсі, з лійкою ---------- */
  const IMG = (n) => `assets/iskryk/${n}.svg`;
  ['iskryk-wave', 'iskryk-point', 'iskryk-celebrate', 'iskryk-happy', 'iskryk-joy'].forEach((n) => { new Image().src = IMG(n); });
  function makeIskryk(el) {
    el.innerHTML = `<div class="body"><div class="pose"></div><img class="hat" src="${IMG('hat')}" alt="" draggable="false">` +
      `<svg viewBox="0 0 280 280" aria-hidden="true"><g class="can">${A.can()}</g></svg></div>`;
    const box = el.querySelector('.pose'), can = el.querySelector('.can');
    let name = '';
    return function pose(n, canPose) {
      can.setAttribute('class', 'can ' + canPose);
      if (n === name) return;
      name = n;
      const img = new Image();
      img.alt = 'Іскрик-садівник'; img.src = IMG(n); img.draggable = false;
      const old = [...box.children];
      box.append(img);
      if (still() || !old.length) { old.forEach((o) => o.remove()); return; }
      img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
      setTimeout(() => old.forEach((o) => { o.style.opacity = 0; }), 150);
      setTimeout(() => old.forEach((o) => o.remove()), 500);
    };
  }
  const poseGarden = makeIskryk($('#isk-garden')), poseClose = makeIskryk($('#isk-close'));

  /* ---------- Постійне тло ---------- */
  $('#bg').innerHTML = A.backdrop();
  $('#close-bg').innerHTML = A.closeBackdrop();
  $('#clouds').innerHTML = [[380, 300, 0.75, 0], [1530, 210, 1, -9], [1180, 370, 0.55, -17]].map(([x, y, s, d]) =>
    `<div style="position:absolute;left:${x}px;top:${y}px;transform:scale(${s})"><div class="cloud" style="animation-delay:${d}s"><svg viewBox="-170 -90 340 140">${A.cloudShape}</svg></div></div>`).join('');
  document.querySelectorAll('#hint i').forEach((i) => { i.innerHTML = A.headIcon(i.dataset.f); });

  /* ---------- Стан ---------- */
  let cur = STORE.load(), run = 0, timers = [], openId = null, flight = null, plotsKey = '', closeKey = '';
  // hidden — клумби, яких ще (або зараз) немає на ділянці; growing — нові, ще не пораховані
  let hidden = new Set(), growing = new Set();
  const later = (ms, f) => { timers.push(setTimeout(f, ms)); };
  const find = (id) => cur.clumps.find((c) => c.id === id);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- Сад ---------- */
  function renderGarden() {
    const key = JSON.stringify([cur.clumps, [...hidden], [...growing]]);
    $('#hint').classList.toggle('off', !cur.hint);
    if (key === plotsKey) return;
    plotsKey = key;
    const shown = cur.clumps.filter((c) => !hidden.has(c.id));
    $('#plots').innerHTML = A.PLOTS.map((p, i) => {
      const c = shown.find((x) => x.slot === i);
      return `<div class="plot" style="left:${p.x}px;top:${p.y}px">${svg(A.soilSmall(S.sw))}` +
        (c ? `<div class="grow">${svg(A.flowerRow(c, S), 'sway')}</div>` : '') +
        svg(`<g transform="translate(0 ${S.signY}) scale(${S.sign})">${A.sign(c, S.sw / S.sign)}</g>`) + '</div>';
    }).join('');
    // Клумба, що саме зростає крупним планом, порахується, коли прилетить у сад
    $('#count b').textContent = cur.clumps.filter((c) => !growing.has(c.id)).length;
    if (cur.view.mode === 'finale') renderSummary();
  }

  /* ---------- Крупний план ---------- */
  function drawClose(c) {
    closeKey = JSON.stringify(c);
    clumpSvg.innerHTML = `<g class="c-root" transform="translate(${BIG.x} ${BIG.y})"><g class="c-soil">${A.soil(BIG.sw)}</g>` +
      A.flowerRow(c, BIG, true) + `<g class="c-sign"><g class="a-sign">${A.sign(c, BIG.sw)}</g></g></g>`;
    const beds = A.planted(c), off = A.offsets(beds.length);
    bubbles.replaceChildren(...beds.map((b, i) => {
      const m = c.methods[b.id], w = DATA.weather.find((x) => x.id === m.w), el = document.createElement('div'), t = document.createElement('div');
      el.className = 'bubble'; el.style.left = BIG.x + off[i] * BIG.dx + 'px'; el.style.setProperty('--n', i);
      t.className = 't' + (m.text.length > 24 ? ' l' : m.text.length > 14 ? ' m' : ''); t.textContent = m.text;
      el.append(t);
      if (w) {
        const d = document.createElement('div');
        d.className = 'w'; d.innerHTML = A.icon(A.weather(w.id)) + `<span>${w.when}</span>`;
        el.append(d);
      }
      return el;
    }));
  }

  /* Політ клумби між крупним планом і ділянкою. back=true — із ділянки до глядачів */
  async function fly(c, back) {
    const p = A.PLOTS[c.slot], dur = back ? 900 : 1500, o = { duration: dur, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'both', direction: back ? 'reverse' : 'normal' };
    const root = clumpSvg.querySelector('.c-root'), k = 0.62, mx = (BIG.x + p.x) / 2, my = Math.min(BIG.y, p.y) - (back ? 0 : 130);
    const anims = [
      root.animate([
        { transform: `translate(${BIG.x}px,${BIG.y}px) scale(1)` },
        { transform: `translate(${mx}px,${my}px) scale(${k})`, offset: 0.5 },
        { transform: `translate(${p.x}px,${p.y}px) scale(${S.scale})` }], o),
      clumpSvg.querySelector('.c-soil').animate([{ transform: 'none' }, { transform: `scale(${S.soil},.64)` }], o),
      clumpSvg.querySelector('.c-sign').animate([{ transform: 'none' }, { transform: `translate(0px,${S.signY}px) scale(${S.sign})` }], o),
      ...[...clumpSvg.querySelectorAll('.fpos')].map((g) => g.animate([
        { transform: `translate(${g.dataset.k * BIG.dx}px,0px)` }, { transform: `translate(${g.dataset.k * S.dx}px,0px)` }], o))
    ];
    if (!back) clumpSvg.classList.add('fly');
    flight = anims;
    // Запасний таймер: у прихованій вкладці анімації стоять
    await Promise.race([Promise.all(anims.map((a) => a.finished.catch(() => {}))), wait(dur + 400)]);
    if (flight === anims && back) stopFlight();
  }
  function stopFlight() {
    if (flight) flight.forEach((a) => a.cancel());
    flight = null;
    clumpSvg.classList.remove('fly');
  }

  function settle() {
    close.classList.remove('growing', 'popping', 'enter');
    clumpSvg.classList.add('settled');
    water.replaceChildren();
  }
  function showCloseStatic(id) {
    stopFlight(); drawClose(find(id)); settle();
    close.hidden = false; close.classList.remove('leaving'); openId = id;
    poseClose('iskryk-happy', 'happy');
  }
  function hideClose() {
    stopFlight(); settle();
    close.hidden = true; close.classList.remove('leaving'); openId = null;
  }

  function pour(k, count) {
    // Дуга води від носика лійки до квітки
    const x0 = 512, y0 = 765, x1 = BIG.x + k * BIG.dx, y1 = 872, top = 90 + Math.abs(x1 - x0) * 0.22;
    for (let i = 0; i < count; i++) later(i * 75, () => {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), jx = (Math.random() - 0.5) * 70, frames = [];
      for (let s = 0; s <= 8; s++) {
        const t = s / 8;
        frames.push({ transform: `translate(${x0 + (x1 + jx - x0) * t}px,${y0 + (y1 - y0) * t - 4 * top * t * (1 - t)}px) scale(${s === 8 ? 0.3 : 0.9 + Math.random() * 0.3})` });
      }
      g.innerHTML = A.drop; water.append(g);
      const kill = () => g.remove();
      g.animate(frames, { duration: 760, easing: 'linear', fill: 'both' }).finished.then(kill, kill);
    });
  }

  function openFresh(c) {
    const beds = A.planted(c), off = A.offsets(beds.length);
    drawClose(c);
    clumpSvg.classList.remove('settled');
    close.classList.remove('popping', 'leaving'); close.classList.add('growing', 'enter');
    close.hidden = false; openId = c.id;
    poseClose('iskryk-happy', 'happy');
    later(450, () => poseClose('iskryk-point', 'pour'));
    beds.forEach((b, i) => {
      const d = 1500 + i * 2300;
      later(d - 650, () => { pour(off[i], 17); SOUND.play('water'); });
      later(d + 100, () => SOUND.play('pop'));
      later(d + 1150, () => SOUND.play('bell', i));
    });
    const end = 1500 + beds.length * 2300;
    later(end, () => { poseClose('iskryk-celebrate', 'cheer'); $('#isk-close').classList.add('hop'); });
    later(end + 1200, settle);
    later(end + 2700, () => { poseClose('iskryk-happy', 'happy'); $('#isk-close').classList.remove('hop'); });
  }
  function openAgain(c) {
    drawClose(c);
    clumpSvg.classList.remove('settled');
    close.classList.remove('growing', 'leaving'); close.classList.add('popping', 'enter');
    close.hidden = false; openId = c.id;
    poseClose('iskryk-joy', 'happy');
    fly(c, true); SOUND.play('land');
    later(2400, settle);
    later(2600, () => poseClose('iskryk-happy', 'happy'));
  }

  async function goHome(c, fresh, token) {
    settle();
    $('#isk-close').classList.remove('hop');
    if (!c) { hideClose(); return; }
    close.classList.add('leaving');
    await fly(c, false);
    if (token !== run) return;
    hidden.delete(c.id); growing.delete(c.id); renderGarden(); hideClose();
    if (fresh) {
      const n = $('#count'); n.classList.remove('bump'); void n.offsetWidth; n.classList.add('bump');
      SOUND.play('land'); visit(A.PLOTS[c.slot]);
    }
  }

  /* ---------- Метелики ---------- */
  const WINGS = [['#8A6FE0', '#FF7A5E'], ['#FFD43F', '#FF7A5E'], ['#42A5FF', '#FFD43F'], ['#FF7A5E', '#FFD43F']];
  function addButterfly(i) {
    const el = document.createElement('div');
    el.className = 'bfly'; el.innerHTML = `<svg viewBox="-60 -60 120 120">${A.butterfly(...WINGS[i % 4])}</svg>`;
    flutter.append(el);
    return el;
  }
  const at = (x, y, r, s = 1) => ({ transform: `translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`, easing: 'ease-in-out' });
  function visit(p) {
    const el = addButterfly(cur.clumps.length), y = p.y - 215, a = el.animate([
      at(p.x - 700, y - 200, 40), at(p.x - 300, y + 10, 70), at(p.x - 60, y - 50, 20), at(p.x + 50, y, -14), at(p.x - 10, y - 24, 8),
      at(p.x + 260, y - 170, 50), at(2060, y - 420, 60)], { duration: 5600, fill: 'both' });
    const kill = () => el.remove();
    a.finished.then(kill, kill);
  }
  function flutterAll() {
    const spots = [[520, 520], [820, 610], [1090, 500], [1370, 600], [1640, 500], [1850, 640], [700, 780], [1500, 790]];
    spots.forEach(([x, y], i) => {
      const el = addButterfly(i), s = 0.75 + (i % 3) * 0.15, d = i % 2 ? 1 : -1;
      el.style.transform = `translate(${x}px,${y}px) rotate(${d * 15}deg) scale(${s})`;
      if (still()) return;
      el.animate([at(x, y, 20 * d, s), at(x + 90 * d, y - 60, 50 * d, s), at(x + 150 * d, y + 20, 80 * d, s), at(x + 40 * d, y + 50, -30 * d, s), at(x - 60 * d, y - 10, -50 * d, s), at(x, y, 20 * d, s)],
        { duration: 8000 + i * 700, iterations: Infinity, delay: -i * 900 });
    });
  }

  /* ---------- Фінал ---------- */
  function renderSummary() {
    const box = $('#summary'), rows = STORE.summary(cur.clumps).filter((s) => s.total), h = document.createElement('h2'), ul = document.createElement('ul');
    h.textContent = STORE.summaryLine(cur.clumps);
    rows.forEach((s) => {
      const li = document.createElement('li'), sp = document.createElement('span');
      li.innerHTML = A.headIcon(s.bed.flower); sp.textContent = (s.top === 'різні способи' ? '' : 'найчастіше: ') + s.top;
      li.append(sp); ul.append(li);
    });
    ul.classList.toggle('tight', rows.reduce((n, s) => n + s.top.length, 0) > 48);
    box.replaceChildren(h, ul);
  }
  const FINAL = 'translate(153.6px,0px) scale(.84)';
  const cam = (x, y, s) => `translate(${960 - x * s}px,${540 - y * s}px) scale(${s})`;
  let camera = null;
  function finaleEnd() {
    stage.classList.add('finale', 'sum');
    world.style.transform = FINAL;
  }
  function startFinale() {
    renderSummary();
    poseGarden('iskryk-celebrate', 'party');
    flutter.replaceChildren(); flutterAll();
    if (still()) { finaleEnd(); return; }
    $('#isk-garden').classList.add('hop');
    stage.classList.add('finale'); stage.classList.remove('sum');
    world.style.transform = FINAL;
    camera = world.animate([
      { transform: 'translate(0px,0px) scale(1)', easing: 'ease-in-out' },
      { transform: cam(640, 800, 1.75), offset: 0.2, easing: 'ease-in-out' },
      { transform: cam(1500, 800, 1.75), offset: 0.7, easing: 'ease-in-out' },
      { transform: FINAL }], { duration: 10500 });
    SOUND.play('birds');
    later(9600, () => { confetti(); stage.classList.add('sum'); SOUND.play('birds'); });
  }
  function confetti() {
    const cols = ['#FFD43F', '#42A5FF', '#33D6A0', '#FF7A5E', '#8A6FE0', '#FFFDF7'];
    $('#confetti').innerHTML = Array.from({ length: 80 }, (_, i) => {
      const w = 16 + Math.random() * 14;
      return `<i class="conf" style="left:${Math.random() * 1900}px;width:${w}px;height:${i % 3 ? w * 1.4 : w}px;border-radius:${i % 3 ? 6 : 50}${i % 3 ? 'px' : '%'};background:${cols[i % 6]};--x:${(Math.random() * 240 - 120) | 0};--r:${(Math.random() * 700 - 350) | 0};animation-duration:${5 + Math.random() * 4}s;animation-delay:${Math.random() * 5}s"></i>`;
    }).join('');
    later(15000, () => $('#confetti').replaceChildren());
  }
  function stopFinale() {
    if (camera) camera.cancel();
    camera = null;
    stage.classList.remove('finale', 'sum');
    world.style.transform = '';
    $('#confetti').replaceChildren(); flutter.replaceChildren();
    $('#isk-garden').classList.remove('hop');
    poseGarden('iskryk-wave', 'wave');
  }

  /* ---------- Зміна стану ---------- */
  function reset() { run++; timers.forEach(clearTimeout); timers = []; }
  function renderStatic() {
    reset(); stopFinale(); hideClose();
    const v = cur.view, c = v.mode === 'closeup' && find(v.id);
    hidden = new Set(c ? [c.id] : []); growing = new Set(c && v.fresh ? [c.id] : []);
    renderGarden();
    if (c) showCloseStatic(c.id);
    if (v.mode === 'finale') { renderSummary(); poseGarden('iskryk-celebrate', 'party'); flutterAll(); finaleEnd(); }
  }
  async function transition(prev) {
    reset();
    const token = run, v = cur.view, c = v.mode === 'closeup' ? find(v.id) : null;
    stopFlight();
    if (prev.view.mode === 'finale') stopFinale();
    const old = openId, oldFresh = growing.has(old);
    hidden = new Set(); growing = new Set();
    if (c && v.fresh) { hidden.add(c.id); growing.add(c.id); }
    if (old) {
      hidden.add(old); if (oldFresh) growing.add(old);
      renderGarden();
      await goHome(find(old), oldFresh, token);
      if (token !== run) return;
    }
    if (c) hidden.add(c.id);
    renderGarden();
    if (c) { if (v.fresh) openFresh(c); else openAgain(c); }
    if (v.mode === 'finale') startFinale();
  }
  function apply(next) {
    if (next.rev <= cur.rev) return;
    const prev = cur;
    cur = next;
    SOUND.set(!mini && cur.sound);
    if (still()) { renderStatic(); return; }
    if (cur.view.n !== prev.view.n) { transition(prev); return; }
    renderGarden();
    // «Змінити» для клумби, яка зараз на крупному плані
    const c = openId && !close.classList.contains('leaving') && find(openId);
    if (c && JSON.stringify(c) !== closeKey) { reset(); showCloseStatic(c.id); }
  }

  SOUND.set(!mini && cur.sound);
  poseGarden('iskryk-wave', 'wave');
  renderStatic();
  media.addEventListener('change', renderStatic);

  STORE.on((m) => {
    if (m.type === 'state') apply(m.state);
    if (m.type === 'ping' && !mini) STORE.send('pong', { rev: cur.rev, audio: SOUND.status() });
  });
  STORE.send('hello');

  $('#full').addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => {});
  });
  // Один клік по вкладці дозволяє браузеру відтворювати звук
  addEventListener('pointerdown', () => { SOUND.unlock().then(() => { if (!mini) STORE.send('pong', { rev: cur.rev, audio: SOUND.status() }); }).catch(() => {}); });
})();
