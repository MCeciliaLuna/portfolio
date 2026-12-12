// Cursor guía (design system v1.0, animación 11): una curva punteada con punta de flecha va del
// mouse al botón principal de la sección que se está viendo. Sólo geometría: el componente la dibuja.

const GAP = 12; // distancia que la flecha deja libre alrededor del botón
const ARROW = 12; // largo de cada ala de la punta
const MAX_OPACITY = 0.8;
const MIN_OPACITY = 0.03;

/**
 * @param {{x: number, y: number}} pointer posición del mouse (px de la ventana)
 * @param {{left: number, top: number, width: number, height: number}} target rectángulo del botón
 * @param {number} viewportHeight alto de la ventana
 * @returns {null | {start: number[], control: number[], end: number[], arrow: number[][], opacity: number}}
 */
export const guideGeometry = (pointer, target, viewportHeight) => {
  const { width: w, height: h } = target;
  const cx = target.left + w / 2;
  const cy = target.top + h / 2;
  // Botón casi fuera de la ventana: no se guía hacia algo que no se ve
  if (cy < 24 || cy > viewportHeight - 24) {
    return null;
  }
  const x0 = pointer.x;
  const y0 = pointer.y;
  // El mouse ya está sobre el botón (o muy cerca): no hace falta guía
  if (Math.abs(x0 - cx) < w / 2 + GAP && Math.abs(y0 - cy) < h / 2 + GAP) {
    return null;
  }

  // La flecha termina un poco antes del botón, sobre la recta que lo une con el mouse
  const a = Math.atan2(cy - y0, cx - x0);
  const x1 = cx - Math.cos(a) * (w / 2 + GAP);
  const y1 = cy - Math.sin(a) * (h / 2 + GAP);

  // La curva se panza hacia arriba o abajo según qué tan por encima o por debajo del botón está el mouse
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2;
  const dist = Math.hypot(x1 - x0, y1 - y0);
  const off = Math.min(200, dist * 0.5);
  const t = Math.max(-1, Math.min(1, (y0 - y1) / 200));
  const qx = mx;
  const qy = my + off * t;

  // Se desvanece al acercarse: más lejos, más visible
  const opacity = Math.min(MAX_OPACITY, (dist - Math.max(w, h) / 2) / 500);
  if (opacity < MIN_OPACITY) {
    return null;
  }

  const ang = Math.atan2(y1 - qy, x1 - qx);
  return {
    start: [x0, y0],
    control: [qx, qy],
    end: [x1, y1],
    arrow: [
      [x1 - ARROW * Math.cos(ang - Math.PI / 6), y1 - ARROW * Math.sin(ang - Math.PI / 6)],
      [x1, y1],
      [x1 - ARROW * Math.cos(ang + Math.PI / 6), y1 - ARROW * Math.sin(ang + Math.PI / 6)],
    ],
    opacity,
  };
};
