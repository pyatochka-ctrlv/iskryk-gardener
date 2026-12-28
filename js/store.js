/* Стан саду + синхронізація вкладок.
   Кожне повідомлення йде двома шляхами (BroadcastChannel і подія storage), повтори відкидаються. */
(function () {
  const KEY = 'iskryk-gardener:state', MSG = 'iskryk-gardener:msg', me = Math.random().toString(36).slice(2);
  const listeners = [], seen = new Set();
  let channel = null, counter = 0;
  try { channel = new BroadcastChannel('iskryk-gardener'); } catch (e) { /* лишається storage */ }

  const empty = () => ({ v: 1, rev: 0, clumps: [], view: { mode: 'garden', n: 0 }, sound: false, hint: true });

  function valid(s) { return s && s.v === 1 && Array.isArray(s.clumps) && s.view; }
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (valid(s)) return s; } catch (e) { /* пошкоджено або недоступно */ }
    return empty();
  }
  function receive(m) {
    if (!m || m.from === me || seen.has(m.id)) return;
    seen.add(m.id);
    if (seen.size > 400) seen.delete(seen.values().next().value);
    if (m.type === 'state' && !valid(m.state)) return;
    listeners.forEach((f) => f(m));
  }
  function send(type, data) {
    const m = Object.assign({ id: me + '-' + (++counter), from: me, type }, data);
    if (channel) channel.postMessage(m);
    try { localStorage.setItem(MSG, JSON.stringify(m)); } catch (e) { /* працює BroadcastChannel */ }
  }
  function save(state) {
    state.rev = Math.max(state.rev + 1, Date.now());
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* працює BroadcastChannel */ }
    send('state', { state });
  }
  if (channel) channel.onmessage = (e) => receive(e.data);
  window.addEventListener('storage', (e) => {
    if (e.key !== MSG || !e.newValue) return;
    try { receive(JSON.parse(e.newValue)); } catch (err) { /* ігноруємо чуже */ }
  });

  /* Підсумок саду */
  function plural(n, f) {
    const a = n % 10, b = n % 100;
    return a === 1 && b !== 11 ? f[0] : a >= 2 && a <= 4 && (b < 12 || b > 14) ? f[1] : f[2];
  }
  function summary(clumps) {
    return DATA.beds.map((bed) => {
      const tally = new Map();
      let total = 0;
      clumps.forEach((c) => {
        const m = c.methods[bed.id];
        if (!m) return;
        total++;
        const k = m.text.trim().toLowerCase(), t = tally.get(k) || { text: m.text, n: 0 };
        t.n++; tally.set(k, t);
      });
      const max = Math.max(0, ...[...tally.values()].map((t) => t.n));
      const top = [...tally.values()].filter((t) => t.n === max).map((t) => t.text);
      return { bed, total, label: total + ' ' + plural(total, bed.forms),
        top: !total ? '' : top.length > 2 ? 'різні способи' : top.join(' і ') };
    });
  }
  const summaryLine = (clumps) => 'У нашому саду: ' + summary(clumps).map((s) => s.label).join(' · ');

  window.STORE = { load, save, send, empty, summary, summaryLine, on: (f) => listeners.push(f) };
})();
