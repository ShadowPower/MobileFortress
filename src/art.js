'use strict';
const Art = (() => {
  const F = Fortress;
  const ink = '#192439',
    navy = '#31405a',
    slate = '#516884',
    steel = '#829ab0',
    silver = '#bed3db',
    paper = '#fff9dd',
    honey = '#ffce47',
    lemon = '#fff595',
    orange = '#ef802a',
    brown = '#a84431',
    red = '#ed4144',
    wine = '#9c304c',
    sky = '#67edff',
    blue = '#3386c6',
    cyan = '#24c8cd';
  let c,
    W = 600;
  const { round: R, floor: I, abs: A, sin: S, cos: C, PI } = Math;
  const box = (x, y, w, h, f) => {
    c.fillStyle = f;
    c.fillRect(R(x), R(y), R(w), R(h));
  };
  const local = (x, y, s = 1) => {
    c.save();
    c.translate(R(x), R(y));
    c.scale(s, s);
  };
  const end = () => c.restore();
  const mod = (a, n) => ((a % n) + n) % n;
  function rand(seed) {
    return () => ((seed = (Math.imul(1664525, seed) + 1013904223) | 0) >>> 0) / 4294967296;
  }
  function line(x, y, X, Y, col, w = 1) {
    const n = Math.max(A(R(X - x)), A(R(Y - y)), 1);
    c.fillStyle = col;
    for (let i = 0; i <= n; i++) c.fillRect(R(x + ((X - x) * i) / n), R(y + ((Y - y) * i) / n), w, w);
  }
  function oval(x, y, w, h, col) {
    for (let i = -I(h); i <= h; i++) {
      const l = R(w * Math.sqrt(1 - (i / (h + 0.35)) ** 2));
      box(x - l, y + i, l * 2 + 1, 1, col);
    }
  }
  function bevel(x, y, w, h, k, col) {
    box(x + k, y, w - 2 * k, h, col);
    for (let i = 0; i < k; i++) {
      box(x + i, y + k - i, 1, h - 2 * (k - i), col);
      box(x + w - 1 - i, y + k - i, 1, h - 2 * (k - i), col);
    }
  }
  function poly(col, ...v) {
    let min = 1e4,
      max = -1e4;
    for (let i = 1; i < v.length; i += 2) {
      min = Math.min(min, v[i]);
      max = Math.max(max, v[i]);
    }
    for (let y = Math.ceil(min); y < max; y++) {
      const cuts = [];
      for (let i = 0, j = v.length - 2; i < v.length; j = i, i += 2) {
        if (v[i + 1] <= y !== v[j + 1] <= y)
          cuts.push(v[i] + ((v[j] - v[i]) * (y - v[i + 1])) / (v[j + 1] - v[i + 1]));
      }
      cuts.sort((a, b) => a - b);
      for (let i = 0; i < cuts.length; i += 2) box(R(cuts[i]), y, R(cuts[i + 1]) - R(cuts[i]), 1, col);
    }
  }
  function spark(x, y, n, col = paper) {
    for (let i = 0; i < n; i++) {
      const w = I((n * 0.68) / (i + 1));
      box(x - w, y - i, w * 2 + 1, 2 * i + 1, col);
    }
  }
  function glow(x, y, r, col, alpha = 0.4) {
    let g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col + '00');
    c.save();
    c.globalAlpha *= alpha;
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
    c.restore();
  }
  function surface(w, h, draw) {
    const old = c,
      a = document.createElement('canvas');
    a.width = w;
    a.height = h;
    c = a.getContext('2d');
    c.imageSmoothingEnabled = false;
    draw();
    c = old;
    return a;
  }
  const cache = new Map();
  function cached(key, w, h, draw) {
    if (!cache.has(key)) cache.set(key, surface(w, h, draw));
    return cache.get(key);
  }
  function put(img, x, y, s = 1) {
    c.drawImage(img, R(x), R(y), R(img.width * s), R(img.height * s));
  }
  function pixels(x, y, rows, colors) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (colors[row[i]]) box(x + i, y + j, 1, 1, colors[row[i]]);
    });
  }
  // Hand-lettered logotype, layered as separate masks for the extrusion and rim.
  function logo() {
    return cached('logo', 132, 36, () => {
      const mask = surface(100, 21, () => {
        const b = (x, y, w, h) => box(x, y, w, h, 'white');
        const d = (x, y, X, Y, w = 2) => line(x, y, X, Y, 'white', w);
        // 移
        b(0, 2, 6, 3);
        b(4, 1, 5, 3);
        b(3, 4, 3, 17);
        b(0, 7, 9, 3);
        d(3, 9, -1, 15, 2);
        d(5, 9, 8, 12, 2);
        b(13, 0, 4, 3);
        b(11, 2, 12, 3);
        d(12, 2, 9, 5);
        d(20, 4, 17, 7, 3);
        d(13, 5, 15, 7);
        b(12, 8, 6, 2);
        b(9, 9, 5, 2);
        d(16, 9, 10, 13, 2);
        b(15, 11, 9, 3);
        d(21, 13, 17, 17, 3);
        d(13, 14, 15, 16);
        b(13, 18, 6, 2);
        b(9, 19, 7, 2);
        // 动
        b(27, 1, 10, 3);
        b(26, 6, 12, 3);
        d(30, 9, 26, 16, 3);
        b(26, 16, 10, 3);
        d(33, 12, 35, 17, 3);
        b(40, 0, 3, 12);
        b(38, 4, 11, 3);
        b(46, 6, 3, 13);
        b(43, 18, 5, 3);
        d(40, 11, 37, 18, 3);
        // 堡
        d(57, 0, 51, 6, 3);
        b(54, 5, 3, 8);
        b(60, 0, 13, 6);
        c.clearRect(63, 2, 7, 2);
        b(59, 7, 15, 2);
        b(65, 6, 3, 8);
        d(62, 9, 58, 11);
        d(69, 9, 72, 11);
        b(54, 14, 18, 2);
        b(61, 13, 4, 6);
        b(52, 18, 22, 3);
        // 垒
        d(86, 0, 81, 4, 3);
        b(81, 4, 15, 2);
        d(91, 1, 95, 5, 2);
        d(81, 7, 77, 11, 2);
        b(77, 11, 10, 2);
        d(84, 8, 86, 11);
        d(92, 7, 88, 11, 2);
        b(88, 11, 11, 2);
        d(95, 8, 98, 11);
        b(79, 14, 18, 2);
        b(86, 13, 4, 6);
        b(77, 18, 22, 3);
      });
      function layer(color, offset, size) {
        const stamp = surface(100, 21, () => {
          put(mask, 0, 0);
          c.globalCompositeOperation = 'source-in';
          box(0, 0, 100, 21, color);
        });
        for (let j = -size; j <= size; j++)
          for (let i = -size; i <= size; i++)
            if (A(i) + A(j) < size * 2 || !size) put(stamp, 16 + i, 3 + j + offset);
      }
      for (let i = 0; i < 2; i++) {
        local(i ? 132 : 0, 0);
        if (i) c.scale(-1, 1);
        poly(ink, 0, 9, 16, 9, 19, 22, 9, 22, 6, 19, 9, 19, 3, 14, 6, 14);
        poly(honey, 3, 10, 15, 10, 15, 14, 7, 14);
        box(4, 10, 10, 1, paper);
        poly(orange, 7, 15, 16, 15, 16, 18, 10, 18);
        box(8, 15, 7, 1, lemon);
        box(11, 19, 5, 2, honey);
        spark(9, 4, 3, lemon);
        end();
      }
      layer('#271f39', 4, 2);
      layer('#1b2d48', 0, 2);
      layer('#1b2d48', 2, 2);
      layer('#743533', 3, 1);
      layer('#1b263f', 1, 1);
      const face = surface(100, 21, () => {
        put(mask, 0, 0);
        c.globalCompositeOperation = 'source-in';
        box(0, 0, 100, 21, paper);
        c.globalCompositeOperation = 'source-atop';
        for (const [y, col] of [
          [1, '#fffdee'],
          [7, '#fff4cd'],
          [10, '#ffe799'],
          [11, '#ffd04b'],
          [15, '#ffb432'],
          [19, '#ff9026'],
        ])
          box(0, y, 100, 21 - y, col);
        c.globalCompositeOperation = 'destination-out';
        put(mask, 0, -1);
      });
      const front = surface(100, 21, () => {
        put(mask, 0, 0);
        c.globalCompositeOperation = 'source-in';
        box(0, 0, 100, 21, '#fffff6');
        c.globalCompositeOperation = 'source-atop';
        for (const [y, col] of [
          [5, '#fff5d4'],
          [10, '#ffed9b'],
          [11, '#ffd856'],
          [14, '#ffbf39'],
          [18, '#ffa432'],
        ])
          box(0, y, 100, 21 - y, col);
        c.globalCompositeOperation = 'source-atop';
        put(face, 0, 0);
        c.globalCompositeOperation = 'source-atop';
        c.globalAlpha = 0.34;
        c.fillStyle = '#a42b13';
        c.fillRect(0, 20, 100, 1);
      });
      put(front, 16, 3);
      spark(111, 4, 4, paper);
      spark(24, 21, 3, paper);
      const font = {
        M: '10111/11111/10101/10101/10101',
        O: '0110/1001/1001/1001/0110',
        B: '1110/1001/1110/1001/1110',
        I: '111/010/010/010/111',
        L: '1000/1000/1000/1000/1111',
        E: '1111/1000/1110/1000/1111',
        F: '1111/1000/1110/1000/1000',
        R: '1110/1001/1110/1010/1001',
        T: '11111/00100/00100/00100/00100',
        S: '0111/1000/0110/0001/1110',
        ' ': '00',
      };
      const str = 'MOBILE FORTRESS',
        width = [...str].reduce((a, k) => a + font[k].indexOf('/') + 2, 0) + 4;
      bevel(63 - width / 2, 26, width + 6, 9, 2, ink);
      box(15, 29, 9, 1, ink);
      box(108, 29, 9, 1, ink);
      let x = R(65 - width / 2) + 3;
      for (const k of str) {
        let rows = font[k].split('/');
        pixels(x, 28, rows, { 1: paper });
        x += rows[0].length + 2;
      }
      for (const i of [16, 116]) spark(i, 30, 3, honey);
    });
  }
  // Layered sky and terrain. Tileable long strips are cached at native pixel resolution.
  const palettes = [
    [
      '#378adb',
      '#56bded',
      '#91e3ff',
      '#ffe6af',
      '#abd5f2',
      '#83c4dd',
      '#68adc9',
      '#4c9caa',
      '#387e83',
      '#66ba67',
      '#add854',
      '#ffee96',
      '#fffdf1',
      '#d6edff',
    ],
    [
      '#7954bd',
      '#ed83b0',
      '#ffb87a',
      '#fff3a4',
      '#ffcfaf',
      '#e99999',
      '#bc7e99',
      '#955775',
      '#623e6b',
      '#ca6a5b',
      '#ffa840',
      '#ffe974',
      '#fff3c6',
      '#ffc89f',
    ],
    [
      '#635dce',
      '#83a8fc',
      '#ffbfeb',
      '#fff8d0',
      '#ffc6de',
      '#ec99c9',
      '#b08cca',
      '#8163ac',
      '#4a527f',
      '#65a2a7',
      '#ff9fce',
      '#fff1c2',
      '#fff8f2',
      '#fde4fa',
    ],
    [
      '#cf5b54',
      '#ffa061',
      '#ffdb91',
      '#fff0b8',
      '#ffc78c',
      '#d48b75',
      '#b26465',
      '#904051',
      '#733d4c',
      '#bd653a',
      '#eeb341',
      '#fff6ac',
      '#fffbea',
      '#ffd793',
    ],
    [
      '#3481b8',
      '#45bed1',
      '#8ff4e3',
      '#fffde3',
      '#a1ecec',
      '#7acdcb',
      '#6596ba',
      '#49728e',
      '#33506f',
      '#5293b5',
      '#91cddc',
      '#f9ffd8',
      '#fffdec',
      '#ccf4fa',
    ],
    [
      '#172156',
      '#414199',
      '#9867b1',
      '#ffaaa9',
      '#9b89d3',
      '#7160b6',
      '#504c96',
      '#33447b',
      '#222b61',
      '#437a9c',
      '#64c9bb',
      '#d0fff8',
      '#b0bfe8',
      '#907fca',
    ],
  ];
  function clouds(seed, p) {
    const rng = rand(seed);
    const clumps = [];
    for (let j = 0; j < 7; j++) {
      const x = j * 118 + I(rng() * 45),
        y = 40 + I(rng() * 59),
        r = I(rng() * 22) + 14;
      for (let i = 0; i < 36; i++) {
        const l = rng() * 2 - 1;
        clumps.push([x + l * r * 2.7, y - (1 - A(l)) * r * rng(), (rng() * 0.65 + 0.38) * r * (1 - A(l) * 0.55)]);
      }
    }
    for (const [dx, dy, k, col] of [
      [2, 4, 1.05, p[4]],
      [0, 0, 1, p[13]],
      [-2, -2, 0.88, p[12]],
    ]) {
      for (const [x, y, r] of clumps) {
        oval(x + dx, y + dy, r * k * 1.18, r * k * 0.86, col);
        if (r > 9) box(x - r * 2, y + dy + r * 0.3, r * 4, r * 0.27, col);
      }
    }
    for (let i = 0; i < clumps.length; i += 5) {
      const [x, y, r] = clumps[i];
      oval(x + 2, y + r * 0.61, r * 0.87, r * 0.26, p[13] + 'b8');
      box(x - r, y + r * 0.84, r * 2.7, 2, p[13] + 'b8');
    }
    for (let j = 0; j < 155; j++) {
      const x = rng() * 820,
        y = rng() * 110;
      box(x, y, rng() * 20 + 3, 1, p[12] + 'b0');
    }
  }
  function ridge(seed, p, layer) {
    const rng = rand(seed);
    let top = 40;
    for (let x = 0; x < 900; x += 2) {
      const h = 15 + 10 * S(x / 61 + seed) + 6 * S(x / 23) + 4 * S(x / 7) + 15 * A(S(x / 115 + layer));
      top = top * 0.69 + 0.31 * (h + rng() * 5);
      const y = I(62 - top);
      box(x, y, 2, 91, p[layer]);
      box(x, y, 2, 2, p[layer - 1]);
      if (layer < 8 && rng() < 0.22) box(x, y + 2, 2, rng() * 7, p[layer - 1]);
      if (layer === 8 && rng() < 0.65) {
        const n = I(rng() * 10) + 5;
        box(x, y - n, 2, n + 3, p[8]);
        poly(p[8], x - n * 0.35, y, x, y - n - 3, x + 1, y - n - 3, x + 1 + n * 0.35, y);
      }
    }
  }
  function island(size, id, p) {
    const rng = rand(id * 517 + size);
    for (let i = 0; i < size; i++) {
      const dep = 0.5 - A(i / size - 0.5),
        d = dep * size * 0.84 + rng() * 4 + 3 * S(I(i / 4));
      box(i, 31, 1, d + 3, p[7]);
      box(i, 31, 1, d * 0.58, p[6]);
      box(i, 31, 1, d * 0.3, p[8]);
      box(i, 29 - rng() * 2, 1, 4 + rng() * 3, p[9]);
      box(i, 29 - rng() * 2, 1, 2, p[10]);
      if (rng() < 0.07) box(i, 32, 1, d + 4 + rng() * 7, p[9]);
    }
    for (let i = 0; i < size / 4; i++) {
      let x = rng() * size;
      oval(x, 27, 3, rng() * 4 + 1, p[8]);
      oval(x, 26, 3, 2, p[9]);
    }
    for (let i = 0; i < 4; i++) {
      let x = I(rng() * size * 0.7 + size * 0.1),
        h = rng() * 11 + 7;
      box(x, 27 - h, 2, h, p[7]);
      oval(x, 27 - h, 4, 5, p[8]);
      oval(x + 1, 25 - h, 4, 4, p[9]);
      oval(x, 23 - h, 3, 2, p[10]);
    }
    if (size > 36) {
      const x = I(size * 0.6);
      box(x - 6, 12, 12, 17, paper);
      box(x - 6, 12, 5, 17, p[5]);
      for (let j = 0; j < 8; j++) box(x - j, 5 + j, j * 2 + 1, 1, '#ce5464');
      box(x + 1, 17, 2, 4, p[8]);
      box(x - 2, 23, 4, 6, p[7]);
      box(9, 32, 4, 47, '#bdfaffac');
      box(11, 32, 1, 46, '#f4ffffcc');
    }
  }
  function mill(x, y, t, s) {
    local(x, y, s);
    for (let i = 0; i < 4; i++) {
      const angle = t * 0.43 + (i * PI) / 2;
      line(0, 0, 15 * C(angle), 15 * S(angle), navy);
      line(4 * C(angle), 4 * S(angle), 14 * C(angle), 14 * S(angle), paper, 2);
    }
    box(-1, -1, 3, 3, brown);
    end();
  }
  function roadside(p, area) {
    const rng = rand(973);
    const tree = (x, y, h) => {
      const leaf = area === 2 ? '#d575ab' : area === 4 ? '#d4573c' : p[9];
      const rim = area === 2 ? '#ffb8ce' : area === 4 ? '#ffa348' : p[10];
      box(x - 2, y - h, 5, h, p[8]);
      box(x + 1, y - h, 1, h, p[7]);
      line(x, y - h * 0.5, x - 6, y - h * 0.78, p[8], 2);
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4,
          r = h * 0.28 + rng() * 3,
          dx = x + C(a) * h * 0.32,
          dy = y - h + S(a) * h * 0.19;
        oval(dx, dy, r, r, p[8]);
        oval(dx + 1, dy - 2, r - 1, r - 2, leaf);
        oval(dx + 2, dy - r + 2, r * 0.67, r * 0.38, rim);
        for (let j = 0; j < 6; j++) box(dx + rng() * r * 1.5 - r * 0.75, dy + rng() * r - 4, 2, 1, p[8] + '94');
      }
    };
    for (const x of [20, 49, 365, 432, 674, 699, 801]) tree(x, 64, 15 + I(rng() * 21));
    for (const x of [81, 113, 468, 710]) {
      const y = 51 + I(rng() * 5);
      box(x, y - 7, 18, 17, p[7]);
      box(x + 8, y - 7, 10, 17, p[12]);
      box(x + 11, y - 2, 3, 10, p[7]);
      box(x + 14, y - 18, 2, 10, p[8]);
      poly(p[8], x - 4, y - 5, x + 2, y - 15, x + 16, y - 15, x + 22, y - 5);
      poly(area === 5 ? p[7] : '#c06a60', x - 3, y - 6, x + 3, y - 15, x + 16, y - 15, x + 21, y - 6);
      box(x + 3, y - 15, 13, 2, area === 5 ? p[10] : '#f7a161');
      box(x + 1, y - 2, 4, 4, p[11]);
    }
    for (let j = 0; j < 40; j++) {
      let x = rng() * 840,
        y = 64 + rng() * 3;
      oval(x, y, 11, 5, p[8]);
      oval(x + 1, y - 2, 9, 4, p[9]);
      oval(x + 3, y - 4, 5, 2, p[10]);
    }
  }
  function meadow(p, seed) {
    const rng = rand(seed);
    box(0, 0, 840, 110, p[9]);
    for (let i = 0; i < 4600; i++) {
      let x = rng() * 840,
        y = rng() * 98;
      box(x, y, 1 + rng() * 9, 1 + rng() * 2, rng() < 0.5 ? p[10] : p[8] + '60');
      if (i % 15 === 0) box(x, y, 2, 2, rng() < 0.5 ? p[11] : paper);
    }
  }
  function verge(p) {
    const rng = rand(78);
    for (let i = 0; i < 1000; i++) {
      let x = rng() * 840,
        y = rng() * 28;
      oval(x, y + 9, 3 + rng() * 7, 2 + rng() * 6, y < 6 ? p[9] : p[8]);
      let col = y < 15 ? p[10] : p[9];
      line(x, y + 7, x - 2, y + 1, col, 2);
      box(x - 3, y, 2, 2, col);
      line(x, y + 8, x + 3, y + 2, col);
      if (i % 7 === 0) {
        let co = [paper, '#ffd652', '#ff97b2', '#ffb035'][I(rng() * 4)];
        box(x - 2, y, 5, 2, co);
        box(x - 1, y - 1, 2, 4, co);
        box(x, y, 1, 1, orange);
      }
    }
  }
  function repeat(img, off, y) {
    for (let x = R(-mod(off, img.width)); x < W; x += img.width) put(img, x, y);
  }
  function landscape(H, Y, scroll, t, area, menu) {
    const p = palettes[area],
      horizon = Y - (menu ? 12 : 73);
    if (cache.size > 780) for (const key of cache.keys()) if (key.startsWith('text:')) cache.delete(key);
    put(
      cached('sky' + area + '-' + H + '-' + menu + '-' + W, W, H, () => {
        const grad = c.createLinearGradient(0, 0, 0, horizon);
        p.slice(0, 4).forEach((v, i) => grad.addColorStop(i / 3, v));
        box(0, 0, W, H, grad);
        const rng = rand(147);
        for (let j = 0; j < 160; j++) {
          let x = rng() * W,
            y = rng() * horizon;
          if (area === 5 || j % 4 === 0) box(x, y, 1, 1, '#fffbd5a9');
        }
        glow(W * 0.8, horizon * 0.48, 86, '#fffdd4', 0.56);
        oval(W * 0.8, horizon * 0.48, 21, 21, '#fffedc');
      }),
      0,
      0
    );
    if (H > 500) {
      const big = cached('bigcloud' + area, 820, 145, () => clouds(57, p));
      put(big, -380 + S(t * 0.05) * 50, horizon * 0.16, 2);
      repeat(big, scroll * 0.08 + t * 3, horizon * 0.67);
    }
    repeat(
      cached('cloud' + area, 820, 145, () => clouds(23, p)),
      scroll * 0.06 + t * 1.5,
      horizon * 0.36
    );
    for (let i = 0; i < 3; i++) {
      let size = [54, 28, 43][i],
        x = mod([0.13, 0.69, 0.91][i] * W - scroll * 0.065 + 80, W + 135) - 80;
      let y = I(horizon * [0.33, 0.29, 0.17][i] + S(t + i * 3) * 2 - 15);
      put(
        cached('isle' + size + area, 80, 83, () => island(size, i + 1, p)),
        x,
        y
      );
      if (size > 36) mill(x + size * 0.6, y + 15, t + i, 1);
    }
    for (let i = 0; i < 4; i++) {
      const x = mod(34 + i * 13 + scroll * 0.16 + t * 6, W + 10),
        y = R(horizon * 0.25 + S(t + i) * 3 + (i % 2) * 6);
      const dy = R(S(t * 5 + i) * 2);
      line(x - 3, y - dy, x, y, navy);
      line(x, y, x + 3, y - dy, navy);
    }
    for (let i = 0; i < 4; i++) {
      const img = cached('ridge' + i + area, 900, 100, () => ridge(i * 7 + 3, p, i + 5));
      repeat(img, scroll * [0.12, 0.21, 0.36, 0.48][i], horizon - 89 + i * 13);
    }
    const start = Y - (menu ? 13 : 94);
    repeat(
      cached('roadside' + area, 840, 72, () => roadside(p, area)),
      scroll * 0.58,
      start - 74
    );
    repeat(
      cached('green' + area, 840, 110, () => meadow(p, 66)),
      scroll * 0.76,
      start - 12
    );
    const roadH = menu ? 28 : 112;
    repeat(
      cached('path' + roadH + area, 860, roadH + 6, () => {
        const rng = rand(88),
          base = area === 5 ? '#927697' : '#efb263';
        for (let i = 0; i < 860; i += 3) {
          box(i, 1 + rng() * 4, 3, roadH, base);
          box(i, 1 + rng() * 4, 3, 3, '#fcd47d');
        }
        for (let j = 0; j < roadH * 12; j++) {
          const x = rng() * 860,
            y = rng() * roadH + 4;
          box(x, y, rng() * 12, 1 + rng(), rng() < 0.5 ? '#ffedaa7a' : '#98413432');
        }
      }),
      scroll,
      start
    );
    const front = Y + 10;
    box(0, front + 11, W, H, p[8]);
    repeat(
      cached('verge' + area, 840, 50, () => verge(p)),
      scroll * 1.17,
      front - 4
    );
    const shade = c.createLinearGradient(0, front + 4, 0, H);
    shade.addColorStop(0, '#13274200');
    shade.addColorStop(0.7, '#142a44d9');
    shade.addColorStop(1, '#111c35f2');
    box(0, front + 4, W, H, shade);
    if (area === 2 || area === 4 || area === 5) {
      const petal = [paper, paper, '#ff9eca', paper, '#ffb35c', sky][area];
      for (let i = 0; i < 34; i++) {
        const x = mod(247 * i - t * 17 - scroll * 0.74, W),
          y = mod(i * 13 + t * 9 + S(t + i) * 5, Y - 75) + 42;
        box(x, y, 3, 1, petal);
        box(x + 1 + S(t * 2 + i), y + 1, 2, 1, p[12]);
      }
    }
    for (let j = 0; j < 35; j++) {
      let x = mod(83 * j - scroll * (0.5 + (j % 7) * 0.15) - t * 10, W),
        y = mod(113 * j + t * 5, front + 25);
      if (j % 6 === 0) spark(x, y, 2 + R(S(t * 3 + j)), paper);
      else box(x, y, 2, 1, j % 2 === 0 ? '#fffaa4' : '#fffdee');
    }
  }
  // Mio, the captain. Every expression shares the same hand-drawn hair and goggles.
  function captain(mood = 0) {
    return cached('mio' + mood, 68, 68, () => {
      const skin = '#ffdbb7',
        shade = '#ee927e',
        hair = '#29c8ce',
        light = '#8affee',
        dark = '#1d749b',
        deep = '#234975';
      // hair silhouette, side locks, jacket
      poly(
        ink,
        12,
        22,
        4,
        19,
        0,
        21,
        3,
        22,
        0,
        28,
        9,
        33,
        2,
        50,
        10,
        49,
        5,
        55,
        19,
        54,
        26,
        59,
        47,
        58,
        60,
        55,
        65,
        57,
        62,
        47,
        67,
        49,
        62,
        30,
        53,
        16
      );
      poly(
        dark,
        15,
        24,
        4,
        21,
        7,
        25,
        1,
        27,
        10,
        28,
        16,
        35,
        6,
        47,
        13,
        45,
        10,
        52,
        24,
        46,
        50,
        29,
        60,
        31,
        65,
        46,
        59,
        43,
        62,
        54,
        43,
        51
      );
      oval(35, 29, 26, 25, ink);
      oval(35, 28, 24, 23, dark);
      oval(36, 26, 23, 21, hair);
      bevel(10, 54, 50, 24, 10, ink);
      bevel(13, 56, 44, 23, 9, paper);
      box(24, 57, 23, 14, navy);
      box(20, 62, 4, 6, orange);
      box(48, 61, 5, 8, honey);
      poly(ink, 34, 55, 15, 50, 4, 52, 9, 55, 1, 58, 15, 60, 23, 62, 35, 65, 51, 61, 54, 54);
      poly(red, 30, 56, 15, 52, 8, 53, 13, 55, 6, 57, 16, 57, 28, 61, 42, 62, 51, 58, 49, 54);
      poly('#ff8252', 20, 54, 26, 59, 38, 61, 47, 59, 36, 59);
      // face
      oval(37, 38, 20, 18, ink);
      oval(37, 38, 19, 16, shade);
      oval(38, 39, 18, 15, skin);
      oval(39, 43, 15, 10, '#ffe7c7');
      oval(18, 42, 4, 5, ink);
      oval(18, 42, 3, 3, shade);
      for (const x of [29, 48]) {
        const left = x < 35;
        box(x - 4, 43, 7, 2, '#ffab9a');
        box(x - 2, 42, 5, 1, '#ffb59c');
        box(x - 3, 44, 1, 1, shade);
        box(x, 43, 1, 1, shade);
        if (mood === 4 || mood === 5) {
          const direction = left ? 1 : -1;
          const outer = x - direction;
          const inner = x + 6 * direction;
          line(outer, 33, inner, 37, ink, 2);
          line(inner, 37, outer, 41, ink, 2);
        } else if (mood === 1 || (mood === 2 && left)) {
          box(x - 4, 37, 9, 2, ink);
          box(x - 2, 36, 5, 2, ink);
          box(x - 6, 39, 3, 2, ink);
          box(x + 4, 39, 2, 1, ink);
        } else {
          oval(x, 37, 5, 5, '#fffdef');
          bevel(x - 4, 32, 8, 11, 2, ink);
          box(x - 3, 36, 6, 4, dark);
          box(x - 3, 38, 6, 2, cyan);
          box(x - 2, 40, 4, 2, light);
          box(x - 1, 34, 3, 5, deep);
          box(x - 3, 34, 3, 3, 'white');
          box(x + 2, 38, 2, 2, 'white');
          box(x - 5, 32, 10, 2, ink);
          box(x - 3, 31, 7, 1, ink);
          box(left ? x - 6 : x + 5, 31, 2, 2, ink);
        }
      }
      if (mood === 5) {
        box(36, 46, 6, 2, wine);
        box(34, 48, 3, 1, wine);
        box(41, 48, 3, 1, wine);
        box(37, 49, 4, 1, '#ffb0a3');
      } else if (mood === 3) {
        box(36, 47, 6, 1, brown);
        box(56, 34, 1, 5, paper);
      } else if (mood === 4) {
        bevel(33, 46, 11, 5, 2, wine);
        box(35, 46, 7, 2, paper);
        line(58, 29, 66, 24, red, 2);
        line(59, 32, 66, 33, honey, 2);
      } else {
        bevel(35, 46, 8, mood === 2 ? 6 : 5, 1, wine);
        box(36, 48, 6, 2, '#ff8580');
        box(37, 50, 4, 1, '#ffb29b');
        box(36, 46, 6, 1, 'white');
      }
      // bangs
      poly(
        deep,
        13,
        21,
        20,
        16,
        55,
        16,
        60,
        36,
        51,
        29,
        47,
        26,
        48,
        31,
        41,
        29,
        38,
        25,
        31,
        32,
        31,
        27,
        23,
        35,
        20,
        48,
        15,
        45
      );
      poly(
        hair,
        13,
        21,
        19,
        16,
        54,
        16,
        59,
        33,
        51,
        26,
        46,
        23,
        46,
        28,
        42,
        27,
        39,
        21,
        34,
        28,
        34,
        23,
        22,
        32,
        20,
        40,
        17,
        35
      );
      poly(light, 16, 25, 20, 20, 32, 19, 25, 24, 25, 22);
      box(37, 21, 4, 2, light);
      line(18, 28, 22, 25, light, 2);
      box(51, 21, 4, 2, light);
      poly(ink, 15, 35, 22, 33, 21, 47, 24, 54, 17, 50, 14, 43);
      poly(hair, 16, 33, 21, 33, 19, 44, 21, 51, 17, 46);
      bevel(8, 30, 9, 16, 3, ink);
      bevel(9, 31, 6, 13, 2, orange);
      box(10, 32, 3, 8, honey);
      line(13, 32, 19, 14, ink, 3);
      line(53, 12, 59, 29, ink, 3);
      line(27, 12, 46, 9, ink, 5);
      line(27, 13, 46, 10, honey, 2);
      for (const [x, y] of [
        [23, 14],
        [47, 11],
      ]) {
        oval(x, y, 11, 10, ink);
        oval(x, y, 9, 8, orange);
        oval(x, y - 1, 9, 7, honey);
        oval(x, y, 7, 6, brown);
        oval(x, y, 6, 5, deep);
        oval(x, y + 1, 5, 4, blue);
        line(x - 5, y + 1, x - 1, y - 3, paper, 2);
        line(x - 1, y + 2, x + 3, y - 2, sky);
        box(x + 1, y + 4, 3, 1, cyan);
        line(x - 3, y - 7, x + 3, y - 7, paper);
      }
      spark(54, 6, 4, paper);
      if (mood === 1) {
        spark(8, 18, 4, lemon);
        spark(61, 26, 5, lemon);
      }
      if (mood === 2) spark(10, 19, 6, lemon);
    });
  }
  const beastColors = {
    lamb: ['#fff4dc', '#ce92bf', '#fffdf5'],
    mail: ['#ffae69', '#ad4c57', '#fff0bb'],
    sprout: ['#9ce769', '#2a9974', '#ebff9a'],
    fox: ['#ff9353', '#df4853', '#fffcca'],
    ghost: ['#eeefff', '#687ac2', '#ffffff'],
    snail: ['#8cc1ff', '#4f69bd', '#d7feff'],
    bee: ['#ffcf4e', '#dd7129', '#fff7b0'],
    cub: ['#d69267', '#984b42', '#ffe5aa'],
    jelly: ['#f6a4ed', '#a85fd0', '#ffe3fb'],
    wyrm: ['#4fe6b6', '#30839d', '#e6ffda'],
    specter: ['#ab84eb', '#7a42a7', '#fff0fd'],
    titan: ['#ffd36a', '#c86031', '#fff5bc'],
    dragon: ['#7cdfeb', '#406bc7', '#fff3ac'],
    blob: ['#48d9ed', '#3095d5', '#a2ffff'],
    bun: ['#ffbfdd', '#dd6397', '#fff0e6'],
    wing: ['#c49aff', '#745ed0', '#ffe1fb'],
    cap: ['#ff6b70', '#c83d61', '#ffc792'],
    crown: ['#6fe77e', '#3598a2', '#efffa1'],
    queen: ['#ffe2ed', '#f17cad', '#fffef0'],
    monarch: ['#ffa647', '#ec455d', '#fff6ae'],
  };
  function critter(kind, pose, hurt = false) {
    return cached('beast' + kind + pose + hurt, 46, 50, () => {
      const [base, shadow, hi] = beastColors[kind],
        boss = F.enemies[kind][5] > 1.5;
      local(23, 49);
      if (kind === 'lamb') {
        for (let j = 0; j < 9; j++) {
          const x = 10 * C((j * PI * 2) / 9),
            y = -12 + 9 * S((j * PI * 2) / 9);
          oval(x, y, 5, 5, ink);
          oval(x, y, 4, 4, shadow);
          oval(x, y - 1, 4, 3, hi);
        }
        for (const x of [-13, 13]) {
          oval(x, -17, 4, 5, ink);
          oval(x, -17, 3, 4, honey);
          oval(x, -16, 2, 2, brown);
          box(x, -17, 2, 2, paper);
        }
      }
      if (kind === 'mail') {
        for (const x of [-8, 8]) {
          oval(x, -20, 5, 5, ink);
          oval(x, -20, 4, 4, base);
          oval(x, -20, 3, 3, shadow);
        }
        const h = pose ? 3 : 0;
        for (let i = 0; i < 4; i++) {
          oval(10 + 3 * i, -6 - i * 2 - h, 4, 5, ink);
          oval(10 + 3 * i, -6 - i * 2 - h, 3, 4, i % 2 ? shadow : hi);
        }
      }
      if (['fox', 'cub', 'titan', 'wyrm', 'dragon'].includes(kind)) {
        for (const side of [-1, 1]) {
          const x = side * 7;
          if (['cub', 'titan'].includes(kind)) {
            oval(x, -19, 5, 5, ink);
            oval(x, -19, 4, 4, base);
            oval(x, -19, 2, 2, shadow);
          } else {
            poly(ink, x - 5, -17, x + side * 4, -28, x + 5, -17);
            poly(base, x - 3, -16, x + side * 3, -25, x + 3, -16);
            if (kind === 'fox') poly(hi, x - 2, -17, x + side * 2, -22, x + 2, -17);
          }
        }
        if (kind === 'fox') {
          poly(ink, 7, -6, 14, -10, 19, -20, 22, -10, 19, -3, 7, -1);
          poly(base, 8, -5, 15, -9, 19, -17, 20, -10, 18, -4, 8, -2);
          box(17, -12, 3, 4, paper);
        }
        if (kind === 'wyrm' || kind === 'dragon') {
          poly(ink, 7, -4, 12, -17, 21, -21, 19, -15, 23, -9, 17, -10, 15, -5);
          poly(shadow, 9, -5, 13, -16, 19, -19, 17, -14, 21, -10, 16, -12, 14, -7);
          line(13, -14, 18, -17, hi);
        }
      }
      if (kind === 'snail') {
        oval(9, -12, 11, 11, ink);
        oval(9, -12, 10, 10, shadow);
        oval(9, -13, 8, 8, base);
        oval(10, -13, 6, 6, ink);
        oval(10, -13, 5, 5, hi);
        oval(10, -13, 3, 3, shadow);
        for (const x of [-7, 1]) {
          line(x, -18, x - 3, -25, ink, 2);
          oval(x - 3, -25, 2, 2, ink);
          box(x - 4, -26, 2, 2, honey);
        }
      }
      if (kind === 'bee') {
        oval(10, -16, 6, 9, ink);
        oval(10, -16, 5, 8, base);
        for (let j = 0; j < 3; j++) box(8, -21 + j * 5, 8, 2, ink);
        for (const x of [-4, 7]) {
          oval(x, pose ? -21 : -17, 5, 7, ink);
          oval(x, pose ? -21 : -17, 4, 6, sky);
          box(x - 2, pose ? -26 : -22, 3, 4, paper);
        }
      }
      if (['ghost', 'specter', 'jelly'].includes(kind)) {
        for (let i = 0; i < 4; i++) {
          const x = -10 + i * 6;
          line(x, -7, x + (pose ? 2 : -2), 1, ink, 4);
          line(x + 1, -7, x + (pose ? 3 : -1), 1, base, 2);
        }
      }
      const rabbit = kind === 'bun' || kind === 'queen',
        cap = kind === 'cap' || kind === 'monarch',
        bat = kind === 'wing';
      if (rabbit) {
        for (let j = 0; j < 2; j++) {
          local(j ? 5 : -4, -18);
          const dx = pose ? (j ? 8 : 0) : j ? 5 : -4;
          line(-2, 0, dx - 2, -10, ink, 6);
          oval(dx, -9, 3, 4, ink);
          line(-1, 0, dx - 1, -10, hi, 4);
          line(0, 0, dx, -9, base, 2);
          line(0, -1, dx, -7, shadow);
          end();
        }
        oval(11, -8, 4, 4, ink);
        oval(11, -8, 3, 3, hi);
      }
      if (bat)
        for (let j = 0; j < 2; j++) {
          c.save();
          if (j) c.scale(-1, 1);
          c.translate(8, -11);
          if (pose) c.scale(1, -1);
          poly(ink, 0, 1, 4, -6, 12, -10, 10, -6, 14, 1, 8, 0, 5, 4, 0, 2);
          poly(shadow, 1, 0, 6, -6, 10, -7, 9, -5, 12, -1, 7, -2, 5, 2, 1, 1);
          end();
        }
      for (let j = 0; j < 2; j++) {
        const x = (j ? 6 : -6) + (pose ? 1 : -1);
        oval(x, -2, 4, 2, ink);
        oval(x, -2, 3, 1, cap ? brown : shadow);
      }
      let w = pose ? 10 : 11,
        h = pose ? 10 : 9;
      oval(0, -h - 2, w + 1, h + 1, ink);
      oval(0, -h - 2, w, h, cap ? '#ffbf7e' : shadow);
      oval(0, -h - 4, w - 1, h - 2, cap ? paper : base);
      if (!rabbit && !cap && !bat) {
        oval(0, -h * 2 - 1, 5, 4, ink);
        oval(0, -h * 2, 5, 4, base);
        oval(-2, -h * 2, 3, 1, hi);
        box(-8, -h - 6, 3, 2, hi);
        box(6, -h - 5, 2, 1, hi);
      }
      if (bat)
        for (let x of [-7, 6]) {
          poly(ink, x - 3, -16, x - 3, -24, x + 4, -18, x + 4, -15);
          poly(base, x - 2, -14, x - 2, -22, x + 3, -17, x + 3, -13);
        }
      if (rabbit) {
        oval(-2, -h, 8, 6, hi);
        bevel(6, -h - 9, 5, 6, 1, wine);
        bevel(7, -h - 8, 3, 4, 1, red);
        box(6, -h - 7, 2, 2, lemon);
      }
      if (cap) {
        oval(0, -19, 14, 8, ink);
        oval(0, -19, 13, 7, shadow);
        oval(-1, -20, 12, 6, base);
        box(-10, -16, 20, 1, shadow);
        oval(-5, -23, 3, 2, hi);
        oval(6, -20, 3, 3, paper);
        box(-12, -20, 2, 2, paper);
        line(1, -27, 5, -30, ink, 2);
        box(4, -30, 5, 3, '#65c458');
        box(-5, -30, 5, 3, '#b5ea5d');
      }
      if (kind === 'lamb') {
        oval(0, -10, 9, 7, '#ffd6b5');
        for (const x of [-7, 0, 7]) {
          oval(x, -20 - A(x ? 0 : 3), 4, 4, hi);
          box(x - 2, -22, 2, 1, paper);
        }
        for (const x of [10, 15]) {
          const y = -27 + (pose ? 3 : 0) - (x - 10) * 2;
          oval(x, y, 3, 3, blue);
          oval(x, y, 2, 2, sky);
          box(x - 1, y - 2, 2, 2, paper);
        }
      }
      if (kind === 'mail') {
        oval(-1, -9, 9, 6, hi);
        for (const x of [-6, 4]) oval(x, -12, 4, 4, shadow);
        bevel(-10, -24, 18, 6, 2, ink);
        bevel(-9, -23, 16, 4, 1, blue);
        box(-13, -19, 18, 2, ink);
        spark(0, -22, 3, lemon);
        bevel(7, -9, 11, 8, 1, ink);
        box(8, -8, 9, 6, paper);
        line(8, -8, 12, -5, brown);
        line(12, -5, 16, -8, brown);
        box(11, -6, 3, 2, red);
      }
      for (const x of [-6, 3]) {
        if (hurt) {
          line(x - 1, -12, x + 1, -10, ink);
          line(x - 1, -8, x + 1, -10, ink);
        } else {
          bevel(x - 1, -h - 3, 4, 6, 1, ink);
          box(x, -h - 2, 2, 2, 'white');
          box(x, -h + 1, 1, 1, shadow);
        }
        box(x + (x < 0 ? -2 : 1), -h + 2, 3, 2, '#ff8d97');
      }
      if (hurt) box(-2, -8, 3, 3, ink);
      else {
        box(-3, -h + 1, 2, 1, ink);
        box(-1, -h, 1, 1, ink);
        box(0, -h + 1, 2, 1, ink);
        if (bat) box(-2, -h + 2, 1, 2, paper);
      }
      if (kind === 'sprout') {
        line(-2, -18, -1, -26, ink, 2);
        oval(-5, -24, 5, 2, '#268950');
        oval(4, -22, 5, 2, '#6eb549');
        for (let j = 0; j < 5; j++) oval(C(j * 1.256) * 4, -27 + S(j * 1.256) * 4, 3, 3, '#ff829d');
        oval(0, -27, 3, 3, lemon);
      }
      if (kind === 'fox' || kind === 'cub' || kind === 'titan') {
        oval(-2, -6, 4, 2, hi);
        box(-3, -8, 3, 2, ink);
        box(-2, -6, 1, 1, brown);
      }
      if (kind === 'snail') box(-8, -16, 8, 2, hi);
      if (kind === 'jelly') {
        bevel(-13, -18, 26, 5, 2, shadow);
        box(-11, -18, 22, 2, hi);
        box(-7, -22, 3, 2, hi);
      }
      if (kind === 'ghost' || kind === 'specter') {
        poly(ink, -6, -21, 0, -15, 6, -21);
        poly(paper, -5, -21, 0, -17, 5, -21);
        box(-1, -21, 3, 2, red);
      }
      if (kind === 'wyrm' || kind === 'dragon') {
        box(-2, -17, 4, 4, honey);
        box(-1, -17, 2, 3, paper);
        box(-6, -7, 2, 2, paper);
        box(1, -7, 2, 2, paper);
      }
      if (boss) {
        const y = cap ? -30 : -23;
        poly(ink, -7, y - 9, -3, y - 6, 0, y - 10, 3, y - 6, 7, y - 9, 6, y, -6, y);
        poly(honey, -6, y - 7, -2, y - 4, 0, y - 8, 3, y - 4, 6, y - 7, 5, y - 1, -5, y - 1);
        box(-5, y - 2, 10, 1, orange);
        box(-1, y - 5, 3, 3, red);
        box(0, y - 5, 1, 1, paper);
      }
      end();
    });
  }
  function monster(kind, x, y, t, s, hit = false, frozen = false) {
    s = R(s);
    const lev = kind === 'wing',
      phase = t * (kind === 'bun' ? 7 : 5);
    const hop = frozen ? 0 : lev ? 5 * S(phase) : A(S(phase * 0.65)) * (kind === 'bun' ? 12 : 4);
    oval(x, y + (lev ? 26 : 0), 11 * s, 2 * s, '#71383859');
    const img = critter(kind, Math.cos(phase) > 0 ? 1 : 0, hit);
    put(img, x - 23 * s, y - (49 + hop) * s, s);
    if (frozen) {
      bevel(x - 12 * s, y - 20 * s, 24 * s, 20 * s, 4, '#90edffd0');
      spark(x + 7, y - 18, 5);
    }
    return y - (22 + hop) * s;
  }
  function gear(x, y, r, col, t) {
    for (let i = 0; i < 8; i++) {
      const a = t + (i * PI) / 4;
      box(x + C(a) * r - 1, y + S(a) * r - 1, 3, 3, col);
    }
    oval(x, y, r, r, col);
    oval(x, y, r * 0.47, r * 0.47, ink);
    box(x - 1, y - 1, 3, 3, steel);
  }
  function crystal(x, y, col, s = 1) {
    if (s < 1) {
      const small = s < 0.5;
      bevel(x - (small ? 2 : 4), y - (small ? 3 : 6), small ? 5 : 9, small ? 7 : 13, small ? 2 : 4, ink);
      bevel(x - (small ? 1 : 3), y - (small ? 2 : 5), small ? 3 : 7, small ? 5 : 11, small ? 1 : 3, col);
      box(x - 1, y - 1, 1, 2, paper);
      return;
    }
    local(x, y, s);
    poly(ink, 0, -11, 7, -4, 5, 4, 0, 10, -6, 4, -7, -4);
    poly(col, 0, -9, 6, -4, 4, 4, 0, 8, -5, 3, -6, -4);
    poly('#ffffffa8', 0, -9, 0, 0, -6, -4);
    poly('#36356980', 0, 0, 6, -4, 4, 4, 0, 8);
    line(-4, -4, -1, -7, paper);
    end();
  }
  function tube(x, y, w, h, col) {
    bevel(x - 1, y - 1, w + 2, h + 2, 2, ink);
    bevel(x, y, w, h, 1, slate);
    box(x + 1, y, w - 2, 2, silver);
    box(x + 1, y + h - 2, w - 2, 2, navy);
    box(x + 2, y + 3, w - 4, h - 6, col);
    box(x + 2, y + 3, 1, h - 7, paper);
  }
  function facility(kind, el, kick, frame, el2 = 1) {
    return cached('part' + kind + el + kick + frame + el2, 50, 44, () => {
      local(21, 39);
      const col = F.elements[el]?.[1] || honey;
      bevel(-15, -7, 31, 12, 3, ink);
      bevel(-13, -6, 27, 8, 2, slate);
      box(-11, 0, 22, 2, navy);
      box(-10, -5, 20, 1, silver);
      box(-9, 1, 3, 1, lemon);
      box(5, 1, 3, 1, lemon);
      if (!F.guns.includes(kind)) {
        if (kind === 'well') {
          tube(-11, -20, 22, 18, navy);
          tube(-13, -25, 11, 20, col);
          tube(3, -25, 11, 20, F.elements[el2][1]);
          crystal(0, -27 + frame, col);
          spark(-8 + frame * 12, -20, 3);
          box(-2, -16, 5, 9, ink);
          box(0, -15, 2, 5, lemon);
        }
        if (kind === 'press') {
          tube(-11, -29, 6, 13, brown);
          tube(-4, -25, 5, 9, orange);
          bevel(-14, -21, 28, 20, 3, ink);
          bevel(-12, -19, 24, 16, 2, orange);
          box(-10, -19, 20, 3, honey);
          box(-11, -16, 10, 12, honey);
          box(0, -14, 10, 10, brown);
          box(1, -13 + frame, 8, 6, ink);
          box(2, -10 + frame, 6, 2, orange);
          box(-9, -14, 6, 8, navy);
          for (let y = -13; y <= -7; y += 3) box(-9, y, 6, 1, ink);
          box(3, -17, 5, 2, paper);
          box(-9, -29, 3, 1, silver);
        }
        if (kind === 'salvage') {
          tube(-11, -15, 23, 12, orange);
          gear(-4, -17, 10, ink, frame * 0.35);
          gear(-4, -17, 8, honey, frame * 0.35);
          gear(6, -10, 6, ink, -frame * 0.4);
          gear(6, -10, 5, silver, -frame * 0.4);
          line(-9, -3, -4, -16, ink, 3);
          line(-8, -3, -3, -16, steel);
        }
        if (kind === 'medic') {
          tube(-12, -22, 24, 19, cyan);
          box(-4, -27, 9, 6, ink);
          box(-3, -26, 7, 4, silver);
          box(-8, -18, 16, 11, paper);
          box(-2, -17, 4, 9, red);
          box(-5, -14, 10, 3, red);
        }
        if (kind === 'boost') {
          tube(-10, -12, 20, 9, wine);
          tube(-4, -26, 8, 15, sky);
          for (let j = 0; j < 3; j++) {
            bevel(-10, -25 + j * 5, 20, 4, 1, ink);
            box(-9, -24 + j * 5, 18, 2, j === frame ? '#fff1b3' : '#ff83c0');
          }
          crystal(0, -30, '#ff8bca', 0.74);
        }
      } else {
        tube(-8, -12, 17, 9, navy);
        local(-kick, -frame);
        const body = F.parts[kind][3];
        if (kind === 'missile') {
          bevel(-14, -28, 30, 19, 3, ink);
          bevel(-12, -26, 26, 15, 2, body);
          for (let i = 0; i < 3; i++)
            for (let j = 0; j < 2; j++) {
              box(i * 8 - 10, j * 6 - 24, 6, 5, ink);
              box(i * 8 - 9, j * 6 - 23, 4, 3, col);
            }
          box(-9, -28, 18, 1, paper);
        } else {
          const big = kind === 'cannon',
            rail = kind === 'rail',
            fan = kind === 'fan',
            n = big ? 1 : fan ? 3 : 2;
          for (let j = 0; j < n; j++) {
            let y = -24 + (big ? 1 : j * 6) + (fan ? -2 : 0),
              w = rail ? 24 : fan ? 15 : big ? 21 : 18 - j * 3,
              h = big ? 9 : 5;
            tube(4, y, w, h, navy);
            bevel(w - 1, y - 2, 7, h + 4, 1, ink);
            box(w, y - 1, 3, h + 2, big ? honey : steel);
            box(w, y - 1, 3, 1, paper);
            box(w + 4, y + 1, 1, h - 2, col);
            if (rail) box(4, y + 2, w - 4, 2, col);
          }
          bevel(-14, -28, 26, 22, 5, ink);
          bevel(-12, -26, 22, 18, 4, body);
          box(-9, -26, 15, 2, paper);
          box(-11, -14, 19, 4, navy);
          box(-8, -10, 14, 2, slate);
          bevel(-10, -23, 14, 13, 3, ink);
          bevel(-8, -21, 10, 9, 2, slate);
          bevel(-7, -20, 8, 7, 2, col);
          box(-6, -20, 4, 2, paper);
          box(-6, -18, 2, 2, paper);
          box(6, -21, 2, 5, ink);
          box(6, -20, 2, 2, col);
          if (big) {
            box(-8, -30, 14, 3, ink);
            box(-6, -30, 10, 2, honey);
          }
        }
        end();
      }
      end();
    });
  }
  function unit(u, x, y, t, s = 1) {
    const frame = I(t * 3 + (u.c || 0)) % 2;
    const img = facility(
      u.kind,
      u.kind === 'well' ? u.pair[0] : u.el,
      u.kick > 0.06 ? 3 : 0,
      F.isGun(u) ? 0 : frame,
      u.pair?.[1]
    );
    put(img, x - 21 * s, y - 39 * s, s);
  }
  function compactUnit(u, x, y, t) {
    const k = u.kind,
      col = F.elements[u.el]?.[1] || honey;
    local(x, y);
    bevel(-10, -6, 20, 9, 2, ink);
    box(-8, -4, 16, 4, slate);
    box(-7, -4, 14, 1, silver);
    if (F.isGun(u)) {
      local(u.kick > 0 ? -1 : 0, 0);
      const n = k === 'rapid' ? 2 : k === 'fan' ? 3 : 1;
      for (let i = 0; i < n; i++) {
        const w = k === 'rail' ? 12 : 9;
        bevel(3, -14 + i * 4, w, n === 1 ? 7 : 4, 1, ink);
        box(4, -13 + i * 4, w - 3, n === 1 ? 3 : 1, k === 'rail' ? col : steel);
      }
      bevel(-9, -17, 16, 14, 3, ink);
      bevel(-8, -16, 14, 11, 2, F.parts[k][3]);
      bevel(-7, -14, 10, 10, 2, navy);
      if (k === 'missile') {
        for (let j of [-6, -2]) {
          box(j, -13, 3, 3, col);
          box(j, -9, 3, 3, col);
        }
      } else {
        bevel(-5, -12, 6, 6, 1, col);
        box(-4, -11, 2, 2, paper);
      }
      end();
    } else if (k === 'salvage') {
      gear(0, -10, 7, ink, t);
      gear(0, -10, 5, honey, t);
    } else if (k === 'well') {
      tube(-8, -16, 7, 13, F.elements[u.pair[0]][1]);
      tube(1, -16, 7, 13, F.elements[u.pair[1]][1]);
    } else if (k === 'boost') {
      tube(-5, -12, 10, 9, navy);
      crystal(0, -13, '#ff7cea', 0.7);
    } else {
      const heal = k === 'medic';
      tube(-8, -16, 16, 14, heal ? paper : honey);
      if (heal) {
        box(-2, -12, 4, 7, red);
        box(-5, -10, 10, 3, red);
      } else {
        box(-5, -12, 10, 6, ink);
        box(-4, -9, 8, 2, orange);
      }
    }
    end();
  }
  function track(w, phase) {
    return cached('track' + w + phase, w, 26, () => {
      bevel(0, 0, w, 26, 8, ink);
      bevel(3, 2, w - 6, 22, 6, slate);
      bevel(5, 5, w - 10, 16, 5, ink);
      for (let i = 8; i < w - 10; i += 6) {
        box(i + phase, 1, 4, 2, steel);
        box(i + 5 - phase, 23, 4, 2, slate);
        box(i + 5 - phase, 25, 3, 1, navy);
      }
      for (let i = 0; i < 4; i++) {
        box(i * 2 + 1, 17 + i * 2, 2, 2, slate);
        box(w - 3 - i * 2, 17 + i * 2, 2, 2, steel);
      }
      const n = R((w - 10) / 20);
      for (let i = 0; i < n; i++) {
        const x = R(5 + ((i + 0.5) * (w - 10)) / n);
        oval(x, 13, 9, 9, navy);
        oval(x, 13, 8, 8, steel);
        oval(x, 14, 8, 7, slate);
        oval(x, 13, 6, 6, ink);
        gear(x, 13, 4, i === 0 || i === n - 1 ? honey : steel, phase * 0.13);
      }
    });
  }
  function stripes(x, y, n) {
    for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) box(x + i * 8 - j, y + j, 4, 1, ink);
  }
  function body(w, t, travel, hero) {
    const tyre = I((w - 21) / 2),
      phase = I(travel) % 6;
    oval(w * 0.5, 0, w * 0.5 + 5, 5, '#642e4755');
    box(10, -27, w - 20, 19, ink);
    box(14, -17, w - 28, 5, slate);
    put(track(tyre, phase), 5, -25);
    put(track(tyre, phase), w - tyre - 6, -25);
    const h = hero ? 52 : 39,
      top = -h;
    local(0, top);
    const bottom = h - 17;
    bevel(0, 1, w - 6, bottom, 5, ink);
    bevel(3, 3, w - 13, bottom - 4, 4, brown);
    box(6, 3, w - 21, bottom - 8, orange);
    box(8, 5, w - 25, bottom - 13, honey);
    // driving cabin
    const x = w - 58;
    poly(ink, x - 4, 1, w - 19, 1, w - 1, bottom - 9, w + 2, bottom + 1, w - 65, bottom + 1);
    poly(orange, x - 3, 3, w - 20, 3, w - 3, bottom - 8, w - 4, bottom - 2, w - 61, bottom - 2);
    poly(honey, x - 2, 4, w - 21, 4, w - 7, bottom - 9, x - 3, bottom - 9);
    const ch = hero ? 17 : 10;
    poly(ink, x + 3, 5, w - 23, 5, w - 23 + ch * 0.8, 5 + ch, x + 3, 5 + ch);
    poly('#275582', x + 5, 7, w - 24, 7, w - 26 + ch * 0.8, 3 + ch, x + 5, 3 + ch);
    poly(cyan, x + 6, 7, w - 24, 7, w - 25 + ch * 0.6, ch, x + 6, ch + 1);
    line(x + 8, ch + 1, x + 13, 7, sky, 2);
    box(x + 19, 5, 3, ch, ink);
    box(x + 6, 7, 10, 1, paper);
    box(w - 34, bottom - 8, 31, 6, ink);
    box(w - 32, bottom - 7, 28, 3, slate);
    box(w - 16, bottom - 9, 9, 5, orange);
    box(w - 15, bottom - 10, 7, 4, lemon);
    box(w - 14, bottom - 10, 5, 2, 'white');
    stripes(w - 51, bottom - 7, 2);
    box(x - 1, 3, 2, bottom - 5, brown);
    // plates, grills, caution chevrons and rivets
    for (let i = 9; i < x - 10; i += 36) {
      box(i, 4, 2, bottom - 7, brown);
      box(i + 2, 4, 1, bottom - 11, lemon);
      for (let j of [6, bottom - 7]) {
        box(i + 4, j, 2, 2, brown);
        box(i + 4, j, 1, 1, lemon);
      }
    }
    for (let i of [18, x - 48]) {
      bevel(i, 6, 36, bottom - 10, 2, ink);
      box(i + 2, 8, 32, bottom - 14, navy);
      for (let j = 0; j < 6; j++) {
        box(i + 4 + j * 5, 9, 3, bottom - 16, ink);
        box(i + 4 + j * 5, 9, 2, 2, steel);
      }
      box(i + 5, bottom - 9, 24, 2, cyan);
    }
    const n = I(w * 0.46);
    bevel(n - 27, 3, 54, bottom - 5, 3, brown);
    bevel(n - 26, 4, 52, bottom - 7, 3, orange);
    box(n - 24, 5, 48, bottom - 12, honey);
    stripes(65, bottom - 10, 3);
    for (let x = 61; x < w - 112; x += 18) {
      if (A(x - n) < 34) continue;
      box(x, 7, 10, 3, brown);
      box(x, 8, 10, 1, ink);
      box(x, 10, 9, 1, lemon);
    }
    local(n - 11, hero ? 9 : 6, hero ? 3 : 2);
    pixels(0, 0, ['1110111', '1010001', '1010011', '1010010', '1110010'], { 1: navy });
    end();
    box(2, 0, w - 16, 4, ink);
    box(4, 1, w - 21, 2, silver);
    for (let i = 7; i < w - 20; i += 25) {
      box(i, -1, 8, 6, ink);
      box(i + 1, 0, 6, 3, slate);
      box(i + 2, 0, 4, 1, silver);
    }
    box(0, bottom - 11, 6, 6, ink);
    box(1, bottom - 10, 4, 4, red);
    box(1, bottom - 10, 3, 1, lemon);
    box(-3, bottom - 5, 17, 6, ink);
    box(-2, bottom - 4, 14, 3, steel);
    for (const i of [7, w - 85]) {
      box(i, bottom - 2, 44, 3, ink);
      box(i + 2, bottom - 2, 39, 1, steel);
    }
    glow(w - 11, bottom - 9, 13, '#fff584', 0.55);
    end();
  }
  function flag(x, y, t, n) {
    box(x - 1, y - n, 3, n, ink);
    box(x, y - n, 1, n, silver);
    box(x - 2, y - n - 2, 5, 4, ink);
    box(x - 1, y - n - 2, 3, 3, honey);
    for (let i = 1; i <= n * 0.7; i++) {
      const o = R(S(t * 6 - i * 0.24) * 1.5),
        h = R(n * 0.32) - I(i * 0.1);
      box(x - i, y - n + o + 4, 1, h, wine);
      box(x - i, y - n + o + 4, 1, h - 2, red);
      box(x - i, y - n + o + 4, 1, 1, '#ffab62');
    }
    spark(x - n * 0.23, y - n + R(n * 0.2) + 3 + S(t * 6 - n * 0.23 * 0.24) * 1.5, n * 0.1, lemon);
  }
  function dust(x, y, t) {
    for (let i = 0; i < 26; i++) {
      const f = mod(i * 0.39 + t * 1.5, 1),
        w = 3 + f * 9;
      c.globalAlpha = 0.66 * (1 - f);
      oval(x + I(i / 11) * 47 - f * 84, y - f * (10 + (i % 6) * 4), w * 1.45, w, '#fff0b3');
    }
    c.globalAlpha = 1;
  }
  function mascot(t, w) {
    dust(10, -3, t);
    local(0, R(S(t * 12) * 0.53));
    const mid = R(w * 0.48),
      bridge = R(w * 0.645);
    // Brass chimneys, cables, service deck
    for (let j = 0; j < 7; j++) {
      const f = mod(t * 0.86 + j / 7, 1);
      c.globalAlpha = 0.8 * (1 - f);
      oval(41 - f * 80, -97 - f * 24, 5 + f * 8, 5 + f * 7, '#fff3df');
    }
    c.globalAlpha = 1;
    flag(mid - 52, -66, t, 52);
    for (let i = 0; i < 2; i++) {
      const y = -90 - i * 9;
      tube(19 + i * 14, y, 12, -y - 49, slate);
      tube(17 + i * 14, y - 2, 16, 10, orange);
      box(22 + i * 14, y + 8, 5, 20, navy);
      box(20 + i * 14, y, 2, 7, honey);
    }
    for (let i = 0; i < 4; i++) {
      const a = 45 + ((bridge - 45) * i) / 4,
        b = a + (bridge - 45) / 4;
      for (let j = 0; j < 2; j++) {
        line(a, -84 + j * 3, (a + b) / 2, -74 + j * 4, ink, 2);
        line((a + b) / 2, -74 + j * 4, b, -89 + j * 3, ink, 2);
      }
      tube(a - 4, -82, 11, 29, orange);
    }
    tube(10, -64, w - 44, 13, slate);
    for (let i = 15; i < w - 40; i += 12) box(i, -60, 6, 2, sky);
    bevel(14, -77, 43, 23, 3, ink);
    bevel(16, -75, 39, 19, 2, orange);
    box(17, -74, 36, 4, honey);
    stripes(25, -66, 3);
    gear(29, -64, 8, ink, t * 0.9);
    gear(29, -64, 6, steel, t * 0.9);
    // Floating crystal core with a copper cradle
    local(R(w * 0.285), -53);
    tube(-24, -22, 48, 21, orange);
    tube(-18, -27, 36, 20, navy);
    for (let i of [-1, 1]) {
      tube(i * 17 - 5, -36, 11, 28, sky);
      box(i * 17 - 5, -35, 9, 4, honey);
      box(i * 17 - 4, -37, 7, 2, lemon);
    }
    tube(-13, -19, 26, 13, cyan);
    gear(0, -12, 6, ink, t);
    gear(0, -12, 5, honey, t);
    crystal(0, -38 + R(S(t * 3) * 2), sky, 2);
    glow(0, -37, 31, cyan, 0.53);
    spark(6, -43 + R(S(t * 3) * 2), 4);
    end();
    unit({ kind: 'rapid', el: 1 }, mid - 9, -56, t);
    // Reinforced observation bridge
    local(bridge, -54);
    line(-23, -18, -28, -64, ink, 2);
    line(-17, -28, -18, -58, navy, 2);
    box(-30, -64, 6, 4, ink);
    box(-29, -64, 4, 3, red);
    if (S(t * 4) > 0.2) glow(-27, -63, 9, '#ff3640', 0.84);
    bevel(-27, -43, 54, 44, 6, ink);
    bevel(-24, -41, 48, 39, 4, orange);
    bevel(-21, -47, 40, 9, 2, ink);
    box(-18, -45, 34, 4, honey);
    box(-14, -45, 26, 1, paper);
    bevel(-24, -37, 48, 20, 3, ink);
    for (let j = 0; j < 3; j++) {
      const x = -21 + j * 15;
      bevel(x, -35, 13, 16, 1, blue);
      box(x + 1, -34, 11, 11, cyan);
      box(x + 1, -34, 11, 2, sky);
      line(x + 2, -27, x + 7, -33, sky, 2);
      box(x + 2, -24, 6, 2, '#61f4df');
    }
    box(-24, -17, 48, 2, lemon);
    box(-22, -15, 44, 11, honey);
    tube(-18, -14, 36, 12, navy);
    stripes(-11, -11, 4);
    box(-22, -11, 3, 5, lemon);
    box(19, -11, 3, 5, lemon);
    end();
    // Paired brass recoil rails and an illuminated ruby lens
    local(w - 47, -54);
    tube(-20, -17, 42, 18, slate);
    for (let i = 0; i < 2; i++) {
      tube(0, -26 - i * 11, 49, 10, navy);
      box(19, -23 - i * 11, 27, 2, orange);
    }
    tube(38, -41, 14, 28, honey);
    box(49, -37, 4, 20, ink);
    box(50, -35, 2, 16, red);
    bevel(-25, -47, 48, 40, 7, ink);
    bevel(-23, -45, 44, 36, 6, brown);
    bevel(-23, -45, 44, 32, 6, orange);
    bevel(-22, -45, 42, 26, 5, honey);
    box(-16, -45, 29, 2, lemon);
    for (let i = 0; i < 3; i++) box(12, -36 + i * 5, 7, 3, brown);
    oval(-6, -28, 16, 16, ink);
    oval(-6, -28, 14, 14, silver);
    oval(-6, -27, 14, 13, slate);
    gear(-6, -28, 11, ink, 0.42);
    oval(-6, -28, 8, 8, wine);
    oval(-6, -30, 7, 6, red);
    oval(-8, -31, 4, 3, '#ffae57');
    box(-10, -33, 4, 3, paper);
    glow(-6, -28, 15, red, 0.47);
    end();
    body(w, t, t * 62, true);
    for (const [x, y] of [
      [w * 0.285 - 7, -101],
      [55, -62],
      [w - 62, -86],
      [w - 11, -24],
    ])
      spark(x, y, R(2 + 1.5 * S(t * 4 + x)), paper);
    end();
  }
  function title(canvas, t) {
    W = canvas.width;
    c = canvas.getContext('2d');
    c.imageSmoothingEnabled = false;
    const H = canvas.height,
      Y = R(H * 0.694);
    landscape(H, Y, t * 38, t, 0, true);
    const tall = H > W,
      mid = R(W / 2),
      size = W >= 940 && H > 560 ? 2 : 1;
    const w = Math.min(350, Math.max(264, R((W * 0.49) / size)));
    const ox = R(mid - (w * size) / 2 - (W < 500 ? 18 : 0));
    local(ox, Y, size);
    mascot(t, w);
    end();
    const front = ox + w * size;
    monster('blob', front + 27 * size, Y - 1, t, size);
    monster('bun', Math.min(W - 17, front + 69 * size), Y - 4, t + 0.75, size);
    monster('wing', front + 47 * size, Y - 54 * size + S(t * 1.9) * 6, t, size);
    const z = Math.max(1, Math.min(Math.max(2, I((Y - 121 * size) / 38)), Math.round(W / (tall ? 200 : 267)))),
      l = logo();
    const y = R(Math.max(5, Math.min((Y - 119 * size - z * 36) * 0.52, H * (tall ? 0.18 : 0.08))));
    put(l, mid - 66 * z, y, z);
    spark(mid + 46 * z, y + 5 * z, R(4 + 3 * S(t * 3)));
    spark(mid - 51 * z, y + 20 * z, R(4 - 3 * S(t * 3)));
  }

  // The deck stays on its native pixel grid. Only the empty space along the
  // road expands and contracts. Mouse input uses the inverse projection.
  const ground = (H) => R(H * (H > W * 1.25 ? 0.69 : 0.736));
  function renderBoard(g) {
    const b = F.board(g),
      w = Math.min(b.w, Math.max(12, I((W * 0.59 - 19 - g.rows * 5) / g.cols)));
    return { ...b, w, right: b.right + (w - b.w) * g.cols };
  }
  function inset(g) {
    return Math.max(0, R((W - 540) * 0.13));
  }
  function tilePos(g, col, r) {
    const p = F.pos(g, col, r);
    p.x += (renderBoard(g).w - F.board(g).w) * (col + 0.5);
    return p;
  }
  function project(g, x) {
    const a = F.board(g).right,
      b = renderBoard(g).right;
    return x <= a ? (x * b) / a : b + ((x - a) * (W - inset(g) - b)) / (600 - a);
  }
  function unproject(g, x) {
    const a = F.board(g).right,
      b = renderBoard(g).right;
    x -= inset(g);
    return x <= b ? (x * a) / b : a + ((x - b) * (600 - a)) / (W - inset(g) - b);
  }
  // Native-size compact sprites keep the battlefield visible on narrow screens.
  function tinyUnit(u, x, y, t) {
    const kind = u.kind,
      color = F.parts[kind][3];
    local(x, y);
    bevel(-6, -4, 12, 6, 1, ink);
    box(-5, -3, 10, 3, slate);
    box(-4, -3, 8, 1, silver);
    if (F.isGun(u)) {
      const el = F.elements[u.el][1];
      const n = kind === 'fan' ? 3 : kind === 'rapid' ? 2 : 1;
      if (kind !== 'missile')
        for (let i = 0; i < n; i++) {
          const h = -11 + 3 * i,
            len = (kind === 'rail' ? 7 : 5) - (u.kick > 0 ? 1 : 0);
          box(1, h, len, n === 1 ? 6 : 3, ink);
          box(2, h + 1, len - 2, n === 1 ? 3 : 1, kind === 'rail' ? el : steel);
        }
      bevel(-6, -13, 10, 10, 2, ink);
      bevel(-5, -12, 8, 8, 2, color);
      box(-4, -10, 6, 5, navy);
      if (kind === 'missile') for (let i = 0; i < 4; i++) box(-4 + (i % 2) * 3, -10 + I(i / 2) * 3, 2, 2, el);
      else {
        box(-3, -10, 4, 4, el);
        box(-3, -10, 2, 1, paper);
      }
    } else {
      bevel(-5, -12, 10, 10, 1, ink);
      box(-4, -11, 8, 7, color);
      box(-3, -11, 6, 1, paper);
      if (kind === 'well') {
        for (const i of [0, 1]) crystal(-3 + i * 6, -11, F.elements[u.pair[i]][1], 0.4);
      } else if (kind === 'medic') {
        box(-1, -10, 2, 6, ink);
        box(-3, -8, 6, 2, ink);
      } else if (kind === 'boost') {
        for (let j = 0; j < 3; j++) box(-4, -10 + j * 2, 8, 1, j === I(t * 5) % 3 ? paper : navy);
      } else if (kind === 'salvage') {
        oval(0, -9, 4, 4, ink);
        oval(0, -9, 3, 3, honey);
        box(-1, -10, 2, 2, brown);
      } else {
        box(1, -15, 4, 6, ink);
        box(2, -14, 2, 3, steel);
        box(-3, -8, 6, 3, ink);
        box(-2, -7, 4, 1, honey);
      }
    }
    end();
  }
  function deck(g, t, hover) {
    const { w, h, left, right } = renderBoard(g);
    if (g.phase === 'drive') dust(32, -2, t);
    const back = -38 - g.rows * h;
    flag(30, back + 15, t, 41);
    bevel(10, back - 5, right - 15, -back - 22, 5, ink);
    bevel(11, back - 3, right - 18, -back - 22, 4, slate);
    for (let j = 0; j < g.rows; j++) {
      const x = right - 10 - j * 4;
      tube(x - 3, back + 4 + j * h, 9, h - 5, navy);
      box(x - 1, back + 9 + j * h, 4, h - 14, honey);
    }
    for (let r = 0; r < g.rows; r++)
      for (let col = 0; col < g.cols; col++) {
        const u = F.slot(g, col, r),
          { x, y } = tilePos(g, col, r);
        const hot = hover && hover.c === col && hover.r === r,
          front = col >= g.cols / 2;
        const X = R(x - w * 0.5),
          Y = R(y - h * 0.5);
        bevel(X, Y, w - 1, h - 1, 2, ink);
        bevel(X + 1, Y + 1, w - 3, h - 3, 2, hot ? '#ffe68e' : front ? '#98715a' : '#567f92');
        bevel(X + 2, Y + 2, w - 5, h - 6, 1, hot ? '#dfb165' : front ? '#79595a' : '#405c76');
        for (const i of [4, w - 7]) box(X + i, Y + 3, 1, 1, '#ffffff7d');
        if (!u) {
          const color = hot ? paper : front ? '#dfa375' : '#86b9d1';
          box(x - 4, y - 2, 9, 3, color);
          box(x - 1, y - 5, 3, 9, color);
        }
        if (col === g.cols / 2) for (let i = 0; i < h - 3; i += 5) box(X - 2, Y + 1 + i, 2, 3, honey);
      }
    for (let r = 0; r < g.rows; r++)
      for (const u of g.units.filter((u) => u.r === r)) {
        const p = tilePos(g, u.c, u.r),
          x = R(p.x),
          y = R(p.y) + 3;
        oval(x, y, Math.min(15, I(w / 2)), 5, '#1d253997');
        if (w < 22) tinyUnit(u, x, y - 2, t);
        else if (h < 24 || w < 32) compactUnit(u, x, y - 2, t);
        else unit(u, x, y, t);
        const out = F.isGun(u) && !g.ammo[u.ammo] && !g.burst;
        if (g.burst > 0 && F.isGun(u)) glow(x, y - 12, 23, '#fff494', 0.57);
        if (u.kind !== 'boost') {
          const half = Math.min(10, I((w - 3) / 2));
          box(x - half - 1, y + 4, 2 * half + 2, 3, ink);
          box(
            x - half,
            y + 5,
            Math.min(half * 2, Math.max(0, half * 2 * (1 - u.cd / F.period(g, u)))),
            1,
            out ? red : F.parts[u.kind][3]
          );
        }
        for (let j = 0; j < u.lv; j++) box(x - Math.min(12, I(w / 2)) + j * 3, y, 2, 2, honey);
        if (out) {
          bevel(x - 4, y - 28, 9, 11, 2, brown);
          box(x, y - 26, 2, 4, lemon);
          box(x, y - 21, 2, 2, lemon);
        }
      }
    body(right, t, g.travel, false);
  }
  function cellAt(g, x, y) {
    const b = renderBoard(g);
    for (let r = 0; r < g.rows; r++)
      for (let col = 0; col < g.cols; col++) {
        const p = tilePos(g, col, r);
        if (A(project(g, x) - p.x) <= b.w / 2 && A(y - p.y) <= b.h / 2) return { c: col, r };
      }
    return null;
  }
  function target(x, y, k, col) {
    for (let i of [-1, 1])
      for (let j of [-1, 1]) {
        box(x + i * k, y + j * k, -5 * i, -2 * j, col);
        box(x + i * k, y + j * k, -2 * i, -5 * j, col);
      }
  }
  function creature(g, f) {
    const x = R(project(g, f.x) - S(f.bump * 13) * 6),
      y = R(f.y),
      n = f.size;
    const top = R(monster(f.kind, x, y, f.t, n, f.flash > 0, f.ice > 0));
    if (f.shield) {
      flashRing(x, y - 14, 21, sky);
      flashRing(x, y - 14, 23, '#ffffff80');
      spark(x - 16, y - 25, 4);
    }
    if (f.rush) for (let i = 0; i < 3; i++) box(x + 11, y - 11 + i * 3, 5 + S(f.t * 9 + i) * 4, 1, paper);
    if (f.sniper) spark(x, y - 26, 5, honey);
    if (f.flash > 0.03) {
      glow(x, y - 12 * n, n * 20, '#ffffff', 0.43);
      spark(x - 3 * n, y - 10 * n, 6, paper);
    }
    if (f.hp < f.max || f.boss || f.elite) {
      const w = R(11 * n);
      box(x - w - 1, top - 8, w * 2 + 2, 4, ink);
      box(
        x - w,
        top - 7,
        Math.ceil((w * 2 * f.hp) / f.max),
        2,
        f.enraged ? '#ff8653' : f.boss || f.elite ? honey : '#ff6361'
      );
      if (f.boss && !f.enraged) box(x, top - 7, 1, 2, ink);
      if (f.el >= 0) crystal(x - w - 4, top - 7, F.elements[f.el][1], 0.42);
    }
    if (g.focus === f.id || f.cast > 0) target(x, y - 11 * n, 15 * n, f.cast ? red : lemon);
    if (f.cast > 0) {
      glow(x, y - 9 * n, 42, '#ff374d', 0.65);
      box(x - 28, top - 17, 56, 7, ink);
      box(x - 27, top - 16, 54 * (1 - f.cast / (f.windup || 2.4)), 5, red);
      spark(x, top - 14, 6, lemon);
    }
  }
  function bullet(g, s) {
    if (s.t < 0) return;
    const a = s.a,
      col = F.elements[s.el]?.[1] || paper;
    const k = s.t / s.duration,
      arc = a === 6 || a === 7 ? 73 : a === 2 || a === 3 ? 28 : 0;
    const X = (p) => project(g, s.x + (s.tx - s.x) * p),
      Y = (p) => s.y + (s.ty - s.y) * p - S(p * PI) * arc;
    const x = X(k),
      y = Y(k),
      len = a >= 8 ? 1 : a < 0 ? 0.5 : 0.15;
    for (let i = 4; i > 0; i--) {
      let q = Math.max(0, k - (len * (i - 1)) / 4),
        p = Math.max(0, k - (len * i) / 4);
      c.globalAlpha = 1 - i * 0.185;
      line(X(p), Y(p), X(q), Y(q), col, a < 0 ? 7 : a >= 8 ? 4 : 3);
      line(X(p), Y(p), X(q), Y(q), paper, 1);
    }
    c.globalAlpha = 1;
    glow(x, y, a < 0 ? 27 : 11, col, 0.85);
    if (a < 0) {
      spark(x, y, 13, honey);
      spark(x, y, 9, paper);
    } else {
      const r = a === 2 || a === 3 ? 4 : 2;
      oval(x, y, r, r, col);
      box(x - 1, y - 1, 3, 3, paper);
    }
  }
  function flashRing(x, y, n, col) {
    const steps = Math.ceil(n * 6.4);
    for (let i = 0; i < steps; i++)
      box(x + n * C((i * PI * 2) / steps), y + n * 0.79 * S((i * PI * 2) / steps), 2, 2, col);
  }
  function words(str, x, y, col) {
    // Rasterize the bundled bitmap font at its native size, never a fractional transform.
    const sprite = cached('text:' + str + col, Math.max(24, str.length * 13 + 5), 18, () => {
      c.font = '12px Pixel,monospace';
      c.textAlign = 'center';
      const cx = I(c.canvas.width / 2);
      for (const [dx, dy] of [
        [-1, 0],
        [1, 0],
        [0, 1],
        [0, -1],
        [0, 2],
        [0, 0],
      ]) {
        c.fillStyle = dx || dy ? ink : col;
        c.fillText(str, cx + dx, 13 + dy);
      }
    });
    put(sprite, x - I(sprite.width / 2), y - 13);
  }
  let fx = [],
    labels = [],
    shake = 0,
    redFlash = 0;
  let finale = 0;
  function reset() {
    finale = 0;
    fx = [];
    labels = [];
    shake = redFlash = 0;
  }
  function reactionFx(e, x, y, k) {
    const a = F.elements[+e.key[0]][1],
      b = F.elements[+e.key[1]][1];
    const radius = Math.sqrt(k) * e.r;
    glow(x, y, e.r, a, 0.3 * (1 - k));
    if (e.key === '04' || e.key === '34' || e.key === '14') {
      // Two inward spirals, with a brief pulse at the center.
      for (let j = 0; j < 18; j++) {
        const angle = k * 5 + j * 0.33,
          r = (1 - k) * (18 + j * 1.55);
        for (const sign of [-1, 1])
          box(x + sign * C(angle) * r, y + sign * S(angle) * r * 0.68, 3, 2, j % 2 ? a : b);
      }
      spark(x, y, 4 + S(PI * k) * 9, paper);
      if (e.key === '14') flashRing(x, y, radius, sky);
    } else if (e.key === '12' || e.key === '13') {
      for (let i = 0; i < 8; i++) {
        const r = radius * (i % 2 ? 0.68 : 1),
          dx = C((i * PI) / 4),
          dy = S((i * PI) / 4);
        const X = x + dx * r,
          Y = y + dy * r * 0.8;
        poly(
          i % 2 ? a : b,
          X + dx * 7,
          Y + dy * 7,
          X + dy * 3,
          Y - dx * 3,
          X - dx * 6,
          Y - dy * 6,
          X - dy * 3,
          Y + dx * 3
        );
        line(X, Y, X + dx * 5, Y + dy * 5, paper);
      }
    } else if (e.key === '03' || e.key === '01') {
      flashRing(x, y, radius, k > 0.5 ? b : a);
      for (let i = 0; i < 8; i++) {
        const angle = (i * PI) / 4 + k * 0.45;
        const X = x + C(angle) * radius * 0.78,
          Y = y + S(angle) * radius * 0.55 - 12 * k;
        spark(X, Y, 7 * (1 - k) + 2, i % 2 ? a : b);
        box(X, Y, 2, 2, paper);
      }
    } else {
      for (let i = 0; i < 6; i++) {
        const angle = (PI * i) / 3,
          dx = C(angle) * radius,
          dy = S(angle) * radius;
        const X = x + dx * 0.67 - dy * 0.15,
          Y = y + dy * 0.67 + dx * 0.15;
        line(x + dx * 0.25, y + dy * 0.25, X, Y, a, 2);
        line(X, Y, x + dx, y + dy, b, 2);
        spark(X, Y, 3, paper);
      }
    }
  }
  function effect(e, numbers) {
    const make = (type, life, extra) =>
      (type === 'word' ? labels : fx).push({ ...e, type, life, max: life, ...extra });
    function fragments(n, col, dist) {
      for (let j = 0; j < n; j++) {
        const angle = Math.random() * 6.28,
          speed = dist * (Math.random() + 0.25);
        make('bit', 0.28 + Math.random() * 0.28, {
          col: j % 3 === 0 ? paper : col,
          dx: C(angle) * speed,
          dy: S(angle) * speed - 13,
          shape: j % 5,
        });
      }
    }
    switch (e.type) {
      case 'hit': {
        if (!numbers) break;
        const label = labels.find((v) => v.id === e.id && v.life > 0.36);
        if (label) {
          label.num += e.num;
          label.crit ||= e.crit;
          label.name = label.num + (label.crit ? '!' : '');
          if (label.crit) label.col = lemon;
        } else make('word', 0.64, { name: e.num + (e.crit ? '!' : ''), y: e.y - 12, col: e.crit ? lemon : paper });
        break;
      }
      case 'react': {
        const stack = labels.find((v) => v.key === e.key && v.life > 0.35 && A(v.x - e.x) < 105);
        if (stack) {
          stack.name = e.name + ' ×' + ++stack.count;
          if (stack.life > 0.63) break;
        } else make('word', 0.82, { crit: true, count: 1, y: e.y - 36, col: F.elements[+e.key[1]][1] });
        shake = Math.max(1.4, shake);
        make('reaction', 0.39, { r: e.key === '12' ? 30 : 43 });
        fragments(7, e.col, 36);
        break;
      }
      case 'impact':
        fragments(4, e.col, 17);
        if (e.r) make('ring', 0.19, { r: e.r });
        break;
      case 'pop':
        fragments(e.boss ? 40 : 13, '#ffacd5', e.boss ? 70 : 24);
        make('ring', 0.27, { col: paper, r: e.boss ? 64 : 20 });
        break;
      case 'meteor':
        shake = 4;
        fragments(32, honey, 60);
        make('ring', 0.4, { r: 72, col: honey });
        make('ring', 0.29, { r: 58, col: paper });
        break;
      case 'hurt':
        shake = 3;
        redFlash = 0.3;
        make('bolt', 0.2, { col: red });
        break;
      case 'burst':
        shake = 3;
        make('wave', 0.58, { x: 0, y: 0 });
        break;
      case 'rage':
        make('ring', 0.38, { r: 53, col: orange });
        fragments(18, red, 48);
        break;
      case 'heal':
        make('word', 0.53, { name: '+', col: '#82ff77', crit: true });
        break;
      case 'chain':
        make('word', 1.1, { name: '星落 +35%', x: 454, y: -114, col: lemon, crit: true });
        break;
      case 'parcel':
        make('word', 0.78, { name: '星落 +50%', col: lemon, crit: true });
        fragments(8, honey, 20);
        break;
      case 'dash':
        make('dash', 0.25, { col: honey });
        break;
      case 'bubble':
        make('bubble', 0.32, { col: sky });
        break;
      case 'shatter':
        fragments(14, sky, 27);
        break;
      case 'break':
        make('word', 1, { crit: true, name: '击破！', col: lemon });
        break;
      case 'bolt':
        make('bolt', 0.19, { col: lemon });
        break;
      case 'shot':
        make('muzzle', 0.12, { col: F.elements[e.el]?.[1] || paper });
        break;
    }
    if (fx.length > 480) fx.splice(0, fx.length - 480);
    if (labels.length > 30) labels.splice(0, labels.length - 30);
  }
  function effects(g, dt) {
    for (const e of fx) {
      e.life -= dt;
      if (e.life <= 0) continue;
      const k = 1 - e.life / e.max,
        x = project(g, e.x),
        y = e.y;
      c.globalAlpha = Math.min(1, (1 - k) * 2);
      if (e.type === 'reaction') reactionFx(e, x, y, k);
      if (e.type === 'dash') {
        for (let i = -1; i <= 1; i++)
          line(x, y + i * 5, project(g, e.x - 53 + A(i) * 12), y + i * 5, i ? honey : paper, 2);
      }
      if (e.type === 'bubble') {
        const r = 3 + k * 9;
        flashRing(x + (project(g, e.tx) - x) * k, y + (e.ty - y) * k - S(k * PI) * 8, r, sky);
      }
      if (e.type === 'wave') {
        for (let j = 0; j < 22; j++) {
          const tx = (k * 1.5 - (j % 7) / 14) * W,
            ty = 10 - ((j * 37) % 153);
          line(tx - 22, ty, tx, ty, j % 2 ? honey : paper, j % 3 ? 1 : 2);
          spark(tx, ty, 4, lemon);
        }
      }
      if (e.type === 'bit') {
        const px = x + e.dx * k,
          py = y + e.dy * k + 15 * k * k;
        if (e.shape === 0) spark(px, py, 3, e.col);
        else box(px, py, 2, 2, e.col);
      }
      if (e.type === 'muzzle') spark(x + 3, y, 9 * (1 - k), e.col);
      if (e.type === 'bolt') {
        const rng = rand(I(k * 4) + 77);
        let X = x,
          Y = y;
        for (let i = 1; i <= 9; i++) {
          let a = x + ((project(g, e.tx) - x) * i) / 9 + rng() * 7 - 4,
            b = y + ((e.ty - y) * i) / 9 + rng() * 7 - 4;
          line(X, Y, a, b, e.col, 3);
          line(X + 1, Y + 1, a + 1, b + 1, paper);
          X = a;
          Y = b;
        }
      }
      if (e.type === 'ring') {
        glow(x, y, e.r, e.col, 0.36);
        flashRing(x, y, e.r * Math.sqrt(k), e.col);
      }
    }
    fx = fx.filter((e) => e.life > 0);
    // Reserve room for reaction names first, then fit damage totals into free rows.
    const occupied = [];
    for (const e of labels) e.life -= dt;
    labels = labels.filter((e) => e.life > 0);
    for (const e of [...labels].reverse().sort((a, b) => Number(!!b.crit) - Number(!!a.crit))) {
      const k = 1 - e.life / e.max,
        w = e.name.replace(/[^\x00-\x7F]/g, 'xx').length * 3 + 3;
      const X = Math.min(W - inset(g) - w - 3, project(g, e.x));
      const Y = e.y - 22 * k;
      let offset = e.offset ?? 0;
      if (occupied.length >= 10) break;
      while (offset <= 45 && occupied.some((v) => A(v.x - X) < w + v.w && A(v.y - Y + offset) < 14)) offset += 15;
      if (offset > 45) continue;
      e.offset = offset;
      occupied.push({ x: X, y: Y - offset, w });
      c.globalAlpha = Math.min(1, e.life * 7);
      words(e.name, X, Y - offset, e.col);
    }
    c.globalAlpha = 1;
  }
  function celebrate(H) {
    // Five elemental starbursts above the last stretch of road.
    for (let i = 0; i < F.elements.length; i++) {
      const k = (finale - i * 0.19) / 1.3;
      if (k <= 0 || k >= 1) continue;
      const x = W * [0.24, 0.76, 0.4, 0.63, 0.51][i],
        y = H * [0.32, 0.28, 0.23, 0.38, 0.3][i];
      const col = F.elements[i][1],
        r = Math.min(W * 0.13, H * 0.19);
      const dist = r * (1 - (1 - k) ** 3);
      c.globalAlpha = Math.min(1, (1 - k) * 2.4);
      glow(x, y, dist + 1, col, 0.48);
      for (let j = 0; j < 30; j++) {
        const angle = (j * PI) / 15 + i * 0.6,
          length = dist * [1, 0.55, 0.75][j % 3];
        const dx = C(angle) * length,
          dy = S(angle) * length;
        const X = x + dx,
          Y = y + dy + r * k * k * 0.52;
        line(X - dx * (1 - k) * 0.32, Y - dy * (1 - k) * 0.32, X, Y, col, 2);
        if (j % 3 === 0) spark(X, Y, 4, paper);
        else box(X, Y, 2, 2, lemon);
      }
      spark(x, y, 16 * (1 - k) ** 3, lemon);
    }
    c.globalAlpha = 1;
  }
  function flankArrows(g) {
    const pulse = S(g.clock * 10);
    const x = W - inset(g) - 25 + R(2 * pulse);
    for (const row of [0, g.rows - 1]) {
      const y = F.lane(g, row) - 12;
      for (const offset of [0, 9]) {
        const color = pulse > 0 === (offset === 0) ? lemon : orange;
        for (let i = -6; i <= 6; i++) {
          const left = x + offset + A(i);
          box(left - 1, y + i, 7, 3, ink);
        }
        for (let i = -6; i <= 6; i++) box(x + offset + A(i), y + i + 1, 5, 1, color);
      }
    }
  }
  function play(canvas, g, dt, hover, vibration, pointer) {
    W = canvas.width;
    c = canvas.getContext('2d');
    c.imageSmoothingEnabled = false;
    const H = canvas.height,
      Y = ground(H),
      t = g.clock;
    shake = Math.max(0, shake - dt * 19);
    redFlash = Math.max(0, redFlash - dt);
    landscape(H, Y, g.travel, t, Math.floor((g.wave - 1) / 4) % 6, false);
    if (g.phase === 'win') {
      finale += dt;
      celebrate(H);
    }
    const dx = vibration ? shake * S(t * 143) : 0,
      dy = vibration ? shake * C(t * 121) : 0;
    local(inset(g) + dx, Y + dy);
    deck(g, t, hover);
    for (const f of [...g.foes].sort((a, b) => a.y - b.y)) creature(g, f);
    if (g.phase === 'battle' && pointer && pointer.x > F.board(g).right && pointer.y < 24 && pointer.y > -150) {
      target(project(g, pointer.x), pointer.y, 11, g.stars >= 1 ? lemon : paper);
    }
    for (const s of g.shots) bullet(g, s);
    effects(g, dt);
    if (F.flankWarning(g)) flankArrows(g);
    if (g.combo >= 3 && g.comboTime > 0) {
      words(g.combo + ' 连击！', W - inset(g) - 60, -127, honey);
      box(W - inset(g) - 97, -122, 74, 4, ink);
      box(W - inset(g) - 96, -121, (72 * g.comboTime) / 2.6, 2, honey);
    }
    end();
    if (redFlash > 0) {
      c.globalAlpha = redFlash;
      box(0, 0, W, H, red);
      c.globalAlpha = 1;
    }
    if (g.burst > 0) {
      glow(0, H * 0.6, 220, '#ff9d27', 0.34);
      glow(W, H * 0.6, 180, '#fff379', 0.37);
    }
  }
  function clearSky() {
    for (const key of cache.keys()) if (key.startsWith('sky')) cache.delete(key);
  }
  return { clearSky, title, captain, critter, facility, play, ground, unproject, cellAt, effect, reset };
})();
