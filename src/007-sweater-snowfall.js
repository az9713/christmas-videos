// 007 Sweater Snowfall — knit, palette plum, loop 12 s.
// The frame is a 64 x 36 grid of V stitches; the picture is only the colour of each stitch.
// Flakes: 7 lanes, 2 flakes per lane, a lane falls S rows per second (S = 3, 6 or 9). The wrap
// length is 36 rows, so 12 s x S is a whole number of wraps: the fall loops without a seam.
// The patterned band at the bottom knits up two rows (3 s, 6 s) and unravels again (8.8 s, 10.2 s).
const COLS = 64, ROWS = 36, CW = 20;

// Shared knit kit: V-stitch sprites (cached per colour), yarn fuzz, vignette.
function knitKit(k) {
  const cache = new Map(), grid = new Array(COLS * ROWS), rnd = k.rng(7);
  const sprite = hex => {
    let s = cache.get(hex);
    if (s) return s;
    const g = k.layer(CW, CW);
    g.fillStyle = k.mix(hex, '#000000', 0.55); g.fillRect(0, 0, CW, CW);
    g.lineCap = 'round';
    const leg = (x0, x1, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x0, 4.5); g.lineTo(x1, 15.5); g.stroke(); };
    for (const [x0, x1] of [[5, 9.8], [15, 10.2]]) {
      leg(x0, x1, k.mix(hex, '#000000', 0.3), 7.5);
      leg(x0, x1, hex, 5.6);
      leg(x0 - 1.1, x1 - 1.1, k.mix(hex, '#ffffff', 0.3), 1.5);
    }
    cache.set(hex, g.canvas);
    return g.canvas;
  };
  const fz = k.layer(320, 180);
  for (let i = 0; i < 3600; i++) {
    fz.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.10)';
    fz.fillRect(Math.floor(rnd() * 320), Math.floor(rnd() * 180), 1, 1);
  }
  const hair = k.layer(640, 360);
  hair.lineWidth = 1;
  for (let i = 0; i < 380; i++) {
    hair.strokeStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.13)';
    const x = rnd() * 640, y = rnd() * 360, a = rnd() * 6.28;
    hair.beginPath(); hair.moveTo(x, y);
    hair.quadraticCurveTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5, x + Math.cos(a + 0.8) * 9, y + Math.sin(a + 0.8) * 9);
    hair.stroke();
  }
  const vg = k.layer(160, 90), gr = vg.createRadialGradient(80, 45, 28, 80, 45, 100);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.30)');
  vg.fillStyle = gr; vg.fillRect(0, 0, 160, 90);
  const put = (c, r, col) => { if (c >= 0 && c < COLS && r >= 0 && r < ROWS) grid[r * COLS + c] = col; };
  const paint = ctx => {
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) ctx.drawImage(sprite(grid[r * COLS + c]), c * CW, r * CW);
    ctx.drawImage(fz.canvas, 0, 0, 1280, 720);
    ctx.drawImage(hair.canvas, 0, 0, 1280, 720);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(vg.canvas, 0, 0, 1280, 720);
  };
  const rib = (base, rows) => {
    for (const r of rows) for (let c = 0; c < COLS; c++) put(c, r, c % 2 ? k.mix(base, '#000000', 0.32) : base);
  };
  return { grid, put, paint, rib };
}

const FLAKES = [
  ['#..#..#', '.#.#.#.', '..###..', '###o###', '..###..', '.#.#.#.', '#..#..#'],
  ['...#...', '..#o#..', '.#o#o#.', '#o###o#', '.#o#o#.', '..#o#..', '...#...'],
];
const SPEED = [6, 3, 9, 6, 3, 9, 6];      // rows per second per lane
const WAVE = 1.3, POP = 0.25;              // seconds a knit or unravel wave needs to cross the width; seconds one stitch needs to change

piece({
  poster: 5.6,
  setup(k) {
    const s = knitKit(k);
    s.off = SPEED.map((_, i) => Math.floor(k.hash(i * 3.7 + 40) * 36));
    return s;
  },
  draw(k, f, t, s) {
    const { pal } = k, put = s.put, G = s.grid;
    const ground = k.mix(pal.night, pal.a, 0.42), gold = pal.b, cream = pal.paper;
    const dim = k.mix(pal.a, pal.night, 0.28), pink = k.mix(pal.c, pal.a, 0.45);
    G.fill(ground);
    for (let r = 2; r < 34; r++) for (let c = 0; c < COLS; c++) if ((c * 3 + r * 5) % 11 === 0) put(c, r, k.mix(ground, pal.a, 0.22));

    // flakes
    for (let L = 0; L < 7; L++) for (let j = 0; j < 2; j++) {
      const y = ((s.off[L] + j * 18 + Math.floor(t * SPEED[L])) % 36) - 7, x0 = L * 9 + j * 2;
      const A = ((L + j) & 1) ? gold : cream, B = ((L + j) & 1) ? cream : gold;
      FLAKES[(L + j) % 2].forEach((row, dy) => {
        for (let dx = 0; dx < 7; dx++) {
          const ch = row[dx];
          if (ch !== '.' && y + dy >= 2) put(x0 + dx, y + dy, ch === '#' ? A : B);
        }
      });
    }

    // band: rr counts rows up from the bottom chart row (33). Rows 6 and 7 knit up and unravel.
    const bandCol = (c, rr) => {
      const tri = [0, 1, 2, 3, 2, 1][c % 6];
      if (rr === 0) return c % 2 ? gold : dim;
      if (rr <= 4) return rr === 1 + tri ? cream : rr < 1 + tri ? pink : dim;
      if (rr === 5) return c % 2 ? dim : gold;
      return (((c + (rr === 7 ? 2 : 0)) % 4) < 2) ? pal.c : gold;
    };
    const ADD = [0, 0, 0, 0, 0, 0, 3.0, 6.0], REM = [0, 0, 0, 0, 0, 0, 10.2, 8.8];
    for (let rr = 0; rr < 8; rr++) for (let c = 0; c < COLS; c++) {
      let col = bandCol(c, rr);
      if (rr >= 6) {
        const w = c / 63 * WAVE, a = (t - ADD[rr] - w) / POP, d = (t - REM[rr] - w) / POP;
        if (a < 0 || d >= 1) continue;
        if (a < 1) col = k.mix(cream, col, a);
        else if (d > 0) col = d < 0.5 ? k.mix(col, cream, d * 2) : k.mix(cream, ground, (d - 0.5) * 2);
      }
      put(c, 33 - rr, col);
    }
    s.rib(pal.a, [0, 1, 34, 35]);
    s.paint(k.ctx);

    // the strand of yarn that leaves the band while a row unravels
    for (const rr of [7, 6]) {
      const u = (t - REM[rr]) / WAVE;
      if (u < 0 || u > 1.2) continue;
      const hx = Math.min(u, 1) * 63 * CW + 10, hy = (33 - rr) * CW + 10, ctx = k.ctx;
      ctx.lineCap = 'round'; ctx.globalAlpha = k.smooth(0, 0.15, u) * k.smooth(1.2, 1.0, u);
      for (const [dx, col, w] of [[3, 'rgba(0,0,0,0.35)', 7], [0, cream, 5], [0, gold, 1.6]]) {
        ctx.strokeStyle = col; ctx.lineWidth = w;
        ctx.beginPath(); ctx.moveTo(hx + dx, hy + dx);
        ctx.bezierCurveTo(hx + 20 + dx, hy - 90, hx - 60 + dx, hy - 130, hx + 60 + dx, hy - 190);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }
});
