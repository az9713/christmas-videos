// 038 Disco Tree — flat-vector, palette aurora, loop 10 s.
// Beat = 2 per second, so the loop holds exactly 20 beats. Everything is a function of
// beat = t * 2. Every cycle length (ornament wave 5, colour steps 4, 2, mirror-ball turns,
// beam turns, confetti) divides 20 beats or is a whole number of turns per loop.
// Colour steps happen on the beat only (2 per second) and mostly on small things; the tree
// tiers swap between two close greens, so no big area changes brightness more than 2 x per s.
// Red-free aurora palette: green (a), violet (b), pink (c), pale mint (spark).
piece({
  poster: 4.3,
  setup(k) {
    const g = k.layer(320, 180), r = k.rng(38);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = r() < 0.5 ? k.alpha(k.pal.night, 0.08) : 'rgba(255,255,255,0.22)';
      g.fillRect(Math.floor(r() * 320), Math.floor(r() * 180), 1, 1);
    }
    return { grain: g.canvas };
  },
  draw(k, f, t, s) {
    const { ctx, pal, TAU } = k;
    const PI = Math.PI, ph = t / k.dur;
    const beat = t * 2, bi = Math.floor(beat), bf = beat - bi;
    const X = 640, GY = 640;                                   // tree axis, ground line
    const circle = (x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
    const tri = (pts, c) => { ctx.fillStyle = c; ctx.beginPath(); pts.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.fill(); };
    const rrect = (x, y, w, h, rad, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x, y, w, h, rad); ctx.fill(); };
    const tint = (c, x) => k.mix(c, pal.paper, x);

    // ---- ground ----
    ctx.fillStyle = pal.paper; ctx.fillRect(0, 0, k.W, k.H);

    // ---- bounce: a spring that starts squashed on each beat ----
    const sp = Math.exp(-bf * 6) * Math.cos(bf * 13);           // 1 at the beat, then rings out
    const sy = 1 - 0.05 * sp, sx = 1 + 0.035 * sp, lift = Math.max(0, -sp) * 9;
    const dir = bi % 2 ? 1 : -1;                                // shimmy direction flips every beat
    const shiftT = i => { const d = dir * (i % 2 ? 1 : -1) * 13; return k.lerp(-d, d, k.ease.back(Math.min(1, bf / 0.35))); };
    // tier i (0 = bottom): base y, height, half width
    const tier = i => ({ by: 580 - 80 * i, h: 132, hw: 236 - 36 * i });
    const toScreen = (x, y) => [X + (x - X) * sx, GY + (y - GY) * sy - lift];

    // ---- light beams from the mirror ball: 8 pale rectangles, a quarter turn per loop ----
    const t4 = tier(4), ballLocal = [X + shiftT(4), t4.by - t4.h - 28];
    const [bcx, bcy] = toScreen(ballLocal[0], ballLocal[1]);
    const beamCols = [tint(pal.b, 0.8), tint(pal.c, 0.78), tint(pal.a, 0.78), tint(pal.b, 0.7)];
    for (let j = 0; j < 8; j++) {
      ctx.save(); ctx.translate(bcx, bcy); ctx.rotate(ph * TAU * 0.25 + j * TAU / 8);
      ctx.fillStyle = beamCols[(j + bi) % 4];
      ctx.beginPath(); ctx.roundRect(84, -34, 1000, 68, 10); ctx.fill();
      ctx.restore();
    }

    // ---- confetti drifting down by whole loops (wrapped ids) ----
    for (let i = 0; i < 18; i++) {
      const life = k.fract(ph * 2 + k.hash(i * 3 + 1)), x = 40 + k.hash(i * 3 + 2) * 1200;
      if (Math.abs(x - X) < 250 && life > 0.2) continue;       // keep the middle calm
      const y = -20 + life * 700, rot = TAU * (k.hash(i) + ph * (1 + (i % 2))), c = [pal.b, pal.c, pal.a][i % 3];
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      if (i % 3 === 0) circle(0, 0, 8, tint(c, 0.45));
      else if (i % 3 === 1) { ctx.fillStyle = tint(c, 0.45); ctx.fillRect(-7, -7, 14, 14); }
      else tri([[-9, 7], [9, 7], [0, -9]], tint(c, 0.45));
      ctx.restore();
    }

    // ---- disco floor: tiles change colour by steps on the beat (cycle of 4) ----
    const floorCols = [tint(pal.b, 0.62), tint(pal.c, 0.62), tint(pal.a, 0.6), tint(pal.b, 0.8)];
    for (let row = 0; row < 2; row++) for (let col = 0; col < 16; col++) {
      ctx.fillStyle = floorCols[(col + row * 2 + bi) % 4];
      ctx.fillRect(col * 80 + 2, GY - 4 + row * 44 + 2, 76, 42);
    }
    ctx.fillStyle = k.mix(pal.night, pal.paper, 0.82);          // tree shadow on the floor
    ctx.beginPath(); ctx.ellipse(X + 10, GY + 8, 250 * sx, 20, 0, 0, TAU); ctx.fill();

    // ---- tree (squash and stretch about the ground line) ----
    ctx.save();
    ctx.translate(X, GY - lift); ctx.scale(sx, sy); ctx.translate(-X, -GY);
    // trunk squashes more than the rest
    const tk = 1 - 0.2 * sp;
    ctx.save(); ctx.translate(X, GY); ctx.scale(1 + 0.12 * sp, tk);
    rrect(-30 + 4, -86 + 3, 60, 94, 10, tint(pal.b, 0.45));
    rrect(-30, -86, 60, 94, 10, k.mix(pal.b, pal.night, 0.55));
    ctx.restore();

    const greens = [k.mix(pal.a, pal.night, 0.4), k.mix(pal.a, pal.night, 0.22)];
    for (let i = 0; i < 5; i++) {
      const T = tier(i), dx = shiftT(i), cx = X + dx;
      const pts = o => [[cx - T.hw + o, T.by + o], [cx + T.hw + o, T.by + o], [cx + o, T.by - T.h + o]];
      tri(pts(4), tint(pal.b, 0.45));              // print offset in violet
      tri(pts(0), greens[(i + bi) % 2]);
      // ornaments: all pulse a little every beat; the tier whose turn it is (wave up the tree) pulses big
      const n = i < 3 ? 3 : i === 3 ? 2 : 1;
      const wave = (bi % 5) === i;
      for (let j = 0; j < n; j++) {
        const u = n === 1 ? 0 : (j / (n - 1)) * 2 - 1;
        const oy = T.by - 26 - (n === 1 ? 44 : (j % 2) * 34), hwAt = T.hw * (1 - (T.by - oy) / T.h);
        const ox = cx + u * hwAt * 0.62;
        const rad = 18 * (1 + (wave ? 0.6 : 0.15) * Math.exp(-bf * 5));
        const col = (j + i + bi) % 2 ? pal.b : pal.c, alt = (j + i + bi) % 2 ? pal.c : pal.b;
        circle(ox + 3, oy + 3, rad, alt);
        circle(ox, oy, rad, col);
        circle(ox - rad * 0.3, oy - rad * 0.3, rad * 0.26, '#ffffff');
      }
    }

    // ---- mirror ball ----
    const [bx, by] = ballLocal, R = 46, rot = ph * TAU * 2;      // 2 turns per loop
    rrect(bx - 6, by - R - 14, 12, 22, 4, k.mix(pal.night, pal.paper, 0.35));
    circle(bx + 4, by + 3, R, tint(pal.c, 0.3));
    circle(bx, by, R, k.mix(pal.b, pal.night, 0.45));
    ctx.save(); ctx.beginPath(); ctx.arc(bx, by, R, 0, TAU); ctx.clip();
    const facet = [pal.spark, tint(pal.a, 0.2), tint(pal.b, 0.25), tint(pal.c, 0.25)];
    for (let band = 0; band < 7; band++) {
      const lat = (band - 3) * 0.36, cl = Math.cos(lat);
      for (let col = 0; col < 12; col++) {
        const lon = col * TAU / 12 + rot, vis = Math.cos(lon);
        if (vis <= 0.05) continue;
        const fx = bx + R * cl * Math.sin(lon), fy = by - R * Math.sin(lat);
        const w = (TAU / 12) * R * cl * vis * 0.86, h = 0.36 * R * 0.86 * Math.max(0.35, cl);
        ctx.fillStyle = k.mix(facet[(col + band * 3 + bi) % 4], pal.night, 0.35 * (1 - vis));
        ctx.fillRect(fx - w / 2, fy - h / 2, w, h);
      }
    }
    ctx.restore();
    ctx.restore();

    // ---- coarse screen-print grain ----
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(s.grain, 0, 0, k.W, k.H);
  }
});
