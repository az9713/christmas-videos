// 012 Sleigh Flight Plan — chalkboard, palette aurora, loop 14 s.
// Persistent: the globe (outline, latitude and longitude, shading) and its 12 house marks.
// 0.3-2.4 s the side notes draw on; 0.8-10.8 s the dotted spiral path draws itself and the sleigh
// follows its head; each house gets a tick and a gift square (new hue) as the sleigh passes.
// 11.5-13.1 s the eraser sweeps right to left over everything but the globe; haze settles by 13.95 s.
piece({
  poster: 9.6,
  setup(k) {
    const r = k.rng(12), mk = () => k.layer(320, 180);
    const hz = mk(), sm = mk(), gr = mk(); hz.filter = 'blur(3px)'; sm.filter = 'blur(2px)';
    for (let i = 0; i < 30; i++) {
      hz.save(); hz.translate(r() * 320, r() * 180); hz.rotate((r() - 0.5) * 0.4);
      hz.fillStyle = `rgba(255,255,255,${0.012 + r() * 0.02})`; hz.fillRect(-20 - r() * 50, -2 - r() * 5, 40 + r() * 100, 4 + r() * 10); hz.restore();
    }
    for (let i = 0; i < 70; i++) {
      sm.save(); sm.translate(r() * 320, r() * 180); sm.rotate((r() - 0.5) * 0.3);
      sm.fillStyle = k.alpha(k.mix(k.pal.paper, k.pal.a, 0.3), 0.05 + r() * 0.1); sm.fillRect(-30 - r() * 60, -2 - r() * 4, 60 + r() * 120, 4 + r() * 8); sm.restore();
    }
    for (let i = 0; i < 1400; i++) { gr.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.05})`; gr.fillRect(Math.floor(r() * 320), Math.floor(r() * 180), 1, 1); }
    return { hz: hz.canvas, sm: sm.canvas, gr: gr.canvas };
  },
  draw(k, f, t, s) {
    const { ctx, pal, TAU, W, H } = k;
    const B = Math.floor(f / 2), ink = (c, m = 0.25) => k.mix(c, '#ffffff', m);
    const P = (a, b, e = k.ease.inOut) => e(k.clamp((t - a) / (b - a)));
    let G = 1;                                                // alpha multiplier for far-side (behind the globe) chalk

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
      al *= G;
      const S = sample(pts, Math.min(1, p)), n = S.length; if (!n) return;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = col;
      for (const [lw, a] of [[w + 3, al * 0.18], [w, al]]) {
        ctx.lineWidth = lw; ctx.globalAlpha = a; ctx.beginPath(); let pen = false;
        for (let i = 0; i < n; i++) {
          const [x, y, nx, ny, j] = S[i], h = k.hash(id * 61.7 + j * 3.37 + B * 17.9) - 0.5;
          if (i > 0 && i < n - 1 && k.hash(id * 7.3 + j * 5.1 + B * 3.3) < 0.035) { pen = false; continue; }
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
    const ell = (cx, cy, rx, ry, a0 = 0, a1 = TAU, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
    const hatch = (clip, cx, cy, R, ang, gap, col, p, id, w = 2.2) => {
      ctx.save(); clip(); const ux = Math.cos(ang), uy = Math.sin(ang);
      for (let o = -R, i = 0; o <= R; o += gap, i++) { const px = cx - uy * o, py = cy + ux * o; chalk([[px - ux * R, py - uy * R], [px + ux * R, py + uy * R]], col, w, p, id + i * 0.37, 0.6); }
      ctx.restore();
    };
    const dashes = (x0, y0, x1, y1, col, p, id, dl = 14, gl = 12) => {
      const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
      for (let d = 0, i = 0; d < L * p; d += dl + gl, i++) { const e = Math.min(d + dl, L); chalk([[x0 + ux * d, y0 + uy * d], [x0 + ux * e, y0 + uy * e]], col, 3.5, 1, id + i * 0.9, 0.7); }
    };
    const head = (x, y, ang, col, p, id) => chalk([[x - Math.cos(ang - 0.45) * 22, y - Math.sin(ang - 0.45) * 22], [x, y], [x - Math.cos(ang + 0.45) * 22, y - Math.sin(ang + 0.45) * 22]], col, 4.5, p, id);

    // ---- board ----
    const g = ctx.createRadialGradient(W * 0.4, H * 0.45, 80, W * 0.5, H * 0.5, 840);
    g.addColorStop(0, k.mix(pal.night, pal.a, 0.16)); g.addColorStop(1, k.mix(pal.night, '#000000', 0.3));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = true; ctx.globalAlpha = 0.7; ctx.drawImage(s.hz, 0, 0, W, H); ctx.globalAlpha = 1;

    // ---- globe geometry: orthographic, camera 0.38 rad above the equator; depth z > 0 is the near side ----
    const GX = 410, GY = 372, RG = 232, RP = 1.13 * RG, E = 0.38;
    const proj = (lat, lon, rad) => {
      const cl = Math.cos(lat), X = cl * Math.sin(lon), Y = Math.sin(lat), Z = cl * Math.cos(lon);
      return [GX + rad * X, GY - rad * (Y * Math.cos(E) - Z * Math.sin(E)), Y * Math.sin(E) + Z * Math.cos(E)];
    };
    const latU = u => (-50 + 100 * u) * Math.PI / 180, lonU = u => 0.6 + TAU * 2.25 * u;
    const pathAt = u => proj(latU(u), lonU(u), RP);
    const curve = (pf, a, b, n, col, w, p, id, al) => {          // split a 3D curve into near (solid) and far (faint) runs
      let run = [], near = true, c = 0;
      const flush = () => { if (run.length > 1) { G = near ? 1 : 0.32; chalk(run, col, w, p, id + c * 0.31, al); c++; } G = 1; };
      for (let i = 0; i <= n; i++) {
        const q = pf(a + (b - a) * i / n), nr = q[2] >= 0;
        if (nr !== near) { const keep = run.length ? run[run.length - 1] : null; flush(); run = keep ? [keep] : []; near = nr; }
        run.push([q[0], q[1]]);
      }
      flush();
    };
    const houses = Array.from({ length: 12 }, (_, h) => { const u = 0.05 + h * 0.9 / 11, q = proj(latU(u), lonU(u), RG); return { u, x: q[0], y: q[1], z: q[2], tp: 0.8 + 10 * u }; });
    const hues = [pal.a, pal.c, ink(pal.b, 0.35), pal.spark];

    // ---- persistent: the globe and the house marks ----
    ctx.save();
    chalk(ell(GX, GY, RG, RG, -Math.PI / 2, Math.PI * 1.5, 60), ink(pal.paper, 0.1), 5.5, 1, 1);
    for (const la of [-60, -30, 0, 30, 60]) curve(u => proj(la * Math.PI / 180, u, RG), 0, TAU, 56, ink(pal.b, 0.45), 3.2, 1, 10 + la * 0.1, 0.65);
    for (let m = 0; m < 6; m++) curve(u => proj(u, m * Math.PI / 6, RG), -Math.PI, Math.PI, 56, ink(pal.b, 0.45), 3.2, 1, 40 + m * 3, 0.65);
    hatch(() => { ctx.beginPath(); ctx.arc(GX, GY, RG - 3, 0, TAU); ctx.clip(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(GX - 62, GY - 52, RG, 0, TAU); ctx.clip('evenodd'); }, GX + 120, GY + 110, 150, 0.9, 16, ink(pal.b, 0.3), 1, 70, 2.6);
    ctx.restore();
    for (const [h, o] of houses.entries()) {
      const sc = 0.8 + 0.3 * o.z, near = o.z > -0.05, col = ink(pal.paper, 0.1), a = near ? 0.9 : 0.3, p = P(0.1 + h * 0.03, 0.9 + h * 0.03);
      const X = o.x, Y = o.y; G = a;
      chalk([[X - 11 * sc, Y + 8 * sc], [X - 11 * sc, Y - 5 * sc], [X + 11 * sc, Y - 5 * sc], [X + 11 * sc, Y + 8 * sc], [X - 11 * sc, Y + 8 * sc]], col, 3.6, p, 80 + h);
      chalk([[X - 15 * sc, Y - 5 * sc], [X, Y - 19 * sc], [X + 15 * sc, Y - 5 * sc]], col, 3.6, p, 95 + h);
      G = 1;
    }

    // ---- the scene that the eraser removes ----
    const scene = () => {
      // moon, wind arrow, dashed arrow at the right
      const mp = P(0.3, 1.3), mx = 1130, my = 128, mr = 54;
      const cres = [...ell(mx, my, mr, mr, -Math.PI / 2, -Math.PI * 1.5, 30), ...ell(mx, my, mr * 0.5, mr, Math.PI / 2, Math.PI * 1.5, 24)];
      chalk(cres, ink(pal.spark, 0.1), 4.5, mp, 200);
      hatch(() => { ctx.beginPath(); cres.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip(); }, mx - 20, my, 56, 0.8, 9, ink(pal.spark, 0.1), mp, 201);
      [[1010, 170, 5], [1040, 80, 4], [1215, 215, 5], [990, 105, 3.5]].forEach(([x, y, r], i) => { const q = P(0.8 + i * 0.15, 1.4 + i * 0.15); if (q > 0) { chalk([[x - r * 2, y], [x + r * 2, y]], pal.spark, 3, q, 210 + i * 2); chalk([[x, y - r * 2], [x, y + r * 2]], pal.spark, 3, q, 211 + i * 2); } });
      const wp = P(0.6, 2.2), wv = Array.from({ length: 41 }, (_, i) => { const u = i / 40, v = 1 - u; return [v ** 3 * 760 + 3 * v * v * u * 880 + 3 * v * u * u * 1000 + u ** 3 * 1170, v ** 3 * 300 + 3 * v * v * u * 200 + 3 * v * u * u * 410 + u ** 3 * 290]; });
      chalk(wv, ink(pal.a, 0.2), 5, wp, 220); head(1170, 290, -0.1, ink(pal.a, 0.2), P(2.0, 2.5), 221);
      chalk(ell(1160, 262, 24, 20, 3.4, 8.1, 24), ink(pal.a, 0.2), 4.5, P(1.6, 2.4), 222);
      dashes(770, 470, 1180, 470, ink(pal.c, 0.25), P(0.9, 2.4), 230); head(1190, 470, 0, ink(pal.c, 0.25), P(2.2, 2.6), 232);
      // counter of delivered gifts along the bottom right
      houses.forEach((o, h) => {
        const x = 770 + h * 39, y = 625, outl = P(1.0 + h * 0.04, 1.8 + h * 0.04), d = P(o.tp, o.tp + 0.5), col = hues[h % 4];
        chalk([[x, y], [x + 30, y], [x + 30, y + 30], [x, y + 30], [x, y]], ink(pal.paper, 0.1), 3.6, outl, 240 + h, 0.55);
        if (d > 0) hatch(() => { ctx.beginPath(); ctx.rect(x + 2, y + 2, 26, 26); ctx.clip(); }, x + 15, y + 15, 21, 0.8, 7, col, d, 260 + h * 3, 2.6);
      });
      // dotted flight path, drawn up to the head
      const uh = k.clamp((t - 0.8) / 10), NJ = 170;
      ctx.fillStyle = ink(pal.a, 0.25);
      for (let j = 0; j <= NJ; j++) {
        const u = j / NJ; if (u > uh) break;
        const q = pathAt(u), n = q[2] >= 0, hh = k.hash(300 + j * 1.7 + B * 9.1);
        ctx.globalAlpha = n ? 0.95 : 0.32; ctx.beginPath(); ctx.arc(q[0] + (hh - 0.5) * 2, q[1] + (k.hash(j * 2.3 + B) - 0.5) * 2, n ? 3.4 : 2.7, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // gifts and ticks at the houses already passed
      houses.forEach((o, h) => {
        const gp = P(o.tp, o.tp + 0.6, k.ease.out), col = hues[h % 4], sc = 0.8 + 0.3 * o.z; if (gp <= 0) return;
        G = o.z > -0.05 ? 1 : 0.4;
        const gx = o.x, gy = o.y - 36 * sc - 8;
        chalk([[gx - 9 * sc, gy + 9 * sc], [gx - 9 * sc, gy - 9 * sc], [gx + 9 * sc, gy - 9 * sc], [gx + 9 * sc, gy + 9 * sc], [gx - 9 * sc, gy + 9 * sc]], col, 4, gp, 400 + h);
        hatch(() => { ctx.beginPath(); ctx.rect(gx - 8 * sc, gy - 8 * sc, 16 * sc, 16 * sc); ctx.clip(); }, gx, gy, 14, 0.8, 6, col, gp, 420 + h * 3, 2.4);
        chalk([[o.x + 18 * sc, o.y + 2 * sc], [o.x + 24 * sc, o.y + 9 * sc], [o.x + 36 * sc, o.y - 8 * sc]], col, 4.2, P(o.tp + 0.2, o.tp + 0.7), 450 + h);
        G = 1;
      });
      // sleigh with two reindeer at the head of the path
      const ua = P(0.8, 1.3, k.ease.out), u1 = k.clamp((t - 0.8) / 10);
      if (ua > 0) {
        const q = pathAt(u1), q2 = pathAt(Math.min(1, u1 + 0.004)), q1 = pathAt(Math.max(0, u1 - 0.004));
        let dx = q2[0] - q1[0], dy = q2[1] - q1[1]; const flip = dx < 0; if (flip) { dx = -dx; dy = -dy; }
        const sc = (0.88 + 0.22 * (q[2] + 1) / 2) * 1.1, ph = TAU * 2.5 * t;
        G = (q[2] >= 0 ? 1 : 0.4) * ua;
        ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(Math.atan2(dy, dx) * 0.7); ctx.scale(flip ? -sc : sc, sc);
        const body = ink(pal.paper, 0.1), suit = pal.c;
        chalk([[-36, 15], [22, 15], [34, 9], [37, -2]], body, 4, 1, 500);
        chalk([[-34, -14], [-30, 6], [22, 6], [34, -10]], body, 4, 1, 501);
        chalk([[-20, 6], [-20, 15]], body, 3.5, 1, 502); chalk([[10, 6], [10, 15]], body, 3.5, 1, 503);
        chalk(ell(-26, -24, 12, 12, 0, TAU, 14), pal.b, 4, 1, 504); chalk([[-29, -36], [-24, -31], [-20, -37]], pal.b, 3.5, 1, 505);
        chalk(ell(2, -3, 15, 14, Math.PI, TAU, 14), suit, 4.5, 1, 506); chalk(ell(1, -27, 8.5, 8.5, 0, TAU, 14), ink(pal.paper, 0.2), 4, 1, 507);
        chalk([[-8, -31], [10, -31], [3, -50], [-8, -31]], suit, 4, 1, 508); chalk(ell(3, -52, 4, 4, 0, TAU, 8), ink(pal.paper, 0.2), 3.5, 1, 509);
        chalk(ell(1, -24, 7, 6, 0.2, Math.PI - 0.2, 8), ink(pal.paper, 0.2), 3.5, 1, 510);
        chalk([[34, -6], [62, -2], [96, 2], [130, 0]], pal.spark, 2.6, 1, 511, 0.6);
        [[78, pal.a, 0], [128, ink(pal.a, 0.3), Math.PI]].forEach(([ox, col, off], i) => {
          const oy = 0, sw = Math.sin(ph + off) * 9, sw2 = Math.sin(ph + off + Math.PI) * 9;
          chalk(ell(ox, oy - 4, 16, 8.5, 0, TAU, 18), col, 4, 1, 520 + i * 20);
          chalk([[ox + 12, oy - 8], [ox + 20, oy - 17]], col, 4, 1, 521 + i * 20); chalk(ell(ox + 24, oy - 20, 6.5, 6, 0, TAU, 10), col, 3.6, 1, 522 + i * 20);
          chalk([[ox + 22, oy - 26], [ox + 18, oy - 36], [ox + 13, oy - 39]], col, 3.4, 1, 523 + i * 20); chalk([[ox + 26, oy - 26], [ox + 31, oy - 35], [ox + 36, oy - 36]], col, 3.4, 1, 524 + i * 20);
          chalk([[ox + 9, oy + 3], [ox + 9 + sw, oy + 20]], col, 3.6, 1, 525 + i * 20); chalk([[ox - 10, oy + 3], [ox - 10 + sw2, oy + 20]], col, 3.6, 1, 526 + i * 20);
          chalk([[ox - 16, oy - 6], [ox - 21, oy - 11]], col, 3.4, 1, 527 + i * 20);
        });
        ctx.restore(); G = 1;
      }
    };

    // ---- eraser sweep, right to left, 11.5 - 13.1 s; smeared haze settles by 13.95 s ----
    const pe = k.clamp((t - 11.5) / 1.6), front = k.lerp(W + 170, -170, pe);
    const wob = y => 34 * Math.sin(y * 0.011 + 0.4) + 14 * Math.sin(y * 0.037);
    const edge = side => {                                   // side 1: unswept (left of the front), -1: swept
      ctx.beginPath(); ctx.moveTo(side > 0 ? -500 : W + 500, -10);
      for (let y = -10; y <= H + 30; y += 20) ctx.lineTo(front + wob(y), y);
      ctx.lineTo(side > 0 ? -500 : W + 500, H + 30); ctx.closePath();
    };
    ctx.save(); edge(1); ctx.clip(); scene(); ctx.restore();
    ctx.save(); edge(-1); ctx.clip(); ctx.globalAlpha = 0.45 * (1 - k.smooth(13.1, 13.95, t)); ctx.drawImage(s.sm, 0, 0, W, H); ctx.restore();
    if (pe > 0 && pe < 1) {
      const ey = H / 2 + 240 * Math.sin(pe * TAU * 2.5 + 0.9);
      ctx.save(); ctx.translate(front + wob(ey) - 22, ey); ctx.rotate(-0.12 * Math.cos(pe * TAU * 2.5));
      ctx.fillStyle = k.mix(pal.b, '#000000', 0.2); ctx.beginPath(); ctx.roundRect(-34, -64, 68, 128, 10); ctx.fill();
      ctx.fillStyle = k.mix(pal.paper, pal.night, 0.55); ctx.beginPath(); ctx.roundRect(32, -64, 20, 128, 6); ctx.fill();
      ctx.restore();
    }

    // ---- board rim and fine grain ----
    ctx.globalAlpha = 0.5; ctx.drawImage(s.gr, 0, 0, W, H); ctx.globalAlpha = 1;
    ctx.fillStyle = k.mix(pal.b, '#000000', 0.5);
    ctx.fillRect(0, 0, W, 12); ctx.fillRect(0, H - 12, W, 12); ctx.fillRect(0, 0, 12, H); ctx.fillRect(W - 12, 0, 12, H);
  }
});
