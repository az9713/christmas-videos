// src/000-3d-test.js — test of the 3d kit (not a story of the set; its entry is src/000-3d-test.json).
// A felt figure in the snow reaches for a bauble on a stool (2-bone IK), closes its fingers on it,
// lifts it to its face, and waves with the other hand. Soft key shadow, contact shadows, 3 snow layers, fog.
// Key light: upper left, warm. Local light: the lantern at the right (warm, with a glow and a pool on the snow).
piece({
  poster: 4.2,
  setup(k) {
    const T = k.THREE, S = k.scene, R = k.rng(42), P = k.pal;
    k.fog(k.mix(P.night, P.a, 0.45), 0.045);
    const L = k.lights({ target: [0, 1, 0], key: [-5, 7, 6], size: 5, amb: 0.9, keyI: 2.4 });
    const post = k.post({ dof: { focus: 6, aperture: 0.0012, maxblur: 0.004 } });

    // ---- materials ----
    const M = {
      body: k.mat.felt('a'), dark: k.mat.felt(k.mix(P.a, P.night, 0.45)),
      red: k.mat.felt('b'), gold: k.mat.clay('c', { clearcoat: 0.5, clearcoatRoughness: 0.25 }),
      skin: k.mat.clay(k.mix(P.paper, P.b, 0.22)), snowcap: k.mat.clay(k.mix(P.paper, P.a, 0.05), { roughness: 0.85 }),
      eye: k.mat.clay('paper', { roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, bumpScale: 0.2 }),
      pupil: k.mat.clay('night', { roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, bumpScale: 0.1 }),
      wood: k.mat.wood(k.mix(P.c, P.night, 0.55)), bauble: k.mat.clay('b', { roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1, bumpScale: 0.3 }),
    };

    // ---- ground: snow with soft drifts ----
    const gg = new T.PlaneGeometry(40, 40, 160, 160); gg.rotateX(-Math.PI / 2);
    const gp = gg.attributes.position;
    for (let i = 0; i < gp.count; i++) {
      const x = gp.getX(i), z = gp.getZ(i), r = Math.hypot(x, z - 0.3);
      gp.setY(i, (k.noise(x * 0.35 + 7, z * 0.35) - 0.5) * 0.5 * k.smooth(1.6, 5, r) + (k.noise(x * 2.1, z * 2.1) - 0.5) * 0.04);
    }
    gg.computeVertexNormals();
    const ground = k.mesh(gg, k.mat.snow(undefined, { repeat: 10 })); ground.castShadow = false; S.add(ground);
    const H = (x, z) => (k.noise(x * 0.35 + 7, z * 0.35) - 0.5) * 0.5 * k.smooth(1.6, 5, Math.hypot(x, z - 0.3));

    // ---- background: felt pine trees with snow caps, a fence, a lantern ----
    for (let i = 0; i < 9; i++) {
      const x = (i - 4) * 2.4 + (R() - 0.5) * 1.2, z = -5 - R() * 6, s = 0.8 + R() * 0.7, tree = new T.Group();
      for (let j = 0; j < 3; j++) {
        const cone = k.mesh(k.lump(new T.ConeGeometry(0.9 - j * 0.22, 1.1, 18, 3), 100 + i * 5 + j, 0.04, 1), M.dark);
        cone.position.y = 0.7 + j * 0.62; tree.add(cone);
        const cap = k.mesh(k.lump(new T.ConeGeometry(0.62 - j * 0.16, 0.42, 18, 2), 200 + i * 5 + j, 0.03, 0), M.snowcap);
        cap.position.y = 1.12 + j * 0.62; tree.add(cap);
      }
      tree.position.set(x, H(x, z) - 0.05, z); tree.scale.setScalar(s); S.add(tree);
    }
    for (let i = 0; i < 7; i++) {
      const x = -4.2 + i * 1.1, z = -2.4, post = k.mesh(k.lump(new T.BoxGeometry(0.14, 0.9, 0.14, 2, 4, 2), 300 + i, 0.01, 0), M.wood);
      post.position.set(x, 0.42 + H(x, z), z); post.rotation.z = (R() - 0.5) * 0.08; S.add(post);
      const cap = k.mesh(k.lump(new T.SphereGeometry(0.11, 12, 8), 320 + i, 0.02, 0), M.snowcap); cap.scale.set(1.2, 0.45, 1.2);
      cap.position.set(x, 0.9 + H(x, z), z); S.add(cap);
    }
    const rail = k.mesh(new T.BoxGeometry(7.2, 0.08, 0.06), M.wood); rail.position.set(-0.9, 0.62, -2.4); S.add(rail);
    const lantern = new T.Group(); S.add(lantern);
    const lpost = k.mesh(new T.CylinderGeometry(0.05, 0.06, 1.6, 10), M.wood); lpost.position.y = 0.8; lantern.add(lpost);
    const lbox = k.mesh(new T.BoxGeometry(0.26, 0.32, 0.26), M.gold); lbox.position.y = 1.7; lantern.add(lbox);
    const lamp = new T.PointLight(k.color(k.mix(P.c, P.spark, 0.4)), 3.5, 6, 1.6); lamp.position.y = 1.7; lantern.add(lamp);
    const glow = k.glow(k.mix(P.c, P.spark, 0.5), 1.3, 0.75); glow.position.y = 1.7; lantern.add(glow);
    lantern.position.set(2.6, 0, -0.9);

    // ---- the stool and the bauble ----
    const stool = k.mesh(k.lump(new T.CylinderGeometry(0.3, 0.34, 0.5, 20, 2), 400, 0.015, 0), M.wood); stool.position.set(0.85, 0.25, 0.32); S.add(stool);
    const bauble = new T.Group(); S.add(bauble);
    bauble.add(k.mesh(new T.SphereGeometry(0.12, 24, 16), M.bauble));
    const bcap = k.mesh(new T.CylinderGeometry(0.035, 0.035, 0.05, 10), M.gold); bcap.position.y = 0.13; bauble.add(bcap);

    // ---- the figure: felt body, clay head, two IK arms with hands ----
    const fig = new T.Group(); S.add(fig);
    const body = k.mesh(k.lump(new T.SphereGeometry(0.42, 28, 20), 500, 0.02, 1), M.body); body.scale.set(1, 1.15, 0.9); body.position.y = 0.62; fig.add(body);
    for (let i = 0; i < 3; i++) { const b = k.mesh(new T.SphereGeometry(0.04, 10, 8), M.gold); b.position.set(0, 0.82 - i * 0.17, 0.375 - i * 0.012); fig.add(b); }
    for (const sx of [-1, 1]) { const foot = k.mesh(k.lump(new T.SphereGeometry(0.13, 14, 10), 510 + sx, 0.01, 0), M.dark); foot.scale.set(1, 0.6, 1.4); foot.position.set(sx * 0.17, 0.07, 0.08); fig.add(foot); }
    const scarf = k.mesh(k.lump(new T.TorusGeometry(0.24, 0.07, 10, 28), 520, 0.01, 0), M.red); scarf.rotation.x = Math.PI / 2; scarf.position.y = 1.06; fig.add(scarf);
    const tail = new T.Group(); tail.position.set(0.16, 1.04, 0.16); fig.add(tail);
    const tailM = k.mesh(new T.BoxGeometry(0.1, 0.34, 0.03), M.red); tailM.position.y = -0.17; tail.add(tailM);
    const neck = new T.Group(); neck.position.y = 1.08; fig.add(neck);
    const head = new T.Group(); head.position.y = 0.3; neck.add(head);
    head.add(k.mesh(k.lump(new T.SphereGeometry(0.32, 32, 24), 530, 0.015, 1), M.skin));
    const nose = k.mesh(new T.SphereGeometry(0.05, 12, 10), k.mat.clay(k.mix(P.b, P.paper, 0.35))); nose.position.set(0, -0.02, 0.32); head.add(nose);
    const hat = new T.Group(); hat.position.y = 0.2; head.add(hat);
    const hatM = k.mesh(k.lump(new T.ConeGeometry(0.31, 0.46, 24, 3), 540, 0.015, 0), M.red); hatM.position.y = 0.2; hatM.rotation.z = -0.15; hat.add(hatM);
    const brim = k.mesh(new T.TorusGeometry(0.29, 0.06, 10, 28), k.mat.felt('paper')); brim.rotation.x = Math.PI / 2; hat.add(brim);
    const bob = new T.Group(); bob.position.set(-0.07, 0.42, 0); hat.add(bob);
    bob.add(k.mesh(k.lump(new T.SphereGeometry(0.08, 14, 10), 550, 0.01, 0), k.mat.felt('paper')));
    // eyes: eyeball, pupil, lid, and a brow. The highlight is the key light in the glossy pupil.
    const eyes = [-1, 1].map(sx => {
      const g = new T.Group(); g.position.set(sx * 0.11, 0.05, 0.27); head.add(g);
      g.add(k.mesh(new T.SphereGeometry(0.075, 20, 14), M.eye, false));
      const look = new T.Group(); g.add(look);
      const pupil = k.mesh(new T.SphereGeometry(0.042, 16, 12), M.pupil, false); pupil.position.z = 0.05; look.add(pupil);
      const lid = k.mesh(new T.SphereGeometry(0.082, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.skin, false); g.add(lid);
      const brow = k.mesh(new T.CapsuleGeometry(0.018, 0.08, 4, 8), M.dark, false); brow.rotation.z = Math.PI / 2; brow.position.set(0, 0.12, 0.03); g.add(brow);
      return { g, look, lid, brow, sx };
    });
    const mouth = k.mesh(new T.TorusGeometry(0.06, 0.014, 8, 20, Math.PI), M.pupil, false); mouth.position.set(0, -0.12, 0.3); mouth.rotation.z = Math.PI; head.add(mouth);

    const arm = sx => {
      const sh = new T.Group(); sh.position.set(sx * 0.38, 0.95, 0); fig.add(sh);
      const l = k.limb({ a: 0.36, b: 0.34, r: [0.065, 0.055], mat: M.body, seed: 60 + sx });
      sh.add(l.root);
      const h = k.hand({ size: 0.15, fingers: 4, side: sx, mat: M.skin });
      l.end.add(h.root);
      return { l, h, sx };
    };
    const right = arm(1), left = arm(-1);
    const sh = { fig: k.contact(0.5, { opacity: 0.6 }), stool: k.contact(0.38), bauble: k.contact(0.12, { opacity: 0.45 }), lantern: k.contact(0.2) };
    Object.values(sh).forEach(m => S.add(m));
    k.snow();
    return { L, post, fig, body, neck, head, hat, bob, tail, eyes, mouth, right, left, bauble, stool, sh, lamp, glow, H, tmp: new T.Vector3() };
  },

  draw(k, f, t, s) {
    const T = k.THREE, C = k.camera, E = k.ease, u = (a, b, e = E.inOut) => e(k.clamp((t - a) / (b - a)));
    // camera: wide, then a slow push in to a medium shot
    const push = u(0.5, 7);
    C.position.set(k.lerp(-0.8, -0.35, push), k.lerp(1.9, 1.45, push), k.lerp(7.5, 4.6, push));
    C.lookAt(0.2, 0.82, 0);
    if (s.post && s.post.dof) s.post.dof.uniforms.focus.value = C.position.distanceTo(s.fig.position);

    // body: breath (3.5 s cycle) and a lean toward the stool while reaching
    const breath = Math.sin(t * k.TAU / 3.5), reach = u(2, 4.5), lift = u(5.6, 7.6, E.back);
    s.body.scale.set(1 + breath * 0.012, 1.15 + breath * 0.025, 0.9);
    s.fig.rotation.y = 0.25 * reach * (1 - lift * 0.6);
    s.fig.rotation.z = -0.06 * reach * (1 - lift);
    s.fig.position.y = s.H(0, 0);

    // head: eyes lead, the head follows 3 frames later
    const look = tt => tt < 1.5 ? [0, 0] : tt < 5.6 ? [0.6, -0.45] : tt < 9 ? [0.35, 0.15] : [0, 0];
    const lk = look(t), lh = look(t - 0.1);
    s.neck.rotation.set(-lh[1] * 0.35, lh[0] * 0.5, 0);
    s.head.rotation.z = 0.05 * Math.sin(t * 1.3);
    // blinks: one in each 3 s slot, at a hashed time; 6 frames (2 shut, 1 shut, 3 open)
    const slot = Math.floor(t / 3), bt = (t - slot * 3 - k.hash(slot * 31 + 7) * 2.6) * 30;
    const blink = bt < 0 ? 0 : bt < 2 ? bt / 2 : bt < 3 ? 1 : bt < 6 ? 1 - (bt - 3) / 3 : 0;
    const happy = u(6.2, 7);
    for (const e of s.eyes) {
      e.look.rotation.set(-lk[1] * 0.5, lk[0] * 0.6, 0);
      e.lid.rotation.x = k.lerp(-1.2, 0.05, Math.max(blink, 0.18 + happy * 0.12));
      e.brow.position.y = 0.12 + 0.025 * u(1.4, 1.8) * (1 - happy) + 0.015 * happy;
      e.brow.rotation.z = Math.PI / 2 + e.sx * (0.15 * (1 - happy) - 0.1 * happy);
    }
    s.mouth.scale.set(1 + happy * 0.4, k.lerp(0.4, 1.3, happy), 1);

    // soft parts follow late: hat bobble and scarf tail use the body sway of 4 and 6 frames before
    const sway = tt => 0.25 * k.clamp((tt - 2) / 2.5) * (1 - k.clamp((tt - 5.6) / 2)) + 0.04 * Math.sin(tt * 1.7);
    s.bob.rotation.z = (sway(t - 4 / 30) - sway(t)) * 1.5 + 0.08 * (k.noise(t * 0.8, 1) - 0.5);
    s.tail.rotation.set(0.15 + 0.1 * (k.noise(t * 0.6, 3) - 0.5), 0, (sway(t - 6 / 30) - sway(t)) * 2 + 0.1);

    // right arm: rest -> reach above the bauble -> down and grip -> lift to the face
    const st = s.stool.position, top = new T.Vector3(st.x, 0.5, st.z);   // top of the stool
    s.fig.updateMatrixWorld();                     // world matrices are from the last frame until updated
    const rest = new T.Vector3(0.55, 0.55, 0.15).applyMatrix4(s.fig.matrixWorld);
    // grip from above: the palm faces down, the fingers point away from the body, the palm centre comes to the top of the bauble
    const fd = new T.Vector3(top.x - 0.3, 0, top.z).normalize(), bc = top.clone().add(new T.Vector3(0, 0.12, 0));
    const grip = bc.clone().add(new T.Vector3(0, 0.16, 0)).addScaledVector(fd, -0.075), above = grip.clone().add(new T.Vector3(0, 0.22, 0));
    const face = new T.Vector3(0.3, 1.2, 0.5).applyMatrix4(s.fig.matrixWorld);
    let tgt = rest.clone().lerp(above, reach);
    tgt.lerp(grip, u(4.5, 5.4));
    tgt.lerp(face, lift);
    tgt.y += 0.01 * Math.sin(t * 2.1);
    k.ik2(s.right.l, tgt, new T.Vector3(1.6, 1.2, -0.8), { world: k.aim(fd, [0, 1, 0]), mix: reach });
    const close = u(5.0, 5.6);
    s.right.h.set([0.65, 0.7, 0.75, 0.8].map(c => c * close + 0.08), (1 - close) * reach, 0.15 + close * 0.55);
    // left arm: hangs, then waves in the hold
    const wave = u(8.2, 9);
    const lt = new T.Vector3(-0.62 - 0.1 * wave, 0.48 + 0.85 * wave, 0.12 + 0.15 * wave).applyMatrix4(s.fig.matrixWorld);
    k.ik2(s.left.l, lt, new T.Vector3(-1.5, 0.6, -0.6), [0, 0, -0.3 * wave * Math.sin(t * 8)]);
    s.left.h.set(0.12 + 0.2 * (1 - wave), wave * 0.8, 0.1);

    // the bauble: on the stool until the grip, then held in the hand (palm centre, toward the palm)
    if (t < 5.4) s.bauble.position.copy(bc);
    else {
      s.right.h.root.updateWorldMatrix(true, false);
      s.bauble.position.copy(new T.Vector3(0, -0.075, -0.17).applyMatrix4(s.right.h.root.matrixWorld));
      s.bauble.rotation.z = 0.3;
    }
    // contact shadows
    s.sh.fig.place(0, 0.05, 0);
    s.sh.stool.place(st.x, st.z, 0);
    s.sh.bauble.place(s.bauble.position.x, s.bauble.position.z, Math.max(0, s.bauble.position.y - 0.5) * 2);
    s.sh.lantern.place(2.6, -0.9, 0);
    // lantern flicker: 6% with smooth noise, glow follows
    const fl = 1 + 0.06 * (k.noise(t * 2.2, 5) - 0.5) * 2;
    s.lamp.intensity = 3.5 * fl; s.glow.material.opacity = 0.75 * fl;
  },
});
