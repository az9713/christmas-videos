// 010 Falling Through Flakes - glow-shader, palette silver, loop 15 s.
// Five depth layers of six-fold snow crystals (signed-distance skeleton, angle folded into one
// sector). Layer l has depth d = fract(phase + l/5): one full fly-through per loop, so every layer
// zooms by a whole tile period and wraps while it is transparent (fade near d = 0 and d = 1).
// Tile size grows as exp(d): far = small points, near = large. Blur grows with distance from the
// focus plane d = 0.5, so the middle layer is sharp (depth-of-field look).
// Each layer holds two tile grids (different scale) for density. Crystals turn by a sixth of a turn
// per loop (or two sixths): the shape repeats every 60 degrees, so the loop is seamless.
// The camera drifts sideways once per loop (parallax: far layers move less).
// The red spark colour is on exactly one crystal: cell (0,0) of layer 0, grid 0. It is sharp at
// mid-loop, when the camera offset is zero, so it crosses the centre of the frame then.
piece({
  poster: 7.5,
  frag: `
#define TAU 6.2831853
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float seg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}

// Signed distance to a six-fold crystal with arm length 1.
float flake(vec2 p, float rot, float sh) {
  float r = length(p);
  float a = atan(p.y, p.x) + rot;
  a = mod(a + 0.5235988, 1.0471976) - 0.5235988;     // fold into one 60 degree sector
  a = abs(a);                                          // mirror: 30 degree sector
  vec2 q = r * vec2(cos(a), sin(a));
  float k = 0.8 + 0.4 * sh;                            // branch length variation per crystal
  vec2 dir = vec2(0.5, 0.866);                         // branches leave at 60 degrees
  float d = seg(q, vec2(0.0), vec2(1.0, 0.0));
  d = min(d, seg(q, vec2(0.34, 0.0), vec2(0.34, 0.0) + dir * 0.24 * k));
  d = min(d, seg(q, vec2(0.56, 0.0), vec2(0.56, 0.0) + dir * 0.22 * k));
  d = min(d, seg(q, vec2(0.78, 0.0), vec2(0.78, 0.0) + dir * 0.16 * k));
  float w = 0.06;
  d -= w;
  return min(d, r - 0.15);                             // small solid core
}

vec3 flakeLayer(vec2 uv, float l, float d, vec2 cam) {
  vec3 acc = vec3(0.0);
  float T = 0.16 * exp(2.4849 * d);                    // tile size: 0.16 .. 1.9
  float dof = abs(d - 0.5) * 2.0;                      // 0 at the focus plane
  float bs = 0.0016 + 0.02 * dof * dof;                // blur in screen units
  float fade = smoothstep(0.0, 0.18, d) * (1.0 - smoothstep(0.78, 1.0, d));
  vec3 base = mix(u_pal[2] * 0.75, mix(u_pal[3], u_pal[1], 0.45), smoothstep(0.15, 0.5, d));
  base = mix(base, u_pal[2] * 1.1, smoothstep(0.55, 1.0, d) * 0.7);
  float amp = fade * mix(1.0, 0.45, smoothstep(0.5, 1.0, d));
  float pres = mix(0.6, 0.3, smoothstep(0.2, 0.95, d));   // fewer, larger crystals near the camera
  vec2 shift = cam * mix(0.5, 1.2, d);                 // parallax
  for (int g = 0; g < 2; g++) {
    float fg = float(g);
    float Tg = T / (1.0 + 0.43 * fg);
    vec2 q = (uv - shift) / Tg + 0.5 + vec2(1.7, 2.3) * l + vec2(5.3, 8.1) * fg;
    vec2 cell = floor(q), f = fract(q) - 0.5;
    float h = hash2(cell + l * 31.7 + fg * 57.3);
    bool red = (l < 0.5 && g == 0 && abs(cell.x) + abs(cell.y) < 0.5);
    if (h < pres * (1.0 - 0.3 * fg) || red) {
      vec2 o = (vec2(hash(h * 17.0 + 1.0), hash(h * 29.0 + 2.0)) - 0.5) * 0.16;
      float R = 0.26 + 0.07 * hash(h * 41.0);
      float sh = hash(h * 53.0);
      float sgn = hash(h * 61.0) < 0.5 ? -1.0 : 1.0;
      float kk = 1.0 + floor(hash(h * 67.0) * 2.0);
      if (red) { o = vec2(0.0); R = 0.31; sh = 0.5; sgn = 1.0; kk = 1.0; }
      float rot = h * TAU + sgn * kk * 1.0471976 * u_phase;   // sixths of a turn: seamless
      float bR = (bs / Tg) / R;
      float dd = flake((f - o) / R, rot, sh);
      vec2 af = abs(f);
      float win = 1.0 - smoothstep(0.36, 0.5, max(af.x, af.y));   // keep blur and halo inside the tile
      float cov = (1.0 - smoothstep(-bR, bR, dd)) * win;
      float halo = exp(-max(dd, 0.0) / (0.25 + 1.5 * bR)) * win;
      vec3 c = red ? u_pal[5] * 1.25 : base * (0.85 + 0.3 * h);
      float sharp = 1.0 - 0.45 * dof;
      acc += c * (cov * 0.95 + halo * 0.14) * sharp;
    }
  }
  return acc * amp;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  float ph = u_phase;
  vec2 cam = vec2(0.22 * sin(TAU * ph), 0.04 * sin(TAU * ph * 2.0));

  // ground: ink black with a cool lift in the middle
  vec3 col = u_pal[0] * 0.8 + u_pal[4] * 0.55 * exp(-dot(uv, uv) * 2.2);
  col *= 1.0 - 0.3 * dot(uv * vec2(0.7, 1.0), uv);

  vec3 L = vec3(0.0);
  for (int i = 0; i < 5; i++) {
    float l = float(i);
    float d = fract(ph + l / 5.0);
    L += flakeLayer(uv, l, d, cam);
  }
  col += vec3(1.0) - exp(-L * 0.95);
  gl_FragColor = vec4(min(col, vec3(1.0)), 1.0);
}
`
});
