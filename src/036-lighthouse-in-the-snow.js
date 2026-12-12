// 036 Lighthouse in the Snow - silhouette, palette midnight, loop 18 s.
// The beam turns twice per loop (phi = TAU * 2 * ph). Seen as 3D: x = cos(phi), depth = sin(phi)
// (sin > 0 points at the viewer). Snow is drawn everywhere but is only bright inside the beam.
// Waves, snow and boat use whole cycle counts per loop, so frame `frames` equals frame 0.
piece({
  poster: 0.8,
  setup(k) {
    const flakes = [], r = k.rng(36);
    for (let i = 0; i < 520; i++) {
      const n = 3 + Math.floor(r() * 4);               // fall cycles per loop (speed class)
      flakes.push({ x: r() * 1500 - 110, h: r(), n, m: 2 + Math.floor(r() * 3), s: r() * 6.28, z: 1 + n * 0.3 + r() * 0.6 });
    }
    const stars = [];
    for (let i = 0; i < 60; i++) stars.push({ x: r() * 1280, y: r() * 330, a: 0.2 + r() * 0.5, c: 1 + Math.floor(r() * 3) });
    return { flakes, stars };
  },
  draw(k, f, t, s) {
    const { ctx, pal, TAU } = k;
    const ph = t / k.dur, W = k.W, H = k.H;
    const LX = 1040, LY = 206;                          // lamp centre
    const HORIZON = 470;
    const phi = TAU * 2 * ph + 2.3, cx = Math.cos(phi), sy = Math.sin(phi);
    const toward = Math.max(0, sy);

    // ---- sky: night -> deep blue at the horizon ----
    const sky = ctx.createLinearGradient(0, 0, 0, HORIZON + 40);
    sky.addColorStop(0, pal.night);
    sky.addColorStop(0.6, k.mix(pal.night, pal.a, 0.35));
    sky.addColorStop(1, k.mix(pal.a, pal.b, 0.35));
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    for (const st of s.stars) {                         // a few faint stars, slow soft twinkle
      const a = st.a * (0.6 + 0.4 * Math.sin(TAU * (ph * st.c + st.x * 0.01)));
      ctx.fillStyle = k.alpha(pal.c, a * 0.5); ctx.fillRect(st.x, st.y, 2, 2);
    }

    // ---- far coast (layer 1, palest) ----
    const horizonCol = k.mix(pal.a, pal.b, 0.3);
    ctx.fillStyle = k.mix(horizonCol, pal.night, 0.3);
    ctx.beginPath(); ctx.moveTo(0, HORIZON + 4);
    for (let x = 0; x <= 560; x += 20) ctx.lineTo(x, HORIZON - 34 * Math.exp(-Math.pow((x - 130) / 150, 2)) - 14 * Math.exp(-Math.pow((x - 420) / 90, 2)) - 4);
    ctx.lineTo(560, HORIZON + 4); ctx.closePath(); ctx.fill();

    // ---- sea: three wave layers; nearer = darker, bigger swell ----
    const wave = (i, x) => {
      if (i === 0) return HORIZON + 24 + 5 * Math.sin(x * 0.011 + TAU * ph) + 2.5 * Math.sin(x * 0.03 - TAU * 2 * ph);
      if (i === 1) return 548 + 9 * Math.sin(x * 0.0085 - TAU * ph + 1) + 4 * Math.sin(x * 0.023 + TAU * 2 * ph);
      return 640 + 14 * Math.sin(x * 0.006 + TAU * ph + 2) + 6 * Math.sin(x * 0.017 - TAU * 3 * ph);
    };
    const seaPath = i => { ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) ctx.lineTo(x, wave(i, x)); ctx.lineTo(W, H); ctx.closePath(); };
    const seaCols = [k.mix(pal.night, pal.a, 0.32), k.mix(pal.night, pal.a, 0.16), k.mix(pal.night, '#000000', 0.12)];
    for (let i = 0; i < 3; i++) { ctx.fillStyle = seaCols[i]; seaPath(i); ctx.fill(); }
    // soft pale rim on the first two wave crests (rolling outlines)
    for (let i = 0; i < 2; i++) {
      ctx.strokeStyle = k.alpha(pal.b, 0.3 - i * 0.1); ctx.lineWidth = 2.5; ctx.beginPath();
      for (let x = 0; x <= W + 20; x += 20) ctx[x ? 'lineTo' : 'moveTo'](x, wave(i, x));
      ctx.stroke();
    }

    // ---- beam ----
    const GX = LX + 1100 * cx, GY = 600 + 150 * sy;
    const bw = 120 + 130 * toward;
    const bAlpha = 0.5 * k.smooth(-1.0, -0.05, sy);
    const dx = GX - LX, dy = GY - LY, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, px = -uy, py = ux;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (bAlpha > 0.001) {
      const grad = ctx.createLinearGradient(LX, LY, GX, GY);
      const col = k.mix(pal.c, pal.spark, 0.25);
      grad.addColorStop(0, k.alpha(col, 0.9)); grad.addColorStop(0.7, k.alpha(col, 0.45)); grad.addColorStop(1, k.alpha(col, 0.2));
      ctx.fillStyle = grad;
      for (const [wm, am] of [[1, 0.16], [0.66, 0.2], [0.36, 0.26]]) {
        ctx.globalAlpha = bAlpha * am * 2.2;
        ctx.beginPath(); ctx.moveTo(LX, LY); ctx.lineTo(GX + px * bw * wm, GY + py * bw * wm); ctx.lineTo(GX - px * bw * wm, GY - py * bw * wm); ctx.closePath(); ctx.fill();
      }
      ctx.globalAlpha = bAlpha * 0.4;                    // lit patch on the water where the beam lands
      ctx.fillStyle = k.alpha(pal.c, 0.5);
      ctx.beginPath(); ctx.ellipse(Math.min(Math.max(GX, 40), W - 40), Math.min(GY, 700), bw * 0.9, 20 + 20 * toward, 0, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // slow, soft brightening of the whole frame when the beam passes over the viewer
    ctx.fillStyle = k.alpha(pal.b, 0.1 * toward * toward); ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // ---- snow: faint everywhere, bright inside the beam ----
    for (const fl of s.flakes) {
      const y = k.fract(fl.h + fl.n * ph) * 800 - 40;
      const x = fl.x + 16 * Math.sin(TAU * (ph * fl.m) + fl.s);
      const vx = x - LX, vy = y - LY, al = vx * ux + vy * uy, d = Math.abs(vx * uy - vy * ux);
      let lit = 0;
      if (al > 10 && bAlpha > 0.001) {
        const hw = Math.max(8, bw * al / len);
        lit = k.smooth(1.05, 0.45, d / hw) * k.smooth(0, 90, al) * (1 - 0.35 * k.smooth(0.6, 1.3, al / len)) * (bAlpha * 2);
      }
      const a = 0.05 + 0.04 * toward + 0.9 * Math.min(1, lit);
      ctx.fillStyle = k.alpha('#ffffff', Math.min(0.95, a));
      const sz = fl.z * (1.3 + 1.2 * Math.min(1, lit));
      ctx.beginPath(); ctx.arc(x, y, sz * 0.6, 0, TAU); ctx.fill();
    }

    // ---- lighthouse and rock (darkest, nearest on the right) ----
    // lamp room glows spark yellow
    const lamp = ctx.createRadialGradient(LX, LY, 4, LX, LY, 120 + 80 * toward);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    lamp.addColorStop(0, k.alpha(pal.spark, 0.7)); lamp.addColorStop(0.3, k.alpha(pal.spark, 0.2)); lamp.addColorStop(1, k.alpha(pal.spark, 0));
    ctx.fillStyle = lamp; ctx.fillRect(LX - 220, LY - 220, 440, 440);
    ctx.restore();
    const dark = k.mix(pal.night, '#000000', 0.5);
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.moveTo(850, 720); ctx.lineTo(900, 640); ctx.lineTo(950, 600); ctx.lineTo(1000, 570);
    ctx.lineTo(1100, 565); ctx.lineTo(1170, 590); ctx.lineTo(1215, 640); ctx.lineTo(1280, 650); ctx.lineTo(1280, 720); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(985, 575); ctx.lineTo(1013, 262); ctx.lineTo(1067, 262); ctx.lineTo(1100, 575); ctx.closePath(); ctx.fill();   // tower
    ctx.fillRect(994, 254, 92, 10);                                    // gallery
    ctx.fillRect(1004, 232, 72, 22);                                   // under-lamp
    ctx.beginPath(); ctx.moveTo(1004, 186); ctx.lineTo(1040, 150); ctx.lineTo(1076, 186); ctx.closePath(); ctx.fill();   // roof
    ctx.beginPath(); ctx.arc(1040, 146, 6, 0, TAU); ctx.fill();
    ctx.fillStyle = pal.spark; ctx.fillRect(1018, 188, 44, 44);
    ctx.fillStyle = dark; ctx.fillRect(1038, 188, 4, 44);               // lantern glazing bar (one, vertical)

    // ---- boat on the middle swell, clipped at the waterline ----
    const bx = 300, wy = wave(1, bx), tilt = Math.atan2(wave(1, bx + 40) - wave(1, bx - 40), 80) * 1.2;
    ctx.save();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0);
    for (let x = W; x >= 0; x -= 20) ctx.lineTo(x, wave(1, x) + 4);
    ctx.closePath(); ctx.clip();
    ctx.translate(bx, wy - 6); ctx.rotate(tilt);
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.moveTo(-96, -34); ctx.quadraticCurveTo(-70, 14, -10, 18); ctx.lineTo(60, 18); ctx.quadraticCurveTo(100, 6, 112, -40);
    ctx.quadraticCurveTo(10, -26, -96, -34); ctx.closePath(); ctx.fill();            // hull with raised bow and stern
    ctx.fillRect(-4, -118, 5, 86);                                                      // mast
    ctx.beginPath(); ctx.moveTo(1, -116); ctx.lineTo(1, -50); ctx.lineTo(44, -56); ctx.closePath(); ctx.fill();    // small sail
    ctx.beginPath(); ctx.moveTo(-58, -34); ctx.lineTo(-40, -92); ctx.lineTo(-22, -34); ctx.closePath(); ctx.fill();   // tiny tree on the deck
    ctx.beginPath(); ctx.moveTo(-72, -34); ctx.lineTo(-40, -74); ctx.lineTo(-8, -34); ctx.closePath(); ctx.fill();
    const tw = [[-40, -88, 0], [-48, -66, 1], [-32, -62, 2], [-58, -44, 3], [-40, -48, 4], [-22, -42, 5]];
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [lx, ly, i] of tw) {
      const a = 0.65 + 0.35 * Math.sin(TAU * (ph * 3 + i / 6));
      const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, 11);
      g.addColorStop(0, k.alpha(pal.spark, a)); g.addColorStop(1, k.alpha(pal.spark, 0));
      ctx.fillStyle = g; ctx.fillRect(lx - 11, ly - 11, 22, 22);
    }
    const pg = ctx.createRadialGradient(46, -16, 0, 46, -16, 22);                     // warm porthole
    pg.addColorStop(0, k.alpha(pal.spark, 0.9)); pg.addColorStop(0.4, k.alpha(pal.spark, 0.35)); pg.addColorStop(1, k.alpha(pal.spark, 0));
    ctx.fillStyle = pg; ctx.fillRect(20, -42, 52, 52);
    ctx.restore();
    ctx.fillStyle = pal.spark; ctx.beginPath(); ctx.arc(46, -16, 5, 0, TAU); ctx.fill();
    ctx.restore();

    // foreground swell in front of the rock and boat: low, darkest, below everything it must not hide
    ctx.fillStyle = k.mix(pal.night, '#000000', 0.3);
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W + 20; x += 20) ctx.lineTo(x, 690 + 10 * Math.sin(x * 0.007 + TAU * ph + 4) + 5 * Math.sin(x * 0.02 - TAU * 2 * ph));
    ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  }
});
