// 040 Bokeh Tree — glow-shader, palette frost, loop 12 s.
// 70 light discs on a cone spiral (7 windings) read as a tree. The spiral turns once per loop
// (angle + TAU * u_phase); z (toward the viewer) makes near discs larger and brighter.
// Focus pull: f = 0.5 - 0.5 cos(TAU * u_phase), one cycle per loop: sharp points at the
// loop point, wide translucent discs with a brighter rim at mid-loop.
// Dust: a hashed grid scrolls rows whole cells per loop and the cell id wraps mod rows.
// Light adds up, then a soft tone curve (1 - exp(-x)) keeps the hues and avoids hard clipping.
// WebGL1 / GLSL ES 1.00: loop bounds must be constants; write gl_FragColor.
piece({
  poster: 4,
  frag: `
#define TAU 6.2831853
#define N 70
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;     // y up, height -0.5..0.5
  float ph = u_phase;
  float focus = 0.5 - 0.5 * cos(TAU * ph);                // 0 sharp .. 1 wide bokeh

  // ground: night, a little lifted toward the floor, darker corners
  vec3 col = mix(u_pal[0] * 1.25, u_pal[0] * 0.55, smoothstep(-0.5, 0.5, uv.y));
  col *= 1.0 - 0.35 * dot(uv * vec2(0.8, 1.0), uv);

  // pale floor glow under the tree
  vec2 fl = (uv - vec2(0.0, -0.36)) / vec2(0.36, 0.045);
  col += mix(u_pal[2], u_pal[3], 0.5) * 0.35 * exp(-dot(fl, fl));

  // tree discs
  vec3 light = vec3(0.0);
  for (int i = 0; i < N; i++) {
    float fi = float(i), s = (fi + 0.5) / float(N);         // 0 bottom .. 1 top
    float a = s * 7.0 * TAU + TAU * ph + hash(fi) * 0.4;
    float rad = 0.27 * (1.0 - s) + 0.015;
    float z = cos(a);                                       // -1 back .. 1 front
    vec2 p = vec2(rad * sin(a) * (1.0 + 0.08 * z), -0.31 + 0.66 * s + 0.03 * rad * z);
    float depth = 0.5 + 0.5 * z;
    float r = mix(0.006, 0.042, focus) * (0.65 + 0.7 * depth) * (0.8 + 0.4 * hash(fi + 9.0));
    float h = hash(fi + 3.0);
    vec3 c = h < 0.34 ? u_pal[2] : h < 0.62 ? u_pal[3] : h < 0.88 ? u_pal[4] : u_pal[5];
    float d = length(uv - p);
    float soft = mix(0.0025, r * 0.22, focus);
    float disc = 1.0 - smoothstep(r - soft, r + soft, d);
    float rim = smoothstep(r * 0.55, r, d) * disc;
    float body = disc * mix(1.4, 0.28 + 0.5 * rim, focus);  // sharp: bright point; wide: thin fill + rim
    float halo = exp(-d / (r * 1.6 + 0.004)) * mix(0.45, 0.12, focus);
    light += c * (body + halo) * mix(0.35, 1.0, depth);
  }

  // top disc: larger, white, breathing twice per loop
  float dt = length(uv - vec2(0.0, 0.375));
  float rt = mix(0.016, 0.05, focus) * (1.0 + 0.08 * sin(TAU * ph * 2.0));
  light += u_pal[5] * ((1.0 - smoothstep(rt * 0.8, rt * 1.1, dt)) * 1.2 + exp(-dt / 0.05) * 0.5);

  // sparkle dust: three layers, each scrolls down a whole number of cells per loop
  for (int l = 0; l < 3; l++) {
    float fl2 = float(l), cell = 0.05 + 0.025 * fl2;
    float rows = floor(1.0 / cell + 0.5);                   // whole cells, about one screen
    vec2 q = uv / cell + vec2(fl2 * 17.0, ph * rows);       // scroll rows cells per loop
    vec2 id = floor(q), g = fract(q) - 0.5;
    id.y = mod(id.y, rows);                                 // wrap the id too, or new cells bring new dust
    float hn = hash(id.x * 31.0 + id.y * 7.0 + fl2 * 101.0);
    vec2 o = vec2(hash(hn * 13.0) - 0.5, hash(hn * 29.0) - 0.5) * 0.7;
    o.x += 0.12 * sin(TAU * (ph * 2.0 + hn));
    float tw = 0.5 + 0.5 * sin(TAU * (ph * 3.0 + hn));
    float nx = uv.x / 0.42;                                 // not pow(): undefined for x < 0
    float near = exp(-nx * nx) * smoothstep(-0.45, -0.3, uv.y);
    float sp = exp(-length(g - o) * cell * 420.0 / (1.0 + fl2)) * step(0.55, hn) * tw * near;
    light += mix(u_pal[3], u_pal[5], 0.6) * sp * (0.9 - 0.25 * fl2);
  }

  col += vec3(1.0) - exp(-light * 1.1);
  gl_FragColor = vec4(min(col, vec3(1.0)), 1.0);
}
`
});
