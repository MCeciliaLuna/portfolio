import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import Interview from "../Interview";
import data from "../../db/data.js";

const restos = [];
afterEach(() => {
  restos.splice(0).forEach((restaurar) => restaurar());
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

// Simula una pantalla de 1440×900 con la sección de 1700 px (recorrido de 800 px)
const simularMedidas = ({ sectionTop = 0 } = {}) => {
  const ow = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetWidth");
  const oh = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetHeight");
  Object.defineProperty(HTMLElement.prototype, "offsetWidth", {
    configurable: true,
    get() {
      return this.classList.contains("interview-panel") ? 1440 : 0;
    },
  });
  Object.defineProperty(HTMLElement.prototype, "offsetHeight", {
    configurable: true,
    get() {
      if (this.classList.contains("interview-panel")) {
        return 900;
      }
      return this.classList.contains("interview-section") ? 1700 : 0;
    },
  });
  vi.stubGlobal("innerHeight", 900);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function medir() {
    const rect = (r) => ({ ...r, right: r.left + r.width, bottom: r.top + r.height, x: r.left, y: r.top });
    if (this.classList.contains("interview-section")) {
      return rect({ left: 0, top: sectionTop, width: 1440, height: 1700 });
    }
    if (this.classList.contains("interview-video")) {
      return rect({ left: 760, top: 281, width: 600, height: 338 });
    }
    return rect({ left: 0, top: 0, width: 1440, height: 900 });
  });
  restos.push(() => {
    Object.defineProperty(HTMLElement.prototype, "offsetWidth", ow);
    Object.defineProperty(HTMLElement.prototype, "offsetHeight", oh);
  });
};

const movimientoReducido = () =>
  vi.stubGlobal("matchMedia", (query) => ({
    matches: query.includes("reduce"),
    media: query,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  }));

describe("Interview", () => {
  it("muestra el título, la frase y el video sin cargar (sin iframe) hasta hacer clic", () => {
    const { container } = render(<Interview />);

    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(/entrevista como caso\s*de éxito de rolling\s*code school/i);
    expect(screen.getByText(data.interview.subtitle)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reproducir entrevista" })).toBeInTheDocument();
    expect(screen.getByText("Video cargado al hacer clic")).toBeInTheDocument();
    expect(container.querySelector("iframe")).toBeNull();
  });

  it("al hacer clic carga el video con reproducción automática, conservando el minuto de inicio", () => {
    const { container } = render(<Interview />);

    fireEvent.click(screen.getByRole("button", { name: "Reproducir entrevista" }));

    const iframe = container.querySelector("iframe");
    expect(iframe).not.toBeNull();
    expect(iframe).toHaveAttribute("title", data.interview.videoTitle);
    const src = new URL(iframe.getAttribute("src"));
    expect(src.hostname).toBe("www.youtube.com");
    expect(src.searchParams.get("autoplay")).toBe("1");
    expect(src.searchParams.get("start")).toBe("231");
    expect(screen.queryByRole("button", { name: "Reproducir entrevista" })).not.toBeInTheDocument();
  });

  it("prepara el recorte de la mancha: un contorno y 7 gotas, decorativo", () => {
    const { container } = render(<Interview />);

    const svg = container.querySelector("svg.interview-stain");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg.querySelectorAll("clipPath#interview-stain > path")).toHaveLength(1);
    expect(svg.querySelectorAll("clipPath#interview-stain > circle")).toHaveLength(7);
  });

  it("al medirse, aplica la mancha al panel y la dibuja desde el centro del video", () => {
    simularMedidas({ sectionTop: -200 }); // 200 de 800 px de recorrido: avance de 25 %
    const { container } = render(<Interview />);

    const panel = container.querySelector(".interview-panel");
    expect(panel.style.clipPath).toContain("url(#interview-stain)");
    const d = container.querySelector("clipPath path").getAttribute("d");
    expect(d.startsWith("M")).toBe(true);
    expect(d).not.toBe("M0 0");
  });

  it("la mancha crece al avanzar el scroll", () => {
    const ancho = (top) => {
      simularMedidas({ sectionTop: top });
      const { container, unmount } = render(<Interview />);
      const nums = container.querySelector("clipPath path").getAttribute("d").match(/-?\d+(?:\.\d+)?/g).map(Number);
      const xs = nums.filter((_, i) => i % 2 === 0);
      const resultado = Math.max(...xs) - Math.min(...xs);
      unmount();
      restos.splice(0).forEach((restaurar) => restaurar());
      vi.restoreAllMocks();
      return resultado;
    };

    expect(ancho(-400)).toBeGreaterThan(ancho(0));
  });

  it("con movimiento reducido no recorta el panel ni dibuja la mancha", () => {
    movimientoReducido();
    simularMedidas({ sectionTop: -200 });
    const { container } = render(<Interview />);

    expect(container.querySelector(".interview-panel").style.clipPath).toBe("");
    expect(container.querySelector("clipPath path").getAttribute("d")).toBe("M0 0");
  });
});
