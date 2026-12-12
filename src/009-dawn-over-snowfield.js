// 009 Dawn Over the Snowfield — watercolor, palette dawn, loop 20 s.
// The sky runs one colour cycle (plum night, coral band, gold morning, sage haze, back to plum),
// every colour a function of ph = t / dur. The three snow hills take a paler tint of the sky
// horizon colour 2.5 / 3.5 / 5 s late. Footprints are pencil ovals drawn on in the morning;
// pale blooms of snow spread over them in the evening. Washes, texture and hill shading are
// built once in setup; draw only mixes colours and places a few shapes.
(function () {
  const TAU = Math.PI * 2;
  let K;
  const radii = (r, n, rough) => Array.from({ length: n }, () => 1 + (r() - 0.5) * 2 * rough);

  // Closed wobbly blob: points on an ellipse, scaled by rad[i], joined by quadratic midpoints.
  function blobPath(c, cx, cy, rx, ry, rad, rot) {
    const n = rad.length, p = [];
    for (let i = 0; i < n; i++) { const a = rot + (i / n) * TAU; p.push([cx + Math.cos(a) * rx * rad[i], cy + Math.sin(a) * ry * rad[i]]); }
    const mid = i => [(p[i % n][0] + p[(i + 1) % n][0]) / 2, (p[i % n][1] + p[(i + 1) % n][1]) / 2];
    const s = mid(n - 1);
    c.beginPath(); c.moveTo(s[0], s[1]);
    for (let i = 0; i < n; i++) { const e = mid(i); c.quadraticCurveTo(p[i][0], p[i][1], e[0], e[1]); }
    c.closePath();
  }

  // Wash: a translucent fill, a darker rim inside the outline (pigment pools at the edge),
  // and a pale lift in the centre. Setup only.
  function wash(c, cx, cy, rx, ry, col, a, seed, o) {
    o = o || {};
    const r = K.rng(seed), n = o.n || 2, rimCol = o.rimCol || K.mix(col, K.pal.night, 0.4);
    for (let i = 0; i < n; i++) {
      blobPath(c, cx + (r() - 0.5) * rx * 0.12, cy + (r() - 0.5) * ry * 0.12, rx * (1 - i * 0.05), ry * (1 - i * 0.05), radii(r, 14, o.rough == null ? 0.16 : o.rough), r() * TAU);
      c.globalAlpha = a * 0.6; c.fillStyle = col; c.fill();
      c.save(); c.clip();
      c.globalAlpha = a * (o.rim == null ? 0.7 : o.rim); c.strokeStyle = rimCol; c.lineWidth = o.rimW || 9; c.stroke();
      if (o.lift) { const g = c.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry)); g.addColorStop(0, K.alpha(K.pal.spark, o.lift)); g.addColorStop(1, K.alpha(K.pal.spark, 0)); c.globalAlpha = 1; c.fillStyle = g; c.fill(); }
      c.restore();
    }
    c.globalAlpha = 1;
  }

  // Cold-press paper: an embossed height field (light and dark edges) plus dark granulation in the valleys.
  function makePaper() {
    const w = 640, h = 360, g = K.layer(w, h), id = g.createImageData(w, h), d = id.data, H = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
      H[y * w + x] = K.noise(x * 0.06, y * 0.06) * 0.3 + K.noise(x * 0.21 + 9, y * 0.21) * 0.3 + K.hash(x + y * w) * 0.4;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, j = Math.min(h - 1, y + 1) * w + Math.min(w - 1, x + 1), e = (H[i] - H[j]) * 2.4;
      let v = e > 0 ? 255 : 0, a = Math.min(0.3, Math.abs(e) * 0.9);
      const gr = Math.max(0, 0.38 - H[i]) * 0.55;
      if (gr > a) { v = 0; a = gr; }
      d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = a * 255;
    }
    g.putImageData(id, 0, 0);
    return g.canvas;
  }

  // Paper margin with a ragged painted edge and a pooled rim just inside it.
  function makeFrame(m, seed) {
    const g = K.layer(1280, 720), pts = [], E = (u, s) => (K.noise(u * 0.045, seed + s) - 0.5) * 16;
    g.fillStyle = K.pal.paper; g.fillRect(0, 0, 1280, 720);
    for (let x = m; x < 1280 - m; x += 14) pts.push([x, m + E(x, 1)]);
    for (let y = m; y < 720 - m; y += 14) pts.push([1280 - m + E(y, 2), y]);
    for (let x = 1280 - m; x > m; x -= 14) pts.push([x, 720 - m + E(x, 3)]);
    for (let y = 720 - m; y > m; y -= 14) pts.push([m + E(y, 4), y]);
    const path = new Path2D(), n = pts.length, mid = i => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
    path.moveTo(...mid(n - 1));
    for (let i = 0; i < n; i++) path.quadraticCurveTo(pts[i][0], pts[i][1], ...mid(i));
    path.closePath();
    g.globalCompositeOperation = 'destination-out'; g.filter = 'blur(1.2px)'; g.fill(path); g.filter = 'none';
    g.globalCompositeOperation = 'source-over';
    g.save(); g.clip(path); g.strokeStyle = K.alpha(K.pal.night, 0.2); g.lineWidth = 16; g.stroke(path); g.restore();
    return g.canvas;
  }

  const hillPath = pts => {
    const p = new Path2D(), L = pts.length;
    p.moveTo(pts[0][0], 760); p.lineTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < L - 1; i++) p.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    p.lineTo(pts[L - 1][0], pts[L - 1][1]); p.lineTo(pts[L - 1][0], 760); p.closePath();
    return p;
  };
  const HILLS = [
    { pts: [[-60, 430], [160, 405], [360, 372], [560, 398], [760, 432], [960, 402], [1140, 380], [1340, 412]], lag: 0.125, paper: 0.5 },
    { pts: [[-60, 490], [200, 468], [430, 450], [700, 488], [950, 506], [1180, 470], [1340, 462]], lag: 0.175, paper: 0.62 },
    { pts: [[-60, 590], [160, 556], [420, 534], [700, 566], [950, 556], [1180, 536], [1340, 556]], lag: 0.25, paper: 0.74 },
  ];
  const NF = 26;

  piece({
    poster: 10.4,
    setup(k) {
      K = k;
      const P = k.pal, mx = k.mix, S = {};
      S.paper = makePaper(); S.frame = makeFrame(26, 9);
      // sky colour keys: [phase, top, band, horizon, band position]
      const night = P.night;
      const keys = [
        [0, night, mx(night, P.a, 0.12), mx(night, P.a, 0.28), 0.9],
        [0.2, mx(night, P.a, 0.32), P.a, mx(P.a, P.b, 0.4), 0.78],
        [0.38, mx(mx(P.a, P.b, 0.55), P.paper, 0.15), P.b, mx(P.b, P.spark, 0.45), 0.72],
        [0.58, mx(P.c, P.paper, 0.4), mx(P.c, P.paper, 0.55), mx(P.c, P.paper, 0.78), 0.7],
        [0.78, mx(night, P.c, 0.3), mx(P.a, night, 0.45), mx(P.a, night, 0.18), 0.82],
      ];
      keys.push([1, ...keys[0].slice(1)]);
      S.sky = ph => {
        let i = 0; while (i < 4 && ph >= keys[i + 1][0]) i++;
        const A = keys[i], B = keys[i + 1], x = k.ease.inOut(k.clamp((ph - A[0]) / (B[0] - A[0])));
        return { top: mx(A[1], B[1], x), mid: mx(A[2], B[2], x), hor: mx(A[3], B[3], x), bp: k.lerp(A[4], B[4], x) };
      };
      S.bright = ph => k.smooth(0.1, 0.4, ph) * (1 - k.smooth(0.66, 0.9, ph));

      // sky blotches (light and dark pooled patches) over the gradient, once
      const sb = k.layer(1280, 470), r = k.rng(91);
      for (let i = 0; i < 34; i++) {
        const light = r() < 0.55;
        wash(sb, r() * 1280, r() * 440, 120 + r() * 240, 40 + r() * 70, light ? P.spark : P.night, light ? 0.1 + r() * 0.1 : 0.07 + r() * 0.06, 100 + i, { rim: 0.5, rimW: 12 });
      }
      S.skyBlot = sb.canvas;
      // clouds: three pale strata on small layers
      S.clouds = [[110, 130, 0], [560, 215, 0.33], [880, 300, 0.66]].map(([x, y, o], i) => {
        const g = k.layer(560, 150), q = k.rng(30 + i);
        for (let j = 0; j < 5; j++) wash(g, 120 + q() * 320, 75 + (q() - 0.5) * 36, 80 + q() * 90, 16 + q() * 14, P.spark, 0.5, 200 + i * 9 + j, { rim: 0.6, rimW: 6, rimCol: mx(P.c, P.night, 0.25), rough: 0.1 });
        return { img: g.canvas, x, y, o };
      });
      S.stars = Array.from({ length: 46 }, (_, i) => ({ x: 30 + k.hash(i * 3) * 1220, y: 24 + k.hash(i * 3 + 1) * 330, s: 0.8 + k.hash(i * 3 + 2) * 1.4, m: 1 + (i % 3) }));
      S.sunRad = radii(k.rng(5), 14, 0.06);

      // hills: path + shading deco layer
      S.hills = HILLS.map((H, hi) => {
        const path = hillPath(H.pts), g = k.layer(1280, 720), q = k.rng(60 + hi), top = Math.min(...H.pts.map(p => p[1]));
        g.save(); g.clip(path);
        for (let i = 0; i < 9; i++) wash(g, q() * 1280, top + 20 + q() * 90, 100 + q() * 220, 20 + q() * 40, P.spark, 0.2 + q() * 0.12, 70 + hi * 20 + i, { rim: 0.2, rimW: 8 });
        for (let i = 0; i < 7; i++) wash(g, q() * 1280, top + 60 + q() * 160, 120 + q() * 200, 26 + q() * 36, mx(P.c, P.night, 0.45), 0.1 + q() * 0.07, 120 + hi * 20 + i, { rim: 0.25, rimW: 10 });
        g.strokeStyle = K.alpha(mx(P.c, P.night, 0.45), 0.2); g.lineWidth = 16; g.stroke(path);
        g.strokeStyle = K.alpha(P.spark, 0.4); g.lineWidth = 3; g.translate(0, 7); g.stroke(path);
        g.restore();
        for (let i = 0; i < 500; i++) { g.fillStyle = q() < 0.5 ? K.alpha(P.spark, 0.5) : K.alpha(mx(P.c, P.night, 0.4), 0.18); g.fillRect(q() * 1280, top + q() * (720 - top), 2, 1.4); }
        // dabs outside the path are harmless: the hill fill below is drawn first and the next hill covers its feet
        return { path, deco: g.canvas, top };
      });

      // footprints and snow blooms along one meandering path across the front hill
      const pos = u => [120 + 1040 * u + 22 * Math.sin(TAU * u * 1.3), 692 - 82 * u + 10 * Math.sin(TAU * u * 1.8 + 1)];
      S.feet = Array.from({ length: NF }, (_, i) => {
        const u = i / (NF - 1), [x, y] = pos(u), [x2, y2] = pos(u + 0.01), ang = Math.atan2(y2 - y, x2 - x), sc = k.lerp(1.35, 0.6, u), side = i % 2 ? 1 : -1;
        return { x: x - Math.sin(ang) * 9 * sc * side, y: y + Math.cos(ang) * 9 * sc * side, ang, sc, s: 0.27 + 0.22 * u };
      });
      const rb = k.rng(77);
      S.blooms = Array.from({ length: 13 }, (_, j) => {
        const a = S.feet[2 * j], b = S.feet[Math.min(NF - 1, 2 * j + 1)];
        return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, R: 62 * b.sc + 26, s: 0.6 + 0.019 * j, rad: radii(rb, 12, 0.14), rot: rb() * TAU };
      });
      return S;
    },

    draw(k, f, t, S) {
      const c = k.ctx, P = k.pal, mx = k.mix, ph = t / k.dur, sk = S.sky(ph), br = S.bright(ph);
      const night = Math.max(1 - k.smooth(0.04, 0.22, ph), k.smooth(0.8, 0.97, ph));

      // sky
      const g = c.createLinearGradient(0, 0, 0, 450);
      g.addColorStop(0, sk.top); g.addColorStop(sk.bp, sk.mid); g.addColorStop(1, sk.hor);
      c.globalAlpha = 1; c.fillStyle = g; c.fillRect(0, 0, 1280, 720);
      for (const s of S.stars) {
        const a = night * (0.55 + 0.45 * Math.sin(TAU * (ph * s.m + k.hash(s.x))));
        c.fillStyle = k.alpha(P.spark, 0.16 * a); c.beginPath(); c.arc(s.x, s.y, s.s * 3.2, 0, TAU); c.fill();
        c.fillStyle = k.alpha(P.spark, 0.8 * a); c.beginPath(); c.arc(s.x, s.y, s.s, 0, TAU); c.fill();
      }
      // sun: rises behind the back hill, melts into the haze
      const sa = k.smooth(0.18, 0.3, ph) * (1 - k.smooth(0.5, 0.64, ph));
      if (sa > 0.002) {
        const sy = 470 - 160 * k.smooth(0.18, 0.5, ph), sx = 900;
        const sg = c.createRadialGradient(sx, sy, 0, sx, sy, 230);
        sg.addColorStop(0, k.alpha(P.b, 0.5 * sa)); sg.addColorStop(1, k.alpha(P.b, 0));
        c.fillStyle = sg; c.fillRect(sx - 240, sy - 240, 480, 480);
        for (let i = 0; i < 3; i++) {
          blobPath(c, sx + i * 2, sy + i * 2, 56 - i * 3, 56 - i * 3, S.sunRad, i);
          c.globalAlpha = sa * 0.5; c.fillStyle = mx(P.b, P.paper, 0.25); c.fill();
          if (i === 0) { c.globalAlpha = sa * 0.5; c.strokeStyle = mx(P.b, P.a, 0.5); c.lineWidth = 3; c.stroke(); }
        }
        c.globalAlpha = 1;
      }
      c.drawImage(S.skyBlot, 0, 0);
      for (const cl of S.clouds) {
        const life = k.fract(ph + cl.o);
        c.globalAlpha = Math.sin(Math.PI * life) * (0.25 + 0.4 * br);
        c.drawImage(cl.img, cl.x + 420 * life - 160, cl.y);
      }
      c.globalAlpha = 1;

      // hills: pale tint of the (lagged) sky horizon colour
      HILLS.forEach((H, hi) => {
        const lp = k.fract(ph - H.lag), col = mx(S.sky(lp).hor, P.paper, H.paper * (0.55 + 0.45 * S.bright(lp)));
        const hg = c.createLinearGradient(0, S.hills[hi].top, 0, 720);
        hg.addColorStop(0, col); hg.addColorStop(1, mx(col, P.night, 0.1));
        c.fillStyle = hg; c.fill(S.hills[hi].path);
        if (hi === 2) {
          // pencil footprints, drawn on stroke by stroke
          S.feet.forEach((F, i) => {
            const p = k.clamp((ph - F.s) / 0.03), cov = 1 - k.smooth(S.blooms[i >> 1].s + 0.012, S.blooms[i >> 1].s + 0.056, ph);
            if (p <= 0 || cov <= 0) return;
            const ca = Math.cos(F.ang), sa2 = Math.sin(F.ang);
            for (const [d, rx, ry] of [[4, 14, 6.5], [-14, 6, 5.5]]) {
              const x = F.x + ca * d * F.sc, y = F.y + sa2 * d * F.sc;
              c.globalAlpha = 0.3 * k.smooth(0, 0.7, p) * cov; c.fillStyle = mx(P.c, P.night, 0.35);
              c.beginPath(); c.ellipse(x, y + 1, rx * F.sc, ry * F.sc, F.ang, 0, TAU); c.fill();
              c.globalAlpha = 0.75 * cov; c.strokeStyle = mx(P.night, P.c, 0.2); c.lineWidth = 1.5; c.lineCap = 'round';
              c.beginPath(); c.ellipse(x, y, rx * F.sc, ry * F.sc, F.ang, -1.2, -1.2 + TAU * p); c.stroke();
            }
          });
          // pale snow blooms spread over the prints, then dissolve into the hill
          for (const B of S.blooms) {
            const pr = k.ease.out(k.clamp((ph - B.s) / 0.07)), fade = 1 - k.smooth(0.9, 1, ph);
            if (pr <= 0 || fade <= 0) continue;
            blobPath(c, B.x, B.y, B.R * pr, B.R * 0.5 * pr, B.rad, B.rot);
            c.globalAlpha = 0.85 * fade; c.fillStyle = mx(col, P.spark, 0.45); c.fill();
            c.save(); c.clip(); c.globalAlpha = 0.3 * fade * (1 - k.smooth(0.7, 1, pr)); c.strokeStyle = mx(col, P.c, 0.5); c.lineWidth = 8; c.stroke(); c.restore();
          }
          c.globalAlpha = 1;
        }
        c.drawImage(S.hills[hi].deco, 0, 0);
      });

      c.drawImage(S.frame, 0, 0);
      c.imageSmoothingEnabled = true;
      c.drawImage(S.paper, 0, 0, 1280, 720);
    },
  });
})();
