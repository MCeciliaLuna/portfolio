import { describe, it, expect } from "vitest";
import { STAIN_DROPS, computeStain } from "../stain";

const W = 1440;
const H = 900;
const OX = 1000;
const OY = 450;

// Caja que ocupan todos los puntos del contorno (los números del atributo d)
const caja = (d) => {
  const nums = d.match(/-?\d+(?:\.\d+)?/g).map(Number);
  const xs = nums.filter((_, i) => i % 2 === 0);
  const ys = nums.filter((_, i) => i % 2 === 1);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
};

describe("computeStain", () => {
  it("devuelve un contorno cerrado hecho de curvas, y una gota por cada una de las 7", () => {
    const { d, drops } = computeStain(W, H, OX, OY, 0.3);

    expect(d.startsWith("M")).toBe(true);
    expect(d).toContain("Q");
    expect(d.endsWith("Z")).toBe(true);
    expect(drops).toHaveLength(STAIN_DROPS);
    expect(STAIN_DROPS).toBe(7);
  });

  it("es determinista: mismos datos, misma mancha", () => {
    expect(computeStain(W, H, OX, OY, 0.4)).toEqual(computeStain(W, H, OX, OY, 0.4));
  });

  it("arranca chica y centrada en el origen", () => {
    const { d } = computeStain(W, H, OX, OY, 0);
    const b = caja(d);

    expect(b.x0).toBeLessThan(OX);
    expect(b.x1).toBeGreaterThan(OX);
    expect(b.y0).toBeLessThan(OY);
    expect(b.y1).toBeGreaterThan(OY);
    expect(b.x1 - b.x0).toBeLessThan(400);
  });

  it("crece con el avance", () => {
    const ancho = (q) => {
      const b = caja(computeStain(W, H, OX, OY, q).d);
      return b.x1 - b.x0;
    };

    expect(ancho(0.2)).toBeGreaterThan(ancho(0));
    expect(ancho(0.5)).toBeGreaterThan(ancho(0.2));
  });

  it("al final cubre todo el recuadro, también las esquinas más lejanas", () => {
    const { d } = computeStain(W, H, OX, OY, 1);
    const b = caja(d);

    expect(d).not.toBe("M0 0");
    expect(b.x0).toBeLessThanOrEqual(0);
    expect(b.y0).toBeLessThanOrEqual(0);
    expect(b.x1).toBeGreaterThanOrEqual(W);
    expect(b.y1).toBeGreaterThanOrEqual(H);
  });

  it("las gotas aparecen por delante del borde y no pasan de su radio máximo", () => {
    const radios = [];
    for (let q = 0; q <= 1.0001; q += 0.05) {
      computeStain(W, H, OX, OY, q).drops.forEach((g) => radios.push(g.r));
    }

    expect(Math.max(...radios)).toBeGreaterThan(0);
    expect(Math.max(...radios)).toBeLessThanOrEqual(20);
    expect(Math.min(...radios)).toBeGreaterThanOrEqual(0);
  });

  it("al principio las gotas no se ven (radio 0)", () => {
    expect(computeStain(W, H, OX, OY, 0).drops.every((g) => g.r === 0)).toBe(true);
  });

  it("funciona en un recuadro chico (mobile) con el origen en el centro", () => {
    const { d } = computeStain(390, 844, 195, 300, 0.6);

    expect(d.startsWith("M")).toBe(true);
    expect(d.length).toBeGreaterThan(50);
  });
});
