// Mancha de pintura que crece desde un punto hasta cubrir un recuadro (design system v1.0,
// animación 10). Es un núcleo redondo con diez «dedos» hechos de muchos círculos pegados;
// se calcula un campo de metabolas y se extrae su contorno con marching squares, así los
// bordes quedan lisos y se funden entre sí. El resultado sirve de clip-path SVG.

// [ángulo en grados, largo, radio de la punta], todo en unidades de E (tamaño de la mancha)
const FINGERS = [
  [-98, 0.98, 0.105], [-62, 0.7, 0.075], [-33, 0.97, 0.13], [-2, 0.86, 0.105], [38, 0.78, 0.14],
  [82, 0.62, 0.09], [112, 0.66, 0.08], [158, 0.88, 0.095], [198, 0.95, 0.12], [232, 0.72, 0.09],
];

// Gotas que saltan por delante del borde y después las absorbe la mancha: [ángulo, distancia, radio máx.]
const DROPS = [
  [0.52, 0.5, 16], [1.9, 0.62, 12], [3.1, 0.46, 20], [4.2, 0.7, 11], [5.0, 0.56, 15], [0.1, 0.8, 13], [2.6, 0.88, 10],
];

export const STAIN_DROPS = DROPS.length;

/**
 * @param {number} W ancho del recuadro a cubrir
 * @param {number} H alto del recuadro
 * @param {number} ox origen de la mancha (x)
 * @param {number} oy origen de la mancha (y)
 * @param {number} q avance de 0 a 1 (a 0,85 la pantalla ya queda cubierta)
 * @returns {{ d: string, drops: {cx: number, cy: number, r: number}[] }}
 */
