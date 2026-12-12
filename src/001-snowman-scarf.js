// src/001-snowman-scarf.js — story 001 "The Snowman Who Wanted a Scarf". Tech 3d (kit/k3d.js + three.js), style 7 clay,
// palette holly, 60 s. Brief n = 1 in manifest.json (rewritten by the Creative role, commit ff7b110).
//
// A clay model of a cottage garden at dusk. A snowman asks for a long scarf. All the wool comes from one wicker knitting
// basket on the cottage doorstep: four ends (red, gold, green, cream) hang over its rim from 0 s. The rabbit pulls the red
// strip out with its teeth (the basket rocks); the raccoon lifts the gold strip out with both paws. Both are too short. The
// raccoon ties them together (rule 11: the raccoon has 5-finger hands; the rabbit only presses with round paws). The knot is
// shown in 4 steps: X laid, under and up through, the same again, pulled tight. Twist: the snowman lifts his hat; three chicks
// sit in a nest on his head, and he winds the scarf 3 turns round the nest. Surprise: the friends fetch the green and the
// cream strip from the same basket (then no end is left on its rim) and knot a second scarf, for his neck.
//
// Key light: upper left front, warm (the last dusk light). Fill: cool (paper + green), right. Rim: warm, behind right.
// Local lights: the lit cottage window (glow, a pool of light on the snow) and the garden lantern (flicker 6%).
// All shadows fall to the right and back. Motion is on twos (clay style): story time = floor(f / 2) / 15 s.
// Falling snow and light flicker are on ones. Every pose is a function of t; follow-through reads poses at t - lag.
// The piece draws no words; the player draws the captions. The action stays above y = 590.
piece({
  poster: 17.7,
  setup(k) {
    const T = k.THREE, S = k.scene, P = k.pal, mx = k.mix, C = c => k.color(c);
    const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
    const R = k.rng(1001);

    // ---------------- palette mixes (rule 6: holly only) ----------------
    const COL = {
      snow: mx(P.paper, P.a, 0.05), snowShade: mx(P.paper, P.a, 0.2),
      wood: mx(mx(P.c, P.b, 0.35), P.night, 0.55), woodLight: mx(mx(P.c, P.b, 0.2), P.paper, 0.3),
      bark: mx(mx(P.c, P.b, 0.3), P.night, 0.7),
      fur: mx(P.night, P.paper, 0.5), furDark: mx(P.night, P.paper, 0.14), furLight: mx(P.paper, P.night, 0.07),
      bunny: mx(P.paper, P.c, 0.3), bunnyLight: mx(P.paper, P.c, 0.1), pink: mx(P.b, P.paper, 0.55),
      orange: mx(P.b, P.c, 0.5), wall: mx(P.paper, P.c, 0.3), roof: mx(P.b, P.night, 0.3),
      stone: mx(P.paper, P.night, 0.45), pine: mx(P.a, P.night, 0.3), pineDark: mx(P.a, P.night, 0.55),
      cream: mx(P.paper, P.c, 0.4), green: mx(P.a, P.paper, 0.1), glass: mx(P.night, P.a, 0.3),
      warm: mx(P.c, P.spark, 0.4), ice: mx(P.paper, P.a, 0.2), metal: mx(P.night, P.a, 0.2),
    };
    const SKY = { top: mx(P.night, P.a, 0.1), mid: mx(P.night, P.a, 0.42), hor: mx(mx(P.a, P.paper, 0.42), P.c, 0.3) };
    k.fog(mx(SKY.mid, SKY.hor, 0.4), 0.028);

    // ---------------- lights: key, fill, rim (kit), plus the window and the lantern ----------------
    const L = k.lights({
      target: [0, 0.8, -0.3], key: [-6, 7.5, 7], keyColor: mx(P.spark, P.c, 0.28), keyI: 2.6, size: 3.8, softness: 6,
      fill: [7, 2.5, 4], fillColor: mx(P.paper, P.a, 0.45), fillI: 0.55, rim: [3, 4, -8], rimColor: mx(P.c, P.spark, 0.35), rimI: 1.5,
      amb: 0.8, sky: mx(P.paper, P.a, 0.55), ground: mx(P.night, P.a, 0.45), envI: 0.4,
    });
    const post = k.post({ dof: { focus: 4.5, aperture: 0.0007, maxblur: 0.0025 } });   // half the blur of v1 (owner: "not very sharp")

    // ---------------- textures ----------------
    // knitted wool: rows of V stitches (two leaning loops), with fuzz
    const knit = k.tex(256, 256, (g, r, w, h) => {
      g.fillStyle = 'rgb(96,96,96)'; g.fillRect(0, 0, w, h);
      const cw = 16, ch = 16;
      for (let y = -ch; y < h + ch; y += ch) for (let x = 0; x < w; x += cw) for (const s of [-1, 1]) {
        g.save(); g.translate(x + cw / 2 + s * cw * 0.2, y + ch / 2); g.rotate(s * 0.55);
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, ch * 0.6); gr.addColorStop(0, 'rgb(230,230,230)'); gr.addColorStop(1, 'rgb(120,120,120)');
        g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, cw * 0.23, ch * 0.62, 0, 0, 6.3); g.fill();
        g.strokeStyle = 'rgb(50,50,50)'; g.lineWidth = 1.4; g.stroke(); g.restore();
      }
      g.lineCap = 'round';
      for (let i = 0; i < 1400; i++) { const x = r() * w, y = r() * h, a = r() * 6.3; g.strokeStyle = `rgba(240,240,240,${0.1 + r() * 0.15})`; g.lineWidth = 0.7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 4, y + Math.sin(a) * 4); g.stroke(); }
    }, { seed: 23 });
    // end grain of a log: rings and a crack (colour map)
    const ringTex = k.tex(128, 128, (g, r, w, h) => {
      g.fillStyle = COL.woodLight; g.fillRect(0, 0, w, h);
      for (let i = 1; i < 12; i++) { g.globalAlpha = 0.18 + r() * 0.2; g.strokeStyle = COL.bark; g.lineWidth = 1.5 + r() * 2; g.beginPath(); g.ellipse(64 + r() * 3, 64 + r() * 3, i * 5.4, i * 5.2, 0, 0, 6.3); g.stroke(); }
      g.globalAlpha = 0.5; g.strokeStyle = COL.bark; g.lineWidth = 2; g.beginPath(); g.moveTo(64, 64); g.lineTo(122, 50); g.stroke();
    }, { color: true, seed: 31 });

    // ---------------- materials ----------------
    const clayBump = k.mat.clay('paper').bumpMap;
    const std = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: C(c), roughness: 0.8, bumpMap: clayBump, bumpScale: 1.1 }, o));
    const M = {
      snowman: k.mat.clay(COL.snow, { roughness: 0.82, clearcoat: 0.05 }),
      coal: k.mat.clay(mx(P.night, P.paper, 0.04), { roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.3 }),
      eye: k.mat.clay('paper', { roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06, bumpScale: 0.15 }),
      pupil: k.mat.clay(P.night, { roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.04, bumpScale: 0.1 }),
      socket: k.mat.clay(COL.snowShade, { roughness: 0.9 }),
      carrot: k.mat.clay(COL.orange, { roughness: 0.55 }),
      twig: k.mat.clay(COL.wood, { roughness: 0.85, bumpScale: 2 }),
      hat: k.mat.clay(mx(P.night, P.a, 0.12), { roughness: 0.7 }), red: k.mat.clay('b'),
      leaf: k.mat.clay(P.a, { roughness: 0.45, clearcoat: 0.4 }),
      fur: k.mat.fur(COL.fur), furDark: k.mat.fur(COL.furDark), furLight: k.mat.fur(COL.furLight),
      paw: k.mat.clay(mx(P.night, P.paper, 0.2), { roughness: 0.6 }),
      nose: k.mat.clay(P.night, { roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05, bumpScale: 0.1 }),
      bunny: k.mat.fur(COL.bunny), bunnyLight: k.mat.fur(COL.bunnyLight), pink: k.mat.clay(COL.pink, { roughness: 0.5 }),
      chick: k.mat.felt(mx(P.c, P.spark, 0.15)), beak: k.mat.clay(COL.orange, { roughness: 0.4, clearcoat: 0.5 }),
      nest: k.mat.clay(mx(COL.wood, P.c, 0.2), { roughness: 0.9, bumpScale: 2.5 }),
      mouthIn: k.mat.clay(mx(P.b, P.night, 0.55), { roughness: 0.5 }),
    };
    const wool = c => k.mat.felt(c, { bumpMap: knit, bumpScale: 5 });
    M.wRed = wool('b'); M.wGold = wool(mx(P.c, P.b, 0.06)); M.wGreen = wool(COL.green); M.wCream = wool(COL.cream);
    const SM = {
      snow: k.mat.snow(undefined, { repeat: 14 }), lump: std(COL.snow, { roughness: 0.95 }),
      wood: std(COL.wood), woodLight: std(COL.woodLight), bark: std(COL.bark), ring: std('#ffffff', { map: ringTex, bumpScale: 0.6 }),
      wall: std(COL.wall), roof: std(COL.roof), stone: std(COL.stone), pine: std(COL.pine, { roughness: 0.9 }),
      pineDark: std(COL.pineDark, { roughness: 0.9 }), green: std(P.a), red: std('b', { roughness: 0.5 }),
      gold: std('c', { roughness: 0.35, metalness: 0.25 }), ice: std(COL.ice, { roughness: 0.15 }), glass: std(COL.glass, { roughness: 0.08 }),
      metal: std(COL.metal, { roughness: 0.5, metalness: 0.3 }), smoke: std(mx(P.paper, SKY.mid, 0.35), { roughness: 1 }),
      window: new T.MeshBasicMaterial({ color: C(COL.warm) }), lamp: new T.MeshBasicMaterial({ color: C(mx(P.spark, P.c, 0.3)) }),
      far: std(mx(COL.snow, SKY.mid, 0.25), { roughness: 1, bumpMap: null }),
    };

    // ---------------- static merge: one mesh per material (fewer draw calls) ----------------
    const bins = { near: new Map(), far: new Map() };
    const _m4 = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler();
    const mtx = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new T.Matrix4().compose(v3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), v3(sx, sy, sz));
    const put = (geo, mat, m, parent, where = 'near') => {
      const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(parent ? parent.clone().multiply(m) : m);
      const b = bins[where]; if (!b.has(mat)) b.set(mat, []); b.get(mat).push(g);
    };
    const merge = list => {
      const n = list.reduce((s, g) => s + g.attributes.position.count, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
      let o = 0;
      for (const g of list) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2); o += g.attributes.position.count; }
      const bg = new T.BufferGeometry();
      bg.setAttribute('position', new T.BufferAttribute(pos, 3)); bg.setAttribute('normal', new T.BufferAttribute(nor, 3)); bg.setAttribute('uv', new T.BufferAttribute(uv, 2));
      return bg;
    };
    const bake = () => {
      for (const [where, b] of Object.entries(bins)) for (const [mat, list] of b) { const m = k.mesh(merge(list), mat); if (where === 'far') m.castShadow = false; S.add(m); }
    };
    const L1 = (g, s, a, d) => k.lump(g, s, a, d);

    // ---------------- ground: snow with drifts, wind ripples and a flat stage ----------------
    const Hf = (x, z) => {
      const out = k.smooth(2.3, 5, Math.hypot(x * 0.85, (z - 0.3) * 1.1));
      let h = (k.noise(x * 0.32 + 5, z * 0.32 + 2) - 0.5) * 0.9 * out;
      h += 0.06 * Math.sin(x * 1.7 + z * 0.6 + 2 * k.noise(x * 0.5, z * 0.5)) * out;
      h += 0.24 * Math.exp(-((z + 2.08) ** 2) / 0.09) * k.smooth(-4.2, -3.4, x) * (1 - k.smooth(-0.8, -0.3, x));
      h += 0.3 * Math.exp(-((x - 2.5) ** 2 + (z + 2.0) ** 2) / 0.45);
      h += 0.35 * Math.exp(-((x + 3.3) ** 2 + (z + 3.0) ** 2) / 0.8);
      h += (k.noise(x * 2.6 + 9, z * 2.6) - 0.5) * 0.03 * (0.25 + 0.75 * out);
      return h;
    };
    const gg = new T.PlaneGeometry(90, 90, 300, 300); gg.rotateX(-Math.PI / 2);
    { const p = gg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Hf(p.getX(i), p.getZ(i))); gg.computeVertexNormals(); }
    const ground = k.mesh(gg, SM.snow); ground.castShadow = false; S.add(ground);

    // ---------------- sky: gradient dome, a low moon, stars, painted clay clouds ----------------
    {
      const g = new T.SphereGeometry(200, 48, 24), p = g.attributes.position, col = new Float32Array(p.count * 3);
      const top = C(SKY.top), mid = C(SKY.mid), hor = C(SKY.hor), glow = C(mx(SKY.hor, P.c, 0.55)), c = new T.Color();
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i), e = y / 200, az = Math.atan2(x, -z);
        if (e < 0.22) c.copy(hor).lerp(mid, k.smooth(0, 0.22, e)); else c.copy(mid).lerp(top, k.smooth(0.22, 0.9, e));
        c.lerp(glow, 0.7 * Math.exp(-((az + 0.8) ** 2) / 0.5) * (1 - k.smooth(0, 0.35, e)));
        col.set([c.r, c.g, c.b], i * 3);
      }
      g.setAttribute('color', new T.BufferAttribute(col, 3));
      const sky = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false })); S.add(sky);
    }
    const moonDir = v3(0.36, 0.14, -0.92).normalize();
    const moon = new T.Mesh(new T.SphereGeometry(4.2, 24, 16), new T.MeshBasicMaterial({ color: C(mx(P.spark, P.paper, 0.4)), fog: false }));
    moon.position.copy(moonDir).multiplyScalar(170); S.add(moon);
    const moonGlow = k.glow(mx(P.spark, P.c, 0.2), 44, 0.32); moonGlow.position.copy(moon.position); S.add(moonGlow);
    const NST = 170, stG = new T.BufferGeometry(), stP = new Float32Array(NST * 3), stC = new Float32Array(NST * 3), stPh = [];
    for (let i = 0; i < NST; i++) {
      const az = (R() - 0.5) * 2.6, el = 0.2 + R() * 0.9, d = 185;
      stP.set([Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, -Math.cos(az) * Math.cos(el) * d], i * 3); stPh.push([R() * 6.3, 0.5 + R() * 1.2, 0.4 + R() * 0.6]);
    }
    stG.setAttribute('position', new T.BufferAttribute(stP, 3)); stG.setAttribute('color', new T.BufferAttribute(stC, 3));
    const stars = new T.Points(stG, new T.PointsMaterial({ size: 3, sizeAttenuation: false, vertexColors: true, map: moonGlow.material.map, transparent: true, depthWrite: false, fog: false, color: C(P.spark) }));
    stars.frustumCulled = false; S.add(stars);
    const cloudMat = new T.MeshBasicMaterial({ color: C(mx(SKY.mid, P.paper, 0.14)), fog: false });
    for (let i = 0; i < 5; i++) {
      const az = -1.1 + i * 0.5 + R() * 0.2, el = 0.2 + R() * 0.12, d = 160;
      for (let j = 0; j < 4; j++) {
        const m = new T.Mesh(L1(new T.SphereGeometry(5 + R() * 4, 14, 10), 900 + i * 5 + j, 0.5, 1), cloudMat);
        m.position.set(Math.sin(az) * d + (j - 1.5) * 7, Math.sin(el) * d + R() * 2, -Math.cos(az) * d); m.scale.set(1.4, 0.45, 0.6); S.add(m);
      }
    }

    // ---------------- far layer: hills and a tree line with layered snow (instanced) ----------------
    for (let i = 0; i < 6; i++) put(L1(new T.SphereGeometry(14, 32, 14), 950 + i, 0.6, 1), SM.far, mtx(-36 + i * 14 + R() * 5, -2.5, -34 - R() * 8, 0, 0, 0, 1.3, 0.32, 1), null, 'far');
    const treeGeo = seed => {
      const r = k.rng(seed), G = [], W = [], B = [];
      B.push(new T.CylinderGeometry(0.09, 0.13, 0.8, 8).translate(0, 0.35, 0));
      for (let j = 0; j < 4; j++) {
        const rad = 0.95 - j * 0.2, y = 0.55 + j * 0.52;
        G.push(L1(new T.ConeGeometry(rad, 0.95, 16, 3), seed * 10 + j, 0.07, 2).translate(0, y + 0.47, 0));
        W.push(L1(new T.ConeGeometry(rad * 0.84, 0.42, 16, 2), seed * 10 + j + 5, 0.05, 1).translate(0, y + 0.72, 0));
        for (let q = 0; q < 5; q++) { const a = q * 1.26 + r() * 0.6; W.push(L1(new T.SphereGeometry(0.11 + r() * 0.05, 8, 6), seed + q + j * 7, 0.03, 0).scale(1.3, 0.7, 1.3).translate(Math.sin(a) * rad * 0.72, y + 0.4, Math.cos(a) * rad * 0.72)); }
      }
      W.push(L1(new T.SphereGeometry(0.16, 10, 8), seed + 99, 0.03, 0).translate(0, 2.65, 0));
      const nm = l => merge(l.map(g => g.index ? g.toNonIndexed() : g));
      return [nm(G), nm(W), nm(B)];
    };
    const TREES = [];
    for (let i = 0; i < 44; i++) {
      const x = -19 + (i / 43) * 38 + (R() - 0.5) * 1.6, z = -7.5 - R() * 10 - (Math.abs(x) > 9 ? -2 : 0);
      if (x > 3.4 && x < 7.2 && z > -12) continue;
      TREES.push([x, Hf(x, z) - 0.05, z, 0.9 + R() * 0.9, R() * 6]);
    }
    TREES.push([-6.2, Hf(-6.2, -2.6), -2.6, 1.45, 1], [5.6, Hf(5.6, -3.4), -3.4, 1.6, 2], [-7.4, Hf(-7.4, -6), -6, 1.7, 3], [7.8, Hf(7.8, -1.5), -1.5, 1.3, 4]);
    for (const [vi, sd] of [[0, 1201], [1, 1303]]) {
      const [gG, gW, gB] = treeGeo(sd), list = TREES.filter((_, i) => i % 2 === vi);
      for (const [geo, mat] of [[gG, SM.pine], [gW, SM.lump], [gB, SM.bark]]) {
        const im = new T.InstancedMesh(geo, mat, list.length); im.receiveShadow = true;
        list.forEach(([x, y, z, s, ry], i) => im.setMatrixAt(i, mtx(x, y, z, 0, ry, 0, s, s * (0.9 + (i % 3) * 0.1), s)));
        S.add(im);
      }
    }

    // ---------------- the cottage (middle layer, back left) ----------------
    const CM = mtx(-3.5, 0.02, -4.4, 0, 0.42, 0);
    const cp = (g, mat, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => put(g, mat, mtx(x, y, z, rx, ry, rz, sx, sy, sz), CM);
    cp(L1(new T.BoxGeometry(2.6, 1.5, 2.0, 10, 6, 8), 401, 0.012, 0), SM.wall, 0, 0.75, 0);
    { const sh = new T.Shape([new T.Vector2(-1, 0), new T.Vector2(1, 0), new T.Vector2(0, 0.82)]); const gb = new T.ExtrudeGeometry(sh, { depth: 2.6, bevelEnabled: false }); gb.rotateY(Math.PI / 2); cp(gb, SM.wall, -1.3, 1.5, 0); }
    for (const s of [1, -1]) {
      cp(L1(new T.BoxGeometry(2.95, 0.09, 1.36, 8, 1, 4), 402 + s, 0.01, 0), SM.roof, 0, 1.93, s * 0.56, s * 0.62);
      cp(L1(new T.BoxGeometry(3.05, 0.17, 1.4, 16, 2, 8), 404 + s, 0.03, 1), SM.lump, 0, 1.93 + 0.81 * 0.12, s * (0.56 + 0.58 * 0.12), s * 0.62);
    }
    for (let i = 0; i < 13; i++) {        // snow lip and icicles at the front eave
      const x = -1.45 + i * 0.24 + R() * 0.05;
      cp(L1(new T.SphereGeometry(0.12, 10, 8), 410 + i, 0.03, 0), SM.lump, x, 1.52, 1.17, 0, 0, 0, 1.2, 0.7, 1);
      if (i % 2 === 0 || R() < 0.4) cp(L1(new T.ConeGeometry(0.03, 0.12 + R() * 0.2, 8, 2), 430 + i, 0.004, 0), SM.ice, x + 0.05, 1.38 - R() * 0.06, 1.15, Math.PI);
    }
    for (const x of [-1.3, -0.95, -0.15, 0.25, 1.3]) cp(new T.BoxGeometry(0.1, 1.5, 0.06), SM.wood, x, 0.75, 1.02);
    for (const y of [0.06, 1.44]) cp(new T.BoxGeometry(2.66, 0.1, 0.07), SM.wood, 0, y, 1.03);
    for (let i = 0; i < 14; i++) cp(L1(new T.SphereGeometry(0.13, 10, 8), 450 + i, 0.035, 1), SM.stone, -1.3 + i * 0.2, 0.06, 1.05, 0, 0, 0, 1, 0.6, 0.6);
    // door with a wreath
    cp(L1(new T.BoxGeometry(0.6, 1.08, 0.08, 4, 6, 1), 470, 0.006, 0), SM.green, -0.55, 0.56, 1.03);
    cp(new T.SphereGeometry(0.035, 10, 8), SM.gold, -0.35, 0.55, 1.09);
    cp(L1(new T.TorusGeometry(0.15, 0.055, 10, 24), 471, 0.02, 0), SM.green, -0.55, 0.85, 1.1);
    for (let i = 0; i < 8; i++) { const a = i * 0.79; cp(new T.SphereGeometry(0.022, 8, 6), SM.red, -0.55 + Math.cos(a) * 0.15, 0.85 + Math.sin(a) * 0.15, 1.15); }
    for (const s of [-1, 1]) cp(L1(new T.SphereGeometry(0.05, 10, 8), 472 + s, 0.01, 0), SM.red, -0.55 + s * 0.05, 0.71, 1.16, 0, 0, s * 0.5, 1.3, 0.7, 0.5);
    // the lit window (front right) and a dark side window
    cp(new T.PlaneGeometry(0.56, 0.5), SM.window, 0.62, 0.92, 1.012);
    for (const [w, h, x, y] of [[0.68, 0.07, 0.62, 1.19], [0.68, 0.07, 0.62, 0.65], [0.07, 0.6, 0.31, 0.92], [0.07, 0.6, 0.93, 0.92], [0.04, 0.5, 0.62, 0.92], [0.56, 0.04, 0.62, 0.92]]) cp(new T.BoxGeometry(w, h, 0.06), SM.wood, x, y, 1.04);
    cp(new T.BoxGeometry(0.78, 0.06, 0.16), SM.wood, 0.62, 0.6, 1.08);
    cp(L1(new T.CapsuleGeometry(0.05, 0.62, 4, 10), 480, 0.012, 0), SM.lump, 0.62, 0.65, 1.1, 0, 0, Math.PI / 2, 1, 1, 1.1);
    cp(new T.BoxGeometry(0.12, 0.44, 0.02), SM.red, 0.39, 0.92, 1.0); cp(new T.BoxGeometry(0.12, 0.44, 0.02), SM.red, 0.85, 0.92, 1.0);
    cp(new T.PlaneGeometry(0.5, 0.48), SM.glass, 1.31, 0.92, 0.2, 0, Math.PI / 2);
    for (const [d, h, z, y] of [[0.6, 0.06, 0.2, 1.18], [0.6, 0.06, 0.2, 0.66], [0.06, 0.56, -0.08, 0.92], [0.06, 0.56, 0.48, 0.92]]) cp(new T.BoxGeometry(0.06, h, d), SM.wood, 1.33, y, z);
    cp(L1(new T.CapsuleGeometry(0.045, 0.52, 4, 10), 481, 0.012, 0), SM.lump, 1.37, 0.66, 0.2, Math.PI / 2, 0, 0);
    // chimney with a snow cap
    cp(L1(new T.BoxGeometry(0.4, 0.95, 0.4, 3, 6, 3), 490, 0.012, 0), SM.stone, 0.78, 2.35, -0.35);
    cp(L1(new T.BoxGeometry(0.5, 0.08, 0.5), 491, 0.01, 0), SM.stone, 0.78, 2.84, -0.35);
    cp(L1(new T.SphereGeometry(0.27, 14, 10), 492, 0.04, 1), SM.lump, 0.78, 2.9, -0.35, 0, 0, 0, 1, 0.32, 1);
    for (let i = 0; i < 7; i++) { const z = 1.12 + R() * 0.1; if (i !== 4 && i !== 5) cp(L1(new T.SphereGeometry(0.28, 12, 8), 495 + i, 0.06, 1), SM.lump, -1.2 + i * 0.4, 0.05, z, 0, 0, 0, 1.3, 0.5, 0.8); }   // 4, 5: under the basket
    const winPos = v3(0.62, 0.92, 1.25).applyMatrix4(CM), chimTop = v3(0.78, 3.0, -0.35).applyMatrix4(CM);

    // ---------------- doorstep and the knitting basket (brief: on its side on the doorstep, below the lit window) ----------------
    // A stone step from the door to under the window, top at world y 0.10. The basket is a flared wicker drum that lies on
    // its side; its mouth faces the garden (right front). Basket space: axis +Z, mouth at z = +0.19.
    cp(L1(new T.BoxGeometry(2.1, 0.32, 0.9, 12, 2, 5), 1780, 0.008, 0), SM.stone, 0.05, -0.08, 1.6);
    for (const [x, s] of [[-0.98, 1], [1.07, 0.8]]) cp(L1(new T.SphereGeometry(0.17 * s, 12, 8), 1781 + x, 0.04, 1), SM.lump, x, 0.1, 1.6, 0, 0, 0, 1.2, 0.45, 1.6);
    // the height a character stands at: the step top (0.10) on the step, the snow (Hf) elsewhere, a short ramp at the edge
    const CMi = CM.clone().invert();
    const groundAt = (x, z) => {
      const p = v3(x, 0, z).applyMatrix4(CMi), d = Math.max(Math.abs(p.x - 0.05) - 1.05, Math.abs(p.z - 1.6) - 0.45), s = k.clamp((0.06 - d) / 0.08);
      return k.lerp(Hf(x, z), 0.1, s * s * (3 - 2 * s));
    };
    const wvBump = k.tex(256, 256, (g, r, w, h) => {      // basket weave: weavers go over and under upright stakes
      g.fillStyle = 'rgb(40,40,40)'; g.fillRect(0, 0, w, h);
      const cw = 32, ch = 16;
      for (let j = 0; j < h / ch; j++) for (let i = 0; i < w / cw; i++) {
        const x = i * cw + cw / 2, y = j * ch + ch / 2, over = (i + j) % 2 === 0;
        const gr = g.createLinearGradient(0, y - ch / 2, 0, y + ch / 2); gr.addColorStop(0, 'rgb(70,70,70)'); gr.addColorStop(0.5, over ? 'rgb(235,235,235)' : 'rgb(150,150,150)'); gr.addColorStop(1, 'rgb(70,70,70)');
        g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, cw * 0.56, ch * 0.42, 0, 0, 6.3); g.fill();
        if (!over) { const gs = g.createLinearGradient(x - 6, 0, x + 6, 0); gs.addColorStop(0, 'rgb(90,90,90)'); gs.addColorStop(0.5, 'rgb(220,220,220)'); gs.addColorStop(1, 'rgb(90,90,90)'); g.fillStyle = gs; g.fillRect(x - 5, y - ch / 2, 10, ch); }
      }
      for (let i = 0; i < 500; i++) { g.strokeStyle = `rgba(30,30,30,${0.15 + r() * 0.2})`; g.lineWidth = 0.8; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3 + r() * 6, y + (r() - 0.5)); g.stroke(); }
    }, { seed: 1790, repeat: [3, 2] });
    const WK = { light: mx(P.c, P.paper, 0.35), mid: mx(mx(P.c, P.b, 0.12), P.night, 0.12), dark: mx(mx(P.c, P.b, 0.3), P.night, 0.62) };
    const wvCol = k.tex(256, 256, (g, r, w, h) => {
      g.fillStyle = WK.dark; g.fillRect(0, 0, w, h);
      const cw = 32, ch = 16;
      for (let j = 0; j < h / ch; j++) for (let i = 0; i < w / cw; i++) {
        const x = i * cw + cw / 2, y = j * ch + ch / 2, over = (i + j) % 2 === 0, tone = k.hash(j * 7.1) * 0.35 + r() * 0.15;
        g.fillStyle = mx(WK.light, WK.mid, over ? tone : 0.55 + tone); g.beginPath(); g.ellipse(x, y, cw * 0.55, ch * 0.4, 0, 0, 6.3); g.fill();
        if (!over) { g.fillStyle = mx(WK.mid, WK.light, 0.3); g.fillRect(x - 4.5, y - ch / 2, 9, ch); }
      }
    }, { seed: 1791, color: true, repeat: [3, 2] });
    SM.wicker = std('#ffffff', { map: wvCol, bumpMap: wvBump, bumpScale: 3, roughness: 0.75 });
    SM.wickerIn = std(mx(P.paper, P.night, 0.55), { map: wvCol, bumpMap: wvBump, bumpScale: 2, roughness: 0.9, side: T.DoubleSide });
    SM.wickerRim = std(WK.light, { roughness: 0.7 });
    SM.wickerBand = std(mx(WK.mid, P.b, 0.25), { roughness: 0.7 });
    // The basket is 1.5 times its first size (brief: at most 1.5) and is its own group, so that it can rock (6-13 s).
    const BK = { a: 0.42 + 0.6, R0: 0.228, R1: 0.268, len: 0.38, s: 1.5 };
    BK.C = v3(0.6, 0, 1.6).applyMatrix4(CM); BK.C.y = 0.1 + 0.27 * BK.s;
    BK.D = v3(Math.sin(BK.a), 0, Math.cos(BK.a)); BK.X = v3(Math.cos(BK.a), 0, -Math.sin(BK.a));
    BK.M = BK.C.clone().addScaledVector(BK.D, BK.len * BK.s / 2);
    BK.m = mtx(BK.C.x, BK.C.y, BK.C.z, 0, BK.a, 0, BK.s);
    BK.w = p => p.clone().applyMatrix4(BK.m);              // basket space -> world (rest pose, no rock)
    BK.grp = new T.Group(); BK.grp.position.copy(BK.C); BK.grp.rotation.y = BK.a; BK.grp.scale.setScalar(BK.s); S.add(BK.grp);
    {
      const bbin = new Map();
      const bp = (g, mat, m = new T.Matrix4()) => { const q = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(m); if (!bbin.has(mat)) bbin.set(mat, []); bbin.get(mat).push(q); };
      const wall = new T.CylinderGeometry(BK.R1, BK.R0, BK.len, 40, 6, true).rotateX(Math.PI / 2);
      bp(L1(wall, 1792, 0.004, 0), SM.wicker);
      bp(L1(wall.clone().scale(0.93, 0.93, 0.98), 1793, 0.003, 0), SM.wickerIn);
      bp(new T.CircleGeometry(BK.R0 * 0.97, 32).translate(0, 0, -BK.len / 2 + 0.01), SM.wickerIn);
      bp(L1(new T.CylinderGeometry(BK.R0, BK.R0, 0.02, 32).rotateX(Math.PI / 2).translate(0, 0, -BK.len / 2), 1794, 0.003, 0), SM.wicker);
      // braided rim (two twisted canes), a plain band at the base and a darker band round the middle
      const braid = (R, z, amp, n, tube, ph) => {
        const pts = []; for (let i = 0; i < 180; i++) { const q = i / 180 * Math.PI * 2, rr = R + amp * Math.cos(n * q + ph); pts.push(v3(Math.cos(q) * rr, Math.sin(q) * rr, z + amp * Math.sin(n * q + ph))); }
        return new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 240, tube, 6, true);
      };
      for (const ph of [0, Math.PI]) bp(braid(BK.R1 + 0.004, BK.len / 2, 0.014, 26, 0.015, ph), SM.wickerRim);
      bp(new T.TorusGeometry(BK.R0 + 0.006, 0.015, 8, 40).translate(0, 0, -BK.len / 2 + 0.012), SM.wickerRim);
      for (const ph of [0, Math.PI]) bp(braid((BK.R0 + BK.R1) / 2 + 0.006, 0.0, 0.008, 30, 0.009, ph), SM.wickerBand);
      // upright stakes on the outside (the ribs that the weavers go round)
      const yAx = v3(0, 1, 0);
      for (let i = 0; i < 18; i++) {
        const q = i / 18 * Math.PI * 2, a = v3(Math.cos(q) * (BK.R0 + 0.004), Math.sin(q) * (BK.R0 + 0.004), -BK.len / 2), b = v3(Math.cos(q) * (BK.R1 + 0.004), Math.sin(q) * (BK.R1 + 0.004), BK.len / 2);
        const d = b.clone().sub(a), g = new T.CylinderGeometry(0.0075, 0.0075, d.length(), 6);
        bp(g, SM.wickerRim, new T.Matrix4().compose(a.clone().lerp(b, 0.5), new T.Quaternion().setFromUnitVectors(yAx, d.normalize()), v3(1, 1, 1)));
      }
      // balls of wool inside (green and cream), each with a few loose wraps of yarn
      const rw = k.rng(1795);
      for (const [x, y, z, r, mat] of [[-0.075, -0.14, -0.08, 0.085, M.wGreen], [0.085, -0.145, -0.04, 0.08, M.wCream], [0.0, -0.16, 0.07, 0.065, M.wGreen]]) {
        bp(L1(new T.SphereGeometry(r, 18, 14), 1796 + x * 100, 0.006, 0).translate(x, y, z), mat);
        for (let j = 0; j < 3; j++) bp(new T.TorusGeometry(r * 1.005, 0.006, 6, 28), mat, mtx(x, y, z, rw() * 3, rw() * 3, rw() * 3));
      }
      for (const [mat, list] of bbin) BK.grp.add(k.mesh(merge(list), mat));
    }
    // the four wool ends in basket space (x across, y up, mouth at z = +0.19; the step is at y = -0.27). Side by side over the
    // rim, seen from the garden: green over the left side, red over the lower left rim, gold over the upper left rim, cream over
    // the top. Green and red reach down to the step and lie on it; gold and cream hang in front of the mouth.
    // Lengths in the world (x 1.5): red 0.9 (= SL), gold 0.85, green 1.0, cream 1.0.
    BK.L = {
      green: [[-0.06, -0.19, -0.03], [-0.15, -0.16, 0.07], [-0.235, -0.07, 0.16], [-0.3, -0.03, 0.205], [-0.325, -0.12, 0.225], [-0.315, -0.22, 0.245], [-0.335, -0.255, 0.31], [-0.36, -0.256, 0.39]],
      red: [[-0.03, -0.13, 0.0], [-0.12, -0.15, 0.1], [-0.2, -0.17, 0.18], [-0.235, -0.18, 0.225], [-0.235, -0.232, 0.255], [-0.225, -0.258, 0.31], [-0.2, -0.262, 0.39], [-0.18, -0.262, 0.46]],
      gold: [[0.02, -0.08, -0.06], [-0.05, 0.02, 0.05], [-0.14, 0.13, 0.15], [-0.22, 0.2, 0.215], [-0.225, 0.16, 0.25], [-0.215, 0.08, 0.255], [-0.205, 0.01, 0.25]],
      cream: [[0.1, -0.06, -0.08], [0.06, 0.08, 0.06], [0.02, 0.2, 0.16], [0.0, 0.29, 0.205], [0.0, 0.245, 0.24], [0.008, 0.13, 0.25], [0.015, 0.02, 0.245]],
    };
    for (const nm in BK.L) BK.L[nm] = BK.L[nm].map(p => v3(...p));
    for (const nm in BK.L) BK[nm] = BK.L[nm].map(p => BK.w(p));    // rest pose in the world

    // ---------------- fence, woodpile, stump, lantern, bushes, bird house, sledge ----------------
    const FX = [-3.1, -2.62, -2.14, -1.66, -1.18, -0.7];
    FX.forEach((x, i) => {
      const z = -1.8 + (R() - 0.5) * 0.04, y = Hf(x, z);
      put(L1(new T.BoxGeometry(0.11, 0.86, 0.11, 2, 5, 2), 500 + i, 0.01, 0), SM.wood, mtx(x, y + 0.4, z, 0, R() * 0.3, (R() - 0.5) * 0.07));
      put(L1(new T.SphereGeometry(0.085, 10, 8), 510 + i, 0.02, 0), SM.lump, mtx(x, y + 0.85, z, 0, 0, 0, 1.15, 0.5, 1.15));
    });
    // rails and their snow in two runs: the bay between posts -2.14 and -1.66 is an open gateway (the basket shows through it)
    for (const [cx, sd] of [[-2.67, 0], [-1.13, 3]]) {
      for (const y of [0.33, 0.64]) put(L1(new T.BoxGeometry(1.06, 0.07, 0.05, 8, 1, 1), 520 + y * 10 + sd, 0.012, 0), SM.wood, mtx(cx, y, -1.75, 0, 0, 0.01));
      put(L1(new T.CapsuleGeometry(0.035, 0.98, 4, 8), 530 + sd, 0.012, 0), SM.lump, mtx(cx, 0.69, -1.75, 0, 0, Math.PI / 2, 1, 1, 1.3));
    }
    for (const [x, z] of [[2.75, -2.25], [3.25, -2.3], [3.75, -2.2]]) { put(L1(new T.BoxGeometry(0.1, 0.8, 0.1, 2, 4, 2), 540 + x, 0.01, 0), SM.wood, mtx(x, 0.38 + Hf(x, z), z, 0, 0, (R() - 0.5) * 0.08)); put(new T.SphereGeometry(0.08, 10, 8), SM.lump, mtx(x, 0.8 + Hf(x, z), z, 0, 0, 0, 1.1, 0.5, 1.1)); }
    put(L1(new T.BoxGeometry(1.1, 0.06, 0.05, 8, 1, 1), 548, 0.01, 0), SM.wood, mtx(3.25, 0.55, -2.22, 0, -0.04, 0));
    // sledge leaning on the fence
    { const SL = mtx(-2.55, 0.0, -1.62, -0.35, 0.1, 0);
      for (const s of [-1, 1]) put(new T.TorusGeometry(0.42, 0.022, 8, 20, 2.2), SM.red, mtx(s * 0.17, 0.42, 0, 0, Math.PI / 2, -0.4), SL);
      for (let i = 0; i < 4; i++) put(L1(new T.BoxGeometry(0.42, 0.025, 0.11, 4, 1, 1), 560 + i, 0.006, 0), SM.woodLight, mtx(0, 0.5 + i * 0.15, 0.04), SL);
      put(L1(new T.SphereGeometry(0.15, 10, 8), 565, 0.04, 0), SM.lump, mtx(0, 1.0, 0.05, 0, 0, 0, 1.4, 0.4, 0.6), SL); }
    // woodpile: logs along z, end grain toward the camera, snow on top
    const WP = v3(1.95, 0, -1.45), LOGS = [];
    [[4, 0.1], [3, 0.275], [2, 0.45], [1, 0.625]].forEach(([n, y], row) => { for (let i = 0; i < n; i++) LOGS.push([WP.x + (i - (n - 1) / 2) * 0.2 + (R() - 0.5) * 0.02, y, WP.z + (R() - 0.5) * 0.06, row * 10 + i]); });
    for (const [x, y, z, id] of LOGS) {
      const r = 0.095 + R() * 0.01;
      put(L1(new T.CylinderGeometry(r, r, 0.72, 16, 2, true), 600 + id, 0.006, 0), SM.bark, mtx(x, y, z, Math.PI / 2));
      for (const s of [-1, 1]) put(new T.CircleGeometry(r * 0.97, 16), SM.ring, mtx(x, y, z + s * 0.36, 0, s > 0 ? 0 : Math.PI, 0));
    }
    put(L1(new T.SphereGeometry(0.24, 14, 10), 640, 0.04, 1), SM.lump, mtx(WP.x, 0.7, WP.z, 0, 0, 0, 1.1, 0.4, 1.6));
    for (const s of [-1, 1]) put(L1(new T.SphereGeometry(0.16, 12, 8), 641 + s, 0.03, 0), SM.lump, mtx(WP.x + s * 0.2, 0.53, WP.z, 0, 0, s * 0.4, 1, 0.35, 1.9));
    put(L1(new T.CylinderGeometry(0.2, 0.23, 0.3, 16, 2), 650, 0.012, 0), SM.bark, mtx(1.2, 0.15, -1.25));
    put(new T.CircleGeometry(0.195, 16), SM.ring, mtx(1.2, 0.302, -1.25, -Math.PI / 2));
    put(L1(new T.SphereGeometry(0.17, 12, 8), 651, 0.03, 0), SM.lump, mtx(1.22, 0.33, -1.25, 0, 0, 0, 1, 0.3, 1));
    // lantern on a post with a bracket; the lamp itself swings (a separate group)
    const LP = v3(2.85, 0, -0.45);
    put(L1(new T.CylinderGeometry(0.045, 0.06, 1.55, 10, 4), 660, 0.006, 0), SM.wood, mtx(LP.x, 0.77, LP.z));
    put(new T.BoxGeometry(0.34, 0.05, 0.05), SM.wood, mtx(LP.x - 0.15, 1.48, LP.z));
    put(L1(new T.SphereGeometry(0.06, 10, 8), 661, 0.01, 0), SM.lump, mtx(LP.x, 1.57, LP.z, 0, 0, 0, 1, 0.5, 1));
    const lantern = new T.Group(); lantern.position.set(LP.x - 0.28, 1.46, LP.z); S.add(lantern);
    { const add = (g, m, x, y, z) => { const o = k.mesh(g, m); o.position.set(x, y, z); lantern.add(o); return o; };
      add(new T.CylinderGeometry(0.008, 0.008, 0.08, 6), SM.metal, 0, -0.04, 0);
      add(new T.ConeGeometry(0.12, 0.09, 4), SM.metal, 0, -0.11, 0).rotation.y = Math.PI / 4;
      add(new T.BoxGeometry(0.14, 0.2, 0.14), SM.lamp, 0, -0.26, 0).castShadow = false;
      for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) add(new T.BoxGeometry(0.018, 0.22, 0.018), SM.metal, x * 0.075, -0.26, z * 0.075);
      add(new T.BoxGeometry(0.17, 0.025, 0.17), SM.metal, 0, -0.375, 0);
      add(new T.SphereGeometry(0.05, 8, 6), SM.lump, 0, -0.145, 0).scale.set(1.5, 0.45, 1.5); }
    const lampLight = new T.PointLight(C(mx(P.c, P.spark, 0.4)), 1.4, 4.5, 1.6); lampLight.position.set(0, -0.26, 0.05); lantern.add(lampLight);
    const lampGlow = k.glow(mx(P.c, P.spark, 0.5), 0.95, 0.7); lampGlow.position.set(0, -0.26, 0); lantern.add(lampGlow);
    const winLight = new T.PointLight(C(mx(P.c, P.spark, 0.3)), 2.2, 5.5, 1.5); winLight.position.copy(v3(0.62, 0.9, 1.6).applyMatrix4(CM)); S.add(winLight);
    const winGlow = k.glow(mx(P.c, P.spark, 0.45), 1.5, 0.55); winGlow.position.copy(winPos); S.add(winGlow);
    // bushes (one holly bush with berries)
    const bush = (x, z, s, seed, berries) => {
      const r = k.rng(seed), y = Hf(x, z);
      for (let i = 0; i < 8; i++) { const a = r() * 6.3, d = r() * 0.3 * s; put(L1(new T.SphereGeometry((0.2 + r() * 0.12) * s, 12, 9), seed + i, 0.04, 1), i % 3 ? SM.pine : SM.pineDark, mtx(x + Math.cos(a) * d, y + (0.15 + r() * 0.22) * s, z + Math.sin(a) * d * 0.7)); }
      for (let i = 0; i < 5; i++) { const a = r() * 6.3, d = r() * 0.25 * s; put(L1(new T.SphereGeometry((0.13 + r() * 0.06) * s, 10, 8), seed + 20 + i, 0.03, 0), SM.lump, mtx(x + Math.cos(a) * d, y + (0.38 + r() * 0.12) * s, z + Math.sin(a) * d * 0.7, 0, 0, 0, 1.2, 0.5, 1.2)); }
      if (berries) for (let i = 0; i < 14; i++) { const a = r() * 6.3, d = (0.2 + r() * 0.15) * s; put(new T.SphereGeometry(0.028, 8, 6), SM.red, mtx(x + Math.cos(a) * d, y + (0.15 + r() * 0.25) * s, z + Math.sin(a) * d * 0.8 + 0.1)); }
    };
    bush(-2.45, -1.0, 1.1, 700, true); bush(3.05, -1.75, 1.2, 720, false); bush(-3.55, 0.2, 1.3, 740, false); bush(3.7, 0.4, 1.0, 760, true);
    bush(-4.6, -2.8, 1.5, 780, false); bush(-1.15, -4.0, 1.0, 800, false);    // bush 800 moved from (-1.9, -3.4): the basket stage
    // bird house on a pole (moved from (-2.0, -2.6) to beyond the left end of the fence: it stood in front of the basket)
    { const B = mtx(-3.68, Hf(-3.68, -1.86), -1.86, 0, 0.3, 0);
      put(new T.CylinderGeometry(0.035, 0.045, 1.45, 8), SM.wood, mtx(0, 0.72, 0), B);
      put(L1(new T.BoxGeometry(0.24, 0.24, 0.22, 2, 2, 2), 820, 0.008, 0), SM.woodLight, mtx(0, 1.56, 0), B);
      put(new T.CircleGeometry(0.04, 12), SM.glass, mtx(0, 1.58, 0.112), B);
      for (const s of [-1, 1]) { put(new T.BoxGeometry(0.06, 0.3, 0.3), SM.roof, mtx(s * 0.09, 1.74, 0, 0, 0, s * 0.85), B); put(L1(new T.SphereGeometry(0.1, 10, 8), 821 + s, 0.02, 0), SM.lump, mtx(s * 0.1, 1.79, 0, 0, 0, s * 0.85, 0.6, 1.4, 1.6), B); } }
    // stones and grass tips poking through the snow
    for (let i = 0; i < 16; i++) { const a = R() * 6.3, d = 2.0 + R() * 2.5, x = Math.sin(a) * d, z = -Math.abs(Math.cos(a)) * d * 0.8 + 0.2; put(L1(new T.SphereGeometry(0.06 + R() * 0.06, 10, 8), 830 + i, 0.025, 1), SM.stone, mtx(x, Hf(x, z) - 0.02, z, 0, R() * 6, 0, 1, 0.5, 1)); }
    {
      const gt = new T.ConeGeometry(0.008, 0.12, 4); gt.translate(0, 0.05, 0);
      const pts = []; for (let c = 0; c < 22; c++) { const a = R() * 6.3, d = 1.7 + R() * 3, cx = Math.sin(a) * d, cz = -Math.abs(Math.cos(a)) * d * 0.9 + 0.6; for (let j = 0; j < 6; j++) pts.push([cx + (R() - 0.5) * 0.25, cz + (R() - 0.5) * 0.2]); }
      const im = new T.InstancedMesh(gt, SM.pineDark, pts.length);
      pts.forEach(([x, z], i) => im.setMatrixAt(i, mtx(x, Hf(x, z), z, (R() - 0.5) * 0.5, 0, (R() - 0.5) * 0.5, 1, 0.6 + R() * 0.8, 1))); S.add(im);
    }
    // foreground: snow banks with pine sprigs at the frame edges (D3 layer 5)
    for (const [x, z, s, sd] of [[-2.55, 2.75, 1, 860], [2.75, 2.55, 0.9, 870], [-3.4, 1.4, 0.8, 880]]) {
      put(L1(new T.SphereGeometry(0.6 * s, 18, 12), sd, 0.06, 2), SM.lump, mtx(x, -0.08, z, 0, 0, 0, 1.3, 0.5, 1));
      for (let i = 0; i < 4; i++) put(L1(new T.ConeGeometry(0.09, 0.5 * s, 8, 2), sd + 1 + i, 0.01, 0), SM.pineDark, mtx(x + (i - 1.5) * 0.18 * s, 0.25 * s, z - 0.1, 0.3, 0, (i - 1.5) * 0.35));
    }
    // drift skirt round the snowman's base
    put(L1(new T.TorusGeometry(0.46, 0.13, 10, 30), 890, 0.04, 2), SM.lump, mtx(0, 0.02, 0, Math.PI / 2, 0, 0, 1, 1, 0.5));
    bake();

    // ---------------- ribbons: knitted wool strips (centre line rebuilt each frame) ----------------
    const UP = v3(0, 1, 0);
    const ribbon = (mat, w = 0.075, th = 0.022, n = 96) => {
      const rs = 10, nv = (n + 1) * rs, g = new T.BufferGeometry(), idx = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < rs; j++) { const a = i * rs + j, b = i * rs + (j + 1) % rs, c = a + rs, d = b + rs; idx.push(a, c, b, b, c, d); }
      const pos = new Float32Array(nv * 3), uv = new Float32Array(nv * 2);
      g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(nv * 3), 3));
      g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx);
      const m = k.mesh(g, mat); m.frustumCulled = false; S.add(m);
      const Tg = [], Wd = [], h = v3(), cs = [];
      for (let i = 0; i <= n; i++) { Tg.push(v3()); Wd.push(v3()); }
      for (let j = 0; j < rs; j++) { const a = j / rs * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); cs.push([Math.sign(c) * Math.abs(c) ** 0.55, Math.sign(s) * Math.abs(s) ** 0.55]); }
      // pts: centre line (2 or more points). hint(p, tangent) -> wanted width direction or null (then carried along).
      const set = (pts, hint) => {
        if (!pts || pts.length < 2) { m.visible = false; return; }
        const cu = new T.CatmullRomCurve3(pts, false, 'centripetal'), sp = cu.getSpacedPoints(n), len = cu.getLength();
        for (let i = 0; i <= n; i++) { Tg[i].subVectors(sp[Math.min(n, i + 1)], sp[Math.max(0, i - 1)]); if (Tg[i].lengthSq() < 1e-12) Tg[i].copy(i ? Tg[i - 1] : UP); Tg[i].normalize(); }
        Wd[0].crossVectors(Tg[0], UP); if (Wd[0].lengthSq() < 1e-4) Wd[0].set(1, 0, 0);
        for (let i = 0; i <= n; i++) {
          if (i) Wd[i].copy(Wd[i - 1]);
          Wd[i].addScaledVector(Tg[i], -Wd[i].dot(Tg[i]));
          if (hint) { const q = hint(sp[i], Tg[i]); if (q) { h.copy(q).addScaledVector(Tg[i], -q.dot(Tg[i])); if (h.lengthSq() > 0.05) { if (i && h.dot(Wd[i]) < 0) h.negate(); Wd[i].copy(h); } } }
          Wd[i].normalize();
          const N = h.crossVectors(Wd[i], Tg[i]).normalize(), tp = i === 0 || i === n ? 0.45 : i === 1 || i === n - 1 ? 0.88 : 1;
          const W = Wd[i];
          for (let j = 0; j < rs; j++) {
            const o = (i * rs + j) * 3, [cw, sw] = cs[j];
            pos[o] = sp[i].x + (W.x * cw * w + N.x * sw * th) * 0.5 * tp;
            pos[o + 1] = sp[i].y + (W.y * cw * w + N.y * sw * th) * 0.5 * tp;
            pos[o + 2] = sp[i].z + (W.z * cw * w + N.z * sw * th) * 0.5 * tp;
            uv[(i * rs + j) * 2] = j / rs; uv[(i * rs + j) * 2 + 1] = (i / n) * len / 0.17;
          }
        }
        g.attributes.position.needsUpdate = true; g.attributes.uv.needsUpdate = true; g.computeVertexNormals();
      };
      return { m, set };
    };
    const RIB = { red: ribbon(M.wRed), gold: ribbon(M.wGold), green: ribbon(M.wGreen), cream: ribbon(M.wCream) };
    // a tight knot: two wraps of the second colour round the first (it replaces the tight helix of the knot steps)
    const knotLump = mat => {
      const g = new T.Group(); S.add(g);
      for (const x of [-0.02, 0.02]) { const o = k.mesh(L1(new T.TorusGeometry(0.024, 0.014, 8, 18), 990 + x * 100, 0.004, 0), mat); o.rotation.y = Math.PI / 2; o.scale.set(1, 1, 1.6); o.position.x = x; g.add(o); }
      return g;
    };
    const LUMP = { a: knotLump(M.wGold), b: knotLump(M.wCream) };

    // ---------------- shared face parts ----------------
    const mkEye = (parent, pos, r, lidMat, browMat, side, browLen, yaw = 0.22, pitch = 0) => {
      const g = new T.Group(); g.position.copy(pos); g.rotation.set(pitch, side * yaw, 0); parent.add(g);
      g.add(k.mesh(new T.SphereGeometry(r, 20, 14), M.eye, false));
      const look = new T.Group(); g.add(look);
      const pu = k.mesh(new T.SphereGeometry(r * 0.56, 16, 12), M.pupil, false); pu.scale.z = 0.55; pu.position.z = r * 0.74; look.add(pu);
      const lid = k.mesh(new T.SphereGeometry(r * 1.1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), lidMat, false); g.add(lid);
      const low = k.mesh(new T.SphereGeometry(r * 1.07, 20, 6, 0, Math.PI * 2, Math.PI * 0.78, Math.PI * 0.22), lidMat, false); low.rotation.x = 0.35; g.add(low);
      const brow = new T.Group(); brow.position.set(0, r * 1.5, r * 0.55); g.add(brow);
      const bm = k.mesh(new T.CapsuleGeometry(r * 0.2, browLen, 4, 8), browMat, false); bm.rotation.z = Math.PI / 2; brow.add(bm);
      return { g, look, lid, brow, side, r };
    };
    const mkMouths = (parent, pos, s, rx = 0, mat = M.coal) => {
      const g = new T.Group(); g.position.copy(pos); g.rotation.x = rx; g.scale.setScalar(s); parent.add(g);
      const grp = (...ms) => { const h = new T.Group(); ms.forEach(m => h.add(m)); g.add(h); return h; };
      const arc = (r, tube, flip, y = 0) => { const m = k.mesh(new T.TorusGeometry(r, tube, 8, 22, Math.PI), mat, false); m.rotation.z = flip ? 0 : Math.PI; m.position.y = y; return m; };
      const disc = (r, a0, a1, y = 0) => { const m = k.mesh(new T.CircleGeometry(r, 22, a0, a1), M.mouthIn, false); m.position.set(0, y, 0.004); return m; };
      const flat = k.mesh(new T.CapsuleGeometry(0.012, 0.08, 4, 8), mat, false); flat.rotation.z = Math.PI / 2;
      const oRing = k.mesh(new T.TorusGeometry(0.026, 0.011, 8, 18), mat, false);
      const tongue = k.mesh(new T.SphereGeometry(0.022, 10, 8), M.red, false); tongue.scale.set(1.3, 0.6, 0.4); tongue.position.set(0, -0.042, 0.008);
      return {
        smile: grp(arc(0.058, 0.013, false, 0.03)), frown: grp(arc(0.05, 0.013, true, -0.035)), flat: grp(flat),
        o: grp(oRing, disc(0.024, 0, Math.PI * 2)), open: grp(arc(0.06, 0.013, false, 0.0), disc(0.058, Math.PI, Math.PI), tongue),
      };
    };
    const MOOD = {
      calm: { by: 0.05, bt: 0.05, lid: 0.15, m: 'smile' }, happy: { by: 0.32, bt: 0.12, lid: 0.12, m: 'open' },
      smile: { by: 0.18, bt: 0.06, lid: 0.14, m: 'smile' }, sad: { by: -0.12, bt: 0.5, lid: 0.38, m: 'frown' },
      surprised: { by: 0.65, bt: 0.12, lid: 0, m: 'o' }, puzzled: { by: 0.15, bt: -0.1, lid: 0.22, m: 'flat', asym: 0.35 },
      determined: { by: -0.18, bt: -0.32, lid: 0.28, m: 'flat' }, proud: { by: 0.22, bt: 0, lid: 0.36, m: 'open' },
      tender: { by: 0.12, bt: 0.32, lid: 0.45, m: 'smile' }, hopeful: { by: 0.38, bt: 0.28, lid: 0.05, m: 'smile' },
      idea: { by: 0.55, bt: -0.05, lid: 0, m: 'open' }, worried: { by: 0.2, bt: 0.5, lid: 0.12, m: 'flat' },
      flat: { by: 0, bt: 0, lid: 0.2, m: 'flat' }, wonder: { by: 0.5, bt: 0.2, lid: 0, m: 'o' },
    };

    // ---------------- the snowman ----------------
    const SN = { root: new T.Group() }; S.add(SN.root);
    { const bot = k.mesh(L1(new T.SphereGeometry(0.5, 40, 28), 11, 0.03, 3), M.snowman); bot.scale.set(1, 0.9, 1); bot.position.y = 0.43; SN.root.add(bot); }
    SN.body = new T.Group(); SN.body.position.y = 1.12; SN.root.add(SN.body);
    SN.body.add(k.mesh(L1(new T.SphereGeometry(0.36, 36, 24), 12, 0.022, 2), M.snowman));
    for (const [dy, dz] of [[0.12, 0.34], [-0.03, 0.357], [-0.18, 0.31]]) { const b = k.mesh(L1(new T.SphereGeometry(0.034, 12, 10), 13 + dy * 10, 0.006, 0), M.coal); b.position.set(0, dy, dz); b.scale.z = 0.6; SN.body.add(b); }
    SN.neck = new T.Group(); SN.neck.position.y = 1.4; SN.root.add(SN.neck);
    SN.head = new T.Group(); SN.neck.add(SN.head);
    SN.head.add(k.mesh(L1(new T.SphereGeometry(0.27, 36, 26), 14, 0.016, 2), M.snowman).translateY(0.22));
    { const hc = v3(0, 0.22, 0), on = (dx, dy, r, inset = 0) => { const d = v3(dx, dy, Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy))); return hc.clone().addScaledVector(d, r - inset); };
      SN.eyes = [-1, 1].map(s => {
        const p = on(s * 0.34, 0.26, 0.27, 0.02);
        const sock = k.mesh(new T.TorusGeometry(0.05, 0.012, 8, 20), M.socket, false); sock.position.copy(on(s * 0.34, 0.26, 0.27, 0.004)); sock.lookAt(sock.position.clone().add(on(s * 0.34, 0.26, 1).sub(hc))); SN.head.add(sock);
        return mkEye(SN.head, p, 0.046, M.snowman, M.twig, s, 0.07, 0.34, -0.2);
      });
      const nose = new T.Group(); nose.position.copy(on(0, 0.02, 0.27, 0.02)); nose.rotation.x = 0.12; SN.head.add(nose);
      const cone = k.mesh(L1(new T.ConeGeometry(0.046, 0.27, 16, 5), 15, 0.006, 0), M.carrot); cone.rotation.x = Math.PI / 2; cone.position.z = 0.13; nose.add(cone);
      for (let i = 1; i < 4; i++) { const ring = k.mesh(new T.TorusGeometry(0.046 * (1 - i * 0.24), 0.004, 6, 16), M.carrot, false); ring.position.z = i * 0.065; ring.scale.setScalar(1.05); nose.add(ring); }
      SN.mouth = mkMouths(SN.head, on(0, -0.42, 0.27, 0.005), 1.05, 0.43);
      for (const s of [-1, 1]) { const ch = k.mesh(new T.SphereGeometry(0.045, 12, 8), M.pink, false); ch.position.copy(on(s * 0.6, -0.17, 0.27, 0.012)); ch.scale.set(1, 0.7, 0.35); ch.lookAt(ch.position.clone().multiplyScalar(2).sub(hc)); SN.head.add(ch); } }
    // nest with three chicks on the top of the head (under the hat)
    SN.nest = new T.Group(); SN.nest.position.y = 0.455; SN.head.add(SN.nest);
    { const tw = [];
      tw.push(L1(new T.TorusGeometry(0.135, 0.045, 10, 30), 21, 0.012, 0).rotateX(Math.PI / 2).translate(0, 0.04, 0));
      tw.push(L1(new T.CylinderGeometry(0.13, 0.09, 0.04, 20), 22, 0.01, 0).translate(0, 0.012, 0));
      const r = k.rng(24);
      for (let i = 0; i < 44; i++) { const a = r() * 6.3, rad = 0.1 + r() * 0.08, g = new T.CapsuleGeometry(0.0065, 0.09 + r() * 0.07, 3, 5); g.rotateZ(Math.PI / 2 + (r() - 0.5) * 0.6); g.rotateY(a + Math.PI / 2 + (r() - 0.5) * 0.4); g.translate(Math.cos(a) * rad, 0.015 + r() * 0.07, -Math.sin(a) * rad); tw.push(g); }
      const hook = new T.CapsuleGeometry(0.007, 0.1, 3, 5); hook.rotateZ(0.9); hook.translate(-0.17, 0.07, 0.1); tw.push(hook);
      SN.nest.add(k.mesh(merge(tw.map(g => g.toNonIndexed())), M.nest)); }
    SN.chicks = [0, 1, 2].map(i => {
      const g = new T.Group(); SN.nest.add(g);
      const body = k.mesh(L1(new T.SphereGeometry(0.05, 18, 14), 700 + i, 0.006, 1), M.chick); body.position.y = 0.045; g.add(body);
      const head = new T.Group(); head.position.set(0, 0.1, 0.012); g.add(head);
      head.add(k.mesh(L1(new T.SphereGeometry(0.036, 16, 12), 710 + i, 0.004, 0), M.chick));
      for (let j = 0; j < 3; j++) { const tf = k.mesh(new T.ConeGeometry(0.006, 0.025, 5), M.chick, false); tf.position.set((j - 1) * 0.008, 0.038, -0.004); tf.rotation.z = (j - 1) * 0.4; head.add(tf); }
      const up = k.mesh(new T.ConeGeometry(0.012, 0.028, 10), M.beak, false); up.rotation.x = Math.PI / 2; up.position.set(0, 0.0, 0.044); head.add(up);
      const lower = new T.Group(); lower.position.set(0, -0.007, 0.033); head.add(lower);
      const lo = k.mesh(new T.ConeGeometry(0.009, 0.02, 10), M.beak, false); lo.rotation.x = Math.PI / 2; lo.position.z = 0.009; lower.add(lo);
      const lids = [-1, 1].map(s => {
        const e = new T.Group(); e.position.set(s * 0.017, 0.01, 0.029); e.rotation.y = s * 0.45; head.add(e);
        e.add(k.mesh(new T.SphereGeometry(0.0075, 10, 8), M.pupil, false));
        const lid = k.mesh(new T.SphereGeometry(0.0088, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M.chick, false); e.add(lid); return lid;
      });
      const wings = [-1, 1].map(s => { const w = new T.Group(); w.position.set(s * 0.042, 0.06, -0.005); g.add(w); const m = k.mesh(new T.SphereGeometry(0.03, 10, 8), M.chick, false); m.scale.set(0.35, 0.75, 1); m.position.y = -0.015; w.add(m); return w; });
      return { g, body, head, lower, lids, wings, i };
    });
    // the hat (a world-level group; its pose comes from the head or the left hand)
    SN.hat = new T.Group(); S.add(SN.hat);
    { const add = (g, m, y) => { const o = k.mesh(g, m); o.position.y = y; SN.hat.add(o); return o; };
      add(L1(new T.CylinderGeometry(0.2, 0.22, 0.36, 30, 4), 31, 0.008, 1), M.hat, 0.2);
      add(new T.CylinderGeometry(0.226, 0.226, 0.07, 30), M.red, 0.06);
      add(L1(new T.CylinderGeometry(0.36, 0.36, 0.024, 36, 1), 32, 0.006, 0), M.hat, 0.012);
      const rim = add(new T.TorusGeometry(0.352, 0.016, 8, 40), M.hat, 0.018); rim.rotation.x = Math.PI / 2;
      add(L1(new T.SphereGeometry(0.17, 16, 10), 33, 0.02, 0), M.snowman, 0.385).scale.set(1, 0.22, 1);
      for (const s of [-1, 1]) { const lf = add(new T.SphereGeometry(0.045, 12, 8), M.leaf, 0.08); lf.scale.set(1.6, 0.5, 0.25); lf.position.set(0.12 + s * 0.045, 0.09, 0.18); lf.rotation.set(-0.3, 0.55, s * 0.5); }
      for (let i = 0; i < 3; i++) { const b = add(new T.SphereGeometry(0.019, 10, 8), M.red, 0.1); b.position.set(0.11 + (i - 1) * 0.022, 0.085 + (i % 2) * 0.016, 0.205); } }
    // branch arms with an elbow and three twig fingers (2 fingers + a thumb of the kit hand)
    SN.arms = {};
    for (const [name, s] of [['R', -1], ['L', 1]]) {
      const sh = new T.Group(); sh.position.set(s * 0.31, 1.27, 0); SN.root.add(sh);
      const l = k.limb({ a: 0.57, b: 0.52, r: [0.027, 0.021], mat: M.twig, seed: 40 + s });
      sh.add(l.root);
      const spur = k.mesh(new T.CylinderGeometry(0.006, 0.01, 0.15, 6), M.twig); spur.position.set(0, -0.26, 0); spur.rotation.z = s * 0.75; spur.translateY(0.07); l.mid.add(spur);
      const h = k.hand({ size: 0.12, fingers: 2, side: s, mat: M.twig, seed: 45 + s });
      h.root.children[0].scale.multiplyScalar(0.42); h.fingers.forEach(f => (f[0].position.y *= 0.7));
      h.root.traverse(o => { if (o.isMesh) o.castShadow = false; });
      l.end.add(h.root);
      SN.arms[name] = { sh, l, h, s };
    }
    SN.contact = k.contact(0.62, { opacity: 0.5, y: 0.012 }); S.add(SN.contact);

    // ---------------- the rabbit ----------------
    const RB = { root: new T.Group() }; S.add(RB.root);
    RB.body = new T.Group(); RB.body.position.set(0, 0.08, -0.08); RB.root.add(RB.body);
    { const torso = k.mesh(L1(new T.SphereGeometry(0.18, 28, 20), 51, 0.012, 1), M.bunny); torso.position.set(0, 0.12, 0.1); torso.scale.set(1, 1.12, 1.08); RB.body.add(torso); RB.torso = torso;
      const belly = k.mesh(new T.SphereGeometry(0.12, 18, 12), M.bunnyLight); belly.position.set(0, 0.1, 0.22); belly.scale.set(1, 1.3, 0.5); RB.body.add(belly);
      const tail = k.mesh(L1(new T.SphereGeometry(0.06, 14, 10), 52, 0.01, 0), M.bunnyLight); tail.position.set(0, 0.05, -0.09); RB.body.add(tail); }
    RB.head = new T.Group(); RB.head.position.set(0, 0.33, 0.2); RB.body.add(RB.head);
    { RB.head.add(k.mesh(L1(new T.SphereGeometry(0.12, 28, 20), 53, 0.008, 1), M.bunny).translateY(0.01));
      for (const s of [-1, 1]) { const ck = k.mesh(new T.SphereGeometry(0.047, 14, 10), M.bunnyLight); ck.position.set(s * 0.032, -0.035, 0.095); RB.head.add(ck); }
      const nose = k.mesh(new T.SphereGeometry(0.019, 10, 8), M.pink, false); nose.position.set(0, -0.006, 0.133); nose.scale.set(1.2, 0.8, 0.8); RB.head.add(nose);
      for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { const w = k.mesh(new T.CylinderGeometry(0.0018, 0.0018, 0.13, 4), M.furDark, false); w.position.set(s * 0.08, -0.025 + j * 0.012, 0.12); w.rotation.set(0, 0, Math.PI / 2 + s * (j - 1) * 0.18); RB.head.add(w); }
      RB.eyes = [-1, 1].map(s => mkEye(RB.head, v3(s * 0.062, 0.035, 0.088), 0.03, M.bunny, M.bunnyLight, s, 0.04, 0.45));
      RB.mouth = mkMouths(RB.head, v3(0, -0.072, 0.11), 0.42, 0.5);
      RB.ears = [-1, 1].map(s => {
        const base = new T.Group(); base.position.set(s * 0.045, 0.1, -0.025); RB.head.add(base);
        const seg = (len, r) => { const g = new T.Group(); const o = k.mesh(L1(new T.CapsuleGeometry(r, len, 4, 10), 54 + s + len, 0.004, 0), M.bunny); o.position.y = len / 2 + r * 0.5; o.scale.z = 0.72; g.add(o);
          const inn = k.mesh(new T.CapsuleGeometry(r * 0.62, len * 0.8, 4, 8), M.pink, false); inn.position.set(0, len / 2 + r * 0.5, r * 0.42); inn.scale.z = 0.35; g.add(inn); return g; };
        const a = seg(0.13, 0.034); base.add(a); const b = seg(0.11, 0.031); b.position.y = 0.16; a.add(b);
        return { base, a, b, s };
      }); }
    RB.arms = [-1, 1].map(s => {
      const sh = new T.Group(); sh.position.set(s * 0.075, 0.17, 0.22); RB.body.add(sh);
      const l = k.limb({ a: 0.085, b: 0.075, r: [0.03, 0.027], mat: M.bunny, seed: 60 + s }); sh.add(l.root);
      const paw = k.mesh(L1(new T.SphereGeometry(0.037, 12, 10), 62 + s, 0.004, 0), M.bunnyLight); paw.scale.set(1, 0.8, 1.15); l.end.add(paw);
      return { sh, l, s };
    });
    RB.legs = [-1, 1].map(s => {
      const hn = k.mesh(L1(new T.SphereGeometry(0.1, 16, 12), 64 + s, 0.008, 0), M.bunny); hn.position.set(s * 0.11, 0.09, -0.06); hn.scale.set(0.75, 1, 1.15); RB.root.add(hn);
      const foot = new T.Group(); foot.position.set(s * 0.11, 0.03, -0.06); RB.root.add(foot);
      const fm = k.mesh(L1(new T.SphereGeometry(0.05, 14, 10), 66 + s, 0.005, 0), M.bunnyLight); fm.scale.set(0.9, 0.55, 2.3); fm.position.set(0, -0.004, 0.09); foot.add(fm);
      return { hn, foot, s };
    });
    RB.contact = k.contact(0.25, { opacity: 0.55, y: 0.012 }); S.add(RB.contact);

    // ---------------- the raccoon ----------------
    const RC = { root: new T.Group() }; S.add(RC.root);
    RC.hips = new T.Group(); RC.root.add(RC.hips);
    RC.torso = new T.Group(); RC.hips.add(RC.torso);
    { const tm = k.mesh(L1(new T.SphereGeometry(0.15, 28, 20), 71, 0.01, 1), M.fur); tm.position.set(0, 0.16, 0); tm.scale.set(1, 1.3, 0.92); RC.torso.add(tm);
      const belly = k.mesh(new T.SphereGeometry(0.105, 18, 12), M.furLight); belly.position.set(0, 0.13, 0.08); belly.scale.set(1, 1.45, 0.55); RC.torso.add(belly); }
    RC.head = new T.Group(); RC.head.position.set(0, 0.38, 0.03); RC.torso.add(RC.head);
    { const sk = k.mesh(L1(new T.SphereGeometry(0.11, 28, 20), 72, 0.008, 1), M.fur); sk.scale.set(1.12, 0.95, 1); RC.head.add(sk);
      const mz = k.mesh(new T.SphereGeometry(0.055, 16, 12), M.furLight); mz.position.set(0, -0.038, 0.088); mz.scale.set(1, 0.78, 1.3); RC.head.add(mz);
      const ns = k.mesh(new T.SphereGeometry(0.018, 10, 8), M.nose, false); ns.position.set(0, -0.022, 0.158); ns.scale.set(1.3, 0.9, 1); RC.head.add(ns);
      for (const s of [-1, 1]) {
        const mk = k.mesh(new T.SphereGeometry(0.046, 14, 10), M.furDark); mk.position.set(s * 0.048, 0.012, 0.075); mk.scale.set(1.35, 0.78, 0.62); mk.rotation.z = s * 0.25; RC.head.add(mk);
        const cr = k.mesh(new T.SphereGeometry(0.05, 12, 10), M.furLight); cr.position.set(s * 0.095, -0.035, 0.035); cr.scale.set(0.8, 0.9, 0.9); RC.head.add(cr);
        const ear = k.mesh(new T.ConeGeometry(0.042, 0.075, 12), M.furDark); ear.position.set(s * 0.078, 0.092, -0.01); ear.rotation.set(-0.15, 0, -s * 0.35); ear.scale.z = 0.5; RC.head.add(ear);
        const ein = k.mesh(new T.ConeGeometry(0.026, 0.05, 10), M.furLight, false); ein.position.set(s * 0.076, 0.088, 0.004); ein.rotation.set(-0.15, 0, -s * 0.35); ein.scale.z = 0.4; RC.head.add(ein);
      }
      RC.eyes = [-1, 1].map(s => mkEye(RC.head, v3(s * 0.047, 0.018, 0.098), 0.021, M.furDark, M.furLight, s, 0.035, 0.3));
      RC.mouth = mkMouths(RC.head, v3(0, -0.066, 0.128), 0.36, 0.55); }
    RC.arms = [-1, 1].map(s => {
      const sh = new T.Group(); sh.position.set(s * 0.115, 0.29, 0.03); RC.torso.add(sh);
      const l = k.limb({ a: 0.17, b: 0.16, r: [0.032, 0.026], mat: M.furDark, seed: 80 + s }); sh.add(l.root);
      const h = k.hand({ size: 0.065, fingers: 4, side: s, mat: M.paw, seed: 82 + s }); l.end.add(h.root);
      h.root.traverse(o => { if (o.isMesh && o !== h.root.children[0]) o.castShadow = false; });
      return { sh, l, h, s };
    });
    RC.legs = [-1, 1].map(s => {
      const hp = new T.Group(); hp.position.set(s * 0.075, 0.01, 0); RC.hips.add(hp);
      const l = k.limb({ a: 0.13, b: 0.12, r: [0.045, 0.032], mat: M.furDark, seed: 90 + s }); hp.add(l.root);
      const ft = k.mesh(L1(new T.SphereGeometry(0.036, 12, 10), 92 + s, 0.004, 0), M.paw); ft.scale.set(1, 0.5, 1.9); ft.position.set(0, -0.012, 0.035); l.end.add(ft);
      return { hp, l, s };
    });
    RC.tail = []; { let parent = RC.hips; for (let i = 0; i < 7; i++) { const g = new T.Group(); g.position.set(0, i ? 0 : 0.05, i ? -0.066 : -0.11); parent.add(g); const r = 0.058 - i * 0.004; const o = k.mesh(new T.SphereGeometry(r, 14, 10), i % 2 ? M.fur : M.furDark); o.scale.set(1, 1, 1.35); o.position.z = -0.03; g.add(o); RC.tail.push(g); parent = g; } }
    RC.contact = k.contact(0.22, { opacity: 0.55, y: 0.012 }); S.add(RC.contact);

    // ---------------- effects ----------------
    const smoke = new T.InstancedMesh(L1(new T.SphereGeometry(1, 12, 9), 1501, 0.12, 1), SM.smoke, 16); smoke.castShadow = false; smoke.frustumCulled = false; S.add(smoke);
    const prints = new T.InstancedMesh(new T.SphereGeometry(1, 10, 6), std(COL.snowShade, { roughness: 1 }), 48); prints.castShadow = false; S.add(prints);
    const PRINTS = [];      // entry tracks: the rabbit from the gateway, the raccoon from the right (both stay in the wide shot)
    for (let i = 0; i < 10; i++) { const q = i / 9, x = k.lerp(-1.75, -0.95, q), z = k.lerp(-1.25, 0.32, q); for (const s of [-1, 1]) PRINTS.push([x + s * 0.055, z, 0.6 + q * 1.8, 0.035, 0.07]); }
    for (let i = 0; i < 14; i++) { const q = i / 13, x = k.lerp(2.45, 0.95, q), z = k.lerp(0.22, 0.42, q); PRINTS.push([x, z + (i % 2 ? 0.05 : -0.05), 0.8 + q * 2.0, 0.03, 0.05]); }
    prints.count = PRINTS.length; prints.frustumCulled = false;
    k.snow({ fall: 0.5, wind: 0.1 });

    // camera shots: [t0, t1, from pos, from look, to pos, to look, fov]
    // doorstep shots are placed from the basket: d along the mouth axis D, x across (X), y up
    const bkRel = (d, x, y) => { const p = BK.C.clone().addScaledVector(BK.D, d).addScaledVector(BK.X, x); return [p.x, y, p.z]; };
    const SHOTS = [
      // wide: high and to the front left, so the basket (behind the snowman, past the fence) is large and over the fence
      [0, 3, [-1.0, 5.3, 3.6], [-0.1, 0.2, -0.7], [-0.95, 5.2, 3.5], [-0.1, 0.22, -0.7], 35],
      [3, 6, [0.1, 1.9, 4.9], [0.0, 1.05, 0.0], [0.15, 1.85, 4.6], [0.0, 1.05, 0.0], 35],
      // doorstep 1: from the basket's left side (over the left end of the fence); the rabbit pulls along D, seen from the side
      [6, 9, [0.55, 2.65, -4.85], [-1.8, 0.4, -2.85], [0.45, 2.6, -4.78], [-1.8, 0.4, -2.85], 35],
      [9, 13, [-0.35, 1.85, 4.7], [-0.15, 0.95, 0.0], [-0.3, 1.8, 4.5], [-0.15, 0.95, 0.0], 35],
      // doorstep 2: nearer, at the raccoon's side
      [13, 15.5, [0.0, 2.3, -4.2], [-1.9, 0.3, -2.85], [-0.1, 2.25, -4.15], [-1.9, 0.3, -2.85], 35],
      [15.5, 19, [0.25, 1.9, 4.8], [0.1, 0.95, 0.1], [0.25, 1.85, 4.6], [0.1, 0.95, 0.1], 35],
      [19, 20, [0.25, 1.85, 4.6], [0.1, 0.95, 0.1], [0.28, 1.45, 3.2], [0.12, 0.35, 0.6], 35],
      [20, 23, [0.3, 0.95, 2.2], [0.1, 0.2, 0.65], [0.28, 0.92, 2.1], [0.1, 0.2, 0.65], 35],
      [23, 28.5, [0.14, 0.62, 1.5], [0.08, 0.12, 0.72], [0.12, 0.6, 1.45], [0.07, 0.12, 0.72], 35],
      [28.5, 30, [0.6, 1.25, 2.9], [0.45, 0.28, 0.6], [0.6, 1.3, 2.95], [0.45, 0.32, 0.6], 35],
      [30, 31, [-0.2, 1.3, 3.4], [0.35, 0.42, 0.55], [-0.2, 1.32, 3.35], [0.35, 0.45, 0.55], 35],
      [31, 33, [0.3, 1.7, 4.9], [0.05, 1.05, 0.2], [0.28, 1.7, 4.8], [0.05, 1.05, 0.2], 35],
      [33, 35.5, [0.25, 1.95, 3.5], [0.05, 1.6, 0.0], [0.08, 2.3, 2.0], [0.0, 1.97, 0.0], 35],
      [35.5, 39.5, [0.1, 2.35, 1.45], [0.0, 1.95, 0.0], [0.05, 2.32, 1.38], [0.0, 1.95, 0.0], 35],
      [39.5, 41, [0.0, 2.08, 1.3], [0.0, 1.9, 0.0], [0.0, 2.06, 1.24], [0.0, 1.9, 0.0], 35],
      [41, 44.4, [0.15, 1.95, 5.4], [0.0, 1.08, 0.0], [0.1, 1.92, 5.2], [0.0, 1.08, 0.0], 35],
      // basket trip: 1.1 s moved into the wide shot (0.6 s from the medium before it, 0.5 s from the knot medium after it)
      // one continuous move: wide (snowman and doorstep), in to the doorstep while they run, hold, out again as they come back
      // (the push in runs left of the snowman, so his head does not cover the friends behind him)
      [44.4, 45.0, [-0.2, 3.4, 6.0], [-1.2, 0.35, -1.4], [-0.8, 3.45, 5.6], [-1.35, 0.35, -1.6], 35],
      [45.0, 45.6, [-0.8, 3.45, 5.6], [-1.35, 0.35, -1.6], [-1.0, 4.4, 0.0], [-1.9, 0.3, -2.9], 35],
      [45.6, 46.55, [-1.0, 4.4, 0.0], [-1.9, 0.3, -2.9], [-1.02, 4.35, -0.1], [-1.91, 0.3, -2.92], 35],
      [46.55, 48.0, [-1.02, 4.35, -0.1], [-1.91, 0.3, -2.92], [-0.25, 3.35, 5.8], [-1.15, 0.35, -1.35], 35],
      [48.0, 51, [0.25, 0.9, 2.1], [0.12, 0.2, 0.65], [0.27, 0.92, 2.15], [0.12, 0.22, 0.65], 35],
      [51, 57, [0.2, 1.9, 5.4], [0.0, 1.02, 0.1], [0.2, 1.88, 5.2], [0.0, 1.02, 0.1], 35],
      [57, 60, [0.2, 1.88, 5.2], [0.0, 1.02, 0.1], [0.3, 2.0, 5.6], [0.0, 1.0, 0.0], 35],
    ];

    return { L, post, SN, RB, RC, RIB, LUMP, MOOD, Hf, lantern, lampLight, lampGlow, winLight, winGlow, SM, smoke, prints, PRINTS,
      stars, stPh, chimTop, SHOTS, K1: v3(0.15, 0, 0.75), WP, ground, BK, groundAt };
  },

  draw(k, f, tf, S) {
    const T = k.THREE, E = k.ease, cl = k.clamp, lerp = k.lerp, TAU = k.TAU;
    const t = Math.floor(f / 2) / 15, step = Math.floor(f / 2);     // on twos
    const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), V = a => v3(a[0], a[1], a[2]);
    const u = (a, b, e = E.inOut) => e(cl((t - a) / (b - a)));
    const kf = (tt, keys, e = E.inOut) => {
      if (tt <= keys[0][0]) return keys[0][1];
      for (let i = 0; i < keys.length - 1; i++) {
        const [t0, a] = keys[i], [t1, b] = keys[i + 1];
        if (tt < t1) { const w = e((tt - t0) / (t1 - t0)); return typeof a === 'number' ? a + (b - a) * w : a.map((x, j) => x + (b[j] - x) * w); }
      }
      return keys[keys.length - 1][1];
    };
    const boil = id => (k.hash(step * 13.7 + id) - 0.5) * 0.008;      // stop-motion: a tiny new pose error each step
    const { SN, RB, RC, RIB, LUMP, MOOD } = S;
    const K = S.K1;
    // basket trips (rabbit 6-9.9 s, raccoon 12.4-16.45 s, both 44.4-48 s): the friends leave the flat stage, so their roots
    // follow the snow and the doorstep
    const BK = S.BK, Hf = S.groundAt, TRIP = (t >= 6.0 && t < 9.9) || (t >= 12.4 && t < 16.45) || (t >= 44.4 && t < 48.0);
    // the basket rocks one time when the red strip comes free (8.2 s): a small roll about its own axis
    { const w = cl((t - 8.2) / 0.7), th = t >= 8.2 && t < 8.9 ? 0.11 * Math.sin(TAU * w) * (1 - w) : 0;
      BK.grp.rotateZ(th); BK.grp.position.addScaledVector(BK.X, -0.27 * BK.s * th); BK.grp.updateWorldMatrix(true, false); }
    const bkEnd = nm => BK.L[nm].map(p => p.clone().applyMatrix4(BK.grp.matrixWorld));   // an end on the rim, with the rock
    // keys along a path: time shared by arc length, a short turn at each corner; headings unwrapped from ry0
    const walk = (t0, t1, pts, ry0, turn = 0.07) => {
      const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = len.reduce((a, b) => a + b, 0);
      const out = [], move = t1 - t0 - turn * len.length; let ry = ry0, tt = t0;
      len.forEach((l, i) => {
        let h = Math.atan2(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
        while (h - ry > Math.PI) h -= TAU; while (h - ry < -Math.PI) h += TAU;
        tt += turn; out.push([tt, [pts[i][0], pts[i][1], h]]); tt += move * l / tot; out.push([tt, [pts[i + 1][0], pts[i + 1][1], h]]); ry = h;
      });
      return out;
    };
    const unwrap = (h, ref) => { while (h - ref > Math.PI) h -= TAU; while (h - ref < -Math.PI) h += TAU; return h; };
    const lastRy = keys => keys[keys.length - 1][1][2];
    // rabbit: stands with its mouth over the green end; raccoon: in front of the mouth of the basket
    const GE = BK.green[BK.green.length - 1], rbDir = BK.D.clone().multiplyScalar(-0.72).addScaledVector(BK.X, -0.69).normalize();   // beside the basket, camera side: seen in profile
    const rbSpot = [GE.x + rbDir.x * 0.24, GE.z + rbDir.z * 0.24], rbQ = [rbSpot[0] + rbDir.x * 0.3, rbSpot[1] + rbDir.z * 0.3];
    const rcSpotV = BK.M.clone().addScaledVector(BK.D, 0.3).addScaledVector(BK.X, 0.12), rcSpot = [rcSpotV.x, rcSpotV.z];
    const rbGo = walk(44.55, 45.75, [[-0.66, 0.48], [-0.85, -0.6], [-0.3, -2.05], rbSpot], 0.8);
    const rbFace = unwrap(Math.atan2(-rbDir.x, -rbDir.z), lastRy(rbGo));
    const rbBack = walk(46.5, 47.85, [rbQ, [-0.3, -2.05], [-0.85, -0.6], [K.x - 0.78, K.z + 0.02]], rbFace);
    // the raccoon's corner at (1.0, -0.9) keeps it to the right of the snowman, where the moving camera can see it
    const rcGo = walk(44.55, 45.75, [[0.74, 0.42], [1.0, -0.9], [-0.1, -2.4], rcSpot], -1.0);
    const rcFace = unwrap(Math.atan2(BK.M.x - rcSpot[0], BK.M.z - rcSpot[1]), lastRy(rcGo));
    const rcBack = walk(46.5, 47.85, [rcSpot, [-0.1, -2.4], [1.0, -0.9], [1.0, 0.15], [K.x + 0.02, K.z - 0.2]], rcFace);
    // 6-9.9 s: the rabbit hops through the gateway to the red end (on the step in front of the mouth), takes it in its
    // teeth facing the basket, hops backward along D (the strip slides out), turns and hops back through the gateway
    const RE = BK.red[BK.red.length - 1], rbSpotR = [RE.x + BK.D.x * 0.3, RE.z + BK.D.z * 0.3], rbQR = [rbSpotR[0] + BK.D.x * 0.85, rbSpotR[1] + BK.D.z * 0.85];
    const GW = [[-1.9, -1.15], [-1.9, -2.3]];          // the open gateway, garden side and doorstep side
    const rbGoR = walk(6.0, 7.05, [[-0.82, 0.42], GW[0], GW[1], rbSpotR], -1.9);
    const rbFaceR = unwrap(Math.atan2(-BK.D.x, -BK.D.z), lastRy(rbGoR));
    const rbBackR = walk(8.45, 9.85, [rbQR, GW[1], GW[0], [-0.5, 0.55]], rbFaceR);
    // 12.4-16.4 s: the raccoon runs on four legs round the right end of the fence to the mouth, lifts the gold strip out,
    // and walks back on its hind legs
    // the gold: beside the mouth (garden-left side), it faces across the mouth, so its face and the mouth show together
    const rcSpotGV = BK.M.clone().addScaledVector(BK.D, 0.18).addScaledVector(BK.X, -0.36), rcSpotG = [rcSpotGV.x, rcSpotGV.z];
    const rcGoG = walk(12.5, 13.75, [[0.82, 0.42], [0.55, -0.9], [-0.1, -2.4], rcSpotG], -0.55);
    const rcFaceG = unwrap(Math.atan2(BK.X.x, BK.X.z), lastRy(rcGoG));
    const rcBackG = walk(14.6, 16.35, [rcSpotG, [-0.1, -2.4], [0.55, -0.9], [0.86, 0.44]], rcFaceG);

    // ================= camera =================
    { const sh = S.SHOTS.find(s => t >= s[0] && t < s[1]) || S.SHOTS[S.SHOTS.length - 1];
      const w = E.inOut(cl((t - sh[0]) / (sh[1] - sh[0])));
      const p = V(sh[2]).lerp(V(sh[4]), w), l = V(sh[3]).lerp(V(sh[5]), w);
      k.camera.position.copy(p); k.camera.fov = sh[6]; k.camera.lookAt(l);
      if (S.post && S.post.dof) S.post.dof.uniforms.focus.value = p.distanceTo(l); }

    // ================= moods, blinks, looks =================
    const blink = (tt, id) => { const slot = Math.floor(tt / 3.3), s0 = slot * 3.3 + k.hash(slot * 31 + id) * 2.6, b = (tt - s0) * 30; return b < 0 ? 0 : b < 2 ? b / 2 : b < 3 ? 1 : b < 6 ? 1 - (b - 3) / 3 : 0; };
    const moodAt = (tt, keys) => {
      let i = 0; while (i + 1 < keys.length && keys[i + 1][0] <= tt) i++;
      const cur = MOOD[keys[i][1]], prev = MOOD[keys[Math.max(0, i - 1)][1]], w = i ? E.inOut(cl((tt - keys[i][0]) / 0.25)) : 1;
      const o = {}; for (const key of ['by', 'bt', 'lid']) o[key] = lerp(prev[key], cur[key], w);
      o.asym = lerp(prev.asym || 0, cur.asym || 0, w); o.m = w < 0.5 ? prev.m : cur.m; return o;
    };
    const _p = v3(), _q = new T.Quaternion(), _d = v3();
    const aimEye = (e, target) => {
      e.g.updateWorldMatrix(true, false); e.g.getWorldPosition(_p); e.g.getWorldQuaternion(_q);
      _d.subVectors(target, _p).applyQuaternion(_q.invert());
      e.look.rotation.set(-cl(Math.atan2(_d.y, Math.hypot(_d.x, _d.z)), -0.55, 0.55), cl(Math.atan2(_d.x, _d.z), -0.7, 0.7), 0);
    };
    const face = (eyes, mouths, md, look, id, extraLid = 0) => {
      const bl = blink(t, id);
      for (const e of eyes) {
        e.lid.rotation.x = lerp(-1.15, 1.42, Math.max(bl, cl(md.lid + extraLid)));
        e.brow.position.y = e.r * (1.5 + md.by + md.asym * e.side);
        e.brow.rotation.z = -e.side * md.bt;
        if (look) aimEye(e, look);
      }
      for (const [name, m] of Object.entries(mouths)) m.visible = name === md.m;
    };
    // head turn toward a world point (amount 0..1), computed in the head parent's space
    const headAt = (head, target, amt = 0.7, lim = 0.9, roll = 0) => {
      head.parent.updateWorldMatrix(true, false);
      const lp = head.parent.worldToLocal(target.clone()).sub(head.position);
      head.rotation.set(-cl(Math.atan2(lp.y - 0.05, Math.hypot(lp.x, lp.z)) * amt, -lim * 0.6, lim * 0.6), cl(Math.atan2(lp.x, lp.z) * amt, -lim, lim), roll);
    };
    const wpos = o => { o.updateWorldMatrix(true, false); return o.getWorldPosition(v3()); };

    // ================= the snowman =================
    const snHead = v3(0, 1.65, 0);
    const smood = moodAt(t, [[0, 'calm'], [1.2, 'happy'], [3.1, 'hopeful'], [4.4, 'smile'], [5.4, 'happy'], [6.2, 'calm'], [9.6, 'hopeful'], [11.25, 'happy'],
      [11.95, 'surprised'], [12.4, 'sad'], [14.6, 'hopeful'], [16.7, 'happy'], [17.65, 'surprised'], [18.15, 'sad'], [19.7, 'puzzled'], [22.5, 'hopeful'],
      [30.2, 'happy'], [31.2, 'tender'], [33.0, 'smile'], [35.6, 'tender'], [39.6, 'happy'], [41.4, 'tender'], [43.2, 'calm'], [44.2, 'puzzled'],
      [47.0, 'hopeful'], [51.2, 'wonder'], [53.0, 'happy'], [56.2, 'tender']]);
    const breathS = Math.sin(t * TAU / 3.6);
    SN.body.scale.set(1 + breathS * 0.008, 1 + breathS * 0.018, 1 + breathS * 0.008);
    SN.root.rotation.z = boil(1) + 0.015 * Math.sin(t * 0.9) - 0.03 * u(18.2, 19) * (1 - u(22, 23));
    SN.root.rotation.x = 0.04 * u(18.2, 19) * (1 - u(22, 23)) + 0.03 * u(51, 52) * (1 - u(56, 57));
    // arms: IK targets (world) and finger curls, by beat. R = the snowman's right arm (screen left).
    const restR = [-0.95, 0.78 + 0.03 * Math.sin(t * 1.1), 0.18], restL = [0.95, 0.8 + 0.03 * Math.sin(t * 1.3 + 1), 0.18];
    const lowR = [-0.72, 0.62, 0.22], lowL = [0.72, 0.62, 0.22];
    const pinch = (H, s) => { H.h.root.updateWorldMatrix(true, false); return H.h.root.localToWorld(v3(0.012 * s, -0.155, -0.03)); };
    // hand targets that depend on the strips and the other characters are set below; first the base keys
    const armKeys = {
      R: [[0, restR], [3.2, restR], [3.45, [-0.8, 0.95, 0.35]], [3.9, [-1.32, 1.3, 0.28]], [4.4, [-1.3, 1.3, 0.3]], [4.6, [-0.45, 1.32, 0.6]], [5.3, [-0.45, 1.32, 0.6]], [5.8, restR],
        [12.4, restR], [12.9, lowR], [16.3, restR], [18.4, restR], [19.0, lowR], [30.6, lowR], [31.0, restR]],
      L: [[0, restL], [3.2, restL], [3.45, [0.8, 0.95, 0.35]], [3.9, [1.32, 1.3, 0.28]], [4.4, [1.3, 1.3, 0.3]], [4.8, restL], [12.4, restL], [12.9, lowL], [16.3, restL], [18.4, restL], [19.0, lowL], [30.6, lowL], [31.0, restL]],
    };
    let tgtR = V(kf(t, armKeys.R)), tgtL = V(kf(t, armKeys.L));
    let curlR = 0.25, curlL = 0.25, thR = 0.3, thL = 0.3, spreadR = 0.4, spreadL = 0.4;
    if (t >= 4.4 && t < 5.4) {     // "round": one twig finger draws a ring in the air
      const w = u(4.6, 5.25, x => x), a = w * TAU;
      if (t > 4.6) tgtR = v3(-0.45 + 0.17 * Math.sin(a), 1.34 + 0.17 * Math.cos(a), 0.62);
      curlR = [0, 0.95]; thR = 0.9; spreadR = 0;
    }
    if (t >= 3.6 && t < 4.5) { spreadR = spreadL = 1; curlR = curlL = 0; }

    // ================= the rabbit: root path, hops, poses =================
    // 0-2.4 s: in from the gateway; 5.4-5.9 s: turns round to the basket (the head turns the rest of the way)
    const rbKeys = [[0, [-1.75, -1.25, 0.45]], [0.6, [-1.75, -1.25, 0.45]], [2.4, [-0.82, 0.42, 0.7]], [3.0, [-0.82, 0.42, 0.55]], [5.4, [-0.82, 0.42, 0.55]],
      [5.9, [-0.82, 0.42, -1.9]], ...rbGoR, [7.1, [...rbSpotR, rbFaceR]], [7.3, [...rbSpotR, rbFaceR]], [8.3, [...rbQR, rbFaceR]], ...rbBackR,
      [10.0, [-0.5, 0.55, 1.9]], [12.6, [-0.5, 0.55, 1.9]], [13.0, [-0.72, 0.45, 0.6]], [18.6, [-0.72, 0.45, 0.6]], [19.4, [K.x - 0.78, K.z + 0.02, 1.57]],
      [30.6, [K.x - 0.78, K.z + 0.02, 1.57]], [31.0, [-0.66, 0.48, 0.8]], [44.55, [-0.66, 0.48, 0.8]], ...rbGo,
      [45.85, [...rbSpot, rbFace]], [45.95, [...rbSpot, rbFace]], [46.45, [...rbQ, rbFace]], ...rbBack,      // bite, pull back, turn, hop home
      [47.95, [K.x - 0.78, K.z + 0.02, 1.57]], [50.4, [K.x - 0.78, K.z + 0.02, 1.57]], [51.0, [-0.62, 0.5, 0.75]], [55.5, [-0.62, 0.5, 0.75]], [56.3, [-0.48, 0.34, 0.95]]];
    const HOPS = [[0.6, 2.4, 5, 0.15], [6.0, 7.05, 7, 0.13], [7.35, 8.3, 3, 0.06], [8.45, 9.85, 8, 0.13], [12.6, 13.0, 1, 0.08], [18.6, 19.4, 2, 0.08], [30.6, 31.0, 1, 0.08],
      [44.55, 45.75, 7, 0.14], [46.5, 47.85, 8, 0.14], [50.4, 51.0, 2, 0.1], [55.5, 56.3, 2, 0.07]];
    const hopAt = tt => { for (const [a, b, n, h] of HOPS) if (tt >= a && tt < b) { const q = ((tt - a) / (b - a)) * n, ph = q - Math.floor(q); return { y: h * Math.sin(Math.PI * ph), ph, on: 1 }; } return { y: 0, ph: 0, on: 0 }; };
    const rbAt = tt => { const p = kf(tt, rbKeys, x => x); return { x: p[0], z: p[1], ry: p[2], y: hopAt(tt).y }; };
    const rb = rbAt(t), hop = hopAt(t);
    RB.root.position.set(rb.x, rb.y + (TRIP ? Hf(rb.x, rb.z) : 0), rb.z); RB.root.rotation.set(0, rb.ry, boil(2));
    // body: crouch (dig, press), sit up (lift), hop stretch
    const press = u(19.4, 19.9) * (1 - u(30.0, 30.4)) + u(48.0, 48.2) * (1 - u(50.0, 50.4));
    const sitUp = u(9.95, 10.25) * (1 - u(11.15, 11.4)) + u(55.6, 56.2) * 0.4;
    // teeth on an end, then a pull back: the red end (7.05-8.4 s) and the green end (45.75-46.6 s)
    const bite = u(7.05, 7.2) * (1 - u(8.25, 8.4)) + u(45.75, 45.9) * (1 - u(46.45, 46.6)), tug = u(7.25, 7.4) * (1 - u(8.15, 8.3)) + u(45.95, 46.1) * (1 - u(46.4, 46.55));
    const rbBreath = Math.sin(t * TAU / 3.1 + 1);
    RB.body.rotation.x = 0.32 * press - 0.42 * sitUp + 0.5 * bite - 0.3 * tug + (hop.on ? -0.28 * Math.cos(Math.PI * hop.ph) : 0) + 0.02 * rbBreath;
    RB.body.position.y = 0.08 + 0.06 * sitUp;
    RB.body.scale.set(1, 1 + (hop.on ? 0.12 * Math.sin(Math.PI * hop.ph) : 0) + 0.015 * rbBreath, 1);
    RB.root.rotation.z += (t > 55.5 ? -0.12 * u(56, 56.6) : 0);
    // thump (step 4 of the knot) and the feet
    const thump = t > 30.2 && t < 30.9 ? Math.abs(Math.sin((t - 30.2) / 0.7 * Math.PI * 2)) : 0;
    RB.legs[1].foot.rotation.x = -0.6 * thump;
    for (const lg of RB.legs) lg.foot.rotation.x += hop.on ? 0.5 * Math.sin(Math.PI * hop.ph) : 0;

    // ================= the raccoon: root path, gait, poses =================
    const rcKeys = [[0, [2.45, 0.22, -1.45]], [0.8, [2.45, 0.22, -1.45]], [2.8, [0.82, 0.42, -0.55]], [12.45, [0.82, 0.42, -0.55]], ...rcGoG,
      [13.85, [...rcSpotG, rcFaceG]], [14.6, [...rcSpotG, rcFaceG]], ...rcBackG,      // sits up at the mouth, paws in, lifts the gold strip out
      [16.4, [0.86, 0.44, -0.9]], [18.6, [0.86, 0.44, -0.9]], [19.3, [K.x + 0.02, K.z - 0.2, 0.0]],
      [28.5, [K.x + 0.02, K.z - 0.2, 0.0]], [28.5001, [K.x + 0.42, K.z + 0.02, -1.57]], [30.0, [K.x + 0.85, K.z + 0.02, -1.57]], [31.0, [0.16, 0.6, -0.15]],
      [32.2, [0.16, 0.6, -0.15]], [33.0, [0.74, 0.42, -0.6]], [44.0, [0.74, 0.42, -0.6]], [44.3, [0.74, 0.42, -1.0]], [44.55, [0.74, 0.42, -1.0]], ...rcGo,
      [45.8, [...rcSpot, rcFace]], [46.5, [...rcSpot, rcFace]], ...rcBack,      // paws in, lift out, turn, walk home on the hind legs
      [47.95, [K.x + 0.02, K.z - 0.2, 0.0]], [50.4, [K.x + 0.02, K.z - 0.2, 0.0]], [51.0, [0.12, 0.62, 0.0]], [53.0, [0.12, 0.62, 0.0]],
      [53.6, [0.6, 0.42, -0.6]], [55.5, [0.6, 0.42, -0.6]], [56.3, [0.47, 0.3, -0.95]]];
    const rcAt = tt => kf(tt, rcKeys, x => x);
    const rcP = rcAt(t), rcP2 = rcAt(t - 0.1), speed = Math.hypot(rcP[0] - rcP2[0], rcP[1] - rcP2[1]) / 0.1;
    const run = u(12.45, 12.65) * (1 - u(13.6, 13.8)) + u(44.5, 44.7) * (1 - u(45.6, 45.8));
    const crouch = u(19.1, 19.4) * (1 - u(28.45, 28.5)) + u(47.9, 48.05) * (1 - u(50.35, 50.5))
      + u(13.85, 14.05) * (1 - u(14.2, 14.4)) * 0.8 + u(45.75, 45.95) * (1 - u(46.1, 46.3)) * 0.8;
    const tall = u(50.4, 50.8) * (1 - u(53.0, 53.4)) + u(30.0, 30.5) * (1 - u(31.0, 31.01)) + u(14.25, 14.5) * (1 - u(16.3, 16.45)) + u(46.15, 46.4) * (1 - u(47.85, 48.0));
    const gait = cl(speed / 0.35) * (1 - crouch), ph = t * TAU * (run ? 3.2 : 2.3);
    RC.root.position.set(rcP[0], TRIP ? Hf(rcP[0], rcP[1]) : 0, rcP[1]); RC.root.rotation.set(0, rcP[2], boil(3));
    const rcBreath = Math.sin(t * TAU / 3.3 + 2);
    RC.hips.position.y = lerp(0.245, 0.16, crouch) + 0.02 * tall - 0.012 * gait * Math.abs(Math.sin(ph)) - 0.05 * run;
    RC.torso.rotation.x = lerp(0.08, 0.58, crouch) + 1.25 * run - 0.12 * tall + 0.02 * rcBreath + 0.04 * gait * Math.sin(ph * 2);
    RC.torso.rotation.z = 0.05 * gait * Math.sin(ph) + (t > 55.5 ? 0.14 * u(56, 56.6) : 0);
    RC.torso.scale.set(1, 1 + 0.015 * rcBreath, 1);
    RC.root.updateWorldMatrix(true, true);
    for (const lg of RC.legs) {      // feet: steps when it moves (pure function of t), planted otherwise
      const sw = Math.sin(ph + (lg.s > 0 ? 0 : Math.PI)), lift = Math.max(0, Math.cos(ph + (lg.s > 0 ? 0 : Math.PI))) * 0.05 * gait;
      const foot = RC.root.localToWorld(v3(lg.s * lerp(0.085, 0.14, crouch), 0.035 + lift, 0.03 + sw * 0.09 * gait + 0.06 * crouch));
      foot.y = Math.max(foot.y, 0.035 + (TRIP ? Hf(foot.x, foot.z) : 0));
      k.ik2(lg.l, foot, RC.root.localToWorld(v3(lg.s * 0.12, 0.25, 0.6)), { world: k.aim(v3(0, -1, 0), RC.root.getWorldDirection(v3())), mix: 1 });
    }
    // tail: curls up behind, sways late (follow-through from the body turn and the gait)
    RC.tail.forEach((g, i) => {
      const lagT = t - 0.04 * (i + 1), turn = rcAt(lagT)[2] - rcAt(lagT - 0.12)[2];
      g.rotation.x = (i ? -0.12 : -0.55) + 0.05 * Math.sin(t * 2 - i * 0.5) + (run ? 0.12 : 0);
      g.rotation.y = 0.16 * Math.sin(t * 1.6 - i * 0.6) + cl(turn * 2, -0.4, 0.4) + 0.1 * gait * Math.sin(ph - i * 0.7);
    });

    // ================= rabbit ears (follow-through) =================
    for (const ear of RB.ears) {
      const lagY = (rbAt(t - 0.12).y - rb.y) * 6, lag2 = (rbAt(t - 0.2).y - rb.y) * 8;
      const up = u(5.5, 5.75) * (1 - u(6.4, 6.8)) + u(41.0, 41.3) * (1 - u(43.5, 44)) + u(51.3, 51.6) * (1 - u(52.6, 53));
      ear.base.rotation.set(lerp(-0.18 + lagY * 0.5 + 0.06 * (k.noise(t * 0.9, ear.s * 3) - 0.5), 0.05, up), 0, ear.s * lerp(0.14, 0.03, up) + 0.04 * Math.sin(t * 1.2 + ear.s));
      ear.b.rotation.x = lerp(-0.25 + lag2 * 0.6 + 0.1 * (k.noise(t * 1.3, ear.s * 7) - 0.5) - 0.3 * (1 - up) * u(12.4, 12.8) * (1 - u(14.5, 15)), 0, up);
    }

    // ================= strips =================
    // shapes are arrays of points; rs() resamples to a fixed count so that two shapes can be blended
    const rs = (pts, n = 40) => new T.CatmullRomCurve3(pts, false, 'centripetal').getSpacedPoints(n - 1);
    const mixS = (A, B, w) => A.map((p, i) => p.clone().lerp(B[i], w));
    const G = 0.018;                  // height of a strip that lies on the snow
    const line = (a, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => a.clone().lerp(b, i / n));
    const drape = (A, Lh, dx, dz, sway = 0) => {      // hang from A, then lie on the snow in direction (dx, dz)
      const out = [A.clone()], h = Math.max(0, A.y - G);
      if (Lh <= h) { for (let i = 1; i <= 6; i++) { const q = i / 6; out.push(v3(A.x + sway * q * q, A.y - Lh * q, A.z + sway * 0.4 * q * q)); } return out; }
      for (let i = 1; i <= 5; i++) { const q = i / 5; out.push(v3(A.x + dx * 0.1 * q * q + sway * q * (1 - q), A.y - h * q, A.z + dz * 0.1 * q * q)); }
      const b = out[out.length - 1], rest = Lh - h, m = Math.max(2, Math.ceil(rest / 0.1));
      for (let i = 1; i <= m; i++) { const s = rest * i / m; out.push(v3(b.x + dx * s - dz * 0.03 * Math.sin(s * 6), G, b.z + dz * s + dx * 0.03 * Math.sin(s * 6))); }
      return out;
    };
    const sag = (A, B, Ls, n = 10) => {
      const d = A.distanceTo(B), s = d < Ls ? Math.sqrt(3 * d * (Ls - d) / 8) : 0, out = [];
      for (let i = 0; i <= n; i++) { const q = i / n, p = A.clone().lerp(B, q); p.y = Math.max(G, p.y - s * 4 * q * (1 - q)); out.push(p); }
      return out;
    };
    const hold2 = (A, B, la, lab, lb, dA, dB) => [...drape(A, la, dA[0], dA[1]).reverse(), ...sag(A, B, lab).slice(1, -1), ...drape(B, lb, dB[0], dB[1])];
    const SL = 0.9;                   // length of one strip

    // pinch points of the hands (after the IK of this frame)
    const SNpin = () => ({ R: pinch(SN.arms.R, -1), L: pinch(SN.arms.L, 1) });
    const rcPin = s => { const a = RC.arms[s > 0 ? 1 : 0]; a.h.root.updateWorldMatrix(true, false); return a.h.root.localToWorld(v3(0, -0.085, -0.025)); };
    const rbPaw = s => { const a = RB.arms[s > 0 ? 1 : 0]; return wpos(a.l.end); };
    const rbMouth = () => { RB.head.updateWorldMatrix(true, false); return RB.head.localToWorld(v3(0, -0.075, 0.12)); };

    // ---- knot (steps 1 to 4) in the frame of the knot place K; x runs along the strips ----
    // u1: the gold end is laid across the red end (an X). u2: under and up through. u3: the same again. u4: pull tight.
    const knotA = (Kp, u1, u2, u3, u4, paws) => {
      const L = p => p.clone().add(Kp);
      const holdX = cl(u1 * 5 - 4) * (1 - u4) * (1 - E.inOut(cl((u3 - 0.85) / 0.15)));
      const rr = lerp(0.046, 0.02, E.inOut(u4)), lift = 0.045 * holdX;
      const yc = G + Math.max(lift, (rr - 0.012) * (u2 > 0 ? 1 : 0));
      const bump = x => Math.exp(-(((x + 0.05) / 0.11) ** 2));
      const red = []; for (let x = -0.95; x <= 0.061; x += 0.05) red.push(L(v3(x, G + (yc - G) * bump(x), 0)));
      const pitch = lerp(0.088, 0.04, E.inOut(u4));
      const hx = phi => -0.005 - pitch * phi / TAU;
      const hel = phi => v3(hx(phi), yc + rr * Math.cos(phi), -rr * Math.sin(phi) * 1.1);
      // gold: far part, approach to the crossing, the wraps, the tail held by the right hand
      const far = [], gold = [];
      const pawsOn = paws && u4 > 0;
      if (pawsOn) { const [P1, P2] = paws; far.push(...drape(P2, 0.35, 1, 0).reverse(), P1.clone()); }
      else for (let x = 1.0; x > 0.33; x -= 0.1) far.push(L(v3(x, G, 0)));
      const top0 = v3(0.0, yc + 0.026 + 0.01, 0.0);
      let endPts;
      if (u2 <= 0) {
        const straight = rs([v3(0.33, G, 0), v3(0.25, G, 0), v3(0.12, G, 0)], 8);
        const cross = rs([v3(0.33, G, 0), v3(0.2, G + 0.02, 0.05), v3(0.08, top0.y, 0.05), top0, v3(-0.06, (top0.y + G) / 2, -0.07), v3(-0.1, G + 0.006, -0.12)], 8);
        endPts = mixS(straight, cross, E.inOut(u1)).map((p, i) => { p.y += Math.sin(Math.PI * u1) * 0.09 * (i / 7); return p; });
      } else {
        const push1 = E.inOut(cl(u2 / 0.72)), out1 = E.inOut(cl((u2 - 0.72) / 0.28));
        const push2 = E.inOut(cl((u3 - 0.08) / 0.62)), out2 = E.inOut(cl((u3 - 0.72) / 0.28));
        let phiEnd = lerp(0.6 * Math.PI, TAU, push1); if (u3 > 0) phiEnd = TAU + TAU * push2;
        endPts = [v3(0.33, G, 0), v3(0.2, G + 0.02, 0.04), v3(0.07, top0.y - 0.004, 0.035)];
        const nH = Math.max(2, Math.ceil(phiEnd / 0.35));
        for (let i = 0; i <= nH; i++) endPts.push(hel(phiEnd * i / nH));
        // the tail: short while it is pushed, long while it is pulled up through, lies down at the end of step 3
        const ex = hel(phiEnd), tl = u3 > 0 ? lerp(0.15, 0.04, cl(u3 / 0.1)) * (1 - out2) + 0.16 * out2 : 0.04 + 0.12 * out1;
        const lie = E.inOut(cl((u3 - 0.85) / 0.15)) * (1 - 0.5 * u4);
        const up = v3(0.03, 0.12, 0.1).normalize(), down = v3(0.6, -0.15, 1).normalize();
        const dir = up.lerp(down, lie).normalize();
        const tA = ex.clone().add(v3(0.01, 0.015, 0.03)), tB = ex.clone().addScaledVector(dir, tl);
        if (lie > 0.5) tB.y = Math.max(G, tB.y);
        endPts.push(tA, tB);
      }
      if (pawsOn) gold.push(...far, ...endPts.slice(1).map(L)); else gold.push(...far, ...endPts.map(L));
      const tip = gold[gold.length - 1].clone(), cross = L(v3(0.0, top0.y + 0.02, 0.0));
      return { red, gold, tip, cross, lift };
    };

    // ---- the scarf after the knot: one path (first colour, knot, second colour) ----
    const scarfOn = (ribA, ribB, lump, pts, split = 0.5, hint) => {
      const n = pts.length, i = Math.round((n - 1) * split);
      ribA.set(pts.slice(0, i + 1), hint); ribB.set(pts.slice(i), hint);
      const p = pts[i], tg = pts[Math.min(n - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize();
      lump.visible = true; lump.position.copy(p); lump.quaternion.setFromUnitVectors(v3(1, 0, 0), tg);
    };
    LUMP.a.visible = false; LUMP.b.visible = false;

    // ---------- the knot steps: timings for scarf 1 (20-30 s) and scarf 2 (47.5-50.3 s, fast) ----------
    const kn1 = { u1: u(20.3, 21.6), u2: u(23.0, 25.9), u3: u(26.0, 27.7), u4: u(28.6, 29.9) };
    // knot 2 starts 0.45 s later than before (the wide basket shot took the time); the same 4 steps, each 0.5 s or more
    const kn2 = { u1: u(48.05, 48.55), u2: u(48.55, 49.15), u3: u(49.15, 49.75), u4: u(49.75, 50.3) };
    const inKnot1 = t >= 19.4 && t < 30.0, inKnot2 = t >= 48.0 && t < 50.3;

    // ================= raccoon arms and hands, by beat =================
    const rcRestL = RC.root.localToWorld(v3(0.17, 0.2 + 0.01 * rcBreath, 0.1)), rcRestR = RC.root.localToWorld(v3(-0.17, 0.2 + 0.01 * rcBreath, 0.1));
    let rcT = { L: rcRestL, R: rcRestR }, rcCurl = { L: 0.35, R: 0.35 }, rcWrist = { L: null, R: null };
    const palmDown = (fwd) => ({ world: k.aim(fwd, v3(0, 1, 0)), mix: 1 });
    if (run > 0.5) {        // on four legs: the front paws touch the ground in turn
      for (const [nm, s, o] of [['L', 1, 0], ['R', -1, Math.PI]]) { const sw = Math.sin(ph + o + 1); rcT[nm] = RC.root.localToWorld(v3(s * 0.1, 0.03 + Math.max(0, Math.cos(ph + o + 1)) * 0.06, 0.32 + sw * 0.1)); rcCurl[nm] = 0.2; }
    }
    if (t >= 5.2 && t < 6.2) {      // touches its own neck and nods
      const w = u(5.2, 5.45) * (1 - u(5.95, 6.2)); rcT.L = rcRestL.clone().lerp(RC.root.localToWorld(v3(0.03, 0.62, 0.12)), w); rcCurl.L = 0.15;
    }

    // ================= poses that hold strips =================
    // red strip (rabbit) and gold strip (raccoon) before the knot, as functions of t
    const P0 = { R: null, L: null };          // snowman hand targets that come from strips
    let redPts = null, goldPts = null;
    const redRest = () => rs([K.clone().add(v3(-0.95, G, 0.08)), K.clone().add(v3(-0.6, G, -0.05)), K.clone().add(v3(-0.3, G, 0.12)), K.clone().add(v3(-0.05, G, 0.04))], 40);
    const goldRest = () => rs([K.clone().add(v3(0.15, G, 0.12)), K.clone().add(v3(0.45, G, -0.02)), K.clone().add(v3(0.75, G, 0.15)), K.clone().add(v3(1.02, G, 0.05))], 40);
    const redLine = () => rs(line(K.clone().add(v3(-0.95, G, 0)), K.clone().add(v3(0.06, G, 0))), 40);
    const goldLine = () => rs(line(K.clone().add(v3(0.12, G, 0)), K.clone().add(v3(1.02, G, 0))), 40);

    // rabbit front paws: default rest on the ground in front of the body (or a pose below)
    RB.root.updateWorldMatrix(true, true);
    const rbRest = s => RB.body.localToWorld(v3(s * 0.08, 0.0, 0.27));
    let rbT = { L: null, R: null };
    if (press > 0) {                   // presses the red (or green) strip on the snow with both front paws
      const Kp = t < 40 ? K : K; for (const [nm, s] of [['L', 1], ['R', -1]]) rbT[nm] = Kp.clone().add(v3(-0.5, 0.04, s * 0.035)).lerp(RB.root.localToWorld(v3(s * 0.07, 0.04, 0.3)), 1 - press);
    }
    let lift2 = null;
    if (sitUp > 0.01 && t < 12) {      // sits up and lifts the red strip with both paws
      const c = RB.root.localToWorld(v3(0, 0.46, 0.2));
      for (const [nm, s] of [['L', 1], ['R', -1]]) rbT[nm] = c.clone().add(RB.root.localToWorld(v3(s * 0.06, 0, 0)).sub(RB.root.position)).lerp(rbRest(s), 1 - sitUp);
      lift2 = c;
    }
    if (t > 55.5) for (const [nm, s] of [['L', 1], ['R', -1]]) rbT[nm] = RB.root.localToWorld(v3(s * 0.09 + 0.05, 0.3, 0.24));
    for (const a of RB.arms) {
      const nm = a.s > 0 ? 'L' : 'R', tg = rbT[nm] || rbRest(a.s);
      k.ik2(a.l, tg, RB.root.localToWorld(v3(a.s * 0.1, 0.1, -0.2)));
    }

    // ---- RED strip, before the knot ----
    // an end pulled out over the rim: pts = rest path (world), pts[nIn] = the rim point. The inside part shortens by
    // `frac` (or by the distance rim -> teeth when frac is null); the outside part runs from the rim to the teeth m.
    const plen = a => a.slice(1).reduce((s, p, i) => s + p.distanceTo(a[i]), 0);
    const pullOut = (pts, nIn, m, frac) => {
      const inPath = pts.slice(0, nIn + 1).reverse(), rim = inPath[0], Lin0 = plen(inPath), Ltot = plen(pts);
      const Lin = frac === null ? Math.min(Lin0, Ltot - Math.max(rim.distanceTo(m), Ltot - Lin0)) : Lin0 * (1 - frac);
      if (Lin <= 0.03) return null;
      const cut = [rim]; let left = Lin;
      for (let i = 1; i < inPath.length && left > 0; i++) { const d = inPath[i].distanceTo(inPath[i - 1]); cut.push(inPath[i - 1].clone().lerp(inPath[i], Math.min(1, left / d))); left -= d; }
      return rs([...cut.reverse(), ...sag(rim, m, Ltot - Lin, 8).slice(1)], 40);
    };
    // on a trip, strip parts that lie low follow the snow and the doorstep (groundAt)
    const onSnow = a => (TRIP ? a.map(p => { const h = G + Hf(p.x, p.z); return p.y < h ? v3(p.x, h, p.z) : p; }) : a);
    if (t < 19.4) {
      if (t < 8.2) {                   // on the rim; 7.15 s: in the teeth; 7.35-8.2 s: it slides out while the rabbit hops back
        const rest = rs(bkEnd('red'), 40);
        if (t < 7.15) redPts = rest;
        else { const pl = pullOut(bkEnd('red'), 3, rbMouth(), E.inOut(u(7.35, 8.2))); redPts = pl ? (t < 7.35 ? mixS(rest, pl, u(7.15, 7.32)) : pl) : rs(drape(rbMouth(), SL, -BK.D.x, -BK.D.z), 40); }
      } else if (t < 10.0) {           // carried in the mouth: it lies toward the basket, then swings behind as the rabbit turns
        const m = rbMouth(), bh = v3(-Math.sin(rb.ry), 0, -Math.cos(rb.ry)), dir = BK.D.clone().negate().lerp(bh, u(8.3, 8.6)).normalize();
        redPts = rs(drape(m, SL, dir.x, dir.z, t > 8.6 ? 0.03 * Math.sin(t * 9) : 0), 40);
      } else if (t < 11.1) {           // lifted with both paws; the snowman takes the two ends
        const pl = rbPaw(1), pr = rbPaw(-1), sideA = [-0.6, 0.6], sideB = [0.6, -0.4];
        const A = rs(hold2(pr, pl, 0.36, 0.12, 0.36, sideA, sideB), 40);
        // the snowman's hands come to the two hanging ends
        const e0 = A[0], e1 = A[A.length - 1];
        P0.R = e0.clone().add(v3(0, 0.12, 0)); P0.L = e1.clone().add(v3(0, 0.12, 0));
        redPts = A;
        if (t > 10.6) { const pinR = pinch(SN.arms.R, -1); }
      }
      if (t >= 7.15 && t < 10.0) redPts = onSnow(redPts);
    }
    // snowman arm targets for the two "too short" tries (hands carry the strip ends)
    const tryShort = (t0, slipSide, rbOrRc) => {   // t0 = time the hands take the ends
      const w = E.inOut(cl((t - t0) / 0.5)), open = E.inOut(cl((t - t0 - 0.5) / 0.75)), after = cl((t - t0 - 1.25) / 0.6);
      const c = v3(-0.12, 1.0, 0.62), half = lerp(0.18, 0.62, open) + 0.25 * E.out(after);
      return { R: c.clone().add(v3(-half, 0.05 * open, 0)), L: c.clone().add(v3(half, 0.05 * open, 0)), w, open, after };
    };
    if (t >= 10.6 && t < 13.0) {
      const tr = tryShort(11.0, -1);
      if (t < 11.0) { tgtR = tgtR.clone().lerp(P0.R || tgtR, u(10.6, 11.0)); tgtL = tgtL.clone().lerp(P0.L || tgtL, u(10.6, 11.0)); }
      else { tgtR = tr.R.clone(); tgtL = tr.L.clone(); if (t > 12.35) { tgtR.lerp(V(lowR), u(12.35, 12.9)); tgtL.lerp(v3(0.45, 0.5, 0.75), u(12.35, 12.8)); } }
      curlR = t > 10.9 && t < 11.86 ? 0.75 : 0.25; curlL = t > 10.9 && t < 12.7 ? 0.75 : 0.25; thR = curlR; thL = curlL;
    }
    if (t >= 16.0 && t < 18.6) {
      const tr = tryShort(16.9, 1);
      if (t < 16.9) { const c = RC.root.localToWorld(v3(0, 0.45, 0.25)); tgtR = tgtR.clone().lerp(c.clone().add(v3(-0.14, 0.02, 0.05)), u(16.4, 16.9)); tgtL = tgtL.clone().lerp(c.clone().add(v3(0.14, 0.02, 0.05)), u(16.4, 16.9)); }
      else { tgtR = tr.R.clone(); tgtL = tr.L.clone(); if (t > 18.25) { tgtL.lerp(V(lowL), u(18.25, 18.7)); tgtR.lerp(v3(-0.35, 0.5, 0.75), u(18.25, 18.6)); } }
      curlR = t > 16.8 && t < 18.5 ? 0.75 : 0.25; curlL = t > 16.8 && t < 17.66 ? 0.75 : 0.25; thR = curlR; thL = curlL;
    }

    // ---- raccoon: the gold strip from the basket, carrying it, the knot, the lift, the second scarf ----
    // both paws into the mouth of the basket; the fingers close on the strip (t0 + 0.27 s); it comes out (t0 + 0.35 to + 0.7 s)
    const pawsIn = (t0, inn) => {
      const side = s => RC.root.localToWorld(v3(s * 0.07, 0, 0)).sub(RC.root.position);
      const c = RC.root.localToWorld(v3(0, 0.36, 0.17)), w = u(t0, t0 + 0.25), lift = u(t0 + 0.35, t0 + 0.7);
      for (const [nm, s] of [['L', 1], ['R', -1]]) { rcT[nm] = rcT[nm].clone().lerp(inn.clone().add(side(s)), w).lerp(c.clone().add(side(s)), lift); rcCurl[nm] = t > t0 + 0.27 ? 0.75 : 0.1; rcWrist[nm] = null; }
    };
    if (t >= 13.85 && t < 14.6) pawsIn(13.85, BK.w(v3(-0.15, 0.05, 0.17)));
    if (t >= 14.55 && t < 17.0) {      // walks on its hind legs and carries the strip in both paws
      const c = RC.root.localToWorld(v3(0, 0.36, 0.17));
      rcT.L = c.clone().add(RC.root.localToWorld(v3(0.07, 0, 0)).sub(RC.root.position)); rcT.R = c.clone().add(RC.root.localToWorld(v3(-0.07, 0, 0)).sub(RC.root.position));
      if (t > 16.4) { const lw = u(16.4, 16.9); rcT.L.y += 0.1 * lw; rcT.R.y += 0.1 * lw; }
      rcCurl.L = rcCurl.R = 0.7;
    }
    if (t >= 18.6 && t < 20.3) {       // pushes the two strips into one line; looks from one to the other; lifts a finger
      const sweep = u(18.7, 19.35);
      rcT.R = K.clone().add(v3(lerp(-0.05, -0.25, sweep), 0.06, lerp(0.15, 0.02, sweep))); rcT.L = K.clone().add(v3(lerp(0.3, 0.4, sweep), 0.06, lerp(0.15, 0.02, sweep)));
      rcCurl.L = rcCurl.R = 0.1;
      if (t > 19.6) { const fw = u(19.6, 19.85); rcT.R = rcT.R.clone().lerp(RC.root.localToWorld(v3(-0.07, 0.46, 0.15)), fw); rcCurl.R = [0, 0.95, 0.95, 0.95]; }
    }
    const knotHands = (kn, Kp, A) => {
      // right paw: fingertips on the gold tip (lays it across; pushes it under; pulls it up through)
      const fwd = A.tip.clone().sub(RC.root.localToWorld(v3(-0.1, 0.3, 0))).normalize();
      rcT.R = A.tip.clone().addScaledVector(fwd, -0.095); rcCurl.R = [0.25, 0.3, 0.45, 0.55]; rcWrist.R = { world: k.aim(fwd, v3(0, 1, 0.3)), mix: 1 };
      const away = E.inOut(cl((kn.u3 - 0.85) / 0.15)); if (away > 0) { rcT.R = rcT.R.clone().lerp(rcRestR, away); rcCurl.R = 0.35; rcWrist.R = null; }
      // left paw: holds the X from above during steps 2 and 3
      const hx = cl(kn.u1 * 5 - 4) * (1 - E.inOut(cl((kn.u3 - 0.85) / 0.15)));
      rcT.L = A.cross.clone().add(v3(0.085, 0.045, -0.035)).lerp(rcRestL, 1 - hx); rcCurl.L = 0.15 + 0.5 * hx; rcWrist.L = { world: k.aim(v3(-0.4, -0.7, 0.6), v3(0, 1, -0.3)), mix: hx };
    };
    // snowman: second strip try (gold) uses the raccoon handover above; knot watched
    // raccoon arms
    const doRcArms = () => {
      for (const a of RC.arms) {
        const nm = a.s > 0 ? 'L' : 'R';
        k.ik2(a.l, rcT[nm], RC.root.localToWorld(v3(a.s * 0.35, 0.05, -0.25)), rcWrist[nm] || [0.2, 0, 0]);
        const c = rcCurl[nm]; a.h.set(c, Array.isArray(c) ? 0.3 : 0.25, Array.isArray(c) ? 0.6 : 0.2 + (typeof c === 'number' ? c : 0.5) * 0.6);
      }
    };

    // ---------- knot 1 and knot 2 (mode A: the helix), then the scarf (mode B: one path) ----------
    let A1 = null, A2 = null;
    const step4Paws = (Kp, kn) => {   // step 4: the raccoon holds the gold (cream) strip in both paws and walks back
      const back = E.inOut(kn.u4), x = lerp(0.42, 0.8, back);
      return [Kp.clone().add(v3(x - 0.06, 0.24 + 0.06 * back, 0.0)), Kp.clone().add(v3(x + 0.06, 0.26 + 0.06 * back, 0.0))];
    };
    if (inKnot1 || inKnot2) {
      const kn = inKnot1 ? kn1 : kn2, Kp = K;
      const paws = kn.u4 > 0 || (inKnot1 ? t >= 28.5 : t >= 49.7) ? step4Paws(Kp, kn) : null;
      const A = knotA(Kp, kn.u1, kn.u2, kn.u3, kn.u4, paws && (kn.u4 > 0 || t >= (inKnot1 ? 28.5 : 49.7)) ? paws : null);
      if (inKnot1) A1 = A; else A2 = A;
      const before = inKnot1 ? t < 20.3 : t < 48.05;
      if (!before && !(paws)) knotHands(kn, Kp, A);
      if (paws) { rcT.R = paws[0].clone(); rcT.L = paws[1].clone(); rcCurl.L = rcCurl.R = 0.8; rcWrist.L = rcWrist.R = { world: k.aim(v3(0, -0.3, 1), v3(0, 1, 0)), mix: 0.7 }; }
    }
    // hands that hold the scarf after the knot: the raccoon lifts it, stands tall, gives it to the snowman
    const liftPose = (Kp) => { const c = RC.root.localToWorld(v3(0, 0.62, 0.16)); return [c.clone().add(RC.root.localToWorld(v3(-0.1, 0, 0)).sub(RC.root.position)), c.clone().add(RC.root.localToWorld(v3(0.1, 0, 0)).sub(RC.root.position))]; };
    if ((t >= 30.0 && t < 31.0) || (t >= 50.3 && t < 53.0)) {
      const pr = liftPose(); rcT.R = pr[0]; rcT.L = pr[1]; rcCurl.L = rcCurl.R = 0.8; rcWrist.L = rcWrist.R = null;
      if (t >= 52.0) { const w = u(52.0, 52.6); tgtR = tgtR.clone().lerp(pr[0].clone().add(v3(-0.05, 0.12, 0.06)), w); tgtL = tgtL.clone().lerp(pr[1].clone().add(v3(0.05, 0.12, 0.06)), w); curlR = curlL = w > 0.9 ? 0.7 : 0.2; }
    }
    if (t >= 31.0 && t < 32.4) {        // the raccoon lifts the scarf up to the snowman's right hand
      const c = RC.root.localToWorld(v3(0, 0.6, 0.18));
      rcT.R = c.clone().add(v3(-0.05, 0, 0)); rcT.L = c.clone().add(v3(0.05, 0, 0)); rcCurl.L = rcCurl.R = 0.75;
      tgtR = tgtR.clone().lerp(c.clone().add(v3(-0.02, 0.15, 0.06)), u(31.0, 31.6)); curlR = t > 31.5 ? 0.75 : 0.3;
    }
    if (t >= 43.2 && t < 44.65) {       // looks at the bare neck, at the rabbit; lifts one finger, then points it at the basket
      if (t > 43.8) { rcT.R = RC.root.localToWorld(v3(-0.08, 0.5, 0.15)); rcCurl.R = [0, 0.95, 0.95, 0.95]; }
      if (t > 44.05) {
        const shP = wpos(RC.arms[0].sh), dir = BK.M.clone().sub(shP); dir.y = 0; dir.normalize(); dir.y = 0.12; dir.normalize();
        const w = u(44.05, 44.3); rcT.R = rcT.R.clone().lerp(shP.clone().addScaledVector(dir, 0.4), w); rcWrist.R = { world: k.aim(dir, v3(0, 1, 0)), mix: w };
      }
    }
    if (t >= 45.75 && t < 46.5) pawsIn(45.75, BK.w(v3(0, 0.02, 0.15)));     // the cream strip, the same way
    if (t >= 41.1 && t < 43.0) {        // both paws on its cheeks
      const w = u(41.1, 41.4) * (1 - u(42.6, 43.0));
      RC.head.updateWorldMatrix(true, false);
      rcT.L = rcT.L.clone().lerp(RC.head.localToWorld(v3(0.11, -0.03, 0.06)), w); rcT.R = rcT.R.clone().lerp(RC.head.localToWorld(v3(-0.11, -0.03, 0.06)), w); rcCurl.L = rcCurl.R = 0.1;
    }
    if (t >= 46.45 && t < 48.0) { const c = RC.root.localToWorld(v3(0, 0.36, 0.17)); rcT.L = c.clone().add(v3(0.07, 0, 0)); rcT.R = c.clone().add(v3(-0.07, 0, 0)); rcCurl.L = rcCurl.R = 0.7; }
    if (t > 55.5) { rcT.R = RC.root.localToWorld(v3(-0.14, 0.24, 0.12)); rcT.L = RC.root.localToWorld(v3(0.12, 0.34, 0.18)); rcCurl.L = 0.2; }

    // ---- snowman: the hat, the nest, the winding (33-43 s), the neck scarf (51-57 s) ----
    SN.root.updateWorldMatrix(true, true);
    const nestLocalToWorld = p => { SN.nest.updateWorldMatrix(true, false); return SN.nest.localToWorld(p.clone()); };
    const hatRest = () => { SN.head.updateWorldMatrix(true, false); return SN.head.localToWorld(v3(0, 0.525, 0)); };
    const RING = { r: 0.17, y0: -0.045, pitch: 0.03, a0: -2.2 };      // the wool ring round the nest (nest space)
    const ringPt = a => { const q = a / TAU; return v3(Math.sin(RING.a0 + a) * RING.r, RING.y0 + RING.pitch * q, Math.cos(RING.a0 + a) * RING.r); };
    const wind = u(35.7, 38.9, x => E.inOut(x));
    const hatLift = u(33.2, 34.6, E.back) * (1 - u(41.2, 42.9));
    if (t >= 33.0 && t < 43.2) {       // left hand: takes the brim, lifts the hat, holds it as a roof, lowers it onto the ring
      const brim = hatRest().add(v3(0.33, 0.0, 0.06)), up = brim.clone().add(v3(-0.02, 0.24, 0.0));
      const down = SN.head.localToWorld(v3(0.33, 0.66, 0.06));
      tgtL = tgtL.clone().lerp(brim, u(33.0, 33.25)).lerp(up, hatLift).lerp(down, u(41.2, 42.9) * u(33, 34));
      if (t > 42.9) tgtL.lerp(V(restL), u(42.9, 43.2));
      curlL = t > 33.2 && t < 42.95 ? 0.7 : 0.25; thL = curlL; spreadL = 0;
    }
    // right hand: takes the red end up to the nest, hooks it on a twig, carries the scarf round 3 times, tucks the end
    let windHand = null;
    if (t >= 33.0 && t < 39.8) {
      const hookW = nestLocalToWorld(ringPt(0).add(v3(-0.03, 0.03, 0.03)));
      const carry = SN.head.localToWorld(v3(-0.42, 0.25, 0.2));
      if (t < 35.2) tgtR = tgtR.clone().lerp(carry, u(33.3, 34.2));
      else if (t < 35.7) tgtR = carry.clone().lerp(hookW, u(35.2, 35.65));
      else { const a = wind * 3 * TAU, rp = ringPt(a); const out = v3(rp.x, 0, rp.z).normalize().multiplyScalar(0.07); windHand = nestLocalToWorld(rp.add(out).add(v3(0, 0.05, 0))); tgtR = windHand.clone(); }
      if (t > 39.0) { const tuck = nestLocalToWorld(ringPt(3 * TAU - 0.25).add(v3(0, 0.03, 0))); tgtR = tgtR.clone().lerp(tuck, u(39.0, 39.3)).lerp(V(restR), u(39.4, 39.8)); curlR = [0, 0.95]; }
      else curlR = 0.72;
      thR = 0.7;
    }
    // the neck scarf: the green end stays at the front; the right hand carries the cream end round his right side to the back,
    // the left hand takes it there and brings it round to the front, then crosses it over (a hand-over behind the neck)
    const NR = 0.26, NA0 = 0.5, HANDOFF = Math.PI + NA0 + 0.15;
    const ringN = a => v3(Math.sin(NA0 - a) * NR, 1.43 - 0.006 * a, Math.cos(NA0 - a) * NR);
    const outN = a => { const p = ringN(a); return p.clone().add(v3(p.x, 0, p.z).normalize().multiplyScalar(0.1)).add(v3(0, 0.03, 0)); };
    const wa = u(53.3, 54.8) * TAU, carrierR = wa < HANDOFF;
    if (t >= 52.6 && t < 57.0) {
      const take = u(52.6, 53.2);
      let L = outN(0);
      if (wa >= 1.0) L = outN(0).lerp(outN(HANDOFF + 0.25), E.inOut(cl((wa - 1.0) / (HANDOFF - 1.25))));
      if (!carrierR) L = outN(wa);
      L.lerp(v3(-0.1, 1.15, 0.45), u(54.8, 55.3)).lerp(V(lowL), u(55.4, 56.0));
      let R = carrierR ? outN(wa) : outN(HANDOFF).lerp(V(lowR), u(55.0, 55.5, x => x) + E.inOut(cl((wa - HANDOFF) / 0.8)) * 0);
      if (!carrierR) R = outN(HANDOFF).lerp(V(lowR), E.inOut(cl((wa - HANDOFF) / 1.2)));
      tgtL = tgtL.clone().lerp(L, take); tgtR = tgtR.clone().lerp(R, take);
      curlR = carrierR ? 0.72 : 0.25; curlL = t < 55.3 ? 0.72 : 0.25;
    }
    if (t >= 56.5) { tgtR = V(lowR).add(v3(0, 0.05 * Math.sin(t), 0)); tgtL = V(lowL); }
    // snowman arm IK
    for (const [nm, a] of Object.entries(SN.arms)) {
      const tg = nm === 'R' ? tgtR : tgtL, s = a.s;
      k.ik2(a.l, tg, v3(s * 1.4, 1.0, -0.6), [0.1, 0, s * 0.2]);
      a.h.set(nm === 'R' ? curlR : curlL, nm === 'R' ? spreadR : spreadL, nm === 'R' ? thR : thL);
    }
    doRcArms();
    const pin = SNpin();

    // ---- strips that the snowman's hands hold (the two "too short" tries) ----
    if (t >= 11.0 && t < 13.0 && t < 19.4) {
      const tr = tryShort(11.0, -1);
      if (t < 11.86) { const A = rs(hold2(rbPaw(-1), rbPaw(1), 0.36, 0.12, 0.36, [-0.6, 0.6], [0.6, -0.4]), 40), B = rs(sag(pin.R, pin.L, SL), 40); redPts = mixS(A, B, u(11.0, 11.35)); }
      else if (t < 12.6) { const sw = 0.12 * Math.sin((t - 11.86) * 9) * Math.exp(-(t - 11.86) * 3); redPts = rs(drape(pin.L, SL, -0.4, 0.6, sw), 40); }
      else redPts = mixS(rs(drape(pin.L, SL, -0.4, 0.6), 40), redRest(), u(12.6, 12.95));
    } else if (t >= 13.0 && t < 18.6) redPts = redRest();
    else if (t >= 18.6 && t < 19.4) redPts = mixS(redRest(), redLine(), u(18.7, 19.35));
    // gold strip before the knot
    if (t < 19.4) {
      // on the rim until the fingers close on it (14.12 s); lifted out (14.2-14.55 s); carried in both paws
      const goldHeld = () => onSnow(rs(hold2(rcPin(-1), rcPin(1), 0.33, 0.14, 0.33, [-0.5, 0.5], [0.5, 0.5]), 40));
      if (t < 14.12) goldPts = rs(bkEnd('gold'), 40);
      else if (t < 14.55) goldPts = mixS(rs(bkEnd('gold'), 40), goldHeld(), u(14.15, 14.5));
      else if (t < 16.9) goldPts = goldHeld();
      if (t >= 16.9 && t < 18.6) {
        if (t < 17.66) { const A = rs(hold2(rcPin(-1), rcPin(1), 0.33, 0.14, 0.33, [-0.5, 0.5], [0.5, 0.5]), 40), B = rs(sag(pin.R, pin.L, SL), 40); goldPts = mixS(A, B, u(16.9, 17.25)); }
        else if (t < 18.3) { const sw = 0.12 * Math.sin((t - 17.66) * 9) * Math.exp(-(t - 17.66) * 3); goldPts = rs(drape(pin.R, SL, 0.5, 0.6, sw), 40); }
        else goldPts = mixS(rs(drape(pin.R, SL, 0.5, 0.6), 40), goldRest(), u(18.3, 18.6));
      } else if (t >= 18.6) goldPts = mixS(goldRest(), goldLine(), u(18.7, 19.35));
    }

    // ---- set the ribbons ----
    if (t < 19.4) { const across = () => BK.X; RIB.red.set(redPts, t < 7.15 ? across : undefined); RIB.gold.set(goldPts, t < 14.12 ? across : undefined); }
    else if (A1) { RIB.red.set(A1.red); RIB.gold.set(A1.gold); }
    else {
      // scarf 1 as one path (red, knot, gold)
      const N = 48;
      const floorS = () => rs([...line(K.clone().add(v3(-0.95, G, 0)), K.clone().add(v3(-0.05, G, 0)), 6), ...line(K.clone().add(v3(0.0, G + 0.01, 0)), K.clone().add(v3(0.75, 0.3, 0)), 6).slice(1)], N);
      const heldBy = (A, B) => rs(hold2(A, B, 0.85, 0.2, 0.85, [-0.5, 0.4], [0.5, 0.4]), N);
      let sc;
      if (t < 31.0) { const pr = liftPose(); sc = mixS(floorS(), heldBy(rcPin(-1), rcPin(1)), u(30.0, 30.7)); }
      else if (t < 33.0) { const rp = rcPin(-1), lp = rcPin(1); const A = heldBy(rp, lp), B = rs(drape(pin.R, 1.9, 0.35, 0.55).reverse().reverse(), N); sc = mixS(A, B, u(31.5, 32.3)); }
      else if (t < 35.7) {
        sc = rs(drape(pin.R, 1.9, 0.3, 0.6, 0.02 * Math.sin(t * 3)), N);
      } else {
        // the winding: red end hooked on the nest, the ring grows turn by turn, the rest runs to the hand and hangs
        const aMax = (t < 39.0 ? wind : 1) * 3 * TAU, pts = [];
        for (let a = 0; a <= aMax + 1e-6; a += 0.3) pts.push(nestLocalToWorld(ringPt(a)));
        if (aMax < 0.31) pts.unshift(nestLocalToWorld(ringPt(0).add(v3(-0.03, 0.03, 0.03))));
        if (t < 39.0) { const used = RING.r * aMax, rest = Math.max(0.15, 1.9 - used * 0.45); pts.push(pin.R, ...drape(pin.R, rest, 0.2, 0.6).slice(1)); }
        else { const tk = u(39.0, 39.3), endP = nestLocalToWorld(ringPt(3 * TAU + 0.15).add(v3(0, -0.012 * tk, 0.02 * (1 - tk)))); pts.push(endP); }
        const split = t < 39 ? 0.42 : 0.55;
        const nUp = v3(0, 1, 0).applyQuaternion(SN.nest.getWorldQuaternion(new T.Quaternion()));
        scarfOn(RIB.red, RIB.gold, LUMP.a, pts, split, () => nUp);
        sc = null;
      }
      if (sc) scarfOn(RIB.red, RIB.gold, LUMP.a, sc, 0.5);
    }
    // scarf 2 (green and cream). Both strips are set in every frame (the kit does not reset geometry).
    // Until 48 s: the wool ends in the basket, the rabbit's pull with its teeth, the raccoon's lift, the carry back.
    if (t < 48.0) {
      RIB.green.m.visible = true; RIB.cream.m.visible = true;
      const gRest = rs(bkEnd('green'), 40), along = () => BK.D;
      if (t < 45.9) RIB.green.set(gRest, along);
      else {
        // pulled: the outside part runs taut from the rim to the teeth; the inside part shortens until the end comes free
        const m = rbMouth();
        let pts = pullOut(BK.green, 3, m, null);
        if (pts) pts = onSnow(pts);
        else {
          const rim = BK.green[3], Ltot = plen(BK.green);
          const toRim = v3(rim.x - m.x, 0, rim.z - m.z).normalize(), behind = v3(-Math.sin(rb.ry), 0, -Math.cos(rb.ry)), w = u(46.6, 46.9);
          const dir = toRim.lerp(behind, w).normalize();
          pts = onSnow(rs(drape(m, Ltot, dir.x, dir.z, t > 46.6 ? 0.03 * Math.sin(t * 9) : 0), 40));
        }
        RIB.green.set(t < 46.1 ? mixS(gRest, pts, u(45.9, 46.1)) : pts, t < 46.5 ? along : undefined);
      }
      const cRest = rs(bkEnd('cream'), 40), held = () => onSnow(rs(hold2(rcPin(-1), rcPin(1), 0.33, 0.14, 0.33, [-0.5, 0.5], [0.5, 0.5]), 40)), across = () => BK.X;
      if (t < 46.02) RIB.cream.set(cRest, across);
      else if (t < 46.45) RIB.cream.set(mixS(cRest, held(), u(46.05, 46.4)));
      else RIB.cream.set(held());
    } else {
      if (A2) { RIB.green.m.visible = true; RIB.cream.m.visible = true; RIB.green.set(A2.red); RIB.cream.set(A2.gold); }
      else {
        RIB.green.m.visible = true; RIB.cream.m.visible = true;
        const N = 48;
        const floorS = () => rs([...line(K.clone().add(v3(-0.95, G, 0)), K.clone().add(v3(-0.05, G, 0)), 6), ...line(K.clone().add(v3(0.0, G + 0.01, 0)), K.clone().add(v3(0.75, 0.3, 0)), 6).slice(1)], N);
        const heldBy = (A, B) => rs(hold2(A, B, 0.85, 0.2, 0.85, [-0.5, 0.4], [0.5, 0.4]), N);
        const endG = [ringN(0).add(v3(0.02, -0.34, 0.1)), ringN(0).add(v3(0.01, -0.17, 0.07))];
        const wrap = w => { const pts = [...endG]; for (let a = 0; a <= w + 1e-6; a += 0.25) pts.push(ringN(a));
          const hp = w < HANDOFF ? pin.R : pin.L, ro = v3(hp.x, 0, hp.z).normalize(), rest = Math.max(0.12, 0.3 + (TAU - w) * NR * 0.7);
          pts.push(hp); for (let i = 1; i <= 5; i++) { const q = i / 5; pts.push(hp.clone().addScaledVector(ro, (0.1 + 0.3 * q) * Math.min(1, rest / 0.5)).add(v3(0, -rest * 0.85 * q, 0))); } return rs(pts, N); };
        let sc;
        if (t < 51.0) sc = mixS(floorS(), heldBy(rcPin(-1), rcPin(1)), u(50.3, 50.9));
        else if (t < 52.6) sc = heldBy(rcPin(-1), rcPin(1));
        else if (t < 53.0) sc = mixS(heldBy(rcPin(-1), rcPin(1)), heldBy(pin.R, pin.L), u(52.6, 53.0));
        else if (t < 53.4) sc = mixS(heldBy(pin.R, pin.L), wrap(0), u(53.0, 53.4));
        else {
          const fin = u(54.8, 55.4);
          sc = wrap(wa);
          if (fin > 0) sc = mixS(sc, rs([...endG, ...Array.from({ length: 23 }, (_, i) => ringN(TAU * i / 22)), v3(-0.06, 1.3, 0.34), v3(-0.1, 1.14, 0.38), v3(-0.12, 0.98, 0.41)], N), fin);
          scarfOn(RIB.green, RIB.cream, LUMP.b, sc, 0.5, p => (p.y > 1.28 && Math.abs(Math.hypot(p.x, p.z) - NR) < 0.06 ? v3(0, 1, 0) : null));
          sc = null;
        }
        if (sc) scarfOn(RIB.green, RIB.cream, LUMP.b, sc, 0.5);
      }
    }

    // ================= the hat and the chicks =================
    {
      const hr = hatRest(), wob = t < 33 ? 0.05 * Math.max(0, Math.sin(t * 2.1)) ** 6 * Math.sin(t * 23) + 0.012 * (k.noise(t * 1.5, 9) - 0.5) : 0;
      SN.head.updateWorldMatrix(true, false); const hq = SN.head.getWorldQuaternion(new T.Quaternion());
      SN.hat.position.copy(hr); SN.hat.quaternion.copy(hq);
      SN.hat.rotateZ(wob); SN.hat.rotateX(wob * 0.6); SN.hat.position.y += Math.abs(wob) * 0.12;
      if (t >= 33.0) {
        const pl = pin.L, held = pl.clone().add(v3(-0.33, -0.005, -0.06));
        const g = cl(u(33.15, 33.3) * (1 - u(42.9, 43.1)));
        // the final rest: brim on the wool ring, tilted back, a little high (three beaks below the brim)
        // the final rest: the back of the brim on the wool ring, tilted back 0.32 rad, so the chicks look out under the front
        if (t >= 41.2) { SN.hat.position.copy(SN.head.localToWorld(v3(0, 0.653, 0))); SN.hat.rotateX(-0.32 * u(41.2, 42.9)); }
        SN.hat.position.lerp(held, g); SN.hat.rotateZ(0.12 * hatLift * (1 - u(41.2, 42.9)));
      }
    }
    const chickUp = u(41.5, 42.5);
    for (const ch of SN.chicks) {
      const a = (ch.i - 1) * 0.78, rr = lerp(0.065, 0.098, chickUp);
      ch.g.position.set(Math.sin(a) * rr, 0.0 + 0.05 * chickUp + (t > 35.6 && t < 41 ? 0.008 * Math.sin(t * 5 + ch.i) : 0), Math.cos(a) * rr - 0.01);
      ch.g.rotation.set(0.15 * chickUp, a, 0.05 * Math.sin(t * 2.2 + ch.i * 2));
      const awake = u(39.6 + ch.i * 0.12, 39.9 + ch.i * 0.12), puff = 1 - 0.12 * awake;
      ch.body.scale.set(1.15 * puff, (1.05 + 0.03 * Math.sin(t * TAU / 1.6 + ch.i)) * puff, 1.12 * puff);
      const cheep = (t > 39.8 && t < 41.0) || t > 53.5 ? Math.max(0, Math.sin(t * 9 + ch.i * 2.1)) : 0;
      ch.lower.rotation.x = 0.55 * cheep; ch.head.rotation.x = -0.25 * cheep - 0.15 * awake * (t < 41 ? 1 : 0.3);
      const bl = blink(t, 40 + ch.i);
      for (const lid of ch.lids) lid.rotation.x = lerp(-1.2, 1.4, Math.max(1 - awake, bl));
      const stretch = u(39.7, 40.0) * (1 - u(40.4, 40.7));
      for (const w of ch.wings) w.rotation.z = w.position.x > 0 ? -1.1 * stretch : 1.1 * stretch;
    }

    // ================= heads, eyes, mouths =================
    const rbHeadP = RB.head.getWorldPosition(v3()), rcHeadP = RC.head.getWorldPosition(v3());
    const strip = (pts) => (pts && pts.length ? pts[Math.floor(pts.length / 2)].clone() : K.clone());
    const snLook = t < 3 ? (t < 1.4 ? rbHeadP : rcHeadP) : t < 4.4 ? v3(0, 1.2, 4) : t < 5.3 ? pin.R : t < 6 ? rcHeadP : t < 9 ? BK.M.clone() : t < 10.6 ? rbHeadP
      : t < 13 ? (t < 11.9 ? pin.L.clone().lerp(pin.R, 0.5) : strip(redPts)) : t < 16.6 ? (t < 15.4 ? BK.M.clone() : rcHeadP) : t < 19.4 ? (t < 18.2 ? pin.R.clone().lerp(pin.L, 0.5) : K) : t < 31
        ? K.clone().add(v3(0, 0.05, 0)) : t < 33 ? (t < 32 ? pin.R : rcHeadP) : t < 39.6 ? v3(0, 2.5, 0.3) : t < 41 ? v3(0, 2.6, 0.5) : t < 43 ? rbHeadP : t < 44.4 ? (t < 44 ? rcHeadP : rbHeadP)
          : t < 48.0 ? (t < 46.6 ? BK.M.clone() : rbHeadP) : t < 51 ? K : t < 53 ? rcHeadP : t < 57 ? v3(0, 0.8, 1.5) : v3(0.2, 1.4, 4.5);
    headAt(SN.neck, snLook.clone(), 0.45, 0.5, 0.03 * Math.sin(t * 0.8));
    if (t > 35.5 && t < 41) SN.neck.rotation.x = -0.04;
    SN.neck.rotation.x += 0.12 * (MOOD.sad === undefined ? 0 : 0) + (smood.m === 'frown' ? 0.12 : 0);
    face(SN.eyes, SN.mouth, smood, snLook, 1);

    const rbMood = moodAt(t, [[0, 'happy'], [3.0, 'calm'], [5.3, 'smile'], [5.45, 'idea'], [6.3, 'determined'], [8.25, 'happy'], [11.9, 'surprised'], [12.4, 'sad'], [13.5, 'calm'],
      [17.7, 'sad'], [19.0, 'determined'], [22.4, 'hopeful'], [29.8, 'proud'], [31.0, 'calm'], [33.5, 'worried'], [35.2, 'surprised'], [36.5, 'wonder'],
      [39.7, 'happy'], [41.0, 'surprised'], [42.2, 'happy'], [43.2, 'puzzled'], [43.95, 'idea'], [44.5, 'determined'], [50.3, 'proud'], [51.2, 'happy'], [55.6, 'tender']]);
    const rbLook = t < 3 ? snHead : t < 5.45 ? snHead : t < 8.3 ? BK.M.clone() : t < 10 ? snHead : t < 13 ? strip(redPts) : t < 16.5 ? rcHeadP : t < 19.4 ? strip(goldPts) : t < 31 ? (t < 28.5 ? K : rcHeadP)
      : t < 35 ? v3(0, 1.4, 0) : t < 43 ? v3(0, 2.05, 0.1) : t < 44.4 ? (t < 43.6 ? v3(0, 1.4, 0.2) : t < 44.05 ? rcHeadP : BK.M.clone())
      : t < 48.0 ? (t < 45.75 ? BK.M.clone() : t < 46.5 ? GE.clone() : K) : t < 51 ? K : t < 55.5 ? v3(0, 1.4, 0.2) : snHead;
    headAt(RB.head, rbLook.clone(), 0.6, 0.8, 0.08 * Math.sin(t * 0.7) + (rbMood.m === 'o' ? 0.12 : 0));
    face(RB.eyes, RB.mouth, rbMood, rbLook, 2, t > 55.6 ? 0.35 : 0);
    const rcMood = moodAt(t, [[0, 'happy'], [3.0, 'calm'], [5.2, 'happy'], [6.2, 'calm'], [11.9, 'surprised'], [12.4, 'worried'], [12.6, 'determined'], [14.5, 'happy'],
      [17.7, 'surprised'], [18.2, 'puzzled'], [19.75, 'idea'], [20.3, 'determined'], [29.9, 'proud'], [31.2, 'calm'], [33.5, 'puzzled'], [35.2, 'surprised'],
      [36.6, 'wonder'], [39.7, 'happy'], [41.0, 'surprised'], [43.2, 'puzzled'], [43.8, 'idea'], [44.6, 'determined'], [50.4, 'proud'], [53.4, 'happy'], [55.6, 'tender']]);
    const rcLook = t < 3 ? snHead : t < 6 ? snHead : t < 13 ? (t < 10 ? RB.root.position.clone().add(v3(0, 0.3, 0)) : (t < 12.45 ? strip(redPts) : BK.M.clone())) : t < 14.6 ? BK.M.clone() : t < 19.6 ? (t < 18.6 ? snHead : strip(goldPts))
      : t < 20.3 ? (t < 19.9 ? strip(redPts) : K.clone().add(v3(0.5, 0, 0))) : t < 28.5 ? (A1 ? A1.tip : K) : t < 31 ? K : t < 35 ? v3(0, 1.4, 0) : t < 43 ? v3(0, 2.05, 0.1)
        : t < 44.4 ? (t < 43.6 ? v3(0, 1.4, 0.2) : t < 43.95 ? rbHeadP : BK.M.clone()) : t < 48.0 ? (t < 46.5 ? BK.M.clone() : K) : t < 50.3 ? (A2 ? A2.tip : K) : t < 55.5 ? v3(0, 1.4, 0.2) : snHead;
    headAt(RC.head, rcLook.clone(), 0.6, 0.9, 0.06 * Math.sin(t * 0.8 + 1) + (t > 5.3 && t < 6.1 ? 0 : 0));
    if (t > 5.45 && t < 6.0) RC.head.rotation.x += 0.25 * Math.sin((t - 5.45) / 0.55 * TAU * 1.5);      // the nod
    face(RC.eyes, RC.mouth, rcMood, rcLook, 3, t > 55.6 ? 0.35 : 0);

    // ================= effects =================
    const m4 = new T.Matrix4(), q0 = new T.Quaternion(), s0 = v3();
    // chimney smoke: clay puffs that rise, drift and grow
    for (let i = 0; i < 16; i++) {
      const life = k.fract(tf * 0.07 + i / 16), sc = (0.08 + life * 0.32) * (life > 0.85 ? (1 - life) / 0.15 : 1) * (life < 0.06 ? life / 0.06 : 1);
      s0.copy(S.chimTop).add(v3(life * 1.2 + 0.1 * Math.sin(tf * 0.6 + i), life * 2.4, -life * 0.3));
      m4.compose(s0, q0, v3(sc, sc * 0.85, sc)); S.smoke.setMatrixAt(i, m4);
    }
    S.smoke.instanceMatrix.needsUpdate = true;
    // footprints appear when a foot lands there
    S.PRINTS.forEach(([x, z, tt, w, l], i) => { m4.compose(v3(x, 0.004, z), q0, t >= tt ? v3(w, 0.006, l) : v3(0, 0, 0)); S.prints.setMatrixAt(i, m4); });
    S.prints.instanceMatrix.needsUpdate = true;
    // contact shadows
    SN.contact.place(0, 0.02, 0);
    RB.contact.place(RB.root.position.x, RB.root.position.z, rb.y);
    RC.contact.place(RC.root.position.x, RC.root.position.z, 0);
    if (TRIP) { RB.contact.position.y += Hf(RB.root.position.x, RB.root.position.z); RC.contact.position.y += Hf(RC.root.position.x, RC.root.position.z); }
    // stars twinkle one by one; lamp and window flicker 6% (on ones, smooth noise)
    { const c = S.stars.geometry.attributes.color, b = k.color(k.pal.spark);
      for (let i = 0; i < S.stPh.length; i++) { const [p, sp, a] = S.stPh[i], v = a * (0.75 + 0.25 * Math.sin(tf * sp + p)); c.setXYZ(i, b.r * v, b.g * v, b.b * v); }
      c.needsUpdate = true; }
    const fl = 1 + 0.06 * (k.noise(tf * 2.2, 5) - 0.5) * 2, fw = 1 + 0.04 * (k.noise(tf * 1.7, 11) - 0.5) * 2;
    S.lampLight.intensity = 1.4 * fl; S.lampGlow.material.opacity = 0.7 * fl; S.winLight.intensity = 2.2 * fw; S.winGlow.material.opacity = 0.55 * fw;
    S.lantern.rotation.set(0.03 * Math.sin(tf * 1.1), 0, 0.05 * Math.sin(tf * 1.3) + 0.02 * (k.noise(tf * 0.7, 3) - 0.5));
  },
});
