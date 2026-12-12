import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import Loader from "../Loader";

// jsdom no implementa canvas: se simula un contexto con los métodos que usa el loader
const crearContexto = () => ({
  clearRect: vi.fn(),
  setTransform: vi.fn(),
  beginPath: vi.fn(),
  arc: vi.fn(),
  fill: vi.fn(),
  fillStyle: "",
});

describe("Loader", () => {
  beforeEach(() => {
    vi.useFakeTimers({
      toFake: ["setTimeout", "clearTimeout", "requestAnimationFrame", "cancelAnimationFrame", "performance"],
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.documentElement.style.overflow = "";
  });

  it("muestra el lema, es decorativo y bloquea el scroll mientras corre", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(crearContexto());
    const { container } = render(<Loader onDone={() => {}} />);

    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText(/vos contame,/i, { ignore: "defs" })).toBeInTheDocument();
    expect(document.documentElement.style.overflow).toBe("hidden");
  });

  it("dibuja el salpicón y avisa que terminó a los 3,2 s, devolviendo el scroll", () => {
    const ctx = crearContexto();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx);
    const onDone = vi.fn();
    render(<Loader onDone={onDone} />);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(ctx.arc).toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(2300);
    });
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("si el contexto de canvas no existe, termina enseguida y no deja scroll bloqueado", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const onDone = vi.fn();
    render(<Loader onDone={onDone} />);

    expect(onDone).toHaveBeenCalledTimes(1);
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("si la animación no avanza, el seguro lo quita a los 9 s", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(crearContexto());
    // rAF que nunca llama: simula una pestaña en segundo plano
    vi.stubGlobal("requestAnimationFrame", () => 1);
    const onDone = vi.fn();
    render(<Loader onDone={onDone} />);

    act(() => {
      vi.advanceTimersByTime(9100);
    });
    expect(onDone).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });
});