export const computeStain = (W, H, ox, oy, q) => {
  const far = Math.max(Math.hypot(ox, oy), Math.hypot(W - ox, oy), Math.hypot(ox, H - oy), Math.hypot(W - ox, H - oy));
  // el núcleo (0,42 E) tiene que alcanzar el rincón más lejano
  const E = 64 + (far * 2.6 - 64) * Math.min(1, q / 0.85);

  const bx = [ox];
  const by = [oy];
  const br = [0.42 * E];
  const rot = 0.3 * q;
  FINGERS.forEach((g, i) => {
    const a = (g[0] / 180) * Math.PI + rot + 0.05 * Math.sin(q * 5 + i * 2.3);
    const len = g[1] * E * (1 + 0.07 * Math.sin(q * 9 + i * 1.9));
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    const rt = g[2] * E;
    // muchos círculos pegados: el dedo sale liso, con cuello fino y la punta en bulbo
    let t = 0.42;
    while (t < 1) {
      const u = Math.min(1, Math.max(0, (t - 0.55) / 0.45));
      const rk = rt * (0.58 + 0.42 * u * u * (3 - 2 * u));
      bx.push(ox + ux * len * t);
      by.push(oy + uy * len * t);
      br.push(rk);
      t += Math.max(0.012, (rk * 0.4) / len);
    }
    bx.push(ox + ux * len);
    by.push(oy + uy * len);
    br.push(rt);
  });

  const K = 1.9;
  const ISO = Math.pow(1 - 1 / (K * K), 3);
  const nb = br.length;
  const R2 = br.map((r) => r * r * K * K);

  // grilla acotada a la mancha (y al recuadro más un margen)
  const cell = Math.max(4, Math.min(16, Math.round(E / 60)));
  const pad = cell * 3;
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (let k = 0; k < nb; k++) {
    const m = br[k] * K;
    x0 = Math.min(x0, bx[k] - m);
    x1 = Math.max(x1, bx[k] + m);
    y0 = Math.min(y0, by[k] - m);
    y1 = Math.max(y1, by[k] + m);
  }
  x0 = Math.max(x0, -pad);
  y0 = Math.max(y0, -pad);
  x1 = Math.min(x1, W + pad);
  y1 = Math.min(y1, H + pad);
  const gx0 = Math.floor(x0 / cell) * cell - cell;
  const gy0 = Math.floor(y0 / cell) * cell - cell;
  const nx = Math.ceil((x1 - gx0) / cell) + 2;
  const ny = Math.ceil((y1 - gy0) / cell) + 2;

  // campo: suma de círculos con caída suave; el borde de la grilla queda en 0 y cierra el contorno
  const F = new Float32Array(nx * ny);
  for (let k = 0; k < nb; k++) {
    const m = br[k] * K;
    const i0 = Math.max(1, Math.floor((bx[k] - m - gx0) / cell));
    const i1 = Math.min(nx - 2, Math.ceil((bx[k] + m - gx0) / cell));
    const j0 = Math.max(1, Math.floor((by[k] - m - gy0) / cell));
    const j1 = Math.min(ny - 2, Math.ceil((by[k] + m - gy0) / cell));
    for (let j = j0; j <= j1; j++) {
      const dy = gy0 + j * cell - by[k];
      for (let i = i0; i <= i1; i++) {
        const dx = gx0 + i * cell - bx[k];
        const t = 1 - (dx * dx + dy * dy) / R2[k];
        if (t > 0) {
          F[j * nx + i] += t * t * t;
        }
      }
    }
  }

  // marching squares: cada arista cortada une dos segmentos
  const NH = nx * ny;
  const n1 = new Int32Array(2 * NH).fill(-1);
  const n2 = new Int32Array(2 * NH).fill(-1);
  const link = (a, b) => {
    if (n1[a] < 0) { n1[a] = b; } else { n2[a] = b; }
    if (n1[b] < 0) { n1[b] = a; } else { n2[b] = a; }
  };
  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const tl = F[j * nx + i] >= ISO ? 8 : 0;
      const tr = F[j * nx + i + 1] >= ISO ? 4 : 0;
      const brc = F[(j + 1) * nx + i + 1] >= ISO ? 2 : 0;
      const bl = F[(j + 1) * nx + i] >= ISO ? 1 : 0;
      const c = tl + tr + brc + bl;
      if (c === 0 || c === 15) {
        continue;
      }
      const T = j * nx + i;
      const B = (j + 1) * nx + i;
      const L = NH + j * nx + i;
      const R = NH + j * nx + i + 1;
      switch (c) {
        case 1: case 14: link(L, B); break;
        case 2: case 13: link(B, R); break;
        case 3: case 12: link(L, R); break;
        case 4: case 11: link(T, R); break;
        case 5: link(T, R); link(L, B); break;
        case 6: case 9: link(T, B); break;
        case 7: case 8: link(L, T); break;
        case 10: link(L, T); link(B, R); break;
        default: break;
      }
    }
  }

  // punto de cada arista, interpolado donde el campo cruza el umbral
  const point = (e) => {
    if (e < NH) {
      const j = Math.floor(e / nx);
      const i = e - j * nx;
      const t = (ISO - F[e]) / (F[e + 1] - F[e]);
      return [gx0 + (i + t) * cell, gy0 + j * cell];
    }
    const e2 = e - NH;
    const j = Math.floor(e2 / nx);
    const i = e2 - j * nx;
    const t = (ISO - F[e2]) / (F[e2 + nx] - F[e2]);
    return [gx0 + i * cell, gy0 + (j + t) * cell];
  };

  // se recorren los contornos cerrados y se escriben como curvas cuadráticas por los puntos medios
  const seen = new Uint8Array(2 * NH);
  let d = "";
  for (let s = 0; s < 2 * NH; s++) {
    if (n1[s] < 0 || seen[s]) {
      continue;
    }
    const ps = [];
    let prev = -1;
    let cur = s;
    do {
      seen[cur] = 1;
      ps.push(point(cur));
      const next = n1[cur] === prev ? n2[cur] : n1[cur];
      prev = cur;
      cur = next;
    } while (cur !== s && cur >= 0 && !seen[cur]);
    const n = ps.length;
    if (n < 3) {
      continue;
    }
    d += `M${((ps[0][0] + ps[1][0]) / 2).toFixed(1)} ${((ps[0][1] + ps[1][1]) / 2).toFixed(1)}`;
    for (let i = 1; i <= n; i++) {
      const p = ps[i % n];
      const p2 = ps[(i + 1) % n];
      d += `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${((p[0] + p2[0]) / 2).toFixed(1)} ${((p[1] + p2[1]) / 2).toFixed(1)}`;
    }
    d += "Z";
  }

  const rMain = 0.55 * E;
  const drops = DROPS.map((c, k) => {
    const D = Math.min(W, H) * c[1] + 80 * k;
    const r = rMain / D;
    const rr = r > 0.62 && r < 1.0 ? c[2] * Math.sin((Math.PI * (r - 0.62)) / 0.38) : 0;
    return { cx: ox + Math.cos(c[0]) * D, cy: oy + Math.sin(c[0]) * D, r: rr };
  });

  return { d: d || "M0 0", drops };
};
