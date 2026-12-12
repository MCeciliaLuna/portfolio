import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const simularMovimientoReducido = (reducido) => {
  vi.stubGlobal("matchMedia", (query) => ({
    matches: reducido && query.includes("prefers-reduced-motion"),
    media: query,
  }));
};

describe("loaderState", () => {
  beforeEach(() => {
    vi.resetModules(); // el estado "ya se mostró" vive en el módulo
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("se muestra en la primera carga y no después de haberse reproducido", async () => {
    simularMovimientoReducido(false);
    const { shouldPlayLoader, markLoaderPlayed } = await import("../loaderState");

    expect(shouldPlayLoader()).toBe(true);
    expect(shouldPlayLoader()).toBe(true); // leer no consume el turno (StrictMode lo llama dos veces)
    markLoaderPlayed();
    expect(shouldPlayLoader()).toBe(false);
  });

  it("no se muestra con movimiento reducido", async () => {
    simularMovimientoReducido(true);
    const { shouldPlayLoader } = await import("../loaderState");

    expect(shouldPlayLoader()).toBe(false);
  });
});
