import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import Loader from "../Loader";

describe("Loader", () => {
  beforeEach(() => {
    vi.useFakeTimers({
      toFake: ["setTimeout", "clearTimeout", "requestAnimationFrame", "cancelAnimationFrame", "performance"],
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    document.documentElement.style.overflow = "";
  });

  it("muestra el lema en dos líneas, es decorativo y bloquea el scroll mientras corre", () => {
    const { container } = render(<Loader onDone={() => {}} />);

    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("Vos contame,")).toBeInTheDocument();
    // La segunda línea va resaltada, como en el wireframe
    expect(screen.getByText("yo me encargo.").tagName).toBe("B");
    expect(document.documentElement.style.overflow).toBe("hidden");
  });

  it("recorta la capa con la mancha, la hace crecer y avisa que terminó a los 3,2 s", () => {
    const onDone = vi.fn();
    const { container } = render(<Loader onDone={onDone} />);
    const ink = container.querySelector(".loader-ink");
    const path = container.querySelector("#loader-stain path");

    expect(ink.style.clipPath).toBe("url(#loader-stain)");
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(path.getAttribute("d")).not.toBe("M0 0");
    expect(onDone).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(2300);
    });
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("al desmontarse devuelve el scroll", () => {
    const { unmount } = render(<Loader onDone={() => {}} />);
    unmount();
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("si la animación no avanza, el seguro lo quita a los 9 s", () => {
    // rAF que nunca llama: simula una pestaña en segundo plano
    vi.stubGlobal("requestAnimationFrame", () => 1);
    const onDone = vi.fn();
    render(<Loader onDone={onDone} />);

    act(() => {
      vi.advanceTimersByTime(9100);
    });
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});
