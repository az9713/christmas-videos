// 043 8-Bit Fireworks — pixel, palette holly, loop 12 s.
// 160x90 layer, nearest-neighbour upscale. Six rockets, one every 2 s (launch T = 0.5 + 2i),
// so the loop holds them exactly. Everything is a function of mod(t - T, 12) with t stepped
// at 15 fps. Fade is Bayer dither only; no alpha, no arcs. 9 colours in total.
piece({
  poster: 5.2,
  setup(k) {
    const P = k.pal, mx = k.mix, TAU = k.TAU;
    const C = { night: P.night, s2: mx(P.night, P.a, 0.2), s3: mx(P.night, P.a, 0.42), bld: mx(P.night, '#000000', 0.45),
      gold: P.c, red: P.b, grn: mx(P.a, P.spark, 0.35), cream: P.spark };
    const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
    const bay = (x, y) => BY[((y & 3) << 2) | (x & 3)];
    const RY = 66;                                    // water line

    // ---- unit-size point sets, mirror-symmetric: [x, y, 0 primary | 1 secondary] ----
    const ring = [], diamond = [], pine = [], flake = [], heart = [], spiral = [];
    for (let i = 0; i < 30; i++) ring.push([Math.cos(i / 30 * TAU), Math.sin(i / 30 * TAU), 0]);
    for (let i = 0; i < 12; i++) ring.push([Math.cos((i + 0.5) / 12 * TAU) * 0.55, Math.sin((i + 0.5) / 12 * TAU) * 0.55, 1]);
    const dia = (r, n, c) => { const v = [[r, 0], [0, r], [-r, 0], [0, -r]];
      for (let e = 0; e < 4; e++) for (let s = 0; s < n; s++) { const a = v[e], b = v[(e + 1) % 4];
        diamond.push([a[0] + (b[0] - a[0]) * s / n, a[1] + (b[1] - a[1]) * s / n, c]); } };
    dia(1, 8, 0); dia(0.5, 4, 1);
    for (const [y0, y1, w] of [[-1, -0.35, 0.45], [-0.55, 0.2, 0.7], [-0.1, 0.75, 0.95]]) {
      for (let s = 0; s <= 6; s++) { const y = y0 + (y1 - y0) * s / 6, x = w * s / 6; pine.push([x, y, 0]); if (x > 0) pine.push([-x, y, 0]); }
      for (let s = 1; s < 6; s++) { const x = w * s / 6; pine.push([x * 0.9, y1, 0], [-x * 0.9, y1, 0]); }
    }
    for (let s = 0; s < 4; s++) pine.push([0, 0.78 + s * 0.07, 1]);
    for (let j = 0; j < 6; j++) {
      const a = -Math.PI / 2 + j * TAU / 6, d = [Math.cos(a), Math.sin(a)];
      for (const r of [0.2, 0.4, 0.6, 0.8, 1]) flake.push([d[0] * r, d[1] * r, 0]);
      for (const r of [0.5, 0.78]) for (const sg of [-1, 1]) {
        const b = [Math.cos(a + sg * 1.047), Math.sin(a + sg * 1.047)];
        for (const m of [0.14, 0.28]) flake.push([d[0] * r + b[0] * m, d[1] * r + b[1] * m, 1]);
      }
    }
    const hr = (sc, n, c) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, s = Math.sin(a);
      heart.push([s * s * s * 16 / 17 * sc, (-(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17 + 0.12) * sc, c]); } };
    hr(1, 38, 0); hr(0.5, 14, 1);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 24; i++) {
      const u = i / 24, a = u * 2.6 * Math.PI + j * Math.PI, r = 0.12 + 0.88 * u;
      spiral.push([Math.cos(a) * r, Math.sin(a) * r, u < 0.25 ? 1 : 0]);
    }
    spiral.push([0, 0, 1]);
    // launch time, burst centre, radius, points, primary and secondary colour
    const B = [
      { T: 0.5, x: 44, y: 26, R: 20, p: ring, c: [C.red, C.gold] },
      { T: 2.5, x: 114, y: 24, R: 22, p: diamond, c: [C.gold, C.cream] },
      { T: 4.5, x: 80, y: 32, R: 23, p: pine, c: [C.grn, C.gold] },
      { T: 6.5, x: 28, y: 28, R: 22, p: flake, c: [C.gold, C.cream] },
      { T: 8.5, x: 124, y: 30, R: 20, p: heart, c: [C.red, C.cream] },
      { T: 10.5, x: 72, y: 24, R: 21, p: spiral, c: [C.grn, C.gold] },
    ];
    B.forEach((b, i) => { b.lx = b.x + Math.round((k.hash(i + 3) - 0.5) * 10); });

    // ---- static layers: sky with dither bands, and the city + river (transparent above) ----
    const sky = k.layer(160, 90), city = k.layer(160, 90);
    const col = [C.night, C.s2, C.s3];
    for (let y = 0; y < RY; y++) for (let x = 0; x < 160; x++) {
      const lv = Math.pow(y / RY, 1.5) * 2, b = Math.min(1, Math.floor(lv)), fr = Math.round((lv - b) * 4) / 4;
      sky.fillStyle = bay(x, y) < fr ? col[b + 1] : col[b]; sky.fillRect(x, y, 1, 1);
    }
    sky.fillStyle = C.night; sky.fillRect(0, RY, 160, 24);
    const r = k.rng(43), top = new Array(160).fill(RY);
    for (let x = 0; x < 160;) {
      const w = 8 + Math.floor(r() * 7), h = 12 + Math.floor(r() * 20), x1 = Math.min(160, x + w);
      city.fillStyle = C.bld; city.fillRect(x, RY - h, x1 - x, h);
      city.fillStyle = C.s3; city.fillRect(x, RY - h, x1 - x, 1);
      for (let c = x; c < x1; c++) top[c] = RY - h;
      if (r() < 0.35) { const ax = x + 2 + Math.floor(r() * (w - 4)); city.fillStyle = C.bld; city.fillRect(ax, RY - h - 4, 1, 4); top[ax] = RY - h - 4; }
      for (let wy = RY - h + 3; wy < RY - 2; wy += 4) for (let wx = x + 2; wx < x1 - 1; wx += 3)
        if (r() < 0.1) { city.fillStyle = C.gold; city.fillRect(wx, wy, 1, 2); }
      x = x1;
    }
    city.fillStyle = C.night; city.fillRect(0, RY, 160, 24);
    city.fillStyle = C.s3; city.fillRect(0, RY, 160, 1);
    for (const [wy, ph] of [[70, 0], [74, 3], [78, 1], [83, 2], [87, 0]]) for (let x = ph * 5; x < 160; x += 17) { city.fillStyle = C.s2; city.fillRect(x, wy, 6 + (x % 3), 1); }
    const stars = []; for (let i = 0; i < 16; i++) stars.push({ x: Math.floor(k.hash(i * 5 + 1) * 158) + 1, y: 3 + Math.floor(k.hash(i * 5 + 2) * 36), n: 2 + (i % 3), h: k.hash(i * 5 + 4) });
    return { L: k.layer(160, 90), sky, city, C, B, top, stars, bay, RY };
  },
  draw(k, f, t, s) {
    const { L, C, B, top, bay, RY } = s, fq = Math.floor(f / 2) * 2, tt = fq / 30, rt = Math.floor(f / 2);
    const px = (c, x, y, w = 1, h = 1) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x > 159 || y > 89) return; L.fillStyle = c; L.fillRect(x, y, w, h); };
    L.drawImage(s.sky.canvas, 0, 0);
    for (const st of s.stars) if (k.fract(tt / 12 * st.n + st.h) < 0.65) px(C.cream, st.x, st.y);

    const refl = [], rims = [];
    B.forEach((b, i) => {
      const tau = ((tt - b.T) % 12 + 12) % 12;
      if (tau < 1) {                                          // rocket: cream head, 3-pixel fading tail
        const pos = u => [Math.round(k.lerp(b.lx, b.x, u)), Math.round(k.lerp(RY, b.y, k.ease.out(u)))];
        const [hx, hy] = pos(tau);
        px(C.cream, hx, hy);
        [C.gold, C.gold, C.red].forEach((c, j) => { const u = tau - 0.075 * (j + 1); if (u < 0) return; const [x, y] = pos(u); if (j < 2 || bay(x, y) < 0.5) px(c, x, y); });
        return;
      }
      const tb = tau - 1;
      if (tb > 3) return;
      const R = b.R * k.ease.out(Math.min(1, tb)), age = Math.max(0, tb - 0.8), drop = 5 * age * age * 0.5;
      const fade = k.smooth(1.0, 2.8, tb);
      if (tb < 0.14) { px(C.cream, b.x - 1, b.y - 1, 3, 3); }   // 2-frame core flash, small
      b.p.forEach((p, j) => {
        const x = Math.round(b.x + p[0] * R), y = Math.round(b.y + p[1] * R + drop);
        if (bay(x + 1, y + 2) + k.hash(i * 97 + j) * 0.25 < fade) return;
        const c = b.c[p[2]], big = tb < 0.9 && p[2] === 0;
        px(c, x, y, big ? 2 : 1, big ? 2 : 1);
        refl.push([x, y, c]);
      });
      rims.push({ x: b.x, c: b.c[0], g: Math.exp(-tb * 1.1) });
    });
    L.drawImage(s.city.canvas, 0, 0);

    // rim light: top edge pixel of each skyline column takes the burst colour
    for (let x = 0; x < 160; x++) {
      let best = null, ba = 0;
      for (const r of rims) { const a = r.g * Math.max(0, 1 - Math.abs(x - r.x) / 70); if (a > ba) { ba = a; best = r; } }
      if (best && ba > 0.18 && top[x] < RY && bay(x, top[x]) < ba * 1.4) px(best.c, x, top[x]);
    }
    // river: half-height mirror, dithered dim, 1 px sideways shift on alternate rows
    for (const [x, y, c] of refl) {
      const yr = Math.round(RY + (RY - y) * 0.4);
      if (yr <= RY || yr > 89 || ((x + yr) & 1)) continue;
      px(c, x + (((yr + (rt >> 1)) & 1) ? 1 : -1), yr);
    }

    const ctx = k.ctx; ctx.imageSmoothingEnabled = false;
    ctx.drawImage(L.canvas, 0, 0, k.W, k.H);
  }
});
