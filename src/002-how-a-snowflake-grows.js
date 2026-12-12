// 002 How a Snowflake Grows — chalkboard, palette midnight, loop 14 s.
// Everything is a pure function of t. Chalk lines are static polylines drawn with a progress p
// (0..1 of their length); the dab jitter is seeded by (shape id, dab index, floor(f/2)) so lines boil
// on 2s. Stages: hexagon 0.5-1.5 s, arms (hue b) 1.3-4.6, side branches (hue c) 4.3-8.6,
// end forks (hue spark) 8.4-10.3. Hold, eraser sweep left to right 11-12.8, haze settles by 13.95.
piece({
  poster: 10.4,
  setup(k) {
    const r = k.rng(21), mk = () => k.layer(320, 180);
    const hz = mk(), sm = mk(), gr = mk(); hz.filter = "blur(3px)"; sm.filter = "blur(2px)";
    for (let i = 0; i < 30; i++) {                         // ghost of old eraser swipes (always on the board)
      hz.save(); hz.translate(r() * 320, r() * 180); hz.rotate((r() - 0.5) * 0.4);
      hz.fillStyle = `rgba(255,255,255,${0.012 + r() * 0.02})`; hz.fillRect(-20 - r() * 50, -2 - r() * 5, 40 + r() * 100, 4 + r() * 10); hz.restore();
    }
    for (let i = 0; i < 70; i++) {                         // fresh smear of the eraser sweep
      sm.save(); sm.translate(r() * 320, r() * 180); sm.rotate((r() - 0.5) * 0.3);
      sm.fillStyle = k.alpha(k.mix(k.pal.c, '#ffffff', 0.3), 0.05 + r() * 0.1); sm.fillRect(-30 - r() * 60, -2 - r() * 4, 60 + r() * 120, 4 + r() * 8); sm.restore();
    }
    for (let i = 0; i < 1400; i++) { gr.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.05})`; gr.fillRect(Math.floor(r() * 320), Math.floor(r() * 180), 1, 1); }
    return { hz: hz.canvas, sm: sm.canvas, gr: gr.canvas };
  },
  draw(k, f, t, s) {
    const { ctx, pal, TAU, W, H } = k;
    const B = Math.floor(f / 2), ink = (c, m = 0.25) => k.mix(c, '#ffffff', m);
    const P = (a, b, e = k.ease.inOut) => e(k.clamp((t - a) / (b - a)));

    // ---- chalk kit: sample a polyline up to progress p, stroke it wobbly and broken, then add dust ----
    const sample = (pts, p) => {
      let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const end = L * p, STEP = 7, out = []; let acc = 0, nd = 0, last = -9;
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], sl = Math.hypot(x1 - x0, y1 - y0); if (!sl) continue;
        const ux = (x1 - x0) / sl, uy = (y1 - y0) / sl, se = acc + sl;
        while (nd <= se && nd <= end) { const u = nd - acc; out.push([x0 + ux * u, y0 + uy * u, -uy, ux, Math.round(nd / STEP)]); last = nd; nd += STEP; }
        if (end <= se) { if (end - last > 0.5) { const u = end - acc; out.push([x0 + ux * u, y0 + uy * u, -uy, ux, 999]); } break; }
        acc = se;
      }
      return out;
    };
    const chalk = (pts, col, w, p, id, al = 0.9) => {
      if (p <= 0) return;
      const S = sample(pts, Math.min(1, p)), n = S.length; if (!n) return;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = col;
      for (const [lw, a] of [[w + 3, al * 0.18], [w, al]]) {
        ctx.lineWidth = lw; ctx.globalAlpha = a; ctx.beginPath(); let pen = false;
        for (let i = 0; i < n; i++) {
          const [x, y, nx, ny, j] = S[i], h = k.hash(id * 61.7 + j * 3.37 + B * 17.9) - 0.5;
          if (i > 0 && i < n - 1 && k.hash(id * 7.3 + j * 5.1 + B * 3.3) < 0.035) { pen = false; continue; }   // a break in the chalk
          const X = x + nx * h * 3, Y = y + ny * h * 3;
          if (pen) ctx.lineTo(X, Y); else { ctx.moveTo(X, Y); ctx.lineTo(X + 0.1, Y); } pen = true;
        }
        ctx.stroke();
      }
      ctx.fillStyle = col;
      for (let i = 0; i < n; i++) {
        const [x, y, nx, ny, j] = S[i], r1 = k.hash(id * 13.1 + j * 7.7 + B * 5.3), r2 = k.hash(id * 3.7 + j * 11.3 + B * 2.9);
        if (r1 < 0.6) { ctx.globalAlpha = al * (0.3 + 0.5 * r2); const o = (r2 - 0.5) * (w + 6); ctx.fillRect(x + nx * o + r1 * 4, y + ny * o, 1.6, 1.6); }
      }
      ctx.globalAlpha = 1;
    };
    const arc = (cx, cy, r, a0, a1, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
    const hatch = (clip, cx, cy, R, ang, gap, col, p, id) => {
      ctx.save(); ctx.beginPath(); clip(); ctx.clip();
      const ux = Math.cos(ang), uy = Math.sin(ang);
      for (let o = -R, i = 0; o <= R; o += gap, i++) { const px = cx - uy * o, py = cy + ux * o; chalk([[px - ux * R, py - uy * R], [px + ux * R, py + uy * R]], col, 2.2, p, id + i * 0.37, 0.6); }
      ctx.restore();
    };
    const dashes = (x0, y0, x1, y1, col, p, id, dl = 12, gl = 12) => {
      const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
      for (let d = 0, i = 0; d < L * p; d += dl + gl, i++) { const e = Math.min(d + dl, L); chalk([[x0 + ux * d, y0 + uy * d], [x0 + ux * e, y0 + uy * e]], col, 2.4, 1, id + i * 0.9, 0.4); }
    };

    // ---- board ----
    const g = ctx.createRadialGradient(W * 0.45, H * 0.45, 80, W * 0.5, H * 0.5, 840);
    g.addColorStop(0, k.mix(pal.night, pal.a, 0.22)); g.addColorStop(1, k.mix(pal.night, '#000000', 0.3));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = true; ctx.globalAlpha = 0.7; ctx.drawImage(s.hz, 0, 0, W, H); ctx.globalAlpha = 1;

    // ---- the flake: centre, stages, measurements ----
    const cx = 520, cy = 372, R = 262, R0 = 34;
    const pDot = P(0.2, 0.6), pHex = P(0.5, 1.5), pArm = P(1.3, 4.6), pFork = P(8.4, 10.3);
    const ext = R0 + (R - R0) * pArm + 25 * pFork;          // how far the flake reaches
    const ringR = 62 + (ext - R0);                          // the dotted circle follows the reach
    const scene = () => {
      for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * TAU / 6; dashes(cx - Math.cos(a) * (R + 30), cy - Math.sin(a) * (R + 30), cx + Math.cos(a) * (R + 30), cy + Math.sin(a) * (R + 30), ink(pal.a, 0.5), P(0.3 + i * 0.1, 1.6), 100 + i); }
      // ruler at the left with a marker at the flake's reach, and a guide line to it
      const rx = 118, ruler = P(0.4, 1.4);
      chalk([[rx, cy], [rx, cy - 330]], ink(pal.a, 0.5), 3.5, ruler, 110);
      for (let i = 0; i <= 8; i++) chalk([[rx - (i % 2 ? 9 : 17), cy - i * 41], [rx + (i % 2 ? 9 : 17), cy - i * 41]], ink(pal.a, 0.5), 3, P(0.5 + i * 0.05, 1.3), 111 + i);
      if (pHex > 0) {
        const my = cy - ext, m = P(1.0, 1.5);
        chalk([[rx + 16, my - 11], [rx + 44, my], [rx + 16, my + 11], [rx + 16, my - 11]], ink(pal.b, 0.3), 3, m, 130);
        dashes(rx + 56, my, cx, my, ink(pal.b, 0.3), m, 131, 10, 16);
      }
      // dotted measuring circle with tick marks, drawn once the hexagon starts
      const rr = ringR, pr = P(0.6, 1.5);
      ctx.fillStyle = ink(pal.b, 0.35);
      for (let i = 0, m = Math.floor(90 * pr); i < m; i++) {
        const a = -Math.PI / 2 + i / 90 * TAU, h = k.hash(140 + i * 1.7 + B * 9.1), q = rr + (h - 0.5) * 2;
        ctx.globalAlpha = 0.5 + 0.35 * h; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * q, cy + Math.sin(a) * q, 2.4, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + i * TAU / 12, l = i % 2 ? 11 : 18; chalk([[cx + Math.cos(a) * (rr + 8), cy + Math.sin(a) * (rr + 8)], [cx + Math.cos(a) * (rr + 8 + l), cy + Math.sin(a) * (rr + 8 + l)]], ink(pal.b, 0.35), 3, pr, 150 + i, 0.8); }
      // dot and hexagon
      const hexPts = Array.from({ length: 7 }, (_, i) => [cx + Math.cos(-Math.PI / 2 + i * TAU / 6) * R0, cy + Math.sin(-Math.PI / 2 + i * TAU / 6) * R0]);
      chalk(arc(cx, cy, 6, 0, TAU, 14), ink(pal.c, 0.5), 4.5, pDot, 160);
      hatch(() => ctx.arc(cx, cy, 6, 0, TAU), cx, cy, 6, 0.8, 4, ink(pal.c, 0.5), pDot, 161);
      chalk(hexPts, ink(pal.c, 0.5), 6, pHex, 162);
      hatch(() => { hexPts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); }, cx, cy, R0, 0.6, 11, ink(pal.c, 0.45), P(1.0, 1.9), 163);
      // arms, branches, forks
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + i * TAU / 6, ux = Math.cos(a), uy = Math.sin(a);
        chalk([[cx + ux * R0, cy + uy * R0], [cx + ux * R, cy + uy * R]], ink(pal.b, 0.2), 7, pArm, 170 + i);
        [[90, 84, 18], [155, 64, 15], [215, 42, 12]].forEach(([d, l, lf], q) => {
          const px = cx + ux * d, py = cy + uy * d, t0 = 4.3 + q * 1.3 + i * 0.04;
          for (const sd of [-1, 1]) {
            const ba = a + sd * Math.PI / 3, bx = px + Math.cos(ba) * l, by = py + Math.sin(ba) * l;
            chalk([[px, py], [bx, by]], ink(pal.c, 0.15), 6, P(t0, t0 + 1.5), 200 + i * 10 + q * 2 + (sd + 1) / 2);
            for (const fs of [-1, 1]) {
              const fa = ba + fs * 0.75;
              chalk([[bx, by], [bx + Math.cos(fa) * lf, by + Math.sin(fa) * lf]], pal.spark, 5, P(8.5 + q * 0.1, 10.3), 300 + i * 20 + q * 4 + sd * 2 + fs);
            }
          }
        });
        for (const fs of [-1, 1]) chalk([[cx + ux * R, cy + uy * R], [cx + ux * R + Math.cos(a + fs * 0.7) * 34, cy + uy * R + Math.sin(a + fs * 0.7) * 34]], pal.spark, 5.5, pFork, 450 + i * 2 + fs);
      }
      // legend at the right: one hatched disc and a tally per stage, in the stage hue
      [[pal.b, 1.3, 0.2], [pal.c, 4.3, 0.15], [pal.spark, 8.4, 0.05]].forEach(([c, t0, m], q) => {
        const y = 236 + q * 136, lp = P(t0, t0 + 0.9), col = ink(c, m + 0.1);
        chalk(arc(1010, y, 34, -Math.PI / 2, Math.PI * 1.5, 36), col, 5.5, lp, 500 + q);
        hatch(() => ctx.arc(1010, y, 34, 0, TAU), 1010, y, 34, 0.7 + q * 0.5, 9, col, lp, 510 + q * 10);
        for (let j = 0; j <= q; j++) chalk([[1076 + j * 24, y - 20], [1076 + j * 24, y + 20]], col, 4, P(t0 + 0.3 + j * 0.15, t0 + 0.9 + j * 0.15), 520 + q * 4 + j);
        if (q < 2) { chalk([[1010, y + 44], [1010, y + 92]], ink(pal.a, 0.5), 3.5, P(t0 + 1, t0 + 1.8), 530 + q); chalk([[999, y + 80], [1010, y + 94], [1021, y + 80]], ink(pal.a, 0.5), 3.5, P(t0 + 1.4, t0 + 1.9), 535 + q); }
      });
    };

    // ---- eraser sweep, left to right, 11 - 12.8 s; smeared haze settles by 13.95 s ----
    const pe = k.clamp((t - 11) / 1.8), front = k.lerp(-170, W + 170, pe);
    const wob = y => 34 * Math.sin(y * 0.011 + 1.3) + 14 * Math.sin(y * 0.037);
    const edge = side => {
      ctx.beginPath(); ctx.moveTo(side > 0 ? W + 500 : -500, -10);
      for (let y = -10; y <= H + 30; y += 20) ctx.lineTo(front + wob(y), y);
      ctx.lineTo(side > 0 ? W + 500 : -500, H + 30); ctx.closePath();
    };
    ctx.save(); edge(1); ctx.clip(); scene(); ctx.restore();
    ctx.save(); edge(-1); ctx.clip(); ctx.globalAlpha = 0.45 * (1 - k.smooth(12.8, 13.95, t)); ctx.drawImage(s.sm, 0, 0, W, H); ctx.restore();
    if (pe > 0 && pe < 1) {
      const ey = H / 2 + 250 * Math.sin(pe * TAU * 2.5 + 0.4);
      ctx.save(); ctx.translate(front + wob(ey) + 22, ey); ctx.rotate(0.12 * Math.cos(pe * TAU * 2.5));
      ctx.fillStyle = k.mix(pal.a, '#000000', 0.2); ctx.beginPath(); ctx.roundRect(-34, -64, 68, 128, 10); ctx.fill();
      ctx.fillStyle = k.mix(pal.c, pal.night, 0.55); ctx.beginPath(); ctx.roundRect(-52, -64, 20, 128, 6); ctx.fill();
      ctx.restore();
    }

    // ---- board rim and fine grain ----
    ctx.globalAlpha = 0.5; ctx.drawImage(s.gr, 0, 0, W, H); ctx.globalAlpha = 1;
    ctx.fillStyle = k.mix(pal.a, '#000000', 0.55);
    ctx.fillRect(0, 0, W, 12); ctx.fillRect(0, H - 12, W, 12); ctx.fillRect(0, 0, 12, H); ctx.fillRect(W - 12, 0, 12, H);
  }
});
