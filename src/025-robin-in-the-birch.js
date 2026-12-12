// 025 Robin in the Birch — stained-glass, palette dawn, loop 20 s.
// A wide rectangular panel: jittered sky cells (plum top, gold bottom), five cream birch
// trunks, five leaded robins. Only one robin is lit; the light hops every 4 s (cross-fade
// centred on each 4 s boundary, wrapped, so robin 5 -> robin 1 is continuous over the seam).
// Dawn light rises through the sky cells once per loop (pos = 0.5 - 0.5 cos), snow cells twinkle.
// Cells are built once in setup; draw() only sets brightness and paints (painter's order,
// each cell fills then strokes its own lead line).
const path2 = (c, pts) => { c.beginPath(); for (let i = 0; i < pts.length; i++) c[i ? 'lineTo' : 'moveTo'](pts[i][0], pts[i][1]); c.closePath(); };
const tone = (k, col, L) => L < 1 ? k.mix(k.pal.night, col, 0.16 + 0.84 * Math.max(L, 0)) : k.mix(col, k.pal.spark, Math.min((L - 1) * 0.75, 0.85));
function mkCell(k, pts, col, id, lw) {
  let x = 0, y = 0; for (const p of pts) { x += p[0]; y += p[1]; }
  x /= pts.length; y /= pts.length;
  let r = 1; for (const p of pts) r = Math.max(r, Math.hypot(p[0] - x, p[1] - y));
  return { pts, col, cx: x, cy: y, r, v: (k.hash(id * 1.37 + 3) - 0.5) * 0.18, lw: lw == null ? 6 : lw };
}
function drawCell(k, c, L) {
  const ctx = k.ctx, pal = k.pal; L += c.v;
  path2(ctx, c.pts); ctx.fillStyle = tone(k, c.col, L); ctx.fill();
  ctx.save(); ctx.clip();
  const g = ctx.createRadialGradient(c.cx - c.r * 0.15, c.cy - c.r * 0.2, 0, c.cx, c.cy, c.r * 1.1);
  g.addColorStop(0, k.alpha(k.mix(c.col, pal.spark, 0.6), 0.1 + 0.32 * k.clamp(L, 0, 1.3)));
  g.addColorStop(1, k.alpha(pal.night, 0.34));
  ctx.fillStyle = g; ctx.fillRect(c.cx - c.r - 2, c.cy - c.r - 2, 2 * c.r + 4, 2 * c.r + 4);
  ctx.restore();
  if (c.lw > 0) { ctx.lineWidth = c.lw; ctx.lineJoin = 'round'; ctx.strokeStyle = k.mix(pal.night, '#000000', 0.35); path2(ctx, c.pts); ctx.stroke(); }
}

const X0 = 70, Y0 = 40, X1 = 1210, Y1 = 680;
const TRUNK = [[170, 76, 0.05], [410, 70, -0.04], [660, 80, 0.03], [900, 72, -0.05], [1150, 78, 0.04]];  // x, width, lean
const trunkX = (i, y) => TRUNK[i][0] + TRUNK[i][2] * (y - 360);
// branch polylines; the robin sits on pts[2]; dir is the way it faces
const BRANCH = [
  { p: [[212, 446], [255, 432], [290, 428], [352, 404]], dir: 1 },
  { p: [[452, 304], [496, 290], [535, 288], [596, 266]], dir: 1 },
  { p: [[703, 428], [738, 418], [780, 420], [842, 396]], dir: -1 },
  { p: [[1108, 286], [1066, 274], [1025, 274], [968, 250]], dir: -1 },
  { p: [[944, 548], [984, 534], [1025, 536], [1078, 516]], dir: 1 },
];
// robin parts in local units (facing +x); scale S px per unit
const ROBIN = {
  tail: [[-0.8, -0.15], [-1.5, -0.55], [-1.55, -0.3], [-0.85, 0.25]],
  wing: [[-0.75, -0.35], [0.15, -0.55], [0.3, -0.05], [-0.25, 0.35], [-0.85, 0.1]],
  breast: [[0.4, -0.62], [1.05, -0.58], [1.0, 0.0], [0.6, 0.55], [0.15, 0.55], [0.2, -0.1]],
  beak: [[1.1, -0.8], [1.5, -0.68], [1.1, -0.58]],
};
const ellipse = (cx, cy, rx, ry, n, rot) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + (rot || 0); return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const ROBIN_BODY = ellipse(0, 0, 0.95, 0.8, 14), ROBIN_HEAD = ellipse(0.7, -0.72, 0.45, 0.45, 10);
const S = 60;

