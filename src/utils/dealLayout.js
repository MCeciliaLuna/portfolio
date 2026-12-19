// Reparto de cartas de Certificaciones: cada carta vuela desde abajo hasta su lugar en la grilla,
// curvada como una hoja, mientras la sección queda fija y el scroll avanza (design system v1.0,
// animación 9). Funciones puras: el componente sólo aplica el resultado al DOM.

export const DEAL_CONFIG = {
  columns: 4,
  aspect: 0.7075, // alto / ancho de cada carta (proporción de un certificado A4 apaisado)
  length: 3.2, // alto de la sección, en pantallas de alto
  curl: 100, // grados de curvatura de la hoja al salir
  headroom: 0.2, // espacio superior reservado al título, como fracción del alto
  footroom: 0.12,
  gutter: 120, // margen lateral del título: la grilla ocupa al menos su mismo ancho
  lead: 0, // pantallas que el reparto arranca antes de que la sección quede fija
  stepRatio: 0.32, // separación entre cartas, como fracción del vuelo de cada una
  tilt: 1, // escala del giro de la carta en vuelo
};

// Teléfono (tablero mobile): una columna, menos reserva arriba y abajo y un recorrido más largo.
// El reparto arranca mientras la sección sube y cada vuelo es más corto y menos girado,
// para que la primera carta se lea sin tener que bajar más de una pantalla.
export const DEAL_CONFIG_PHONE = {
  ...DEAL_CONFIG,
  columns: 1,
  length: 3,
  headroom: 0.16,
  footroom: 0.1,
  curl: 60,
  lead: 0.8,
  stepRatio: 0.9,
  tilt: 0.6,
};

/** Con menos de 640 px de ancho, la maqueta de teléfono. */
export const dealConfigFor = (W) => (W < 640 ? DEAL_CONFIG_PHONE : DEAL_CONFIG);

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);

/**
 * Progreso del reparto (0 a 1) según la posición de la sección.
 * `top` es el borde superior de la sección respecto de la pantalla; con `lead` > 0 el progreso
 * empieza cuando ese borde está a `lead` pantallas de arriba, antes de que la sección quede fija.
 */
export const dealProgress = (top, sectionHeight, H, lead = 0) =>
  clamp((lead * H - top) / Math.max(1, sectionHeight - H + lead * H));

const START = 0.04;

/** Tiempos del reparto: cuándo arranca, cuánto dura cada vuelo y cuándo aterriza la primera carta. */
export const dealTiming = (n, cfg = DEAL_CONFIG) => {
  const ratio = cfg.stepRatio ?? 0.32;
  const flight = n > 1 ? (0.8 - START) / (1 + (n - 1) * ratio) : 0.76;
  return { start: START, flight, step: flight * ratio, firstLanding: START + flight };
};

/**
 * Maqueta: columnas, tamaño de carta y celda de cada una.
 * Con menos de 640 px de ancho va una sola columna, alternando el lado de entrada.
 * Si las cartas no entran en el alto disponible, `overflow` es lo que falta y la grilla se desplaza.
 */
