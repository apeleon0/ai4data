// Fondos de la sesión 03. Cada forma dice algo de la clase; se registran sobre el
// campo de partículas (particles.js) con Particles.define(nombre, (u, t) => [x, y]).
// u.i índice, u.n total, u.r(k) uniforme estable, u.g(k) gaussiana estable, t segundos.
(() => {
  const { W, H } = Particles, TAU = Math.PI * 2;
  const def = Particles.define;
  const frac = (x) => x - Math.floor(x);

  // Nudo toroidal (3, 5) girando en 3D: el prompt como objeto que se arma con capas.
  def('knot', (u, t) => {
    const s = u.r(1) * TAU, p = 3, q = 5;
    const r = 200 + 90 * Math.cos(q * s);
    let x = r * Math.cos(p * s), y = r * Math.sin(p * s), z = 90 * Math.sin(q * s);
    x += u.g(2) * 6; y += u.g(3) * 6; z += u.g(4) * 6;
    const a = t * 0.18, b = 0.5 + Math.sin(t * 0.07) * 0.25;
    const x1 = x * Math.cos(a) + z * Math.sin(a), z1 = -x * Math.sin(a) + z * Math.cos(a);
    const y1 = y * Math.cos(b) - z1 * Math.sin(b), z2 = y * Math.sin(b) + z1 * Math.cos(b);
    const k = 900 / (900 + z2);
    return [W * 0.5 + x1 * k * 1.25, H * 0.52 + y1 * k * 1.25];
  });

  // Cuatro hojas apiladas (v0 → v3): cada versión agrega renglones.
  def('pages', (u, t) => {
    const v = u.i % 4, pw = 340, ph = 440;
    const x0 = W * 0.5 - 420 + v * 190, y0 = H * 0.5 - 250 + v * 18 + Math.sin(t * 0.5 + v) * 6;
    const lines = 5 + v * 4, edge = u.r(1) < 0.35;
    if (edge) {                                   // contorno de la hoja
      const s = u.r(2) * 2 * (pw + ph);
      if (s < pw) return [x0 + s, y0];
      if (s < pw + ph) return [x0 + pw, y0 + s - pw];
      if (s < 2 * pw + ph) return [x0 + pw - (s - pw - ph), y0 + ph];
      return [x0, y0 + ph - (s - 2 * pw - ph)];
    }
    const l = Math.floor(u.r(3) * lines), len = 0.45 + 0.5 * frac(Math.sin(l * 7.3 + v) * 99);
    const grow = Math.min(1, frac(t * 0.08 + v * 0.25) * 1.6);   // los renglones se escriben solos
    return [x0 + 30 + u.r(4) * (pw - 60) * len * grow, y0 + 36 + l * ((ph - 72) / lines) + u.g(5) * 1.2];
  });

  // Prefijo en caché: a la izquierda, bloque quieto y ordenado; a la derecha, la pregunta nueva llega.
  def('cache', (u, t) => {
    if (u.r(1) < 0.72) {
      const cols = 46, k = Math.floor(u.r(2) * cols * 22);
      return [W * 0.1 + (k % cols) * 18, H * 0.3 + Math.floor(k / cols) * 20];
    }
    const s = frac(u.r(3) + t * 0.12);
    return [W * 0.95 - s * W * 0.12 + u.g(4) * 3, H * 0.3 + u.r(5) * 22 * 20 + Math.sin(t * 2 + u.r(6) * TAU) * 4];
  });

  // Doble hélice: dos definiciones entrelazadas para la misma palabra.
  def('helix', (u, t) => {
    const s = u.r(1), strand = u.i % 2, rung = u.r(2) < 0.12;
    const x = W * 0.06 + s * W * 0.88, ph = s * TAU * 3.2 + t * 0.6;
    const a = Math.sin(ph + strand * Math.PI) * 170;
    if (rung) {                                   // peldaños entre las dos hebras
      const k = Math.round(s * 40) / 40, p2 = k * TAU * 3.2 + t * 0.6, m = u.r(3) * 2 - 1;
      return [W * 0.06 + k * W * 0.88, H * 0.52 + Math.sin(p2) * 170 * m];
    }
    return [x + u.g(3) * 3, H * 0.52 + a + u.g(4) * 4];
  });

  // Bifurcación: un solo flujo (la pregunta) que se parte en dos (dos números).
  def('fork', (u, t) => {
    const s = frac(u.r(1) + t * 0.06), side = u.i % 2 ? 1 : -1, jit = u.g(2) * (6 + s * 10);
    const x = W * 0.04 + s * W * 0.92;
    const split = Math.max(0, (s - 0.42) / 0.58);
    const y = H * 0.52 + side * Math.pow(split, 1.4) * 300 + Math.sin(s * 20 - t * 2) * 6 * (1 - split);
    return [x, y + jit];
  });

  // Ondas de dos fuentes que se interfieren: dos definiciones que nadie ve chocar.
  def('ripples', (u, t) => {
    const src = u.i % 2, cx = W * (src ? 0.64 : 0.36), R = 620;
    const r = (frac(u.r(1) + t * 0.05)) * R, a = u.r(2) * TAU;
    return [cx + Math.cos(a) * r, H * 0.5 + Math.sin(a) * r * 0.92];
  });

  // Signo de pregunta: el modelo que pregunta en lugar de escoger. Late despacio.
  const qPts = (() => {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), cx = W * 0.78, cy = H * 0.5;
    g.fillStyle = '#fff'; g.font = '300 760px "Helvetica Neue", Helvetica, Arial, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', cx, cy);
    const d = g.getImageData(0, 0, W, H).data, pts = [];
    for (let y = 0; y < H; y += 6) for (let x = 0; x < W; x += 6) if (d[(y * W + x) * 4 + 3] > 128) pts.push([x, y]);
    return pts.length ? pts : [[cx, cy]];
  })();
  def('ask', (u, t) => {
    const [x, y] = qPts[Math.floor(u.r(1) * qPts.length)], b = 1 + Math.sin(t * 1.1) * 0.03;
    return [W * 0.78 + (x - W * 0.78) * b + u.g(2) * 1.5, H * 0.5 + (y - H * 0.5) * b + u.g(3) * 1.5];
  });

  // Lluvia de columnas: los labs, consultas cayendo.
  def('rain', (u, t) => {
    const cols = 64, c = u.i % cols, sp = 0.05 + 0.08 * frac(Math.sin(c * 12.9) * 43758);
    const y = frac(u.r(1) + t * sp + c * 0.37) * (H + 200) - 100;
    return [W * 0.03 + c * (W * 0.94 / (cols - 1)), y];
  });

  // Galaxia en espiral girando: la pausa.
  def('galaxy', (u, t) => {
    const arm = u.i % 3, d = Math.pow(u.r(1), 0.7), r = 30 + d * 560;
    const a = arm * TAU / 3 + d * 5.2 + t * (0.12 / (0.3 + d)) + u.g(2) * 0.18 * (1 - d * 0.5);
    return [W * 0.5 + Math.cos(a) * r * 1.25, H * 0.5 + Math.sin(a) * r * 0.6];
  });

  // Barras hechas de partículas: la exactitud de v0 a v3 (56, 67, 67, 100), creciendo.
  def('bars', (u, t) => {
    const vals = [0.56, 0.67, 0.67, 1], b = u.i % 4, bw = 210, gap = 110;
    const x0 = W * 0.5 - (4 * bw + 3 * gap) / 2 + b * (bw + gap), base = H * 0.8, top = H * 0.8 - 640;
    const c = frac(t * 0.04), grow = Math.min(1, Math.max(0, c * 4 - b * 0.35));   // crecen una tras otra y se quedan arriba
    const h = (base - top) * vals[b] * (0.04 + 0.96 * (1 - Math.pow(1 - grow, 3)));
    return [x0 + u.r(1) * bw, base - u.r(2) * Math.max(4, h)];
  });

  // Rejilla que se ordena en plantillas: few-shot, todas las consultas con la misma forma.
  def('mold', (u, t) => {
    const k = u.i % 4, cols = 24, rows = 12, j = Math.floor(u.r(1) * cols * rows);
    const ox = W * 0.12 + (k % 2) * W * 0.42, oy = H * 0.16 + Math.floor(k / 2) * H * 0.38;
    const order = 0.5 + 0.5 * Math.sin(t * 0.35);           // se desordena y se vuelve a ordenar
    const gx = ox + (j % cols) * 26, gy = oy + Math.floor(j / cols) * 22;
    return [gx + u.g(2) * 60 * (1 - order), gy + u.g(3) * 60 * (1 - order)];
  });
})();
