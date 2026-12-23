import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, act, cleanup, fireEvent } from "@testing-library/react";
import ProjectPreview from "../ProjectPreview";

let avisar; // simula que la muestra entra o sale de la pantalla
let play;
let pause;

const stubMovimiento = (reducido) =>
  vi.stubGlobal("matchMedia", (query) => ({
    matches: reducido && query.includes("prefers-reduced-motion"),
    addEventListener: () => {},
    removeEventListener: () => {},
  }));

beforeEach(() => {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback) {
        avisar = (isIntersecting) => act(() => callback([{ isIntersecting }]));
      }
      observe() {}
      disconnect() {}
    }
  );
  play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
});

afterEach(() => {
  cleanup(); // antes de restaurar: al desmontar, el componente llama a pause()
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const props = { imageUrl: "/fija.webp", videoUrl: "/muestra.mp4" };

describe("ProjectPreview", () => {
  it("no reproduce ni descarga el video hasta que la tarjeta es la central y está a la vista", () => {
    const { container, rerender } = render(<ProjectPreview {...props} active={false} />);
    expect(container.querySelector("video")).toHaveAttribute("preload", "none");

    avisar(true);
    expect(play).not.toHaveBeenCalled();

    rerender(<ProjectPreview {...props} active />);
    expect(play).toHaveBeenCalledTimes(1);
  });

  it("no reproduce la central si la sección está fuera de la pantalla", () => {
    render(<ProjectPreview {...props} active />);
    expect(play).not.toHaveBeenCalled();
  });

  it("se detiene al dejar el centro y arranca de nuevo al volver, sin repetirse sola", () => {
    const { container, rerender } = render(<ProjectPreview {...props} active />);
    avisar(true);
    const video = container.querySelector("video");
    expect(video.loop).toBe(false);

    video.currentTime = 3;
    rerender(<ProjectPreview {...props} active={false} />);
    expect(pause).toHaveBeenCalled();

    rerender(<ProjectPreview {...props} active />);
    expect(play).toHaveBeenCalledTimes(2);
    expect(video.currentTime).toBe(0);
  });

  it("con movimiento reducido muestra solo la imagen fija", () => {
    stubMovimiento(true);
    const { container } = render(<ProjectPreview {...props} active />);
    expect(container.querySelector("video")).toBeNull();
    expect(container.querySelector("img")).toHaveAttribute("src", "/fija.webp");
  });

  it("sin video, o si el video falla, queda la imagen fija", () => {
    const { container, rerender } = render(<ProjectPreview imageUrl="/fija.webp" active />);
    expect(container.querySelector("video")).toBeNull();

    rerender(<ProjectPreview {...props} active />);
    fireEvent.error(container.querySelector("video"));
    expect(container.querySelector("video")).toBeNull();
    expect(container.querySelector("img")).toBeInTheDocument();
  });

  it("si el navegador no deja reproducir solo, queda la imagen fija", async () => {
    play.mockRejectedValue(new DOMException("bloqueado", "NotAllowedError"));
    const { container } = render(<ProjectPreview {...props} active />);
    avisar(true);
    await act(async () => {});
    expect(container.querySelector("video")).toBeNull();
  });
});