piece({
  poster: 6,
  setup(k) {
    const r = k.rng(25), pal = k.pal, id = (() => { let n = 0; return () => ++n; })();
    const sky = [], trunk = [], marks = [], branch = [], leaf = [], snow = [], robins = [];
    // sky: jittered grid, colour by height (0 bottom .. 1 top)
    const C = 10, R = 6, cw = (X1 - X0) / C, rh = (Y1 - Y0) / R, V = [];
    for (let j = 0; j <= R; j++) { V.push([]); for (let i = 0; i <= C; i++) {
      const edgeX = i === 0 || i === C, edgeY = j === 0 || j === R;
      V[j].push([X0 + i * cw + (edgeX ? 0 : (r() - 0.5) * cw * 0.55), Y0 + j * rh + (edgeY ? 0 : (r() - 0.5) * rh * 0.55)]);
    } }
    const top = k.mix(pal.night, pal.a, 0.3);
    for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) {
      const q = [V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]];
      const cy = (q[0][1] + q[2][1]) / 2, hb = 1 - (cy - Y0) / (Y1 - Y0);
      let col = hb < 0.5 ? k.mix(pal.b, pal.a, hb / 0.5) : k.mix(pal.a, top, (hb - 0.5) / 0.5);
      col = k.mix(col, r() < 0.5 ? pal.b : pal.a, 0.12 * r());
      const c = mkCell(k, q, col, id()); c.hb = hb; sky.push(c);
    }
    // trunks: stacked quads with a slight skew, then dark marks
    TRUNK.forEach(([, w], ti) => {
      let y = Y0;
      while (y < Y1) {
        const y2 = Math.min(Y1, y + 96 + r() * 56), s1 = (r() - 0.5) * 16, s2 = (r() - 0.5) * 16;
        const wa = w / 2 * (0.95 + 0.1 * r()), wb = w / 2 * (0.95 + 0.1 * r());
        const q = [[trunkX(ti, y) - wa, y + s1], [trunkX(ti, y) + wa, y - s1], [trunkX(ti, y2) + wb, y2 - s2], [trunkX(ti, y2) - wb, y2 + s2]];
        const c = mkCell(k, q, k.mix(pal.spark, pal.paper, r() * 0.8), id()); trunk.push(c);
        for (let m = 0; m < 2; m++) {
          const my = y + 14 + r() * (y2 - y - 28), mw = 14 + r() * 14, mx = trunkX(ti, my) + (r() - 0.5) * (w - 36) * 0.7, sl = (r() - 0.5) * 6;
          marks.push([[mx - mw, my + sl], [mx - mw * 0.3, my - 5 + sl], [mx + mw, my - sl], [mx + mw * 0.3, my + 5 - sl]]);
        }
        y = y2;
      }
    });
    // branches (strips), leaves, robins
    const brCol = k.mix(pal.night, pal.a, 0.4);
    BRANCH.forEach((b, bi) => {
      for (let i = 0; i < 3; i++) {
        const [p, q] = [b.p[i], b.p[i + 1]], a = Math.atan2(q[1] - p[1], q[0] - p[0]), nx = -Math.sin(a), ny = Math.cos(a), t0 = 9 - i * 2, t1 = 9 - (i + 1) * 2;
        branch.push(mkCell(k, [[p[0] + nx * t0, p[1] + ny * t0], [q[0] + nx * t1, q[1] + ny * t1], [q[0] - nx * t1, q[1] - ny * t1], [p[0] - nx * t0, p[1] - ny * t0]], brCol, id(), 4));
      }
      const tip = b.p[3];
      for (let l = 0; l < 3; l++) leaf.push([tip[0] + (r() - 0.3) * 30 * Math.sign(tip[0] - b.p[0][0]), tip[1] + (l - 1) * 22 - 8, (r() - 0.5) * 2.4]);
      // robin cells in painter's order; positions mirrored when dir is -1
      const bx = b.p[2][0], by = b.p[2][1] - S * 0.78, d = b.dir;
      const place = pts => pts.map(([x, y]) => [bx + d * x * S, by + y * S]);
      const body = k.mix(pal.b, pal.night, 0.42);
      const parts = [
        mkCell(k, place(ROBIN.tail), k.mix(pal.b, pal.night, 0.58), id(), 5),
        mkCell(k, place(ROBIN_BODY), body, id(), 5),
        mkCell(k, place(ROBIN.wing), k.mix(pal.b, pal.night, 0.66), id(), 4),
        mkCell(k, place(ROBIN_HEAD), body, id(), 5),
        mkCell(k, place(ROBIN.breast), pal.a, id(), 4),
        mkCell(k, place(ROBIN.beak), pal.b, id(), 3),
      ];
      robins.push({ parts, x: bx, y: by, eye: [bx + d * 0.88 * S, by - 0.82 * S] });
    });
    // extra leaves hanging from the top edge
    for (let i = 0; i < 12; i++) leaf.push([X0 + 60 + i * 95 + r() * 40, Y0 + 20 + r() * 50, (r() - 0.5) * 2.6]);
    const leafCells = leaf.map(([x, y, a], i) => {
      const L = 34 + r() * 10, W = 15, ca = Math.cos(a - Math.PI / 2), sa = Math.sin(a - Math.PI / 2);
      const loc = [[-L, 0], [-L * 0.4, -W], [L * 0.5, -W * 0.8], [L, 0], [L * 0.5, W * 0.8], [-L * 0.4, W]];
      return mkCell(k, loc.map(([u, v]) => [x + u * ca - v * sa, y + u * sa + v * ca]), k.mix(pal.c, pal.night, 0.1 + 0.25 * r()), id(), 4);
    });
    // twinkling snow cells (round)
    for (let i = 0; i < 16; i++) {
      const x = X0 + 40 + r() * (X1 - X0 - 80), y = Y0 + 40 + r() * (Y1 - Y0 - 80), rad = 9 + r() * 6;
      const c = mkCell(k, ellipse(x, y, rad, rad, 9), pal.spark, id(), 3); c.cyc = 3 + Math.floor(r() * 3); c.ph0 = r(); snow.push(c);
    }
    // glass grain
    const g = k.layer(320, 180);
    for (let i = 0; i < 2200; i++) { g.fillStyle = r() < 0.5 ? 'rgba(20,10,30,0.10)' : 'rgba(255,240,230,0.07)'; g.fillRect(Math.floor(r() * 320), Math.floor(r() * 180), 1, 1); }
    return { sky, trunk, marks, branch, leafCells, snow, robins, grain: g.canvas };
  },
  draw(k, f, t, s) {
    const { ctx, pal, TAU } = k, ph = t / k.dur;
    // wall behind the panel
    ctx.fillStyle = k.mix(pal.night, '#000000', 0.45); ctx.fillRect(0, 0, k.W, k.H);
    // robin light: robin i is the lit one around [4i, 4i+4); cross-fade centred on each boundary, time wrapped
    const lit = s.robins.map((_, i) => {
      let d = ((t - 4 * i + 0.2) % 20 + 20) % 20;                        // 0.. 20, shifted so the fade is centred on 4i
      return k.smooth(0, 0.4, d) * (1 - k.smooth(4, 4.4, d));
    });
    const pos = 0.5 - 0.5 * Math.cos(TAU * ph), fp = -0.25 + 1.5 * pos;
    const near = (x, y) => { let a = 0; s.robins.forEach((q, i) => { a += lit[i] * Math.exp(-((x - q.x) ** 2 + (y - q.y) ** 2) / (2 * 140 * 140)); }); return a; };
    // panel clip so nothing leaks over the frame
    ctx.save(); ctx.beginPath(); ctx.rect(X0, Y0, X1 - X0, Y1 - Y0); ctx.clip();
    for (const c of s.sky) drawCell(k, c, 0.5 + 0.55 * (1 - k.smooth(fp - 0.28, fp + 0.28, c.hb)) + 0.2 * near(c.cx, c.cy));
    for (const c of s.snow) drawCell(k, c, 0.55 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(TAU * (c.cyc * ph + c.ph0)), 2));
    s.trunk.forEach(c => drawCell(k, c, 0.82 + 0.12 * (1 - k.smooth(fp - 0.28, fp + 0.28, 1 - (c.cy - Y0) / (Y1 - Y0))) + 0.18 * near(c.cx, c.cy)));
    ctx.fillStyle = k.mix(pal.night, '#000000', 0.2);
    for (const m of s.marks) { path2(ctx, m); ctx.fill(); }
    for (const c of s.branch) drawCell(k, c, 0.62 + 0.25 * near(c.cx, c.cy));
    for (const c of s.leafCells) drawCell(k, c, 0.7 + 0.3 * near(c.cx, c.cy));
    // robins: halo of light for the lit one, then the leaded parts
    s.robins.forEach((q, i) => {
      if (lit[i] > 0.01) {
        const g = ctx.createRadialGradient(q.x, q.y, 10, q.x, q.y, 170);
        ctx.globalCompositeOperation = 'lighter';
        g.addColorStop(0, k.alpha(k.mix(pal.b, pal.spark, 0.4), 0.38 * lit[i])); g.addColorStop(1, k.alpha(pal.b, 0));
        ctx.fillStyle = g; ctx.fillRect(q.x - 175, q.y - 175, 350, 350); ctx.globalCompositeOperation = 'source-over';
      }
      const L = 0.4 + 1.0 * lit[i];
      q.parts.forEach(c => drawCell(k, c, L));
      ctx.fillStyle = k.mix(pal.night, '#000000', 0.3); ctx.beginPath(); ctx.arc(q.eye[0], q.eye[1], 4.5, 0, TAU); ctx.fill();
      ctx.fillStyle = k.alpha(pal.spark, 0.4 + 0.6 * lit[i]); ctx.beginPath(); ctx.arc(q.eye[0] + 1.5, q.eye[1] - 1.5, 1.5, 0, TAU); ctx.fill();
    });
    ctx.imageSmoothingEnabled = false; ctx.drawImage(s.grain, X0, Y0, X1 - X0, Y1 - Y0);
    ctx.restore();
    // frame: dark wood bars with a thin lit bevel
    const fr = k.mix(pal.night, '#000000', 0.25), fh = k.mix(pal.night, pal.a, 0.35);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = fr; ctx.lineWidth = 22; ctx.strokeRect(X0 - 8, Y0 - 8, X1 - X0 + 16, Y1 - Y0 + 16);
    ctx.strokeStyle = fh; ctx.lineWidth = 3; ctx.strokeRect(X0 - 19, Y0 - 19, X1 - X0 + 38, Y1 - Y0 + 38);
    ctx.strokeStyle = k.mix(pal.night, '#000000', 0.5); ctx.lineWidth = 6; ctx.strokeRect(X0, Y0, X1 - X0, Y1 - Y0);
  }
});
