import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import SplitHeading from "../SplitHeading";

// IntersectionObserver controlable para simular que el titular entra y sale de pantalla
let observadores = [];

class IntersectionObserverFalso {
  constructor(callback) {
    this.callback = callback;
    observadores.push(this);
  }
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

const cruzar = (isIntersecting) => {
  act(() => {
    observadores[0].callback([{ isIntersecting }]);
  });
};

describe("SplitHeading", () => {
  beforeEach(() => {
    observadores = [];
    vi.stubGlobal("IntersectionObserver", IntersectionObserverFalso);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("expone el texto completo como un solo titular accesible", () => {
    render(<SplitHeading as="h1" lines={["Vos contame,", "yo me encargo."]} />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Vos contame, yo me encargo." })
    ).toBeInTheDocument();
  });

  it("reparte una caja por letra, con índice continuo entre líneas, y las oculta al lector", () => {
    const { container } = render(<SplitHeading lines={["Ab", "cd"]} delay={2400} />);

    const cajas = [...container.querySelectorAll(".split-char")];
    expect(cajas.map((c) => c.textContent)).toEqual(["A", "b", "c", "d"]);
    expect(cajas.map((c) => c.style.getPropertyValue("--k"))).toEqual(["0", "1", "2", "3"]);
    expect(container.querySelector("[aria-hidden='true']")).toContainElement(cajas[0]);
    expect(container.firstChild.style.getPropertyValue("--d")).toBe("2400ms");
  });

  it("conserva tildes, ñ y comillas como letras propias", () => {
    const { container } = render(<SplitHeading lines={["Año «útil»"]} />);

    const texto = [...container.querySelectorAll(".split-char")].map((c) => c.textContent).join("");
    expect(texto).toBe("Año«útil»");
  });

  it("entra al aparecer en pantalla y se repite al volver", () => {
    const { container } = render(<SplitHeading lines={["Hola"]} />);
    const titular = container.firstChild;

    expect(titular).not.toHaveClass("split-in");
    cruzar(true);
    expect(titular).toHaveClass("split-in");
    cruzar(false);
    expect(titular).not.toHaveClass("split-in");
    cruzar(true);
    expect(titular).toHaveClass("split-in");
  });

  it("sin IntersectionObserver queda visible", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    const { container } = render(<SplitHeading lines={["Hola"]} />);

    expect(container.firstChild).toHaveClass("split-in");
  });
});
