// 008 Snowball Juggle — flat-vector, palette citrus, loop 10 s.
// A three-ball cascade: one throw every T = 1/3 s, so one full pattern (6 throws) is 2 s
// and the 10 s loop holds exactly 5 patterns. Everything is a function of t mod 2 s.
// Ball b is thrown at times (b + 3j)T, alternate hands: flight 2T (inner hand -> other
// outer hand), then dwell 1T carried outer -> inner with a dip. Hands follow the same clock.
// Flat-vector rules: circles, half-circles, triangles, rounded rects; no outlines; a print
// offset copy (4 px) in a second hue; coarse static grain made once in setup.
// Crumbs: every second catch (right hand) throws 3 snow crumbs that fall for 0.6 s.
piece({
  poster: 5.25,
  setup(k) {
    const g = k.layer(320, 180), r = k.rng(8);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = r() < 0.5 ? 'rgba(20,20,43,0.09)' : 'rgba(255,255,255,0.22)';
      g.fillRect(Math.floor(r() * 320), Math.floor(r() * 180), 1, 1);
    }
    return { grain: g.canvas };
  },
  draw(k, f, t, s) {
    const { ctx, pal, TAU } = k;
    const T = 1 / 3, X = 640, HY = 520;           // throw interval, centre x, hand height
    const IN = 62, OUT = 190, APEX = 400;         // hand x offsets, throw height
    const handX = (side, u) => X + side * k.lerp(IN, OUT, u);
    const circle = (x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
    const tri = (pts, c) => { ctx.fillStyle = c; ctx.beginPath(); pts.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.fill(); };

    // ---- ground and sky ----
    ctx.fillStyle = pal.paper; ctx.fillRect(0, 0, k.W, k.H);
    circle(1004 + 4, 214 + 4, 112, pal.a);                       // sun: print offset, then sun
    circle(1004, 214, 112, pal.b);
    tri([[-40, 640], [260, 330], [560, 640]], k.mix(pal.c, pal.paper, 0.2));
    tri([[-44, 636], [256, 326], [556, 636]], k.mix(pal.c, pal.paper, 0.55));
    tri([[760, 640], [1060, 380], [1360, 640]], k.mix(pal.a, pal.paper, 0.15));
    tri([[756, 636], [1056, 376], [1356, 636]], k.mix(pal.a, pal.paper, 0.5));
    ctx.fillStyle = k.mix(pal.c, pal.paper, 0.35); ctx.fillRect(0, 632, k.W, 4);
    ctx.fillStyle = k.mix(pal.paper, '#ffffff', 0.6); ctx.fillRect(0, 636, k.W, 84);

    // ---- hands: left throws at even beats, catches at odd; right is one beat later ----
    const hand = side => {
      const u = k.fract((t / T + (side > 0 ? 1 : 0)) / 2) * 2;   // 0..2 within the hand's cycle
      if (u < 1) { const e = k.ease.back(u); return [handX(side, e), HY - 26 * Math.sin(Math.PI * u)]; }  // empty: in -> out, overshoot
      const e = k.ease.inOut(u - 1); return [handX(side, 1 - e), HY + 30 * Math.sin(Math.PI * (u - 1))];  // carrying: out -> in, dip
    };
    const hands = { '-1': hand(-1), '1': hand(1) };

    // ---- balls ----
    const balls = [];
    for (let b = 0; b < 3; b++) {
      let tau = k.fract((t / T - b) / 6) * 6, side = (b % 2) ? 1 : -1;
      if (tau >= 3) { tau -= 3; side = -side; }
      if (tau < 2) {                                                 // in flight
        const u = tau / 2, x = k.lerp(X + side * IN, X - side * OUT, u);
        const y = HY - 4 * APEX * u * (1 - u), vy = -4 * APEX * (1 - 2 * u);
        balls.push({ x, y: y - 26, sx: 1 - 0.08 * Math.abs(vy) / APEX, sy: 1 + 0.16 * Math.abs(vy) / APEX });
      } else {                                                        // in the other hand
        const [hx, hy] = hands[-side], sq = Math.exp(-(tau - 2) * 14);
        balls.push({ x: hx, y: hy - 26 + 6 * sq, sx: 1 + 0.25 * sq, sy: 1 - 0.22 * sq });
      }
    }

    // ---- character ----
    const bob = 6 * Math.sin(TAU * t / (2 * T));                    // body breathes with the hands
    ctx.fillStyle = k.mix(pal.c, pal.night, 0.25);                  // body: print offset, then body
    ctx.beginPath(); ctx.arc(X + 4, 636, 196 + bob * 0.3, Math.PI, 0); ctx.fill();
    ctx.fillStyle = pal.c;
    ctx.beginPath(); ctx.arc(X, 636, 196 + bob * 0.3, Math.PI, 0); ctx.fill();
    for (const y of [520, 580]) circle(X, y, 11, pal.b);              // buttons
    const HX = X, HYd = 392 - bob * 0.5;
    circle(HX + 4, HYd + 3, 70, pal.spark);                            // head: print offset, then head
    circle(HX, HYd, 70, pal.a);
    const look = Math.min(...balls.map(b => b.y));                     // eyes follow the highest ball
    const top = balls.find(b => b.y === look), lx = k.clamp((top.x - X) / 30, -5, 5), ly = k.clamp((look - 392) / 40, -6, 3);
    circle(HX - 24 + lx, HYd - 6 + ly, 9, pal.night);
    circle(HX + 24 + lx, HYd - 6 + ly, 9, pal.night);
    ctx.fillStyle = pal.night; ctx.beginPath(); ctx.arc(HX, HYd + 22, 18, 0, Math.PI); ctx.fill();
    circle(HX - 44, HYd + 20, 10, k.mix(pal.spark, pal.a, 0.4));      // cheeks
    circle(HX + 44, HYd + 20, 10, k.mix(pal.spark, pal.a, 0.4));
    // hat with a bobble that swings opposite to the hands
    tri([[HX - 72, HYd - 40], [HX + 72, HYd - 40], [HX + 8, HYd - 176]], pal.spark);
    ctx.fillStyle = pal.b; ctx.beginPath(); ctx.roundRect(HX - 82, HYd - 56, 164, 28, 14); ctx.fill();
    const swing = -0.5 * Math.sin(TAU * t / (2 * T)), tipX = HX + 8, tipY = HYd - 176;
    const bx = tipX + 34 * Math.sin(swing), by = tipY + 34 * Math.cos(swing) - 34;
    circle(bx + 3, by + 3, 22, pal.a);
    circle(bx, by, 22, pal.b);

    // arms (rounded rects from shoulder to hand) and mittens
    for (const side of [-1, 1]) {
      const [hx, hy] = hands[side], sx = X + side * 78, sy = 456;
      const ang = Math.atan2(hy - sy, hx - sx), len = Math.hypot(hx - sx, hy - sy);
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(ang);
      ctx.fillStyle = k.mix(pal.c, pal.night, 0.35); ctx.beginPath(); ctx.roundRect(0, -15, len, 30, 15); ctx.fill();
      ctx.restore();
      circle(hx + 3, hy + 3, 30, pal.a);
      circle(hx, hy, 30, pal.night);
      circle(hx - side * 26, hy - 14, 12, pal.night);                // thumb
    }

    // snowballs: print offset in teal so white reads on the paper ground
    for (const b of balls) {
      ctx.save(); ctx.translate(b.x, b.y); ctx.scale(b.sx, b.sy);
      circle(4, 4, 26, pal.c);
      circle(0, 0, 26, '#ffffff');
      ctx.fillStyle = k.mix(pal.c, '#ffffff', 0.75);
      ctx.beginPath(); ctx.arc(0, 0, 26, 0.15 * Math.PI, 0.85 * Math.PI); ctx.fill();
      ctx.restore();
    }

    // crumbs: the right hand catches at even beats; each catch throws 3 crumbs
    const beat = t / T, last = Math.floor(beat / 2) * 2;               // most recent even beat
    for (const cb of [last, last - 2]) {
      const age = (beat - cb) * T;
      if (age > 0.6) continue;
      const i0 = ((cb % 30) + 30) % 30, cx = X + OUT, cy = HY - 40;
      for (let j = 0; j < 3; j++) {
        const a = -Math.PI / 2 + (k.hash(i0 * 3 + j) - 0.2) * 1.6, v = 260 + 140 * k.hash(i0 * 7 + j);
        const x = cx + Math.cos(a) * v * age, y = cy + Math.sin(a) * v * age + 900 * age * age;
        circle(x + 2, y + 2, 7 * (1 - age), pal.c);
        circle(x, y, 7 * (1 - age), '#ffffff');
      }
    }

    // coarse screen-print grain
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(s.grain, 0, 0, k.W, k.H);
  }
});
