// 001 The Snowman Who Wanted a Scarf — cut-paper, palette holly, story 36 s.
// Beats: 0-6 snow starts, snowman shivers and looks at his bare neck. 6-14 a red bird drops a red strip,
// a green rabbit hops in with a gold strip. 14-24 the strips weave (over-under) into a scarf that pops on.
// 24-33 he tips his hat, the bird lands on it, the rabbit leans on him. 33-36 hold.
// Every shape is a Path2D built once in setup (seeded wobble, fixed per shape); draw is a pure function of t.
piece({
  poster: 33.5,
  setup(k) {
    const g = k.layer(320, 180), r = k.rng(11);
    for (let i = 0; i < 3200; i++) {
      g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.09)';
      g.fillRect(Math.floor(r() * 320), Math.floor(r() * 180), 1 + (r() < 0.12 ? 1 : 0), 1);
    }
    let sd = 1;
    const cut = (pts, step, amp, sm) => {
      sd++;
      const o = []; let n = 0;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length], m = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
        for (let j = 0; j < m; j++, n++) {
          const u = j / m;
          o.push([a[0] + (b[0] - a[0]) * u + (k.hash(sd * 97 + n * 2) - 0.5) * 2 * amp, a[1] + (b[1] - a[1]) * u + (k.hash(sd * 97 + n * 2 + 1) - 0.5) * 2 * amp]);
        }
      }
      const p = new Path2D(), N = o.length;
      if (sm) {
        p.moveTo((o[N - 1][0] + o[0][0]) / 2, (o[N - 1][1] + o[0][1]) / 2);
        for (let i = 0; i < N; i++) { const q = o[(i + 1) % N]; p.quadraticCurveTo(o[i][0], o[i][1], (o[i][0] + q[0]) / 2, (o[i][1] + q[1]) / 2); }
      } else { o.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); }
      p.closePath(); return p;
    };
    const ell = (rx, ry) => { const n = Math.max(14, Math.round((rx + ry) / 4)), o = []; for (let i = 0; i < n; i++) { const a = i / n * k.TAU; o.push([Math.cos(a) * rx, Math.sin(a) * ry]); } return cut(o, 999, rx > 60 ? 1.6 : 1.1, true); };
    const rr = (w, h, rad, amp) => {
      rad = Math.min(rad, w / 2, h / 2); const o = [];
      for (const [cx, cy, a0] of [[w / 2 - rad, -h / 2 + rad, -Math.PI / 2], [w / 2 - rad, h / 2 - rad, 0], [-w / 2 + rad, h / 2 - rad, Math.PI / 2], [-w / 2 + rad, -h / 2 + rad, Math.PI]])
        for (let i = 0; i <= 3; i++) { const a = a0 + i / 3 * Math.PI / 2; o.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]); }
      return cut(o, 50, amp || 1.2, false);
    };
    const hill = (fn) => { const o = []; for (let x = -60; x <= 1340; x += 40) o.push([x, fn(x)]); o.push([1340, 800], [-60, 800]); return cut(o, 60, 2, false); };
    const S = {
      far: hill(x => 470 + 40 * Math.sin(x / 260) + 25 * Math.sin(x / 97 + 2)),
      mid: hill(x => 545 + 30 * Math.sin(x / 300 + 1) + 14 * Math.sin(x / 130)),
      front: hill(x => 618 + 14 * Math.sin(x / 190 + 0.8)),
      mound: cut((() => { const o = []; for (let i = 0; i <= 12; i++) { const u = i / 12; o.push([-270 + 540 * u, -36 * Math.sin(Math.PI * u)]); } o.push([270, 40], [-270, 40]); return o; })(), 50, 1.6, false),
      pine: cut([[0, -150], [30, -95], [16, -95], [44, -45], [24, -45], [52, 0], [-52, 0], [-24, -45], [-44, -45], [-16, -95], [-30, -95]], 50, 1.4, false),
      diamond: cut([[0, -9], [6, 0], [0, 9], [-6, 0]], 50, 0.3, false),
      moon: ell(50, 50), crater: ell(11, 9),
      base: ell(122, 120), mid2: ell(90, 88), head: ell(67, 66),
      crown: rr(112, 96, 8), brim: rr(180, 24, 8), hband: rr(112, 20, 2),
      coal: ell(6, 6), nose: cut([[0, -6], [46, 0], [0, 6]], 50, 0.6, false),
      twig: cut([[0, -5], [170, -3], [170, 3], [0, 5]], 40, 0.8, false), fork: rr(34, 6, 3, 0.4),
      strip: rr(240, 24, 3, 1.2), band: rr(206, 48, 22, 1.2), tail: rr(48, 128, 8, 1.2),
      bbody: ell(34, 24), bhead: ell(16, 15), bwing: ell(28, 12), btail: cut([[0, -8], [34, -3], [34, 7], [0, 8]], 40, 0.6, false),
      beak: cut([[0, -5], [16, 1], [0, 6]], 40, 0.4, false),
      rbody: ell(46, 52), rhead: ell(32, 30), rear: ell(11, 44), rtail: ell(15, 15), rfoot: ell(24, 11), rhind: ell(34, 14), rin: ell(5, 31),
    };
    return { grain: g.canvas, S };
  },
  draw(k, f, t, s) {
    const { ctx, pal: P, TAU, ease, clamp, lerp, smooth } = k, S = s.S;
    const seg = (a, b) => clamp((t - a) / (b - a));
    const paper = (path, col, x, y, rot, sx, sy, sh) => {
      ctx.save(); ctx.translate(x || 0, y || 0); if (rot) ctx.rotate(rot); if (sx !== undefined) ctx.scale(sx, sy === undefined ? sx : sy);
      if (sh !== 0) { ctx.shadowColor = 'rgba(0,0,0,0.26)'; ctx.shadowBlur = 11; ctx.shadowOffsetX = 4; ctx.shadowOffsetY = 6; }
      ctx.fillStyle = col; ctx.fill(path); ctx.restore();
    };
    const dot = (x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
    const drift = d => d * 14 * Math.sin(TAU * t / 36);
    const SNOW = P.paper, DARK = P.night, BROWN = k.mix(P.c, P.night, 0.62), RED = P.b, GOLD = P.c, GREEN = P.a;
    const SX = 560, SY = 690, LX = 960, LY = 285;
    const fh = x => 618 + 14 * Math.sin(x / 190 + 0.8);

    // ---- sky and far layers ----
    ctx.fillStyle = k.mix(P.night, P.a, 0.17); ctx.fillRect(0, 0, k.W, k.H);
    for (let i = 0; i < 16; i++) { ctx.globalAlpha = 0.5 * (0.6 + 0.4 * Math.sin(TAU * (t / 12 + k.hash(i)))); paper(S.diamond, P.spark, 40 + k.hash(i * 3) * 1200, 40 + k.hash(i * 5 + 1) * 250, 0, 0.8 + k.hash(i) * 0.9, undefined, 0); }
    ctx.globalAlpha = 1;
    paper(S.moon, P.spark, 1140, 120);
    paper(S.crater, k.mix(P.spark, P.c, 0.3), 1124, 108, 0, 1, 1, 0); paper(S.crater, k.mix(P.spark, P.c, 0.3), 1158, 138, 0, 0.7, 0.7, 0);
    paper(S.far, k.mix(P.night, P.a, 0.42), drift(0.25), 0);
    for (const [px, py, sc] of [[120, 520, 1.0], [250, 500, 0.7], [980, 505, 0.9], [1140, 520, 1.15], [830, 520, 0.6]])
      paper(S.pine, k.mix(P.night, P.a, 0.62), px + drift(0.45), py, 0, sc, sc);
    paper(S.mid, GREEN, drift(0.65), 0);

    // flake i spawns at the top at its own time inside 0-6 s, then falls and wraps
    const flakes = (n, r0, r1, v0, v1, seed, a) => {
      ctx.fillStyle = SNOW; ctx.globalAlpha = a;
      for (let i = 0; i < n; i++) {
        const t0 = k.hash(i * 3 + seed) * 6; if (t < t0) continue;
        const v = lerp(v0, v1, k.hash(i * 3 + seed + 1)), y = ((t - t0) * v) % (k.H + 60) - 30;
        const x = k.hash(i * 3 + seed + 2) * 1400 - 60 + 18 * Math.sin(t * 0.9 + i);
        ctx.beginPath(); ctx.arc(x, y, lerp(r0, r1, k.hash(i + seed)), 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    flakes(90, 2, 3.4, 32, 56, 100, 0.8);
    paper(S.front, k.mix(GREEN, P.paper, 0.55), 0, 0);

    // ---- snowman pose ----
    const sa = 0.035 * Math.sin(t * 52) * smooth(0.2, 1, t) * (1 - smooth(5.2, 6.2, t)) + 0.006 * Math.sin(TAU * t / 6);
    const loc = (x, y) => { const c = Math.cos(sa), n = Math.sin(sa); return [SX + x * c - y * n, SY + x * n + y * c]; };
    const dip = smooth(2.2, 3.2, t) * (1 - smooth(5.8, 6.6, t));                 // looks down at his neck
    const hatUp = smooth(25, 25.8, t) * (1 - smooth(26.9, 27.6, t));
    const hatRot = -0.2 * hatUp, hatDy = -16 * hatUp, HP = [-70, -500];
    const smile = t < 6 ? -1 : lerp(-1, 1, smooth(6, 14, t) * 0.5 + smooth(22.6, 24, t) * 0.5);
    const neck = loc(0, -384);

    // ---- bird path: enters 5.8-8.8, drops the strip, hovers, lands on the hat 26.5-29 ----
    const orbit = tt => [230 + 24 * Math.cos(TAU * tt / 3.3), 170 + 14 * Math.sin(TAU * tt / 2.2)];
    const bez = (a, c, b, u) => (1 - u) * (1 - u) * a + 2 * u * (1 - u) * c + u * u * b;
    let bx = -300, by = 0, bface = 1, bflap = Math.sin(t * 22) * 0.8, landed = false;
    if (t < 8.8) { const u = ease.inOut(seg(5.8, 8.8)); bx = bez(-110, 180, 300, u); by = bez(120, 20, 300, u); }
    else if (t < 11) { const u = ease.inOut(seg(8.8, 11)), o = orbit(11); bx = bez(300, 380, o[0], u); by = bez(300, 130, o[1], u); bface = -1; }
    else if (t < 26.5) { [bx, by] = orbit(t); bface = Math.sin(TAU * t / 3.3) < 0 ? 1 : -1; }
    else {
      const u = ease.inOut(seg(26.5, 29)), p0 = orbit(26.5), hp = loc(6, -627);
      bx = lerp(p0[0], hp[0], u); by = lerp(p0[1], hp[1], u) - 110 * Math.sin(Math.PI * u);
      if (u >= 1) { landed = true; bx = hp[0]; by = hp[1]; bflap = -0.2 + 0.04 * Math.sin(t * 3); }
    }
    // ---- rabbit path: hops in 6.5-11.8, sits, hops to the snowman 27-28.7, leans ----
    const hopRun = (tt, t0, xs, dx, n, per, air) => {
      const h = Math.floor((tt - t0) / per); if (h >= n) return { x: xs + dx * n, air: 0, land: 0 };
      const lt = tt - t0 - h * per, u = clamp(lt / air);
      return { x: xs + dx * (h + ease.inOut(u)), air: lt < air ? Math.sin(Math.PI * u) : 0, land: lt >= air ? Math.exp(-(lt - air) * 9) : 0 };
    };
    let rx = 1500, rair = 0, rsq = 0;
    if (t >= 6.4 && t < 27) { const h = hopRun(Math.max(t, 6.5), 6.5, 1420, -104, 5, 1.06, 0.7); rx = h.x; rair = h.air; rsq = h.land; }
    else if (t >= 27) { const h = hopRun(t, 27, 900, -95, 2, 1.0, 0.6); rx = h.x; rair = h.air; rsq = h.land; }
    const rlean = -0.22 * ease.out(seg(29.2, 30.4));
    const ry = fh(rx) + 44 - 78 * rair;
    const ear = Math.sin(t * 2.3 + 1) * 0.08 + (t > 12.5 && t < 14 ? 0.3 * Math.sin((t - 12.5) * 8) : 0);

    // ---- lying strips: red 10.2-14, gold 13.1-14.6 ----
    const strip = (x, y, rot, sx, sy, col) => paper(S.strip, col, x, y, rot, sx, sy);
    const beakX = bx + bface * 50, beakY = by - 12;
    if (t >= 5.8 && t < 8.8) { const th = Math.PI / 2 + 0.25 * Math.sin(t * 6); strip(beakX + 120 * Math.cos(th), beakY + 120 * Math.sin(th), th, 1, 1, RED); }
    else if (t >= 8.8 && t < 14) {
      const u = seg(8.8, 10.2), e = ease.in(u);
      const th0 = Math.PI / 2 + 0.25 * Math.sin(8.8 * 6), x0 = bx + bface * 50 + 0, y0 = by - 12 + 120;
      const bump = u < 1 ? 0 : 14 * Math.abs(Math.exp(-(t - 10.2) * 8) * Math.sin((t - 10.2) * 30));
      strip(lerp(280 + (x0 - 280) * 0, 280, e) * e + (1 - e) * 300, lerp(y0, 655, e) - bump, lerp(th0, 0.06, e) + 0.5 * Math.sin(u * 10) * (1 - u), 1, 1, RED);
    }
    if (t >= 12 && t < 14.6) {
      const u = seg(12, 13.1), e = ease.in(u), bump = u < 1 ? 0 : 12 * Math.abs(Math.exp(-(t - 13.1) * 9) * Math.sin((t - 13.1) * 26));
      strip(lerp(906, 790, e), lerp(fh(900) + 44 - 100, 652, e) - bump, lerp(-0.25, 0.05, e) + 0.6 * Math.sin(u * 8) * (1 - u), 1, 1, GOLD);
    }

    // ---- snowman ----
    ctx.save(); ctx.translate(SX, SY); ctx.rotate(sa);
    paper(S.base, SNOW, 0, -120);
    paper(S.mid2, SNOW, 0, -308);
    for (const y of [-330, -290, -250]) paper(S.coal, DARK, 0, y, 0, 1.2, 1.2, 0);
    const hy = 7 * dip;
    paper(S.head, SNOW, 0, -444 + hy);
    const blink = k.fract((t + 1) / 4.3) < 0.03 ? 0.15 : 1;
    for (const ex of [-23, 23]) paper(S.coal, DARK, ex, -452 + hy + 3 * dip, 0, 1, blink, 0);
    paper(S.nose, k.mix(P.c, P.b, 0.5), 2, -436 + hy, 0.12, 1, 1, 0);
    ctx.strokeStyle = DARK; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath();
    ctx.moveTo(-22, -412 + hy); ctx.quadraticCurveTo(0, -412 + hy + 11 * smile, 22, -412 + hy); ctx.stroke();
    // scarf: pops on at 22.9, tail swings in at 23.2
    const ps = ease.back(seg(22.9, 23.5));
    if (ps > 0.001) {
      ctx.save(); ctx.translate(0, -384); ctx.scale(ps, ps);
      paper(S.band, RED, 0, 0);
      ctx.save(); ctx.clip(S.band); ctx.fillStyle = GOLD;
      for (let x = -112; x < 112; x += 44) ctx.fillRect(x, -30, 20, 60);
      ctx.restore(); ctx.restore();
      const pt = ease.back(seg(23.2, 23.9));
      ctx.save(); ctx.translate(52, -368); ctx.rotate(0.08 + 0.05 * Math.sin(t * 1.6)); ctx.scale(pt, pt);
      paper(S.tail, RED, 0, 62);
      ctx.save(); ctx.translate(0, 62); ctx.clip(S.tail); ctx.fillStyle = GOLD;
      for (let y = -50; y < 64; y += 36) ctx.fillRect(-30, y, 60, 16);
      ctx.restore(); ctx.restore();
    }
    // hat (hinged at its left brim edge when tipped)
    ctx.save(); ctx.translate(HP[0], HP[1] + hatDy); ctx.rotate(hatRot); ctx.translate(-HP[0], -HP[1]);
    paper(S.brim, GOLD, 0, -504); paper(S.crown, GOLD, 0, -557); paper(S.hband, RED, 0, -524, 0, 1, 1, 0);
    ctx.restore();
    // arms: left points at the neck while he looks down; right tips the hat
    const arm = (sxp, syp, ang, len) => {
      ctx.save(); ctx.translate(sxp, syp); ctx.rotate(ang);
      paper(S.twig, BROWN, 0, 0, 0, len / 170, 1, 0);
      paper(S.fork, BROWN, len - 4, -7, -0.55, 1, 1, 0); paper(S.fork, BROWN, len - 6, 8, 0.6, 1, 1, 0);
      ctx.restore();
    };
    arm(-68, -322, lerp(Math.PI + 0.3, 2 * Math.PI - 0.8, dip), lerp(170, 88, dip));
    const ha = smooth(24, 25, t) * (1 - smooth(27.2, 28.2, t));
    const rel = [84 - HP[0], -498 - HP[1]], tx = HP[0] + rel[0] * Math.cos(hatRot) - rel[1] * Math.sin(hatRot), ty = HP[1] + hatDy + rel[0] * Math.sin(hatRot) + rel[1] * Math.cos(hatRot);
    arm(68, -322, lerp(-0.3, Math.atan2(ty + 322, tx - 68), ha), lerp(170, Math.hypot(tx - 68, ty + 322) + 6, ha));
    ctx.restore();
    paper(S.mound, k.mix(GREEN, P.paper, 0.66), SX, 700);

    // ---- rabbit ----
    ctx.save(); ctx.translate(rx, ry); ctx.rotate(rlean); ctx.scale(-1, 1); ctx.scale(1 + 0.14 * rsq, 1 - 0.14 * rsq);
    const dgreen = k.mix(GREEN, DARK, 0.28);
    paper(S.rhind, dgreen, -14, -10);
    paper(S.rbody, GREEN, -4, -52);
    paper(S.rtail, P.spark, -48, -40);
    if (t < 12) strip(-8, -104, -0.25, 0.9, 0.9, GOLD);
    for (const [hx, hyy, a0, sgn] of [[12, -136, -0.28, 1], [38, -138, 0.14, -0.6]]) {
      ctx.save(); ctx.translate(hx, hyy); ctx.rotate(a0 + ear * sgn - 0.2 * rair);
      paper(S.rear, sgn > 0 ? dgreen : GREEN, 0, -38); paper(S.rin, k.mix(P.b, P.paper, 0.5), 0, -40, 0, 1, 1, 0);
      ctx.restore();
    }
    paper(S.rhead, GREEN, 26, -112);
    dot(38, -118, 4.5, DARK); dot(55, -108, 4.5, k.mix(P.b, P.paper, 0.3)); dot(40, -100, 6, k.mix(P.b, P.paper, 0.55));
    ctx.strokeStyle = DARK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(48, -98); ctx.quadraticCurveTo(54, -92, 58, -98); ctx.stroke();
    paper(S.rfoot, dgreen, 28, -6, 0, 1, 1, 0);
    ctx.restore();

    // ---- bird ----
    if (bx > -200) {
      ctx.save(); ctx.translate(bx, by); ctx.scale(bface * 1.3, 1.3);
      if (landed) { ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-4, 20); ctx.lineTo(-4, 30); ctx.moveTo(8, 20); ctx.lineTo(8, 30); ctx.stroke(); }
      paper(S.btail, k.mix(RED, DARK, 0.3), -36, 2, 0.15);
      paper(S.bbody, RED, 0, 0);
      paper(S.bhead, RED, 24, -12);
      paper(S.beak, GOLD, 38, -10, 0, 1, 1, 0);
      dot(29, -15, 3, DARK); dot(21, -6, 4, k.mix(RED, P.paper, 0.45));
      ctx.save(); ctx.translate(-4, -4); ctx.rotate(bflap); paper(S.bwing, k.mix(RED, DARK, 0.3), -16, 0); ctx.restore();
      ctx.restore();
    }

    // ---- loom: columns drop in 15.8+, rows slide in 17.4+, the patch flies to the neck 21.5-23 ----
    const COLW = 190 / 240, TH = 1.25, ROWW = 210 / 240;
    const colP = i => ease.back(seg(15.8 + 0.35 * (i - 1), 16.5 + 0.35 * (i - 1)));
    const rowP = j => ease.inOut(seg(17.4 + 0.8 * j, 18.3 + 0.8 * j));
    const fly = ease.inOut(seg(21.5, 23.0));
    if (t >= 14 && t < 23.0) {
      const u = ease.inOut(seg(14, 15.6)), g = ease.inOut(seg(14.6, 16.2));
      ctx.save();
      if (t >= 21.5) { ctx.translate(lerp(LX, neck[0], fly), lerp(LY, neck[1], fly) - 120 * Math.sin(Math.PI * fly)); ctx.rotate(0.3 * Math.sin(Math.PI * fly)); const sc = lerp(1, 0.7, fly); ctx.scale(sc, sc); }
      else ctx.translate(LX, LY + 4 * Math.sin(t * 2) * smooth(20.7, 21.5, t));
      if (t >= 14 && t < 15.6) {                                           // red strip lifts and becomes column 0
        const px = lerp(280, LX - 80, u), py = lerp(655, LY, u) - 200 * Math.sin(Math.PI * u);
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.restore();
        ctx.restore(); ctx.save();
        strip(px, py, lerp(0.06, Math.PI / 2, u), lerp(1, COLW, u), lerp(1, TH, u), RED);
      } else if (t >= 15.6) strip(-80, 0, Math.PI / 2, COLW, TH, RED);
      if (t >= 14.6 && t < 17.4) {                                           // gold strip lifts, waits off stage
        const gx = lerp(790, LX + 420, g), gy = lerp(652, LY - 60, g) - 220 * Math.sin(Math.PI * g);
        ctx.restore(); ctx.save();
        if (g < 1) strip(gx, gy, lerp(0.05, 0, g), lerp(1, ROWW, g), lerp(1, TH, g), GOLD);
      }
      if (t >= 15.6) {
        for (let i = 1; i < 5; i++) { const p = colP(i); if (p > 0) strip((i - 2) * 40, -(1 - p) * 330, Math.PI / 2, COLW, TH, RED); }
        for (let j = 0; j < 4; j++) { const p = rowP(j); if (p > 0 && p < 1.0001) strip(420 * (1 - p), (j - 1.5) * 40, 0, ROWW, TH, GOLD); }
        for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) {            // columns pass over the row at even cells
          const p = rowP(j), rowx = 420 * (1 - p);
          if ((i + j) % 2 || p <= 0 || (i > 0 && colP(i) < 1) || rowx - 105 > (i - 2) * 40 + 15 || rowx + 105 < (i - 2) * 40 - 15) continue;
          ctx.save(); ctx.beginPath(); ctx.rect((i - 2) * 40 - 30, (j - 1.5) * 40 - 20, 60, 40); ctx.clip();
          strip((i - 2) * 40, 0, Math.PI / 2, COLW, TH, RED); ctx.restore();
        }
      }
      ctx.restore();
    }
    // small paper sparks burst when the scarf pops
    const bu = seg(23, 24);
    if (bu > 0 && bu < 1) for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU + 0.4, d = 40 + 110 * ease.out(bu); ctx.globalAlpha = 1 - bu;
      paper(S.diamond, i % 2 ? P.c : P.spark, neck[0] + Math.cos(a) * d, neck[1] + Math.sin(a) * d * 0.8 - 20, a, 1.6, 1.6, 0);
    }
    ctx.globalAlpha = 1;

    flakes(40, 4, 7, 70, 110, 200, 0.92);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(s.grain, 0, 0, k.W, k.H);
  }
});
