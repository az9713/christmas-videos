// 044 Clock Strikes Twelve — neon-line, palette midnight, loop 12 s.
// 0-8 s the second hand sweeps its last 48 degrees in real time (6 deg/s); minute and hour hands
// creep up to twelve (offsets exaggerated so the creep can be seen). At 8 s all three point up:
// three rings leave the outer ring, the two bells rock with vibration arcs, the ticks light in a
// wave. 10.5-12 s the hands spin backward to the start pose. Every pulse is gone by 11.8 s, so
// frame 12 equals frame 0. All angles below are degrees clockwise from twelve o'clock.

// ---- neon helpers: every line is a polyline with arc length, stroked over a sub-range ----
function nLine(pts) {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { p: pts, cum, len: cum[cum.length - 1] };
}
function nArc(cx, cy, rx, ry, a0, a1, n) {
  const o = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
  return nLine(o);
}
function nStroke(k, hue, g, w) {
  const ctx = k.ctx, core = k.mix(hue, '#ffffff', 0.62), gg = Math.min(g, 1.6);
  ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  [[34, 0.05], [18, 0.11], [10, 0.22]].forEach(([lw, al]) => { ctx.lineWidth = lw * w; ctx.strokeStyle = k.alpha(hue, al * gg); ctx.stroke(); });
  ctx.lineWidth = 4 * w; ctx.strokeStyle = k.alpha(core, Math.min(1, 0.9 * g)); ctx.stroke();
}
// Draws the part of line L between fractions p0 and p1 of its length, brightness g, width scale w.
function nTube(k, L, hue, p0, p1, g, w) {
  if (g <= 0.003 || p1 - p0 <= 0.0005) return;
  const ctx = k.ctx, P = L.p, C = L.cum, a = k.clamp(p0) * L.len, b = k.clamp(p1) * L.len;
  ctx.beginPath();
  let on = false;
  for (let i = 1; i < P.length; i++) {
    const s0 = C[i - 1], s1 = C[i];
    if (s1 <= a || s0 >= b) continue;
    const d = s1 - s0 || 1, u0 = (Math.max(a, s0) - s0) / d, u1 = (Math.min(b, s1) - s0) / d;
    if (!on) { ctx.moveTo(P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u0, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u0); on = true; }
    ctx.lineTo(P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u1, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u1);
  }
  if (on) nStroke(k, hue, g, w || 1);
}
function nDot(k, x, y, hue, g, w) {
  if (g <= 0.003) return;
  k.ctx.beginPath(); k.ctx.moveTo(x, y); k.ctx.lineTo(x + 0.01, y); nStroke(k, hue, g, w || 1);
}

