import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, act } from "@testing-library/react";
import { useScrollReveal } from "../useScrollReveal";

// IntersectionObserver controlable: guarda qué elementos se observan y permite
// simular que uno entra en pantalla.
let observadores = [];

class IntersectionObserverFalso {
  constructor(callback) {
    this.callback = callback;
    this.elementos = new Set();
    observadores.push(this);
  }
  observe(el) {
    this.elementos.add(el);
  }
  unobserve(el) {
    this.elementos.delete(el);
  }
  disconnect() {
    this.elementos.clear();
  }
  takeRecords() {
    return [];
  }
}

const simularMovimientoReducido = (reducido) => {
  vi.stubGlobal("matchMedia", (query) => ({
    matches: reducido && query.includes("prefers-reduced-motion"),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
};

const Pagina = ({ extra = false }) => {
  useScrollReveal();
  return (
    <main>
      <p data-reveal="up" data-delay="80">Bloque</p>
      {extra && <p data-reveal="up">Bloque tardío</p>}
    </main>
  );
};

describe("useScrollReveal", () => {
  beforeEach(() => {
    observadores = [];
    vi.stubGlobal("IntersectionObserver", IntersectionObserverFalso);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("deja el bloque 24 px abajo, con su retardo, hasta que entra en pantalla", () => {
    simularMovimientoReducido(false);
    const { getByText } = render(<Pagina />);
    const bloque = getByText("Bloque");

    expect(bloque.style.transform).toBe("translateY(24px)");
    expect(bloque.style.transitionDelay).toBe("80ms");
    expect(bloque).not.toHaveClass("revealed");

    act(() => {
      observadores[0].callback([{ target: bloque, isIntersecting: true }]);
    });

    expect(bloque).toHaveClass("revealed");
    expect(observadores[0].elementos.has(bloque)).toBe(false);
  });

  it("también observa los bloques que se montan después (secciones lazy)", async () => {
    simularMovimientoReducido(false);
    const { getByText, rerender } = render(<Pagina />);

    rerender(<Pagina extra />);

    await vi.waitFor(() => {
      expect(observadores[0].elementos.has(getByText("Bloque tardío"))).toBe(true);
    });
  });

  it("con movimiento reducido no observa ni desplaza nada", () => {
    simularMovimientoReducido(true);
    const { getByText } = render(<Pagina />);
    const bloque = getByText("Bloque");

    expect(observadores).toHaveLength(0);
    expect(bloque.style.transform).toBe("");
    expect(bloque).not.toHaveAttribute("data-observing");
  });
});
