/* Фото саду: SVG → canvas → PNG. Написи малюємо на canvas, бо веб-шрифт усередині SVG-картинки недоступний. */
(function () {
  const N = '#2B2266', K = 2, Z = 0.84;
  const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Не завантажилось: ' + src.slice(0, 60))); i.src = src; });

  function sceneSVG(clumps) {
    const A = ART, S = A.SMALL, rows = STORE.summary(clumps).filter((s) => s.total);
    const plots = A.PLOTS.map((p, i) => {
      const c = clumps.find((x) => x.slot === i);
      return `<g transform="translate(${p.x} ${p.y}) scale(${S.scale})">${A.soilSmall(S.sw)}` +
        (c ? `<g transform="scale(1.2)">${A.flowerRow(c, S)}</g>` : '') +
        `<g transform="translate(0 ${S.signY}) scale(${S.sign})">${A.sign(c, S.sw / S.sign)}</g></g>`;
    }).join('');
    const bf = [[520, 540, 20, '#8A6FE0', '#FF7A5E'], [1010, 500, -18, '#FFD43F', '#FF7A5E'], [1420, 560, 24, '#42A5FF', '#FFD43F'], [1810, 520, -20, '#FF7A5E', '#FFD43F']]
      .map(([x, y, r, a, b]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(.75)">${A.butterfly(a, b)}</g>`).join('');
    const can = `<g transform="translate(75 600) scale(${290 / 280}) translate(8 172) scale(-.7 .7)">${A.can()}</g>`;
    const panel = `<rect x="60" y="908" width="1800" height="150" rx="40" fill="#FFFDF7" stroke="${N}" stroke-width="5"/>` +
      `<rect x="600" y="34" width="720" height="106" rx="40" fill="#FFFDF7" stroke="${N}" stroke-width="5"/>`;
    return { rows, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${1920 * K}" height="${1080 * K}" viewBox="0 0 1920 1080">` +
      `<g transform="translate(${960 * (1 - Z)} 0) scale(${Z})">${A.backdrop({ rainbow: true, clouds: true })}${plots}${can}${bf}</g>${panel}</svg>` };
  }

  async function draw(clumps, withIskryk) {
    const cv = document.createElement('canvas'), { svg, rows } = sceneSVG(clumps);
    cv.width = 1920 * K; cv.height = 1080 * K;
    const x = cv.getContext('2d');
    const text = 'Сад нашої групи' + STORE.summaryLine(clumps) + rows.map((r) => r.top).join('');
    if (document.fonts) await Promise.all([document.fonts.load('900 46px Nunito', text), document.fonts.load('800 32px Nunito', text)]).catch(() => {});
    x.drawImage(await load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)), 0, 0, cv.width, cv.height);
    x.scale(K, K);
    if (withIskryk) {
      const imgs = await Promise.all(['iskryk-celebrate', 'hat'].map((n) => load(`assets/iskryk/${n}.svg`)));
      imgs.forEach((i) => x.drawImage(i, 960 * (1 - Z) + 75 * Z, 600 * Z, 290 * Z, 290 * Z));
    }
    x.fillStyle = N; x.textAlign = 'center'; x.textBaseline = 'middle';
    const put = (t, cx, cy, size, w, max) => {
      do { x.font = `${w} ${size}px Nunito, "Trebuchet MS", sans-serif`; } while (x.measureText(t).width > max && --size > 14);
      x.fillText(t, cx, cy);
      return x.measureText(t).width;
    };
    put('Сад нашої групи', 960, 90, 66, 900, 640);
    put(STORE.summaryLine(clumps), 960, 946, 46, 900, 1720);
    const cell = 1720 / Math.max(rows.length, 1);
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i], cx = 100 + cell * (i + 0.5);
      const w = put((r.top === 'різні способи' ? '' : 'найчастіше: ') + r.top, cx + 32, 1016, 32, 800, cell - 100);
      const ic = ART.headIcon(r.bed.flower).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"');
      x.drawImage(await load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ic)), cx + 32 - w / 2 - 70, 986, 60, 60);
    }
    return new Promise((ok, no) => cv.toBlob((b) => b ? ok(b) : no(new Error('Порожнє фото')), 'image/png'));
  }

  window.PHOTO = {
    async save(clumps) {
      let blob, full = true;
      try { blob = await draw(clumps, true); }
      catch (e) {
        // Сторінку відкрито просто з диска: браузер не дозволяє зберігати картинку з файлів SVG
        if (e.name !== 'SecurityError') throw e;
        full = false; blob = await draw(clumps, false);
      }
      const a = document.createElement('a'), d = new Date();
      a.href = URL.createObjectURL(blob);
      a.download = `sad-nashoi-hrupy-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.png`;
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      return full;
    }
  };
})();
