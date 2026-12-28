/* Усі малюнки (крім Іскрика) — SVG-рядки. Жодної залежності від CSS,
   щоб ті самі малюнки працювали і на екрані, і на фото саду. */
(function () {
  const N = '#2B2266', Y = '#FFD43F', B = '#42A5FF', G = '#33D6A0', C = '#FF7A5E',
    V = '#8A6FE0', W = '#FFFDF7', STEM = '#2E9E6B', SOIL = '#C98E5B';
  const ln = (sw) => `class="ln" stroke="${N}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);

  /* ---------- Розкладка клумби: крупний план і ділянка в саду ---------- */
  const BIG = { x: 1130, y: 860, scale: 1, dx: 440, sw: 6, sign: 1, signY: 0, soil: 1 };
  const SMALL = { scale: 0.36, dx: 212, sw: 13, sign: 1.25, signY: -80, soil: 0.45 };
  // 12 ділянок: 0–5 дальній ряд, 6–11 ближній
  const PLOTS = range(12).map((i) => {
    const front = i > 5, c = i % 6;
    return { x: (front ? 452 : 470) + c * 262, y: (front ? 985 : 748) + [6, -4, -10, -8, 0, 8][c] };
  });
  // Порядок засаджування: обидва ряди заповнюються рівномірно від середини
  const ORDER = [2, 9, 3, 8, 1, 10, 4, 7, 0, 11, 5, 6];

  /* ---------- Квіти: основа стебла в точці (0,0), ростуть угору ---------- */
  function stem(d, sw) {
    return `<g class="a-stem"><path class="lnS" d="${d}" fill="none" stroke="${N}" stroke-width="${16 + 2 * sw}" stroke-linecap="round"/>` +
      `<path d="${d}" fill="none" stroke="${STEM}" stroke-width="16" stroke-linecap="round"/></g>`;
  }
  function leaf(x, y, rot, s, sw) {
    return `<g transform="translate(${x} ${y})"><g class="a-leaf"><g transform="rotate(${rot}) scale(${s})">` +
      `<path d="M0 0 C18 -40 72 -46 108 -12 C76 24 26 24 0 0Z" fill="${G}" ${ln(sw)}/>` +
      `<path d="M16 -4 Q50 -16 80 -12" fill="none" stroke="${STEM}" stroke-width="6" stroke-linecap="round"/></g></g></g>`;
  }
  const petal = (i, inner) => `<g class="a-petal" style="--i:${i}">${inner}</g>`;

  function dandelion(sw) {
    const n = 13, at = (i, r) => {
      const a = i / n * Math.PI * 2;
      return [(Math.sin(a) * r).toFixed(1), (-Math.cos(a) * r).toFixed(1)];
    };
    const dark = range(n).map((i) => { const [x, y] = at(i, 84);
      return petal(i, `<circle class="ln2" cx="${x}" cy="${y}" r="34" fill="${N}" stroke="${N}" stroke-width="${2 * sw}"/>`); }).join('');
    const white = range(n).map((i) => { const [x, y] = at(i, 84);
      return petal(i, `<circle cx="${x}" cy="${y}" r="34" fill="${W}"/>`); }).join('');
    const fluff = range(n).map((i) => { const [x1, y1] = at(i, 48), [x2, y2] = at(i, 88);
      return petal(i, `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#B9AEEA" stroke-width="6" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="9" fill="#D9D2F7"/>`); }).join('');
    const jag = 'M0 0 L-24 -34 L-46 -22 L-60 -58 L-86 -50 L-126 -92 C-122 -30 -66 6 0 0Z';
    return `<g class="a-leaf"><path d="${jag}" fill="${G}" ${ln(sw)}/><path d="${jag}" transform="scale(-.86 .9)" fill="${G}" ${ln(sw)}/></g>` +
      stem('M0 0 C-14 -110 16 -200 0 -320', sw) +
      `<g transform="translate(0 -325)">${dark}<g class="a-head"><circle r="86" fill="${W}"/></g>${white}${fluff}` +
      `<g class="a-head"><circle r="36" fill="${Y}" ${ln(sw)}/><path d="M-14 4 Q-8 -8 0 2 Q8 -8 14 4" fill="none" stroke="#E8A400" stroke-width="5" stroke-linecap="round"/></g></g>`;
  }

  function bellHead(sw) {
    const side = 'M0 0 C-62 4 -48 92 -104 146 C-76 170 -42 166 -16 152 L0 40Z';
    return petal(0, `<path d="M0 120 V186" stroke="${N}" stroke-width="8"/><circle cy="192" r="15" fill="${Y}" ${ln(sw)}/>`) +
      petal(2, `<path d="${side}" fill="${B}" ${ln(sw)}/>`) +
      petal(4, `<path d="${side}" transform="scale(-1 1)" fill="${B}" ${ln(sw)}/>`) +
      petal(7, `<path d="M0 4 C-44 8 -44 92 -54 140 C-32 146 -14 162 0 182 C14 162 32 146 54 140 C44 92 44 8 0 4Z" fill="#6FBCFF" ${ln(sw)}/>` +
        `<path d="M-22 58 Q-28 92 -30 116" fill="none" stroke="${W}" stroke-width="9" stroke-linecap="round"/>`) +
      `<g class="a-head"><path d="M-36 20 C-34 -14 34 -14 36 20 C18 10 12 26 0 14 C-12 26 -18 10 -36 20Z" fill="${G}" ${ln(sw)}/></g>`;
  }
  function bell(sw) {
    return leaf(-34, -60, 200, 1, sw) + leaf(-8, -24, -22, 1.05, sw) +
      stem('M-52 -190 C10 -250 84 -262 96 -222', sw) +
      stem('M0 0 C-54 -110 -88 -300 -58 -388 C-44 -432 0 -436 0 -404', sw) +
      `<g transform="translate(98 -226) scale(.46)">${bellHead(sw * 1.5)}</g>` +
      `<g transform="translate(0 -408)">${bellHead(sw)}</g>`;
  }

  function sunflower(sw) {
    const n = 14, p = 'M0 -46 C-38 -84 -28 -126 0 -152 C28 -126 38 -84 0 -46Z';
    const ring = (off, s, fill, k) => range(n).map((i) =>
      petal(i + k, `<path d="${p}" transform="rotate(${(i + off) * 360 / n}) scale(${s})" fill="${fill}" ${ln(sw)}/>`)).join('');
    const seeds = [[0, 0]].concat(range(6).map((i) => [Math.sin(i * 1.047) * 22, Math.cos(i * 1.047) * 22]),
      range(11).map((i) => [Math.sin(i * 0.571) * 42, Math.cos(i * 0.571) * 42]))
      .map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" fill="#5B3522"/>`).join('');
    return stem('M0 0 C16 -120 -16 -210 0 -340', sw) + leaf(2, -110, 194, 1.15, sw) + leaf(4, -70, -20, 1.15, sw) +
      `<g transform="translate(0 -352)">${ring(0, 1, '#FFA42E', 0)}${ring(0.5, 0.9, Y, 4)}` +
      `<g class="a-head"><circle r="58" fill="#9A6240" ${ln(sw)}/>${seeds}</g></g>`;
  }
  const flowers = { dandelion, bell, sunflower };

  /* ---------- Символи клумб: поле приблизно −50…50 ---------- */
  function symbol(id, sw = 6) {
    const l = ln(sw);
    switch (id) {
      case 'sun': return `<g fill="${Y}" ${l}>${range(8).map((i) => `<path d="M-10 -30 L0 -49 L10 -30Z" transform="rotate(${i * 45})"/>`).join('')}<circle r="27"/></g>`;
      case 'star': return `<path d="M0 -46 L13.5 -17 L45 -13 L22 9 L28 41 L0 25.500 L-28 41 L-22 9 L-45 -13 L-13.500 -17Z" fill="${Y}" ${l}/>`;
      case 'heart': return `<path d="M0 41 C-62 -2 -44 -44 -20 -42 C-8 -41 0 -30 0 -23 C0 -30 8 -41 20 -42 C44 -44 62 -2 0 41Z" fill="${C}" ${l}/>`;
      case 'moon': return `<path d="M16 -43 A44 44 0 1 0 42 18 A37 37 0 0 1 16 -43Z" fill="${Y}" ${l}/>`;
      case 'leaf': return `<path d="M-38 38 L-24 22" fill="none" ${l}/><path d="M-26 24 C-54 -20 -4 -50 42 -42 C50 6 18 50 -26 24Z" fill="${G}" ${l}/><path d="M-22 20 Q2 0 22 -22" fill="none" stroke="${STEM}" stroke-width="6" stroke-linecap="round"/>`;
      case 'rainbow': return `<path d="M-46 30 A46 46 0 0 1 46 30 H16 A16 16 0 0 0 -16 30Z" fill="${C}" stroke="none"/><path d="M-36 30 A36 36 0 0 1 36 30 H16 A16 16 0 0 0 -16 30Z" fill="${Y}"/><path d="M-26 30 A26 26 0 0 1 26 30 H16 A16 16 0 0 0 -16 30Z" fill="${B}"/><path d="M-46 30 A46 46 0 0 1 46 30 H16 A16 16 0 0 0 -16 30Z" fill="none" ${l}/>`;
      case 'butterfly': return `<g ${l}><path d="M0 -4 C-14 -44 -52 -40 -46 -8 C-42 8 -16 8 0 0Z" fill="${V}"/><path d="M0 -4 C14 -44 52 -40 46 -8 C42 8 16 8 0 0Z" fill="${V}"/><path d="M0 0 C-30 2 -42 24 -26 36 C-12 42 -4 20 0 6Z" fill="${C}"/><path d="M0 0 C30 2 42 24 26 36 C12 42 4 20 0 6Z" fill="${C}"/><path d="M0 -14 V26 M0 -14 L-10 -36 M0 -14 L10 -36" fill="none"/></g>`;
      case 'cloud': return `<path d="M-28 28 C-54 28 -52 -4 -30 -6 C-30 -36 10 -42 18 -16 C46 -22 58 26 28 28Z" fill="${W}" ${l}/><path d="M-22 12 Q-14 4 -4 10" fill="none" stroke="${B}" stroke-width="5" stroke-linecap="round"/>`;
      case 'bolt': return `<path d="M12 -48 L-30 8 L-4 8 L-14 48 L32 -12 L4 -12Z" fill="${Y}" ${l}/>`;
      case 'snail': return `<path d="M-44 36 C-20 36 -8 36 24 36 C46 36 44 -4 34 -14 M34 -10 L26 -32 M36 -10 L46 -30" fill="none" ${l}/><path d="M-44 36 C-30 22 10 34 22 18 C30 6 26 -14 38 -12 C52 -8 46 36 24 36Z" fill="${G}" ${l}/><circle cx="-8" cy="0" r="30" fill="${C}" ${l}/><path d="M-8 2 C-2 -8 -20 -12 -22 2 C-22 18 8 18 8 -2" fill="none" ${l}/>`;
      case 'snow': { const arm = (w, c) => range(6).map((i) => `<path d="M0 0 V-42 M-12 -36 L0 -24 L12 -36" transform="rotate(${i * 60})" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`).join(''); return arm(17, N) + arm(7, '#8CCBFF'); }
      case 'crown': return `<path d="M-40 32 L-46 -24 L-20 -2 L0 -40 L20 -2 L46 -24 L40 32Z" fill="${Y}" ${l}/><circle cy="14" r="7" fill="${C}"/><circle cx="-22" cy="16" r="5" fill="${B}"/><circle cx="22" cy="16" r="5" fill="${B}"/>`;
    }
    return '';
  }

  /* ---------- Іконки негоди, поле −50…50 ---------- */
  function weather(id, sw = 6) {
    const l = ln(sw);
    const cloud = (f) => `<path d="M-28 12 C-54 12 -52 -18 -30 -20 C-30 -48 10 -52 18 -28 C46 -34 58 10 28 12Z" fill="${f}" ${l}/>`;
    switch (id) {
      case 'storm': return cloud(V) + `<path d="M6 -8 L-16 20 L-2 20 L-8 46 L20 10 L6 10Z" fill="${Y}" ${l}/>`;
      case 'rain': return cloud('#A9D6FF') + [[-24, 24], [2, 32], [26, 24]].map(([x, y]) =>
        `<path d="M${x} ${y - 6} C${x - 11} ${y + 9} ${x - 7} ${y + 17} ${x} ${y + 17} C${x + 7} ${y + 17} ${x + 11} ${y + 9} ${x} ${y - 6}Z" fill="${B}" ${ln(sw * 0.75)}/>`).join('');
      case 'wind': { const d = 'M-44 -12 H14 C36 -12 34 -42 12 -40 C0 -38 0 -26 8 -24 M-34 10 H34 C52 10 50 38 30 36 C20 34 20 24 26 22 M-44 30 H2'; return `<path d="${d}" fill="none" stroke="${N}" stroke-width="19" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${G}" stroke-width="8" stroke-linecap="round"/>`; }
      case 'fog': { const d = 'M-30 -30 H26 M-42 -8 H42 M-34 14 H32 M-20 36 H40'; return `<path d="${d}" fill="none" stroke="${N}" stroke-width="20" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#DCE3F4" stroke-width="9" stroke-linecap="round"/>`; }
    }
    return '';
  }

  /* ---------- Табличка й ґрунт ---------- */
  function sign(clump, sw) {
    const hex = clump ? DATA.colors.find((c) => c.id === clump.color).hex : '#E9BE88';
    return `<rect x="-13" y="60" width="26" height="110" rx="8" fill="#A86F42" ${ln(sw)}/>` +
      `<rect x="-112" y="-64" width="224" height="158" rx="34" fill="${hex}" ${ln(sw)}/>` +
      (clump ? `<rect x="-86" y="-44" width="172" height="118" rx="24" fill="#FFF3DE"/><g transform="translate(0 15) scale(1.06)">${symbol(clump.symbol, sw)}</g>`
        : `<path d="M-74 -14 H-10 M14 -14 H70 M-60 42 H40" stroke="#C98E5B" stroke-width="9" stroke-linecap="round"/>`);
  }
  function soil(sw) {
    return `<ellipse cy="52" rx="730" ry="118" fill="${SOIL}" class="ln" stroke="${N}" stroke-width="${sw}"/>` +
      `<path d="M-520 24 Q-440 4 -360 24 M-180 66 Q-100 46 -20 66 M260 18 Q340 -2 420 18 M-560 80 Q-500 64 -440 80 M380 88 Q450 70 520 88" fill="none" stroke="#A86F42" stroke-width="13" stroke-linecap="round"/>`;
  }
  // Ґрунт стискається лише по ширині, тому малюємо малий окремо, з рівним контуром
  const soilSmall = (sw) => `<ellipse cy="26" rx="328" ry="76" fill="${SOIL}" ${ln(sw)}/>` +
    `<path d="M-236 14 Q-196 0 -156 14 M150 8 Q190 -6 230 8 M-190 56 Q-160 44 -130 56 M130 60 Q160 48 190 60" fill="none" stroke="#A86F42" stroke-width="13" stroke-linecap="round"/>`;

  /* ---------- Клумба ---------- */
  function planted(clump) { return DATA.beds.filter((b) => clump.methods[b.id]); }
  function offsets(n) { return n === 3 ? [-1, 0, 1] : n === 2 ? [-0.6, 0.6] : [0]; }
  function flowerRow(clump, L, fx) {
    const beds = planted(clump), off = offsets(beds.length);
    return beds.map((b, i) => `<g class="fpos" data-k="${off[i]}" transform="translate(${off[i] * L.dx} 0)"><g class="flower" style="--n:${i}">` +
      flowers[b.flower](L.sw) + (fx ? burst(b.flower) : '') + `</g></g>`).join('');
  }
  const HEAD_Y = { dandelion: -325, bell: -310, sunflower: -352 };
  function burst(f) {
    const col = [Y, C, W, B, G];
    return `<g transform="translate(0 ${HEAD_Y[f]})">` + range(10).map((i) =>
      `<g transform="rotate(${i * 36})"><path class="a-burst" opacity="0" d="M0 -20 C3 -5 5 -3 20 0 C5 3 3 5 0 20 C-3 5 -5 3 -20 0 C-5 -3 -3 -5 0 -20Z" fill="${col[i % 5]}" stroke="${N}" stroke-width="4" stroke-linejoin="round"/></g>`).join('') + '</g>';
  }

  /* ---------- Лійка: точка (0,0) — ручка в долоні, носик праворуч ---------- */
  function can(sw = 5) {
    return `<path d="M-40 44 C-50 -14 50 -14 40 44" fill="none" stroke="${N}" stroke-width="${11 + sw}" stroke-linecap="round"/><path d="M-40 44 C-50 -14 50 -14 40 44" fill="none" stroke="${C}" stroke-width="${11 - sw}" stroke-linecap="round"/>` +
      `<path d="M44 104 C80 100 84 66 112 48 L122 62 C104 80 98 120 44 124Z" fill="${B}" ${ln(sw)}/>` +
      `<path d="M102 38 L134 62 L126 74 L94 50Z" transform="rotate(-6 114 56)" fill="${Y}" ${ln(sw)}/>` +
      `<path d="M-46 40 H46 L54 118 Q54 128 44 128 H-44 Q-54 128 -54 118Z" fill="${B}" ${ln(sw)}/>` +
      `<path d="M-49 62 H49 L51 82 H-51Z" fill="${Y}" ${ln(sw)}/><path d="M-34 96 V112" stroke="${W}" stroke-width="7" stroke-linecap="round"/>`;
  }

  function butterfly(c1 = V, c2 = C) {
    const l = ln(5);
    const wing = `<path d="M0 -6 C10 -58 66 -58 60 -14 C56 8 18 8 0 0Z" fill="${c1}" ${l}/><path d="M0 0 C40 0 56 30 34 46 C16 54 4 26 0 8Z" fill="${c2}" ${l}/><circle cx="36" cy="-22" r="8" fill="${W}"/>`;
    return `<g class="wing"><g>${wing}</g></g><g transform="scale(-1 1)"><g class="wing">${wing}</g></g><path d="M0 -20 V30" stroke="${N}" stroke-width="12" stroke-linecap="round"/><path d="M0 -20 Q-4 -38 -16 -42 M0 -20 Q4 -38 16 -42" fill="none" ${l}/>`;
  }

  function rainbow() {
    const cols = [C, '#FFA42E', Y, G, B, V];
    return `<g fill="none"><path pathLength="1" d="M330 640 A630 545 0 0 1 1590 640" stroke="${N}" stroke-width="150"/>` +
      cols.map((c, i) => { const r = 58 - i * 23.300; return `<path pathLength="1" d="M${330 - r} 640 A${630 + r} ${545 + r} 0 0 1 ${1590 + r} 640" stroke="${c}" stroke-width="24"/>`; }).join('') + '</g>';
  }

  /* ---------- Тло саду (із запасом за межами 1920×1080 для камери) ---------- */
  function tree(x, y, s, f = '#5CCB9A') {
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-10 0 V-60 H10 V0Z" fill="#A86F42" ${ln(5)}/><path d="M-44 -50 C-84 -58 -74 -112 -46 -112 C-46 -160 44 -160 44 -114 C78 -110 84 -56 44 -50Z" fill="${f}" ${ln(5)}/></g>`;
  }
  const tuft = (x, y) => `<path d="M${x} ${y} q-4 -18 -14 -24 M${x} ${y} q0 -22 2 -32 M${x} ${y} q6 -16 16 -20" fill="none" stroke="${STEM}" stroke-width="6" stroke-linecap="round"/>`;
  const cloudShape = `<path d="M-110 40 C-170 40 -165 -20 -110 -22 C-104 -78 -14 -86 8 -44 C50 -76 116 -44 104 -8 C152 -6 152 40 104 40Z" fill="${W}" ${ln(5)}/>`;
  function backdrop(opts = {}) {
    const fence = range(27).map((i) => `<path d="M${-190 + i * 88} 566 v-52 l13 -15 13 15 v52Z" fill="${W}" ${ln(4)}/>`).join('');
    return `<rect x="-300" y="-100" width="2520" height="800" fill="#D7EEFF"/>` +
      (opts.sun === false ? '' : `<g transform="translate(200 170)">${sun()}</g>`) +
      `<g id="rainbow" ${opts.rainbow ? '' : 'opacity="0"'}>${rainbow()}</g>` +
      (opts.clouds ? `<g transform="translate(520 330) scale(.8)">${cloudShape}</g><g transform="translate(1690 270)">${cloudShape}</g>` : '') +
      `<path d="M-300 520 C-60 380 200 380 480 480 C760 350 1100 360 1330 470 C1560 360 1900 380 2220 500 V1400 H-300Z" fill="#DDF7EA"/>` +
      `<path d="M-300 570 C100 440 420 480 760 530 C1140 440 1560 460 2220 560 V1400 H-300Z" fill="#BFEFD9"/>` +
      tree(150, 560, 1.05) + tree(1830, 556, 1.1) + tree(1700, 566, 0.75, '#7ADBB0') + tree(290, 562, 0.72, '#7ADBB0') +
      `<path d="M-300 548 H2220" stroke="${N}" stroke-width="18"/><path d="M-300 548 H2220" stroke="${W}" stroke-width="9"/>${fence}` +
      `<path d="M-300 590 C200 548 700 560 1000 566 C1400 574 1800 548 2220 580 V1400 H-300Z" fill="#A6E6C6"/>` +
      `<path d="M-300 838 C300 800 800 822 1200 816 C1600 810 1900 826 2220 806 V1400 H-300Z" fill="#8FDDB5"/>` +
      `<path d="M-300 1070 C400 1046 1200 1062 2220 1050 V1400 H-300Z" fill="#7ED3A8"/>` +
      [[60, 1010], [330, 640], [250, 1040], [600, 870], [1120, 868], [1650, 866], [900, 632], [1500, 634], [20, 700]].map((p) => tuft(...p)).join('');
  }
  function sun() {
    return `<g class="sunrays">${range(12).map((i) => `<path d="M-13 -98 L0 -136 L13 -98Z" transform="rotate(${i * 30})" fill="${Y}" ${ln(5)}/>`).join('')}</g><circle r="80" fill="${Y}" ${ln(5)}/><path d="M-46 -26 Q-34 -50 -10 -56" fill="none" stroke="${W}" stroke-width="10" stroke-linecap="round"/>`;
  }
  // Тло крупного плану
  function closeBackdrop() {
    return `<rect width="1920" height="1080" fill="#D7EEFF"/><g transform="translate(190 170)">${sun()}</g>` +
      `<path d="M0 560 C300 420 620 460 900 540 C1260 420 1600 440 1920 540 V1080 H0Z" fill="#DDF7EA"/>` +
      `<path d="M0 690 C400 590 900 640 1200 660 C1500 620 1700 630 1920 660 V1080 H0Z" fill="#BFEFD9"/>` +
      `<path d="M0 800 C500 730 1400 740 1920 790 V1080 H0Z" fill="#A6E6C6"/>` +
      [[80, 900], [250, 1000], [330, 860], [1850, 830], [1880, 1040], [120, 1050]].map((p) => tuft(...p)).join('');
  }

  const drop = `<path d="M0 -16 C-14 4 -10 16 0 16 C10 16 14 4 0 -16Z" fill="${B}" stroke="${N}" stroke-width="4" stroke-linejoin="round"/>`;
  const icon = (inner, box = 56, cls = '') => `<svg class="${cls}" viewBox="${-box} ${-box} ${2 * box} ${2 * box}" aria-hidden="true">${inner}</svg>`;
  // Мініатюра квітки для кнопок і списків
  const flowerIcon = (f, cls = '') => `<svg class="${cls}" viewBox="-165 -515 330 530" aria-hidden="true">${flowers[f](11)}</svg>`;
  const headIcon = (f, cls = '') => `<svg class="${cls}" viewBox="${f === 'bell' ? '-120 -20 240 240' : '-165 ' + (HEAD_Y[f] - 165) + ' 330 330'}" aria-hidden="true">${f === 'bell' ? bellHead(9) : flowers[f](10)}</svg>`;

  window.ART = { BIG, SMALL, PLOTS, ORDER, planted, offsets, flowerRow, sign, soil, soilSmall, symbol, weather, can,
    butterfly, backdrop, closeBackdrop, cloudShape, drop, icon, flowerIcon, headIcon };
})();