piece({
  poster: 8.8,
  setup(k) {
    const CX = 640, CY = 400, R = 235, S = { CX, CY, R };
    S.outer = nArc(CX, CY, R, R, 0, k.TAU, 120);
    S.inner = nArc(CX, CY, 205, 205, 0, k.TAU, 120);
    S.rings = nArc(CX, CY, 1, 1, 0, k.TAU, 120);              // unit circle, scaled when drawn
    S.ticks = [];
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6 - Math.PI / 2, major = i % 3 === 0, r0 = major ? 158 : 168, r1 = 192;
      S.ticks.push(nLine([[CX + r0 * Math.cos(a), CY + r0 * Math.sin(a)], [CX + r1 * Math.cos(a), CY + r1 * Math.sin(a)]]));
    }
    S.feet = [-1, 1].map(s => nLine([[CX + s * 110, CY + 208], [CX + s * 150, CY + 262]]));
    // bell in local coordinates, base centre at origin, axis pointing to -y
    S.dome = nArc(0, 0, 46, 50, Math.PI, k.TAU, 28);
    S.rim = nLine([[-50, 0], [50, 0]]);
    S.knob = nLine([[0, -58], [0, -66]]);
    S.post = nLine([[0, 0], [0, 34]]);
    S.vib = [58, 74].map(r => [nArc(0, -22, r, r, -0.5, 0.5, 10), nArc(0, -22, r, r, Math.PI - 0.5, Math.PI + 0.5, 10)]);
    return S;
  },
  draw(k, f, t, S) {
    const { ctx, pal } = k, { CX, CY, R } = S, DEG = Math.PI / 180;
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.fillStyle = pal.night; ctx.fillRect(0, 0, k.W, k.H);

    // ---- hand angles ----
    const sp = k.ease.inOut(k.clamp((t - 10.5) / 1.5));
    const secA = (t < 8 ? -48 + 6 * t : 0) - 768 * sp;
    const minA = -26 * (1 - k.clamp(t / 8)) - 386 * sp;
    const houA = -10 * (1 - k.clamp(t / 8)) - 369 * sp;

    // glow breathes up once at 8 s and settles by 10.8 s
    const glow = 1 + 0.3 * k.smooth(8, 8.15, t) * (1 - k.smooth(8.15, 10.8, t));

    // ---- three rings leave the outer ring ----
    for (let j = 0; j < 3; j++) {
      const u = (t - 8 - 0.35 * j) / 1.5;
      if (u <= 0 || u >= 1) continue;
      const r = R + 330 * k.ease.out(u);
      nTubeScaled(k, S.rings, CX, CY, r, pal.b, 0.85 * Math.pow(1 - u, 1.4), 1 + 0.6 * u);
    }

    // ---- clock body ----
    nTube(k, S.outer, pal.b, 0, 1, 1.0 * glow, 1.15);
    nTube(k, S.inner, k.mix(pal.a, pal.b, 0.55), 0, 1, 0.8 * glow, 0.8);
    S.feet.forEach(l => nTube(k, l, pal.a, 0, 1, 0.9, 0.9));

    // ---- ticks: lit in a wave starting at 8 s, steady until 10.2 s, settle by 11.7 s ----
    for (let i = 0; i < 12; i++) {
      const ti = 8 + 1.5 * i / 12;
      const lit = k.smooth(ti, ti + 0.25, t) * (1 - k.smooth(10.2, 11.7, t));
      const bump = Math.exp(-Math.pow((t - ti - 0.1) / 0.22, 2)) * (t > 8 ? 1 : 0);
      const major = i % 3 === 0;
      nTube(k, S.ticks[i], k.mix(pal.c, pal.spark, lit), 0, 1, (0.55 + 0.45 * lit + 0.6 * bump) * glow, major ? 1.25 : 0.9);
    }

    // ---- bells ----
    const env = k.smooth(8, 8.12, t) * (1 - k.smooth(8.6, 10.4, t));
    const osc = Math.sin(k.TAU * 3 * (t - 8));
    [-1, 1].forEach((side, bi) => {
      const ang = side * 38 * DEG, px = CX + (R + 30) * Math.sin(ang), py = CY - (R + 30) * Math.cos(ang);
      const rock = 0.2 * env * osc * side;                // mirror-image rocking
      ctx.save(); ctx.translate(px, py); ctx.rotate(ang + rock);
      nTube(k, S.post, pal.a, 0, 1, 0.9, 0.9);
      nTube(k, S.dome, pal.c, 0, 1, 1.0 * glow, 1.1);
      nTube(k, S.rim, pal.c, 0, 1, 0.9 * glow, 1.0);
      nTube(k, S.knob, pal.c, 0, 1, 0.9, 0.9);
      const vg = env * (0.5 + 0.5 * osc * side) * 0.9;
      S.vib.forEach(pair => pair.forEach(l => nTube(k, l, pal.spark, 0, 1, vg, 0.7)));
      ctx.restore();
    });

    // ---- hands ----
    const hand = (A, L, wd, hue, w, g) => {
      const a = A * DEG, sx = Math.sin(a), cx = Math.cos(a);
      const rot = (x, y) => [CX + x * cx - y * sx, CY + x * sx + y * cx];
      return () => nTube(k, nLine([rot(0, 22), rot(-wd, -20), rot(0, -L), rot(wd, -20), rot(0, 22)]), hue, 0, 1, g, w);
    };
    hand(houA, 118, 16, pal.c, 1.2, 1.0 * glow)();
    hand(minA, 172, 12, pal.b, 1.0, 1.0 * glow)();
    {
      const a = secA * DEG, sx = Math.sin(a), cx = Math.cos(a);
      nTube(k, nLine([[CX - 38 * sx, CY + 38 * cx], [CX + 178 * sx, CY - 178 * cx]]), pal.spark, 0, 1, 1.0 * glow, 0.75);
      nDot(k, CX - 44 * sx, CY + 44 * cx, pal.spark, 0.9, 1.1);
    }
    nDot(k, CX, CY, pal.spark, 1.0, 1.6);
    ctx.globalCompositeOperation = 'source-over';
  }
});

// A unit-circle line drawn at radius r around (cx, cy), keeping the tube thickness.
function nTubeScaled(k, L, cx, cy, r, hue, g, w) {
  const pts = L.p.map(q => [cx + (q[0] - cx) * r, cy + (q[1] - cy) * r]);
  nTube(k, nLine(pts), hue, 0, 1, g, w);
}
