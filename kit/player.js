// kit/player.js — shared player. tools/build.mjs inlines it into every p/NNN-slug.html.
// The build sets window.__M (manifest entry + prev, next, pal) before this script runs.
// A piece calls piece(def) once. See HANDOFF.md sections 4 and 12.
(function () {
  'use strict';
  const M = window.__M;
  const W = 1280, H = 720, FPS = 30, TAU = Math.PI * 2;
  const frames = Math.round(M.dur * FPS);
  const q = new URLSearchParams(location.search);
  const frozen = q.has('t');

  // ---- kit helpers ----
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, x) => a + (b - a) * x;
  const map = (x, a, b, c, d) => c + (d - c) * (x - a) / (b - a);
  const smooth = (e0, e1, x) => { const u = clamp((x - e0) / (e1 - e0)); return u * u * (3 - 2 * u); };
  const fract = x => x - Math.floor(x);
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const hex2 = v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0');
  const mix = (a, b, x) => { const p = rgb(a), r = rgb(b); return '#' + p.map((v, i) => hex2(lerp(v, r[i], x))).join(''); };
  const alpha = (h, a) => { const [r, g, b] = rgb(h); return `rgba(${r},${g},${b},${a})`; };
  const rng = seed => { let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const hash = i => fract(Math.sin(i * 127.1 + 311.7) * 43758.5453123);
  const h2 = (x, y) => hash(x * 157.31 + y * 113.97);
  const noise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    return lerp(lerp(h2(xi, yi), h2(xi + 1, yi), u), lerp(h2(xi, yi + 1), h2(xi + 1, yi + 1), u), v);
  };
  const ease = {
    in: x => x * x * x,
    out: x => 1 - Math.pow(1 - x, 3),
    inOut: x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
    back: x => { const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); },
    bounce: x => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375; return n * (x -= 2.625 / d) * x + 0.984375; },
    elastic: x => x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * TAU / 3) + 1,
  };
  const layer = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d'); };

  // ---- page ----
  const css = document.createElement('style');
  css.textContent = `html,body{margin:0;height:100%;background:#000;overflow:hidden}
canvas{position:absolute;display:block}
#ov{position:fixed;left:0;right:0;bottom:0;padding:14px 20px;font:15px system-ui,"Segoe UI",Arial,sans-serif;color:#eee;
background:linear-gradient(transparent,rgba(0,0,0,.75));transition:opacity .6s}
#ov .row{display:flex;gap:18px;align-items:flex-end}
#ov b{font-size:18px;display:block}#ov span{flex:1}#ov a{color:#ddd;text-decoration:none}#ov a:hover{color:#fff}
#ctl{display:flex;gap:12px;align-items:center;margin-bottom:10px}
#ctl button{background:none;border:0;color:#fff;font-size:20px;cursor:pointer;width:32px;padding:0}#cc{font:700 13px system-ui,sans-serif!important;border:2px solid #fff!important;border-radius:4px;width:auto!important;padding:1px 5px!important}
#ctl input{accent-color:#fb923c;cursor:pointer}#seek{flex:1}#vol{width:80px}#csz{display:flex;align-items:center;gap:6px;font:600 14px system-ui,sans-serif;cursor:pointer}#cs{width:80px}#tm{font-variant-numeric:tabular-nums;min-width:90px}
#err{position:fixed;inset:20px;color:#fff;background:#600;font:13px monospace;white-space:pre-wrap;padding:16px;overflow:auto}`;
  document.head.appendChild(css);
  const cv = document.createElement('canvas');
  document.body.appendChild(cv);
  // Captions: M.captions = [{t, text}] sorted by t. Drawn on an overlay canvas after cv, so
  // tools/check.mjs (first canvas) measures the picture only. No captions: no overlay at all.
  const caps = Array.isArray(M.captions) && M.captions.length ? M.captions : null;
  // Caption on/off (CC button, C key) and size (Aa slider), kept in localStorage across stories.
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  let capsOn = store('capsOn') !== '0', capSize = +store('capSize') || 18;
  const cc = caps ? document.createElement('canvas') : null;
  if (cc) { cc.style.pointerEvents = 'none'; document.body.appendChild(cc); }
  let ov = null;
  if (!frozen) {
    ov = document.createElement('div');
    ov.id = 'ov';
    const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
    ov.innerHTML = `<div id="ctl"><button id="pp" title="Play/pause (Space)">⏸</button>` +
      `<input id="seek" type="range" min="0" max="${frames - 1}" value="0" aria-label="Seek"><span id="tm"></span>` +
      (caps ? `<button id="cc" title="Captions on/off (C)">CC</button>` +
        `<label id="csz" title="Caption size">Aa <input id="cs" type="range" min="12" max="36" step="2" value="${capSize}" aria-label="Caption size"></label>` : '') +
      `<button id="mu" title="Sound (M)">🔇</button><input id="vol" type="range" min="0" max="1" step="0.05" value="1" aria-label="Volume">` +
      `<button id="fs" title="Full screen (F)">⛶</button></div>` +
      `<div class="row"><span><b>${esc(M.title)}</b>${esc(M.caption)}</span>` +
      `<a href="${esc(M.prev)}.html">&larr; prev</a><a href="../index.html">all</a><a href="${esc(M.next)}.html">next &rarr;</a></div>`;
    document.body.appendChild(ov);
  }
  const showError = msg => { console.error(msg); const e = document.createElement('div'); e.id = 'err'; e.textContent = msg; document.body.appendChild(e); };

  window.piece = function (def) {
    const poster = def.poster != null ? def.poster : (M.kind === 'loop' ? 0.5 : 0.7) * M.dur;
    window.__meta = { n: M.n, frames, dur: M.dur, poster, kind: M.kind, tech: M.tech };
    let render;

    if (M.tech === 'glsl') {
      const gl = cv.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true });
      if (!gl) return showError('WebGL is not available.');
      const head = 'precision highp float;\nuniform float u_time;\nuniform float u_phase;\nuniform vec2 u_res;\nuniform vec3 u_pal[6];\n';
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
      const vs = sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}');
      const fs = sh(gl.FRAGMENT_SHADER, head + def.frag);
      if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
        const off = head.split('\n').length - 1;
        const log = gl.getShaderInfoLog(fs).replace(/(\d+):(\d+)/g, (m, a, l) => `${a}:${l - off}`);
        return showError(`Shader compile failed in ${String(M.n).padStart(3, '0')}-${M.slug} (line numbers are lines of frag):\n${log}`);
      }
      const pr = gl.createProgram();
      gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return showError('Shader link failed:\n' + gl.getProgramInfoLog(pr));
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const U = n => gl.getUniformLocation(pr, n);
      const pal = ['night', 'paper', 'a', 'b', 'c', 'spark'].flatMap(k => rgb(M.pal[k]).map(v => v / 255));
      gl.uniform3fv(U('u_pal'), pal);
      render = f => {
        gl.viewport(0, 0, cv.width, cv.height);
        gl.uniform1f(U('u_time'), f / FPS);
        gl.uniform1f(U('u_phase'), f / frames);
        gl.uniform2f(U('u_res'), cv.width, cv.height);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
    } else if (M.tech === '3d') {
      // kit/k3d.js and kit/three.js are inlined by the build for tech "3d". The kit renders after draw.
      if (!window.K3D || !window.THREE) return showError('The 3d kit or three.js is missing from the page.');
      const k = { W, H, dur: M.dur, frames, pal: M.pal, mix, alpha, rng, hash, noise, ease, clamp, lerp, map, smooth, fract, TAU, layer };
      const run = window.K3D(k, cv, q);
      const state = def.setup ? def.setup(k) : undefined;
      run.ready();
      Object.assign(window.__meta, { three: window.THREE.REVISION, post: k.postOn, gpu: k.gpu });
      render = f => run.frame(f, () => def.draw(k, f, f / FPS, state));
    } else {
      const ctx = cv.getContext('2d', { alpha: false });
      const k = { ctx, W, H, dur: M.dur, frames, pal: M.pal, mix, alpha, rng, hash, noise, ease, clamp, lerp, map, smooth, fract, TAU, layer };
      const state = def.setup ? def.setup(k) : undefined;
      render = f => {
        ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
        ctx.save(); def.draw(k, f, f / FPS, state); ctx.restore();
      };
    }

    // ---- captions: a pure function of the frame, drawn on cc over the picture ----
    if (cc) {
      const cx = cc.getContext('2d'), art = render, FADE = 0.3, FONT = 'system-ui, "Segoe UI", Arial, sans-serif';
      const wrap = (text, max) => {
        const lines = [];
        let line = '';
        for (const w of String(text).split(/\s+/).filter(Boolean)) {
          const next = line ? line + ' ' + w : w;
          if (line && cx.measureText(next).width > max) { lines.push(line); line = w; } else line = next;
        }
        if (line) lines.push(line);
        if (lines.length !== 2) return lines;
        // Two lines: pick the break that makes the longer line shortest (no lone word on line 2).
        const ws = lines.join(' ').split(' ');
        let best = lines, bw = Infinity;
        for (let k = 1; k < ws.length; k++) {
          const p = [ws.slice(0, k).join(' '), ws.slice(k).join(' ')], m = Math.max(...p.map(s => cx.measureText(s).width));
          if (m < bw) { bw = m; best = p; }
        }
        return best;
      };
      render = f => {
        art(f);
        cx.setTransform(1, 0, 0, 1, 0, 0);
        cx.clearRect(0, 0, cc.width, cc.height);
        const t = f / FPS;
        let i = -1;
        while (i + 1 < caps.length && caps[i + 1].t <= t) i++;
        if (i < 0 || !caps[i].text || !capsOn) return;
        const t0 = caps[i].t, t1 = i + 1 < caps.length ? caps[i + 1].t : M.dur;
        const fd = Math.min(FADE, (t1 - t0) / 3);
        if (!(fd > 0)) return;
        const a = clamp(Math.min((t - t0) / fd, (t1 - t) / fd));
        if (a <= 0) return;
        cx.setTransform(cc.width / W, 0, 0, cc.height / H, 0, 0);
        // Fit: 28 px, at most 2 lines of 1040 px; shrink the font only if 2 lines are not enough.
        let size = capSize, lines;
        for (; ; size -= 2) {
          cx.font = `600 ${size}px ${FONT}`;
          lines = wrap(caps[i].text, 1040);
          if ((lines.length <= 2 && lines.every(l => cx.measureText(l).width <= 1040)) || size <= 12) break;
        }
        const lh = Math.round(size * 1.22), padX = Math.round(size * 0.8), padY = Math.round(size * 0.36);
        const tw = Math.max(...lines.map(l => cx.measureText(l).width));
        const bw = Math.min(1152, tw + padX * 2), bh = lines.length * lh + padY * 2;
        const bx = (W - bw) / 2, by = H - 48 - bh;           // bottom edge 48 px above the stage edge (inside the middle 90%)
        cx.globalAlpha = a;
        cx.fillStyle = 'rgba(12,14,24,0.62)';
        cx.beginPath(); cx.roundRect(bx, by, bw, bh, Math.round(size * 0.5)); cx.fill();
        cx.fillStyle = '#fffaf0';
        cx.textAlign = 'center'; cx.textBaseline = 'middle';
        cx.shadowColor = 'rgba(0,0,0,0.55)'; cx.shadowBlur = 6; cx.shadowOffsetY = 2;
        lines.forEach((l, j) => cx.fillText(l, W / 2, by + padY + lh * (j + 0.5)));
        cx.shadowColor = 'transparent'; cx.globalAlpha = 1;
      };
    }

    // ---- letterbox: 16:9 in the window, backing store x devicePixelRatio (cap 2; 1.5 for 3d, for speed) ----
    let cur = 0;
    const fit = () => {
      const vw = innerWidth, vh = innerHeight, s = Math.min(vw / W, vh / H);
      // ponytail: 3d caps at 1.5 (pixels x2.25) for speed; 1.25 measured 2026-12-11 on the owner's PC, see HANDOFF.
      const w = Math.round(W * s), h = Math.round(H * s), d = Math.min(devicePixelRatio || 1, M.tech === '3d' ? 1.5 : 2);
      for (const c of cc ? [cv, cc] : [cv]) {
        Object.assign(c.style, { width: w + 'px', height: h + 'px', left: ((vw - w) >> 1) + 'px', top: ((vh - h) >> 1) + 'px' });
        c.width = Math.round(w * d); c.height = Math.round(h * d);
      }
      render(cur);
    };
    // Seek hook for tools/check.mjs: draws frame f and stops playback.
    window.__show = f => { paused = true; cur = f; render(f); };
    let paused = false;
    addEventListener('resize', fit);
    fit();

    if (frozen) {
      cur = Math.min(frames - 1, Math.max(0, Math.round(parseFloat(q.get('t')) * FPS) || 0));
      paused = true; render(cur);
      window.__ready = true;
      return;
    }

    // ---- playback ----
    let base = performance.now(), pauseAt = 0;
    // Sound: audio/NNN.mp3 next to p/. ponytail: no file -> silent; browsers block sound until the first click.
    let snd = new Audio('../audio/' + String(M.n).padStart(3, '0') + '.mp3');
    snd.loop = true; snd.onerror = () => { snd = null; };
    const sndOn = () => { if (snd) { snd.currentTime = cur / FPS; snd.play().catch(() => {}); } };
    sndOn();
    const $ = id => document.getElementById(id);
    const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    const ui = () => {
      $('pp').textContent = paused ? '▶' : '⏸';
      $('mu').textContent = !snd || snd.muted || snd.volume === 0 || (!paused && snd.paused) ? '🔇' : '🔊';
      $('seek').value = cur; $('tm').textContent = mmss(cur / FPS) + ' / ' + mmss(M.dur);
    };
    const toggle = () => {
      if (!paused && snd && snd.paused) sndOn(); // first click: sound on, keep playing
      else if (paused) { base += performance.now() - pauseAt; paused = false; sndOn(); }
      else { pauseAt = performance.now(); paused = true; if (snd) snd.pause(); }
      ui();
    };
    const seek = f => {
      cur = Math.max(0, Math.min(frames - 1, f)); base = performance.now() - cur * 1000 / FPS;
      if (paused) pauseAt = performance.now();
      if (snd) snd.currentTime = cur / FPS;
      render(cur); ui();
    };
    const sound = () => { if (!snd) return; if (!paused && snd.paused) sndOn(); else snd.muted = !snd.muted; ui(); };
    const full = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    const capUi = () => { $('cc').style.opacity = $('csz').style.opacity = capsOn ? 1 : 0.4; };
    const capt = () => { if (!caps) return; capsOn = !capsOn; store('capsOn', capsOn ? '1' : '0'); capUi(); render(cur); };
    if (caps) {
      capUi();
      $('cs').oninput = e => { capSize = +e.target.value; store('capSize', capSize); if (!capsOn) capt(); else render(cur); };
    }
    $('pp').onclick = toggle; $('mu').onclick = sound; $('fs').onclick = full; if (caps) $('cc').onclick = capt;
    $('seek').oninput = e => seek(+e.target.value);
    $('vol').oninput = e => { if (snd) { snd.volume = +e.target.value; snd.muted = false; } ui(); };
    if (snd) snd.onplay = snd.onpause = ui;
    addEventListener('click', e => { if (!e.target.closest('#ov')) toggle(); });
    addEventListener('keydown', e => {
      const k = { Space: toggle, KeyM: sound, KeyF: full, KeyC: capt, ArrowLeft: () => seek(cur - 5 * FPS), ArrowRight: () => seek(cur + 5 * FPS) }[e.code];
      if (k) { e.preventDefault(); k(); }
    });
    let hideT = 0;
    // Captions move up while the controls show, so the bar never covers them.
    if (cc) cc.style.transition = 'transform .4s';
    const lift = on => { ov.style.opacity = on ? 1 : 0; if (cc) cc.style.transform = on ? `translateY(-${ov.offsetHeight - 20}px)` : ''; };
    const wake = () => { lift(true); clearTimeout(hideT); hideT = setTimeout(() => lift(false), 3000); };
    addEventListener('pointermove', wake); wake();
    const tick = now => {
      if (!paused) {
        const f = Math.floor((now - base) / 1000 * FPS) % frames;
        if (f !== cur) {
          // keep the sound on the frame clock (loop wrap and drift)
          if (snd && !snd.paused && (f < cur || Math.abs(snd.currentTime - f / FPS) > 0.2)) snd.currentTime = f / FPS;
          cur = f; render(f); ui();
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
})();
