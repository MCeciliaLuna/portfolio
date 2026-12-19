import { describe, it, expect } from "vitest";
import { wordsProgress } from "../useScrollFrame";

// Valores sintéticos: pantalla de 1000 px y párrafo de 200 px
const VH = 1000;
const ALTO = 200;

describe("wordsProgress (párrafo que se lee con el scroll)", () => {
  it("vale 0 mientras el párrafo está debajo del 90 % de la pantalla", () => {
    expect(wordsProgress(VH, ALTO, VH)).toBe(0);
    expect(wordsProgress(VH * 0.9, ALTO, VH)).toBe(0);
  });

  it("llega a 1 cuando el borde inferior del párrafo alcanza el 70 % de la pantalla", () => {
    expect(wordsProgress(VH * 0.7 - ALTO, ALTO, VH)).toBe(1);
  });

  it("queda completo con el párrafo más arriba", () => {
    expect(wordsProgress(0, ALTO, VH)).toBe(1);
  });

  it("avanza en el medio", () => {
    const medio = wordsProgress(VH * 0.8 - ALTO / 2, ALTO, VH);
    expect(medio).toBeGreaterThan(0);
    expect(medio).toBeLessThan(1);
  });
});
