import { describe, it, expect } from "vitest";
import { guideGeometry } from "../guideLine";

const boton = { left: 1000, top: 400, width: 300, height: 56 }; // centro en (1150, 428)
const H = 900;

describe("guideGeometry", () => {
  it("con el mouse lejos del botón devuelve una curva que termina cerca de él", () => {
    const geo = guideGeometry({ x: 100, y: 700 }, boton, H);

    expect(geo).not.toBeNull();
    expect(geo.start).toEqual([100, 700]);
    // la flecha frena a 12 px del borde: nunca llega a entrar en el botón
    const [x1, y1] = geo.end;
    const dentro = x1 > boton.left && x1 < boton.left + boton.width && y1 > boton.top && y1 < boton.top + boton.height;
    expect(dentro).toBe(false);
    expect(Math.hypot(x1 - 1150, y1 - 428)).toBeGreaterThan(28);
  });

  it("la punta de la flecha es el extremo de la curva y las alas salen hacia atrás", () => {
    const geo = guideGeometry({ x: 100, y: 700 }, boton, H);

    expect(geo.arrow).toHaveLength(3);
    expect(geo.arrow[1]).toEqual(geo.end);
    geo.arrow.forEach(([x, y]) => expect(Number.isFinite(x + y)).toBe(true));
    const ala = Math.hypot(geo.arrow[0][0] - geo.end[0], geo.arrow[0][1] - geo.end[1]);
    expect(ala).toBeCloseTo(12, 5);
  });

  it("no guía si el mouse ya está sobre el botón o a menos de 12 px", () => {
    expect(guideGeometry({ x: 1150, y: 428 }, boton, H)).toBeNull();
    expect(guideGeometry({ x: 1000 - 11, y: 428 }, boton, H)).toBeNull();
  });

  it("no guía hacia un botón que casi no se ve en pantalla", () => {
    expect(guideGeometry({ x: 100, y: 500 }, { ...boton, top: -40 }, H)).toBeNull();
    expect(guideGeometry({ x: 100, y: 500 }, { ...boton, top: H }, H)).toBeNull();
  });

  it("se desvanece al acercarse y no pasa de 0,8 de opacidad", () => {
    const lejos = guideGeometry({ x: 0, y: 899 }, boton, H);
    const cerca = guideGeometry({ x: 1000 - 80, y: 428 }, boton, H);

    expect(lejos.opacity).toBe(0.8);
    expect(cerca === null || cerca.opacity < lejos.opacity).toBe(true);
  });

  it("si está tan cerca que la opacidad queda por debajo de 0,03 no dibuja nada", () => {
    expect(guideGeometry({ x: 1000 - 13, y: 428 }, boton, H)).toBeNull();
  });

  it("la curva se panza según el mouse esté por debajo o por encima del botón", () => {
    const abajo = guideGeometry({ x: 200, y: 800 }, boton, H);
    const arriba = guideGeometry({ x: 200, y: 60 }, boton, H);
    const recta = (geo) => (geo.start[1] + geo.end[1]) / 2;

    expect(abajo.control[1]).toBeGreaterThan(recta(abajo)); // control más abajo que el punto medio
    expect(arriba.control[1]).toBeLessThan(recta(arriba));
  });
});
