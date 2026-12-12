// 048 Party Popper — flat-vector, palette frost, loop 10 s.
// One function of s = seconds since the pop. t 0-1 wind-up (s = 0 pose reached at t = 1),
// t 1-5 s = t - 1 (burst, thick air, hang), t 5-9 s = 9 - t (exact reverse), t 9-10 the cone
// rings out of the wind-up pose back to rest, which is the pose at t = 0.
// Every confetti piece, ribbon and puff depends on s only, so the reverse retraces the same
// paths. Size is 0 at s = 0 (inside the cone). Drift terms are sin^2 with whole counts so the
// velocity is 0 at s = 0 and s = 4 (no kink at the turnaround at t = 5).
piece({
  poster: 3.2,
  setup(k) {
    const g = k.layer(320, 180), r = k.rng(48);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = r() < 0.5 ? k.alpha(k.pal.night, 0.08) : 'rgba(255,255,255,0.3)';
      g.fillRect(Math.floor(r() * 320), Math.floor(r() * 180), 1, 1);
    }
    return { grain: g.canvas };
  },
  draw(k, f, t, st) {
    const { ctx, pal, TAU } = k;
    const PI = Math.PI, ph = t / k.dur, mix = k.mix;
    const circle = (x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
    const rrect = (x, y, w, h, rad, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x, y, w, h, rad); ctx.fill(); };
    const tint = (c, x) => mix(c, pal.paper, x);

    // ---- time: s (seconds since the pop) and the cone pose ----
    const dev = s => Math.exp(-4 * s) * Math.cos(14 * s);            // 1 at the pop, rings out to 0
    let s = 0, pose;
    if (t < 1) pose = k.ease.inOut(t);                               // wind-up: rest 0 -> peak 1
    else if (t < 5) { s = t - 1; pose = dev(s); }
    else if (t < 9) { s = 9 - t; pose = dev(s); }
    else { const u = t - 9; pose = dev(u) * (1 - k.smooth(0.6, 1, u)); }

    // ---- background: pale disc, pale digits, floor band ----
    ctx.fillStyle = pal.paper; ctx.fillRect(0, 0, k.W, k.H);
    const bob = 8 * Math.sin(TAU * ph);                              // whole cycle per loop
    circle(930 + 6, 340 + bob + 6, 290, tint(pal.c, 0.78));
    circle(930, 340 + bob, 290, tint(pal.b, 0.55));
    ctx.font = 'bold 300px system-ui, "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = tint(pal.c, 0.82); ctx.fillText('2027', 836 + 6, 500 + bob + 6);
    ctx.fillStyle = tint(pal.a, 0.5); ctx.fillText('2027', 836, 500 + bob);
    ctx.fillStyle = tint(pal.a, 0.8); ctx.fillRect(0, 650, k.W, 70);
    ctx.fillStyle = tint(pal.a, 0.6); ctx.fillRect(0, 646, k.W, 4);

    // ---- geometry ----
    const A0 = -40 * PI / 180, dir = [Math.cos(A0), Math.sin(A0)];
    const PV = [200, 590], CL = 340;                                  // pivot (hand), cone length
    const M = [PV[0] + CL * dir[0], PV[1] + CL * dir[1]];             // mouth centre at rest
    const E = s => (1 - Math.exp(-s / 0.6)) / (1 - Math.exp(-4 / 0.6));   // 0 at s = 0, 1 at s = 4

    // ---- puff at the pop ----
    if (s > 0 && s < 1.2) {
      const a = 0.5 * Math.exp(-s / 0.3), R = 24 + 170 * (1 - Math.exp(-s / 0.22));
      circle(M[0], M[1], R, k.alpha(pal.b, a));
    }

    // ---- three long ribbons that uncurl ----
    const ribbons = [{ h: -62, L: 560, c: pal.a, ph: 0.0 }, { h: -28, L: 720, c: pal.c, ph: 1.7 }, { h: 4, L: 640, c: mix(pal.a, pal.c, 0.5), ph: 3.1 }];
    if (s > 0.001) for (const rb of ribbons) {
      const len = rb.L * E(s), kap = (6 / rb.L) * Math.exp(-s / 1.1), N = 44, sw = 1.4 * Math.pow(Math.sin(PI * s / 4), 2);
      const pts = []; let x = M[0], y = M[1];
      for (let i = 0; i <= N; i++) {
        pts.push([x, y]);
        const l = len * i / N, a = rb.h * PI / 180 + kap * l + 0.32 * Math.sin(l / 58 + rb.ph + sw) * k.smooth(0, 1, s);
        x += Math.cos(a) * len / N; y += Math.sin(a) * len / N;
      }
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const [o, col, wd] of [[4, pal.b, 15], [0, rb.c, 15]]) {
        ctx.strokeStyle = col; ctx.lineWidth = wd * k.smooth(0, 0.15, s); ctx.beginPath();
        pts.forEach(([px, py], i) => (i ? ctx.lineTo(px + o, py + o) : ctx.moveTo(px + o, py + o))); ctx.stroke();
      }
    }

    // ---- cone and mitten (drawn before the confetti so pieces fly out over the mouth) ----
    const theta = 0.4 * pose, sq = 1 - 0.17 * pose, wide = 1 + 0.08 * pose;
    // cuff and arm behind the hand (fixed)
    ctx.save(); ctx.translate(PV[0], PV[1]); ctx.rotate(135 * PI / 180);
    rrect(0 + 4, -50 + 4, 300, 100, 30, tint(pal.b, 0.2)); rrect(0, -50, 300, 100, 30, mix(pal.c, pal.night, 0.25));
    rrect(20, -58, 54, 116, 16, mix(pal.c, '#ffffff', 0.3));
    ctx.restore();
    ctx.save(); ctx.translate(PV[0], PV[1]); ctx.rotate(A0 + theta); ctx.scale(sq, wide);
    const HW = 118, cone = o => { ctx.beginPath(); ctx.moveTo(-10 + o, -34 + o); ctx.lineTo(CL + o, -HW + o); ctx.lineTo(CL + o, HW + o); ctx.lineTo(-10 + o, 34 + o); ctx.closePath(); };
    ctx.fillStyle = pal.b; cone(5); ctx.fill();                       // print offset
    ctx.save(); cone(0); ctx.clip();
    ctx.fillStyle = pal.a; ctx.fillRect(-20, -HW, CL + 40, 2 * HW);
    const stripes = [[80, 150, '#ffffff'], [150, 215, pal.c], [215, 270, '#ffffff'], [270, 340, pal.c]];
    for (const [x0, x1, c] of stripes) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x0, -HW); ctx.lineTo(x1, -HW); ctx.lineTo(x1, HW); ctx.lineTo(x0, HW); ctx.fill(); }
    ctx.restore();
    rrect(CL - 12, -HW - 12, 30, 2 * HW + 24, 14, mix(pal.c, pal.night, 0.3));    // rim
    ctx.restore();
    // mitten: palm circle, thumb, over the narrow end
    ctx.save(); ctx.translate(PV[0], PV[1]); ctx.rotate(theta * 0.4);
    circle(5, 5, 66, pal.b); circle(0, 0, 66, mix(pal.c, pal.night, 0.4));
    circle(40 + 5, -50 + 5, 28, pal.b); circle(40, -50, 28, mix(pal.c, pal.night, 0.4));
    rrect(-40, 26, 70, 14, 7, mix(pal.c, pal.night, 0.15));
    ctx.restore();

    // ---- confetti: 60 pieces, each a function of s only ----
    if (s > 0.001) {
      const cols = [pal.a, pal.c, mix(pal.c, pal.night, 0.3), mix(pal.a, pal.night, 0.25), mix(pal.c, '#ffffff', 0.25), mix(pal.a, pal.c, 0.5)];
      const sz = k.smooth(0, 0.1, s), es = E(s), drift = m => Math.pow(Math.sin(PI * m * s / 4), 2);
      for (let i = 0; i < 60; i++) {
        const h = j => k.hash(i * 11 + j);
        const th = -0.2 + (h(1) - 0.5) * 2.5, ca = Math.cos(th), sa = Math.sin(th);
        let rmax = 1e9;
        if (ca > 0.01) rmax = Math.min(rmax, (1200 - M[0]) / ca);
        if (sa < -0.01) rmax = Math.min(rmax, (M[1] - 70) / -sa);
        if (sa > 0.01) rmax = Math.min(rmax, (630 - M[1]) / sa);
        const R = rmax * (0.25 + 0.75 * Math.pow(h(2), 0.8)) * 0.96, m = 1 + Math.floor(h(3) * 2);
        const gx = 26 * (h(4) - 0.5) * 2, gy = 40 * k.smooth(0, 4, s);
        const x = M[0] + ca * R * es + gx * drift(m), y = M[1] + sa * R * es + gy;
        const rot = h(5) * TAU + (h(6) - 0.5) * 14 * es + 0.5 * (h(7) - 0.5) * drift(1);
        const flip = 0.3 + 0.7 * Math.abs(Math.cos(h(8) * TAU + (3 + 4 * h(9)) * es + 0.8 * drift(m)));
        const size = (20 + 24 * h(10)) * sz, c = cols[i % 6], type = i % 4;
        for (const [o, col] of [[3.5, tint(pal.b, 0.1)], [0, c]]) {
          ctx.save(); ctx.translate(x + o, y + o); ctx.rotate(rot); ctx.scale(1, flip); ctx.fillStyle = col; ctx.strokeStyle = col;
          if (type === 0) { ctx.beginPath(); ctx.arc(0, 0, size * 0.62, 0, TAU); ctx.fill(); }
          else if (type === 1) { ctx.beginPath(); ctx.moveTo(-size * 0.8, size * 0.6); ctx.lineTo(size * 0.8, size * 0.6); ctx.lineTo(0, -size * 0.8); ctx.fill(); }
          else if (type === 2) { ctx.beginPath(); ctx.arc(0, 0, size * 0.8, PI, 0); ctx.fill(); }
          else { ctx.lineWidth = Math.max(0.1, size * 0.28); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, size * 0.9, size * 1.1, -PI * 0.85, -PI * 0.15); ctx.stroke(); }
          ctx.restore();
        }
      }
    }

    // ---- coarse screen-print grain ----
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(st.grain, 0, 0, k.W, k.H);
  }
});
