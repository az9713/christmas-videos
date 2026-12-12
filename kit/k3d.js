// kit/k3d.js — the 3d kit (three.js). tools/build.mjs inlines it only into pages with tech "3d",
// before kit/three.js and kit/player.js. The player calls window.K3D(k, cv, q) once. HANDOFF.md sections 4 and 12.
(function () {
  'use strict';
  // three.js and its addons call Math.random (uuids, the GTAO noise). Seed it before any of them runs,
  // so that every load of the page gives the same numbers. A piece uses k.rng, not Math.random.
  {
    let s = 0x2545F491;
    Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  window.K3D = function (k, cv, q) {
    const T = window.THREE;
    const renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(1);
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.NeutralToneMapping;        // keeps palette hues; ACES and AgX shift them
    renderer.toneMappingExposure = 1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;           // soft with light.shadow.radius; PCFSoftShadowMap is deprecated (r186)
    const gl = renderer.getContext(), dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const gpu = String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    const soft = /swiftshader|llvmpipe|software/i.test(gpu);
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(35, k.W / k.H, 0.1, 300);
    scene.add(camera);

    // ---- colours: a palette role ('night', 'paper', 'a', 'b', 'c', 'spark'), a hex string, or a THREE.Color ----
    const color = x => x && x.isColor ? x.clone() : new T.Color(k.pal[x] || x);
    const V = a => (a && a.isVector3 ? a.clone() : new T.Vector3(...a));

    // ---- canvas textures, made once in setup ----
    // draw(g, r, w, h): g = 2D context, r = seeded rng. opts.color: true for a colour map (sRGB); false for bump/roughness data.
    const tex = (w, h, draw, opts = {}) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      draw(c.getContext('2d'), k.rng(opts.seed || 1), w, h);
      const t = new T.CanvasTexture(c);
      t.colorSpace = opts.color ? T.SRGBColorSpace : T.NoColorSpace;
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.anisotropy = 4;
      if (opts.repeat) t.repeat.set(...[].concat(opts.repeat, opts.repeat).slice(0, 2));
      return t;
    };
    const grey = (g, v, a) => `rgba(${v},${v},${v},${a})`;
    const cache = {};
    const once = (name, make) => cache[name] || (cache[name] = make());
    const TX = {
      // fingerprints, thumb dents and grit (after the soft-clay style of the quality reference)
      clay: () => once('clay', () => tex(512, 512, (g, r, w, h) => {
        g.fillStyle = grey(g, 128, 1); g.fillRect(0, 0, w, h);
        for (let n = 0; n < 9; n++) {
          const cx = r() * w, cy = r() * h, rot = r() * 3;
          for (let j = 3; j < 26; j++) { g.strokeStyle = grey(g, j % 2 ? 70 : 190, 0.22); g.lineWidth = 2.2; g.beginPath(); g.ellipse(cx, cy, j * 3.2, j * 2.2, rot, 0.3, 5.2); g.stroke(); }
        }
        for (let i = 0; i < 2600; i++) { g.fillStyle = grey(g, r() < 0.5 ? 0 : 255, 0.06); g.fillRect(r() * w, r() * h, 2, 2); }
      }, { seed: 5 })),
      // short curly fibres
      felt: () => once('felt', () => tex(512, 512, (g, r, w, h) => {
        g.fillStyle = grey(g, 128, 1); g.fillRect(0, 0, w, h);
        g.lineCap = 'round';
        for (let i = 0; i < 7000; i++) {
          const x = r() * w, y = r() * h, a = r() * 6.3, l = 3 + r() * 9;
          g.strokeStyle = grey(g, r() < 0.5 ? 40 : 225, 0.16); g.lineWidth = 0.6 + r() * 1.1;
          g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 1) * l * 0.6, y + Math.sin(a + 1) * l * 0.6, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
        }
      }, { seed: 7 })),
      // long wavy grain lines, horizontal (u direction)
      wood: () => once('wood', () => tex(512, 512, (g, r, w, h) => {
        g.fillStyle = grey(g, 200, 1); g.fillRect(0, 0, w, h);
        for (let i = 0; i < 170; i++) {
          const y = r() * h, v = r() < 0.7 ? 90 : 245;
          g.strokeStyle = grey(g, v, 0.05 + r() * 0.12); g.lineWidth = 0.8 + r() * 3.5;
          g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 30, w * 0.7, y + (r() - 0.5) * 30, w, y + (r() - 0.5) * 14); g.stroke();
        }
        for (let i = 0; i < 5; i++) { const x = r() * w, y = r() * h; for (let j = 1; j < 9; j++) { g.strokeStyle = grey(g, 80, 0.12); g.lineWidth = 1.4; g.beginPath(); g.ellipse(x, y, j * 4, j * 1.6, 0, 0, 6.3); g.stroke(); } }
      }, { seed: 3 })),
      // soft drifts, crust grains and sparse glints
      snow: () => once('snow', () => tex(512, 512, (g, r, w, h) => {
        g.fillStyle = grey(g, 128, 1); g.fillRect(0, 0, w, h);
        for (let i = 0; i < 70; i++) {
          const x = r() * w, y = r() * h, rad = 20 + r() * 70, gr = g.createRadialGradient(x, y, 0, x, y, rad), v = r() < 0.5 ? 90 : 170;
          gr.addColorStop(0, grey(g, v, 0.35)); gr.addColorStop(1, grey(g, v, 0));
          for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { g.save(); g.translate(dx, dy); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); g.restore(); }
        }
        for (let i = 0; i < 9000; i++) { g.fillStyle = grey(g, r() < 0.5 ? 60 : 230, 0.12); g.fillRect(r() * w, r() * h, 1 + r() * 1.5, 1 + r() * 1.5); }
      }, { seed: 11 })),
      // roughness for snow: rough everywhere, a few glossy points that catch the key light (glints)
      glint: () => once('glint', () => tex(512, 512, (g, r, w, h) => {
        g.fillStyle = grey(g, 235, 1); g.fillRect(0, 0, w, h);
        for (let i = 0; i < 900; i++) { g.fillStyle = grey(g, 20, 1); g.fillRect(r() * w, r() * h, 1.5, 1.5); }
      }, { seed: 13 })),
      // dense strands along v
      fur: () => once('fur', () => tex(512, 512, (g, r, w, h) => {
        g.fillStyle = grey(g, 128, 1); g.fillRect(0, 0, w, h);
        g.lineCap = 'round';
        for (let i = 0; i < 9000; i++) {
          const x = r() * w, y = r() * h, l = 6 + r() * 14, lean = (r() - 0.5) * 4;
          g.strokeStyle = grey(g, r() < 0.5 ? 30 : 235, 0.2); g.lineWidth = 0.7 + r();
          g.beginPath(); g.moveTo(x, y); g.lineTo(x + lean, y + l); g.stroke();
        }
      }, { seed: 17 })),
      // white disc with a soft edge: glows, contact shadows, snow flakes
      soft: () => once('soft', () => tex(128, 128, (g, r, w, h) => {
        const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        for (let i = 0; i <= 8; i++) gr.addColorStop(i / 8, `rgba(255,255,255,${Math.exp(-((i / 8) ** 2) * 5).toFixed(3) * (i < 8)})`);   // gaussian, 0 at the edge
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
      }, { color: true })),
    };
    const rep = (t, n) => { if (!n) return t; const c = t.clone(); c.repeat.set(...[].concat(n, n).slice(0, 2)); c.needsUpdate = true; return c; };

    // ---- materials. mat.X(colour, extra): extra goes to material.setValues; extra.repeat tiles the textures ----
    const make = (Ctor, base, extra = {}) => {
      const { repeat, ...rest } = extra;
      for (const key of ['bumpMap', 'roughnessMap', 'map']) if (base[key]) base[key] = rep(base[key], repeat);
      const m = new Ctor(base); m.setValues(rest); return m;
    };
    const mat = {
      clay: (c, x) => make(T.MeshPhysicalMaterial, { color: color(c), roughness: 0.62, clearcoat: 0.15, clearcoatRoughness: 0.6, bumpMap: TX.clay(), bumpScale: 1.2 }, x),
      felt: (c, x) => make(T.MeshPhysicalMaterial, { color: color(c), roughness: 0.95, sheen: 1, sheenRoughness: 0.45, sheenColor: color(c).lerp(color('paper'), 0.5), bumpMap: TX.felt(), bumpScale: 3 }, x),
      fur: (c, x) => make(T.MeshPhysicalMaterial, { color: color(c), roughness: 0.9, sheen: 1, sheenRoughness: 0.3, sheenColor: color(c).lerp(color('paper'), 0.65), bumpMap: TX.fur(), bumpScale: 2.2 }, x),
      wood: (c, x) => make(T.MeshStandardMaterial, { color: color(c), roughness: 0.72, map: TX.woodMap(), bumpMap: TX.wood(), bumpScale: 1.5 }, x),
      snow: (c = k.mix(k.pal.paper, k.pal.a, 0.06), x) => make(T.MeshPhysicalMaterial, { color: color(c), roughness: 1, roughnessMap: TX.glint(), bumpMap: TX.snow(), bumpScale: 6, sheen: 0.4, sheenRoughness: 0.6, sheenColor: color('paper') }, x),
    };
    TX.woodMap = () => once('woodMap', () => { const t = TX.wood().clone(); t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t; });

    // ---- lumpy hand-made forms: push vertices in or out, plus a few thumb dents. Call in setup. ----
    const lump = (geo, seed, amt = 0.035, dents = 2) => {
      const r = k.rng(seed), p = geo.attributes.position, v = new T.Vector3(), n = new T.Vector3();
      const ph = [r() * 6, r() * 6, r() * 6];
      const D = Array.from({ length: dents }, () => new T.Vector3(r() * 2 - 1, r() * 1.3 - 0.3, r() * 2 - 1).normalize());
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i); n.copy(v).normalize();
        let d = amt * (Math.sin(v.x * 3.1 + ph[0]) + Math.sin(v.y * 4.7 + ph[1]) + Math.sin(v.z * 3.3 + ph[2])) / 3;
        for (const dd of D) d -= amt * 1.4 * Math.exp(-(1 - n.dot(dd)) * 30);
        v.addScaledVector(n, d); p.setXYZ(i, v.x, v.y, v.z);
      }
      geo.computeVertexNormals(); return geo;
    };
    const mesh = (geo, m, shadow = true) => { const o = new T.Mesh(geo, m); o.castShadow = o.receiveShadow = shadow; return o; };

    // ---- light rig: key (with soft shadow), hemisphere fill, rim. Directions are offsets from the target. ----
    const lights = (o = {}) => {
      const tgt = V(o.target || [0, 1, 0]), size = o.size ?? 6;
      const hemi = new T.HemisphereLight(color(o.sky ?? k.mix(k.pal.paper, k.pal.a, 0.35)), color(o.ground ?? k.mix(k.pal.night, k.pal.a, 0.25)), o.amb ?? 1.1);
      const dir = (c, i, off) => { const l = new T.DirectionalLight(color(c), i); l.position.copy(tgt).add(V(off)); l.target.position.copy(tgt); scene.add(l, l.target); return l; };
      const key = dir(o.keyColor ?? k.mix(k.pal.paper, k.pal.spark, 0.6), o.keyI ?? 2.6, o.key || [-5, 8, 6]);
      key.castShadow = true;
      key.shadow.mapSize.set(o.mapSize || 2048, o.mapSize || 2048);
      Object.assign(key.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.5, far: 40 });
      key.shadow.camera.updateProjectionMatrix();
      key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = o.softness ?? 5;
      const fill = dir(o.fillColor ?? k.mix(k.pal.paper, k.pal.a, 0.5), o.fillI ?? 0.45, o.fill || [7, 3, 5]);
      const rim = dir(o.rimColor ?? k.mix(k.pal.paper, k.pal.b, 0.4), o.rimI ?? 1.2, o.rim || [3, 5, -8]);
      scene.add(hemi);
      // soft reflections for glossy things (eyes, baubles, clearcoat): a small room of palette panels, prefiltered once
      if (o.env !== false) {
        const env = new T.Scene(), panel = (c, x, y, z, rx, ry, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: color(c), side: T.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); env.add(m); };
        env.add(new T.Mesh(new T.BoxGeometry(10, 10, 10), new T.MeshBasicMaterial({ color: color(k.mix(k.pal.night, k.pal.a, 0.3)), side: T.BackSide })));
        panel(k.mix(k.pal.paper, k.pal.spark, 0.5), 0, 4.9, 0, Math.PI / 2, 0, 6, 3);
        panel(k.mix(k.pal.paper, k.pal.a, 0.3), -4.9, 1, 0, 0, Math.PI / 2, 4, 2);
        panel(k.mix(k.pal.paper, k.pal.b, 0.3), 0, 1, -4.9, 0, 0, 5, 1.2);
        const pm = new T.PMREMGenerator(renderer);
        scene.environment = pm.fromScene(env, 0.04).texture; scene.environmentIntensity = o.envI ?? 0.35;
        pm.dispose();
      }
      return { hemi, key, fill, rim };
    };
    // The sky is a sphere around the camera, not scene.background: a background colour is not tone-mapped on the direct
    // path but is on the post path, so the sky and the fogged far layer would differ between post on and post off.
    let sky = null;
    const fog = (c, density = 0.035) => {
      scene.fog = new T.FogExp2(color(c).getHex(), density);
      if (!sky) {
        sky = new T.Mesh(new T.SphereGeometry(250, 16, 8), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, depthWrite: false }));
        sky.renderOrder = 1e6;                             // last of the opaque things: it shades only the pixels that nothing covers
        sky.frustumCulled = false; camera.add(sky);
      }
      sky.material.color = color(c);
    };

    // ---- soft white sprites: glow(colour, size) for a lamp; contact(radius) for a blurred shadow under a thing ----
    const overlays = [];                                 // hidden from the post passes' depth and normal renders
    const glow = (c, size = 1, opacity = 0.8) => {
      const s = new T.Sprite(new T.SpriteMaterial({ map: TX.soft(), color: color(c), blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity, fog: false }));
      s.scale.set(size, size, 1); overlays.push(s); return s;
    };
    const contact = (radius = 0.5, o = {}) => {
      const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: TX.soft(), color: color(o.color || 'night'), transparent: true, depthWrite: false, opacity: o.opacity ?? 0.55, polygonOffset: true, polygonOffsetFactor: -2 }));
      m.rotation.x = -Math.PI / 2; m.renderOrder = 1; overlays.push(m);
      const y = o.y ?? 0, op = m.material.opacity;
      // place(x, z, h): h = height of the thing above the ground. The shadow grows and fades with h. Call it in draw.
      m.place = (x, z, h = 0) => { const s = radius * 2 * (1 + h * 0.6); m.position.set(x, y + 0.004, z); m.scale.set(s, s, 1); m.material.opacity = op / (1 + h * 1.5); };
      m.place(0, 0, 0);
      return m;
    };

    // ---- snow: 3 depth layers (far, middle, near), a pure function of f and of the camera ----
    // Flakes are fixed in the world: they show parallax when the camera moves. Each layer is a box in front of the camera;
    // a flake that leaves the box comes back at the other side (wrap), and fades near the box edges.
    const snowLayers = [];
    const snow = (o = {}) => {
      const L = o.layers || [{ d: 26, n: 240, size: 0.16 }, { d: 9, n: 100, size: 0.12 }, { d: 2.8, n: 14, size: 0.13 }];
      const fall = o.fall ?? 0.55, wind = o.wind ?? 0.08, c = color(o.color ?? k.mix(k.pal.paper, k.pal.a, 0.08));
      L.forEach((l, li) => {
        const r = k.rng(9000 + li * 77 + (o.seed || 0)), n = l.n;
        const p0 = new Float32Array(n * 3), ph = new Float32Array(n * 2);
        for (let i = 0; i < n; i++) { p0[i * 3] = r() * 1000; p0[i * 3 + 1] = r() * 1000; p0[i * 3 + 2] = r() * 1000; ph[i * 2] = r() * 6.283; ph[i * 2 + 1] = 0.7 + r() * 0.6; }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
        g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 4).fill(1), 4));
        const pts = new T.Points(g, new T.PointsMaterial({ size: l.size, map: TX.soft(), color: c, vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true }));
        pts.frustumCulled = false; scene.add(pts); overlays.push(pts);
        snowLayers.push({ pts, p0, ph, d: l.d, fall, wind });
      });
    };
    const _f = new T.Vector3(), _c = new T.Vector3();
    const updateSnow = t => {
      camera.updateMatrixWorld();
      const tv = Math.tan(camera.fov * Math.PI / 360);
      for (const s of snowLayers) {
        camera.getWorldDirection(_f); _c.copy(camera.position).addScaledVector(_f, s.d);
        const bh = 2.4 * s.d * tv, bw = bh * camera.aspect, bd = Math.max(1.2, s.d * 0.7), B = [bw, bh, bd];
        const pos = s.pts.geometry.attributes.position, col = s.pts.geometry.attributes.color, P = pos.array, C = col.array;
        for (let i = 0, n = P.length / 3; i < n; i++) {
          const sp = s.ph[i * 2 + 1], a = s.ph[i * 2];
          const w = [s.p0[i * 3] + (s.wind * t + 0.25 * Math.sin(t * 0.9 * sp + a)) , s.p0[i * 3 + 1] - s.fall * sp * t, s.p0[i * 3 + 2] + 0.18 * Math.cos(t * 0.7 * sp + a)];
          let edge = 1;
          for (let j = 0; j < 3; j++) {
            const o = _c.getComponent(j) - B[j] / 2, u = ((w[j] - o) % B[j] + B[j]) % B[j];
            P[i * 3 + j] = o + u;
            edge = Math.min(edge, Math.min(u, B[j] - u) / (B[j] * 0.12));
          }
          C[i * 4 + 3] = Math.min(1, edge);
        }
        pos.needsUpdate = true; col.needsUpdate = true;
      }
    };

    // ---- rig: a bone hierarchy of Groups with rigid clay/felt segments and ball joints ----
    // limb({a, b, r: [r1, r2], mat}): bones point down local -Y in the rest pose.
    //   .root (shoulder or hip) -> .mid (elbow or knee, at -a) -> .end (wrist or ankle, at -b). Add .root to a body part.
    const limb = (o) => {
      const a = o.a ?? 0.5, b = o.b ?? 0.45, [r1, r2] = o.r || [0.09, 0.075], m = o.mat;
      const root = new T.Group(), mid = new T.Group(), end = new T.Group();
      const seg = (len, r0, r1_, seed) => { const g = lump(new T.CylinderGeometry(r1_, r0, len, 14, 4), seed, 0.012, 0); g.translate(0, -len / 2, 0); return mesh(g, m); };
      root.add(seg(a, r1, r1 * 0.92, o.seed || 1), mesh(new T.SphereGeometry(r1 * 1.05, 14, 10), m));
      mid.position.y = -a; root.add(mid);
      mid.add(seg(b, r1 * 0.92, r2, (o.seed || 1) + 1), mesh(new T.SphereGeometry(r1 * 0.98, 14, 10), m));
      end.position.y = -b; mid.add(end);
      end.add(mesh(new T.SphereGeometry(r2 * 1.02, 12, 8), m));
      return { root, mid, end, a, b };
    };
    // ik2(limb, target, pole, wrist): closed-form 2-bone IK. target and pole are world points ([x,y,z] or Vector3).
    // The middle joint bends toward pole. Stateless: the same input gives the same pose.
    // wrist: [rx, ry, rz] = local Euler of .end; or { world: Quaternion, mix: 0..1 } = turn .end toward a world orientation
    // (mix 0 = it follows the forearm). k.aim(fwd, up) makes such a quaternion.
    const _S = new T.Vector3(), _E = new T.Vector3(), _d = new T.Vector3(), _p = new T.Vector3(), _n = new T.Vector3(), _y = new T.Vector3(), _z = new T.Vector3();
    const _m = new T.Matrix4(), _q1 = new T.Quaternion(), _q2 = new T.Quaternion(), _qp = new T.Quaternion();
    const ik2 = (L, target, pole, wrist) => {
      L.root.parent.updateWorldMatrix(true, false);
      L.root.updateMatrixWorld();
      L.root.getWorldPosition(_S);
      const Tg = V(target), P = V(pole);
      _d.subVectors(Tg, _S);
      const a = L.a, b = L.b, dist = k.clamp(_d.length(), Math.abs(a - b) + 1e-4, a + b - 1e-4);
      if (_d.lengthSq() < 1e-10) _d.set(0, -1, 0);
      _d.normalize();
      _p.subVectors(P, _S); _p.addScaledVector(_d, -_p.dot(_d));
      if (_p.lengthSq() < 1e-8) { _p.set(0, 0, 1).addScaledVector(_d, -_d.z); if (_p.lengthSq() < 1e-8) _p.set(1, 0, 0); }
      _p.normalize();
      const cosA = k.clamp((a * a + dist * dist - b * b) / (2 * a * dist), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
      _E.copy(_S).addScaledVector(_d, a * cosA).addScaledVector(_p, a * sinA);
      Tg.copy(_S).addScaledVector(_d, dist);
      _n.crossVectors(_d, _p).normalize();                // bend axis = local X of both bones
      const basis = (from, to, out) => { _y.subVectors(from, to).normalize(); _z.crossVectors(_n, _y).normalize(); _m.makeBasis(_n, _y, _z); return out.setFromRotationMatrix(_m); };
      basis(_S, _E, _q1);                                  // local -Y of the upper bone points from S to E
      basis(_E, Tg, _q2);
      L.root.parent.getWorldQuaternion(_qp);
      L.root.quaternion.copy(_qp.invert().multiply(_q1));
      L.mid.quaternion.copy(_q1.invert().multiply(_q2));
      if (Array.isArray(wrist)) L.end.rotation.set(...wrist);
      else if (wrist && wrist.world) L.end.quaternion.copy(_q2.invert().multiply(wrist.world)).slerp(_qp.identity(), 1 - (wrist.mix ?? 1));
    };
    // aim(fwd, up): world quaternion whose local -Y points along fwd and local +Z as near to up as possible.
    // For a hand: fwd = where the fingers point, up = the back of the hand (the palm faces local -Z).
    const aim = (fwd, up) => {
      const y = V(fwd).normalize().negate(), x = new T.Vector3().crossVectors(y, V(up)).normalize(), z = new T.Vector3().crossVectors(x, y);
      return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
    };
    // hand({size, fingers, side, mat}): a palm and fingers of 3 bones each, and a thumb of 2. The palm faces local -Z.
    // side = 1 (right hand) or -1 (left hand): the side of the thumb. .set(curl, spread, thumb): curl 0 = open, 1 = fist;
    // curl can be an array (one value for each finger). Put .root on limb.end.
    const hand = (o = {}) => {
      const s = o.size ?? 0.16, nf = o.fingers ?? 4, side = o.side ?? 1, m = o.mat;
      const root = new T.Group();
      const palm = mesh(lump(new T.SphereGeometry(s * 0.55, 16, 12), o.seed || 3, 0.01, 1), m);
      palm.scale.set(1.1, 1.15, 0.6); palm.position.y = -s * 0.5; root.add(palm);
      const LEN = [0.42, 0.3, 0.24], fr = s * 0.16;
      const chain = (n, scaleLen) => {
        const bones = []; let parent = null;
        for (let j = 0; j < n; j++) {
          const len = s * LEN[j + (3 - n)] * scaleLen, g = new T.Group();
          const seg = new T.CapsuleGeometry(fr * (1 - j * 0.1), Math.max(0.001, len - fr * 1.6), 4, 8); seg.translate(0, -len / 2, 0);
          g.add(mesh(seg, m));
          if (parent) { g.position.y = -bones[j - 1].userData.len; parent.add(g); }
          g.userData.len = len; bones.push(g); parent = g;
        }
        return bones;
      };
      const fingers = [];
      for (let i = 0; i < nf; i++) {
        const x = (i - (nf - 1) / 2) * s * 0.26 * side, bones = chain(3, [0.92, 1, 0.95, 0.8, 0.7][i] ?? 0.8);
        bones[0].position.set(x, -s * 0.98, 0); bones[0].userData.x = x; root.add(bones[0]); fingers.push(bones);
      }
      const thumb = chain(2, 1.05);
      thumb[0].position.set(side * s * 0.42, -s * 0.42, -s * 0.06); root.add(thumb[0]);
      const MAX = [1.35, 1.6, 1.15];
      const set = (curl = 0, spread = 0, th = Array.isArray(curl) ? curl[0] : curl) => {
        fingers.forEach((f, i) => {
          const c = Array.isArray(curl) ? curl[i] ?? curl[curl.length - 1] : curl;
          f.forEach((g, j) => { g.rotation.set(c * MAX[j], 0, j ? 0 : (spread * (i - (nf - 1) / 2) * 0.22 * side)); });
        });
        // thumb: swings across the palm, then bends
        thumb[0].rotation.set(0.35 + th * 0.9, 0, side * (0.75 - th * 0.55));
        thumb[1].rotation.set(th * 1.2, 0, 0);
      };
      set(0);
      return { root, fingers, thumb, set };
    };

    // ---- post chain: GTAO (soft contact darkening) + bokeh depth of field + output. Off: ?post=0. ----
    // Default: on, except on a software renderer (SwiftShader in the check), where it is off unless ?post=1.
    // The choice comes from the URL and the GPU name only, never from a time measurement, so a frame stays a function of f.
    const postWanted = q.get('post') === '1' || (q.get('post') !== '0' && !soft);
    let composer = null;
    const post = (o = {}) => {
      k.postOn = postWanted && !!window.THREE_POST;
      if (!k.postOn) return null;
      const P = window.THREE_POST, w = cv.width || k.W, h = cv.height || k.H;
      composer = new P.EffectComposer(renderer, new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: 4 }));
      composer.addPass(new P.RenderPass(scene, camera));
      const out = { composer };
      if (o.ao !== false) {
        const ao = new P.GTAOPass(scene, camera, w, h);
        ao.updateGtaoMaterial({ radius: 0.35, distanceExponent: 1, thickness: 1, scale: 1, samples: 16 });
        ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
        ao.blendIntensity = o.ao?.intensity ?? 0.85;
        composer.addPass(ao); out.ao = ao;
      }
      if (o.dof) {
        const dof = new P.BokehPass(scene, camera, { focus: o.dof.focus ?? 8, aperture: o.dof.aperture ?? 0.002, maxblur: o.dof.maxblur ?? 0.006 });
        composer.addPass(dof); out.dof = dof;
      }
      composer.addPass(new P.OutputPass());
      // overlays (snow, glows, contact shadows) must not write into the AO and DOF depth and normal renders
      for (const p of composer.passes.slice(1)) if (p.render && (p === out.ao || p === out.dof)) {
        const r0 = p.render.bind(p);
        p.render = (...a) => { const vis = overlays.map(x => x.visible); overlays.forEach(x => (x.visible = false)); r0(...a); overlays.forEach((x, i) => (x.visible = vis[i])); };
      }
      return out;
    };
    // GTAO hides the overlays for its own renders only. Its blend then darkens the beauty pass, so it is the
    // full-screen beauty, not the overlays, that it multiplies. Glows are added after, in the beauty render: accepted.

    Object.assign(k, { THREE: T, T, scene, camera, renderer, gpu, soft, postOn: false, color, tex, mat, lump, mesh, lights, fog, glow, contact, snow, limb, ik2, aim, hand, post });

    // ---- frame: rest pose, draw, snow, render ----
    let rest = null, lw = 0, lh = 0;
    return {
      // after setup: remember the transform of every object. Each frame starts from it, so a pose never carries over.
      ready() {
        rest = [];
        scene.traverse(o => rest.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone(), o.visible]));
        rest.fov = camera.fov;
      },
      frame(f, draw) {
        if (cv.width !== lw || cv.height !== lh) { lw = cv.width; lh = cv.height; renderer.setSize(lw, lh, false); if (composer) composer.setSize(lw, lh); }
        for (const [o, p, qq, s, v] of rest) { o.position.copy(p); o.quaternion.copy(qq); o.scale.copy(s); o.visible = v; }
        camera.fov = rest.fov;
        draw();
        camera.updateProjectionMatrix();
        scene.updateMatrixWorld();
        updateSnow(f / 30);
        if (composer) composer.render(0); else renderer.render(scene, camera);
      },
    };
  };
})();