export const layoutDeal = (W, H, n, cfg = dealConfigFor(W), reduced = false) => {
  const phone = W < 640;
  const cols = phone ? 1 : Math.min(cfg.columns, n);
  const rows = Math.ceil(n / cols);
  const gap = phone ? 14 : Math.min(22, Math.max(12, W * 0.014));
  // El wireframe topa la grilla en 1100 px; en desktop se deja crecer hasta el ancho del título
  // (márgenes de `gutter`), así no queda chica en pantallas grandes. Nunca es más angosta que el tope.
  const capped = Math.min(W * 0.9, 1100);
  const availW = phone ? capped : Math.max(capped, W - 2 * (cfg.gutter ?? 0));
  const availH = H * (1 - cfg.headroom - cfg.footroom);
  const w = phone
    ? Math.min(availW, 520)
    : Math.min((availW - gap * (cols - 1)) / cols, (availH - gap * (rows - 1)) / rows / cfg.aspect);
  const h = w * cfg.aspect;
  const totalW = cols * w + (cols - 1) * gap;
  const totalH = rows * h + (rows - 1) * gap;
  const overflow = Math.max(0, totalH - availH);
  const top = H * cfg.headroom + Math.max(0, (availH - totalH) / 2) - H / 2;

  const side = Array.from({ length: n }, (_, i) =>
    cols === 1 ? (i % 2 ? 1 : -1) : i % cols < cols / 2 ? -1 : 1
  );
  const grid = Array.from({ length: n }, (_, i) => ({
    x: -totalW / 2 + (i % cols) * (w + gap) + w / 2,
    y: top + Math.floor(i / cols) * (h + gap) + h / 2,
  }));

  // Con movimiento reducido las cartas no vuelan: la sección sólo necesita el recorrido de la grilla
  const length = reduced ? 1 : cfg.length;
  return {
    w,
    h,
    cols,
    rows,
    gap,
    overflow,
    side,
    grid,
    sectionHeight: Math.round(length * H + overflow * 1.6),
    perspective: Math.max(900, W * 1.1),
  };
};

/**
 * Estado de cada carta para un progreso de scroll P (0 a 1).
 * Cada una sigue una curva cuadrática desde abajo (con un lado de entrada), con inclinación en 3D
 * que se va enderezando; `flat` indica que ya no hay curvatura y se usa la versión plana.
 */
export const dealFrame = ({ layout, W, H, P, reduced = false, cfg = DEAL_CONFIG }) => {
  const n = layout.grid.length;
  const { flight: FLIGHT, step: STEP } = dealTiming(n, cfg);
  const tilt = cfg.tilt ?? 1;
  const pt = clamp((P - (START + FLIGHT * 0.8)) / (0.95 - (START + FLIGHT * 0.8)));
  const pan = layout.overflow * smooth(pt);
  const { w, h } = layout;
  let landed = 0;

  const cards = layout.grid.map((cell, i) => {
    const g = { x: cell.x, y: cell.y - pan };
    const s = layout.side[i];
    const run = reduced ? 9 : (P - START - i * STEP) / FLIGHT;
    const t = clamp(run);
    const e = 1 - Math.pow(1 - t, 1.45);
    const u = 1 - e;
    const from = { x: g.x + s * W * 0.2, y: H / 2 + h * 0.75 + H * 0.08 };
    const via = { x: g.x + s * W * 0.03, y: g.y + H * 0.3 };
    const x = u * u * from.x + 2 * u * e * via.x + e * e * g.x;
    const y = u * u * from.y + 2 * u * e * via.y + e * e * g.y;
    const z = Math.sin(Math.PI * t) * 140;
    const v = Math.pow(1 - t, 1.5);
    const rx = 28 * tilt * v;
    const ry = -s * 62 * tilt * Math.pow(v, 1.3);
    const rz = -s * 58 * tilt * Math.pow(v, 1.2);

    const bend = reduced ? 0 : cfg.curl * Math.pow(1 - t, 1.2);
    const inner = bend / 4;
    const outer = (bend * 0.08) / 4;
    const face = Math.cos((ry * Math.PI) / 180) * Math.cos((rx * Math.PI) / 180);
    const edge = Math.min(0.32, bend / 320);
    landed += smooth(clamp((t - 0.6) / 0.4)) / n;

    return {
      transform: `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`,
      visible: t > 0,
      flat: bend < 0.25,
      vars: {
        "--r": (s < 0 ? inner : outer).toFixed(3),
        "--l": (s < 0 ? outer : inner).toFixed(3),
        "--sh": (0.35 * (1 - face * face)).toFixed(3),
        "--edge-r": s < 0 ? edge.toFixed(3) : "0",
        "--edge-l": s < 0 ? "0" : edge.toFixed(3),
        "--fill": (reduced ? 0 : smooth(clamp(t / 0.55)) * (1 - smooth(clamp((run - 0.95) / 0.4)))).toFixed(3),
      },
    };
  });

  return { pan, form: landed, cards, width: w, height: h };
};
