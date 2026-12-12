import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, act } from "@testing-library/react";
import GuideCursor from "../GuideCursor";

const ctx = {
  setTransform: vi.fn(),
  clearRect: vi.fn(),
  setLineDash: vi.fn(),
  beginPath: vi.fn(),
  moveTo: vi.fn(),
  quadraticCurveTo: vi.fn(),
  lineTo: vi.fn(),
  stroke: vi.fn(),
  strokeStyle: "",
  lineWidth: 0,
  lineCap: "",
};

const moverMouse = (x, y) => {
  act(() => {
    window.dispatchEvent(new MouseEvent("pointermove", { clientX: x, clientY: y }));
    vi.advanceTimersByTime(20);
  });
};

// Página mínima: una sección con su botón principal marcado con data-guide
const montarPagina = () => {
  document.body.innerHTML = `
    <section id="inicio"><a id="cta" data-guide href="#contacto">Charlemos</a></section>
    <section id="proyectos"><a id="otro" href="#x">Otro</a></section>`;
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function medir() {
    const r = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top });
    if (this.id === "cta") {
      return r(1000, 400, 300, 56);
    }
    if (this.id === "proyectos") {
      return r(0, 1200, 1440, 900); // todavía no cruzó la mitad de la pantalla
    }
    return r(0, 0, 1440, 900);
  });
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"] });
  Object.values(ctx).forEach((fn) => typeof fn === "function" && fn.mockClear());
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx);
  document.documentElement.style.setProperty("--ink-rgb", "1, 2, 3");
  vi.stubGlobal("innerWidth", 1440);
  vi.stubGlobal("innerHeight", 900);
  montarPagina();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
  document.documentElement.style.removeProperty("--ink-rgb");
});

describe("GuideCursor", () => {
  it("es un lienzo decorativo que no captura el mouse", () => {
    const { container } = render(<GuideCursor />);

    const canvas = container.querySelector("canvas");
    expect(canvas).toHaveAttribute("aria-hidden", "true");
    expect(canvas).toHaveClass("guide-cursor");
  });

  it("al mover el mouse dibuja una curva punteada hacia el botón de la sección activa", () => {
    render(<GuideCursor />);

    moverMouse(200, 800);

    expect(ctx.moveTo).toHaveBeenCalledWith(200, 800);
    expect(ctx.quadraticCurveTo).toHaveBeenCalledTimes(1);
    expect(ctx.setLineDash).toHaveBeenCalledWith([10, 5]);
    expect(ctx.strokeStyle).toMatch(/^rgba\(1, 2, 3, 0\.\d+\)$/);
    expect(ctx.lineTo).toHaveBeenCalledTimes(2); // la punta de flecha
  });

  it("no dibuja si el mouse está sobre el botón", () => {
    render(<GuideCursor />);

    moverMouse(1150, 428);

    expect(ctx.quadraticCurveTo).not.toHaveBeenCalled();
  });

  it("ignora los punteros que no son mouse (tacto, lápiz)", () => {
    render(<GuideCursor />);

    act(() => {
      const toque = new MouseEvent("pointermove", { clientX: 200, clientY: 800 });
      Object.defineProperty(toque, "pointerType", { value: "touch" });
      window.dispatchEvent(toque);
      vi.advanceTimersByTime(20);
    });

    expect(ctx.quadraticCurveTo).not.toHaveBeenCalled();
  });

  it("al salir el mouse de la ventana borra la guía", () => {
    render(<GuideCursor />);
    moverMouse(200, 800);
    ctx.quadraticCurveTo.mockClear();

    act(() => {
      document.documentElement.dispatchEvent(new MouseEvent("mouseleave"));
      vi.advanceTimersByTime(20);
    });

    expect(ctx.clearRect).toHaveBeenCalled();
    expect(ctx.quadraticCurveTo).not.toHaveBeenCalled();
  });

  it("con movimiento reducido no escucha el mouse ni dibuja", () => {
    vi.stubGlobal("matchMedia", (query) => ({
      matches: query.includes("reduce"),
      media: query,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
    }));
    render(<GuideCursor />);

    moverMouse(200, 800);

    expect(ctx.quadraticCurveTo).not.toHaveBeenCalled();
  });

  it("deja de escuchar al desmontarse", () => {
    const { unmount } = render(<GuideCursor />);
    unmount();

    moverMouse(200, 800);

    expect(ctx.quadraticCurveTo).not.toHaveBeenCalled();
  });
});
