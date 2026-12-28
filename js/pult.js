/* Пульт учительки: єдине місце, де змінюється стан саду. */
(function () {
  const $ = (s) => document.querySelector(s), A = ART, MAX = DATA.maxClumps;
  let state = STORE.load();
  const DRAFT = 'iskryk-gardener:draft';
  const blank = () => ({ id: null, symbol: null, color: 'yellow', methods: {} });
  let draft = blank();
  try { draft = Object.assign(blank(), JSON.parse(sessionStorage.getItem(DRAFT))); } catch (e) { /* чиста форма */ }

  const find = (id) => state.clumps.find((c) => c.id === id);
  const make = (tag, props = {}, html) => { const e = Object.assign(document.createElement(tag), props); if (html) e.innerHTML = html; return e; };
  const commit = () => { STORE.save(state); render(); };
  const view = (v) => { state.view = Object.assign({ n: state.view.n + 1 }, v); };
  let toastT;
  function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 4500); }
  function ask(text, yes) {
    const d = $('#ask'); $('#ask-t').textContent = text; $('#ask-yes').textContent = yes;
    d.returnValue = 'no'; d.showModal();
    return new Promise((r) => d.addEventListener('close', () => r(d.returnValue === 'yes'), { once: true }));
  }
  $('#ask-no').onclick = () => $('#ask').close('no');
  $('#ask-yes').onclick = () => $('#ask').close('yes');

  /* ---------- Форма ---------- */
  const symBtn = {}, colBtn = {}, bedUI = {};
  DATA.symbols.forEach((s) => {
    const b = symBtn[s.id] = make('button', { type: 'button', title: s.name }, A.icon(A.symbol(s.id), 54));
    b.setAttribute('aria-label', s.name);
    b.onclick = () => { draft.symbol = s.id; formChanged(); };
    $('#symbols').append(b);
  });
  DATA.colors.forEach((c) => {
    const b = colBtn[c.id] = make('button', { type: 'button', title: c.name });
    b.setAttribute('aria-label', c.name); b.style.setProperty('--c', c.hex);
    b.onclick = () => { draft.color = c.id; formChanged(); };
    $('#colors').append(b);
  });
  DATA.beds.forEach((bed) => {
    const ui = bedUI[bed.id] = { ways: {}, sky: {} }, box = make('div', { className: 'bed' });
    box.append(make('h3', {}, A.headIcon(bed.flower) + `<span>${bed.title}</span>`));
    const ways = make('div', { className: 'ways' }), sky = make('div', { className: 'sky' });
    const pick = (id, text) => {
      const old = draft.methods[bed.id];
      // Повторне натискання знімає вибір
      if (old && old.id === id) delete draft.methods[bed.id];
      else draft.methods[bed.id] = { id, text, w: old ? old.w : null };
      formChanged();
    };
    bed.methods.forEach((m) => {
      const b = ui.ways[m.id] = make('button', { type: 'button', textContent: m.text });
      b.onclick = () => pick(m.id, m.text); ways.append(b);
    });
    const own = ui.ways.own = make('button', { type: 'button', textContent: 'Свій…' });
    ui.input = make('input', { className: 'own', maxLength: 28, placeholder: 'Напишіть коротко' });
    ui.input.setAttribute('aria-label', bed.title + ': свій спосіб');
    own.onclick = () => { pick('own', ''); if (!ui.input.hidden) ui.input.focus(); };
    ui.input.oninput = () => { draft.methods[bed.id].text = ui.input.value; formChanged(); };
    ways.append(own);
    DATA.weather.forEach((w) => {
      const b = ui.sky[w.id] = make('button', { type: 'button', title: `${w.name} — ${w.feel}` }, A.icon(A.weather(w.id)) + `<span>${w.name}</span>`);
      b.onclick = () => { const m = draft.methods[bed.id]; m.w = m.w === w.id ? null : w.id; formChanged(); };
      sky.append(b);
    });
    box.append(ways, ui.input, make('p', { className: 'when', textContent: 'Коли допомагає?' }), sky);
    $('#beds').append(box);
  });

  function cleanMethods() {
    const out = {};
    DATA.beds.forEach((b) => {
      const m = draft.methods[b.id], t = m && m.text.trim().replace(/\s+/g, ' ');
      if (t) out[b.id] = { id: m.id, text: t, w: m.w || null };
    });
    return out;
  }
  function formChanged() {
    try { sessionStorage.setItem(DRAFT, JSON.stringify(draft)); } catch (e) { /* не критично */ }
    renderForm();
  }
  function sel(b, on) { b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); }
  function renderForm() {
    if (draft.id && !find(draft.id)) draft = blank();
    const edit = !!draft.id, used = new Set(state.clumps.filter((c) => c.id !== draft.id).map((c) => c.symbol));
    if (used.has(draft.symbol)) draft.symbol = null;
    DATA.symbols.forEach((s) => { const b = symBtn[s.id]; b.disabled = used.has(s.id); b.title = s.name + (b.disabled ? ' (вже в саду)' : ''); sel(b, draft.symbol === s.id); });
    DATA.colors.forEach((c) => sel(colBtn[c.id], draft.color === c.id));
    DATA.beds.forEach((bed) => {
      const ui = bedUI[bed.id], m = draft.methods[bed.id], own = !!m && m.id === 'own';
      Object.entries(ui.ways).forEach(([id, b]) => sel(b, !!m && m.id === id));
      ui.input.hidden = !own;
      if (own && ui.input.value !== m.text) ui.input.value = m.text;
      Object.entries(ui.sky).forEach(([id, b]) => { b.disabled = !m; sel(b, !!m && m.w === id); });
    });
    const full = !edit && state.clumps.length >= MAX, has = Object.keys(cleanMethods()).length > 0;
    $('#form-h').textContent = edit ? 'Змінюємо клумбу' : 'Нова клумба';
    $('#plant').textContent = edit ? 'Зберегти зміни' : 'Посадити!';
    $('#cancel').textContent = edit ? 'Скасувати' : 'Очистити';
    $('#plant').disabled = full || !draft.symbol || !has;
    $('#need').textContent = full ? 'Усі 12 ділянок засаджені!' : !draft.symbol ? 'Оберіть символ клумби' : !has ? 'Оберіть хоча б один спосіб' : edit ? '' : 'Готово — можна садити!';
  }

  $('#form').onsubmit = (e) => {
    e.preventDefault();
    if ($('#plant').disabled) return;
    const data = { symbol: draft.symbol, color: draft.color, methods: cleanMethods() }, old = draft.id && find(draft.id);
    if (old) {
      Object.assign(old, data);
      toast('Клумбу змінено');
    } else {
      const slot = A.ORDER.find((s) => !state.clumps.some((c) => c.slot === s));
      const c = Object.assign({ id: 'c' + Date.now().toString(36), slot }, data);
      state.clumps.push(c);
      view({ mode: 'closeup', id: c.id, fresh: true });
      scrollTo(0, 0); // щоб кнопка «Далі» була перед очима
    }
    draft = blank(); formChanged(); commit();
  };
  $('#cancel').onclick = () => { draft = blank(); formChanged(); renderList(); };

  /* ---------- Список ---------- */
  function renderList() {
    const nameOf = (c) => DATA.symbols.find((s) => s.id === c.symbol).name;
    $('#none').hidden = state.clumps.length > 0;
    $('#list').replaceChildren(...state.clumps.map((c) => {
      const li = make('li'), open = state.view.mode === 'closeup' && state.view.id === c.id;
      li.classList.toggle('on', open || draft.id === c.id);
      const plate = make('div', { className: 'plate', title: nameOf(c) }, A.icon(A.symbol(c.symbol), 52));
      plate.style.background = DATA.colors.find((x) => x.id === c.color).hex;
      const fl = make('div', { className: 'fl' });
      A.planted(c).forEach((b) => { const s = make('span', { title: c.methods[b.id].text }, A.flowerIcon(b.flower)); fl.append(s); });
      const acts = make('div', { className: 'acts' });
      const btn = (t, f, dis) => { const b = make('button', { type: 'button', textContent: t, disabled: !!dis }); b.setAttribute('aria-label', `${t}: ${nameOf(c)}`); b.onclick = f; acts.append(b); };
      btn('Показати клумбу', () => { view({ mode: 'closeup', id: c.id, fresh: false }); commit(); scrollTo(0, 0); }, open);
      btn('Змінити', () => {
        draft = { id: c.id, symbol: c.symbol, color: c.color, methods: JSON.parse(JSON.stringify(c.methods)) };
        formChanged(); renderList(); $('main').scrollIntoView({ block: 'start' });
      });
      btn('Видалити', async () => {
        if (!await ask(`Видалити клумбу «${nameOf(c)}» із саду?`, 'Так, видалити')) return;
        state.clumps = state.clumps.filter((x) => x.id !== c.id);
        if ((state.view.mode === 'closeup' && state.view.id === c.id) || !state.clumps.length) view({ mode: 'garden' });
        commit();
      });
      li.append(plate, fl, acts);
      return li;
    }));
  }

  /* ---------- Кнопки показу ---------- */
  $('#next').onclick = () => { view({ mode: 'garden' }); commit(); };
  $('#final').onclick = () => { view({ mode: 'finale' }); commit(); };
  $('#sound').onclick = () => { state.sound = !state.sound; commit(); check(); };
  $('#hint').onclick = () => { state.hint = !state.hint; commit(); };
  $('#reset').onclick = async () => {
    if (!await ask('Почати спочатку? Усі клумби зникнуть із саду.', 'Так, очистити')) return;
    state.clumps = []; view({ mode: 'garden' });
    draft = blank(); formChanged(); commit(); toast('Сад порожній. Можна починати!');
  };
  $('#photo').onclick = async () => {
    const b = $('#photo'); b.disabled = true; b.textContent = 'Малюю фото…';
    try { toast(await PHOTO.save(state.clumps) ? 'Фото саду збережено в «Завантаження»' : 'Фото збережено, але без Іскрика: відкрийте пульт за адресою сайту, а не файлом'); }
    catch (e) { console.error(e); toast('Не вдалося зберегти фото. Спробуйте ще раз.'); }
    b.textContent = 'Зберегти фото саду'; b.disabled = !state.clumps.length;
  };

  function render() {
    const n = state.clumps.length, m = state.view.mode;
    $('#planted').textContent = `Клумб: ${n} з ${MAX}`;
    $('#next').disabled = m === 'garden';
    $('#next').textContent = m === 'finale' ? 'Назад у сад' : 'Далі → у сад';
    $('#final').disabled = !n;
    $('#photo').disabled = !n;
    $('#sound').setAttribute('aria-checked', state.sound);
    $('#sound').textContent = 'Звук: ' + (state.sound ? 'увімкнено' : 'вимкнено');
    $('#hint').setAttribute('aria-checked', state.hint);
    $('#hint').textContent = 'Фраза на екрані: ' + (state.hint ? 'так' : 'ні');
    renderForm(); renderList();
  }

  /* ---------- Зв'язок з екраном ---------- */
  let answered = null, missed = 0;
  function status(cls, text) { $('#sync').className = cls; $('#sync-t').textContent = text; $('#open').hidden = cls !== 'bad'; }
  function check() {
    // Рахуємо запити без відповіді, а не час: так статус не бреше, коли вкладка у фоні
    if (answered === false && ++missed >= 2) status('bad', 'Екран саду не відкрито');
    answered = false;
    STORE.send('ping');
  }
  STORE.on((m) => {
    if (m.type === 'hello') STORE.send('state', { state });
    if (m.type === 'state' && m.state.rev > state.rev) { state = m.state; render(); }
    if (m.type === 'pong') {
      answered = true; missed = 0;
      if (m.rev < state.rev) STORE.send('state', { state });
      if (m.audio === 'locked') status('warn', 'Екран на зв’язку. Для звуку клацніть раз по екрану саду');
      else status('ok', 'Екран на зв’язку');
    }
  });
  render(); check(); setInterval(check, 2500);
})();
