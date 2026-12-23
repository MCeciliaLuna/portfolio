import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, act, fireEvent, within } from "@testing-library/react";
import Stack from "../Stack";
import data from "../../db/data.js";
import { stackIcons } from "../../utils/stackIcons";

// El setup trae un IntersectionObserver inerte: acá se captura para avisar «entró en pantalla»
let entrar;
beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback) {
        entrar = () => callback([{ isIntersecting: true }]);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  );
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const items = (container) => [...container.querySelectorAll(".stack-orb-i")];
const centro = (container) => container.querySelector(".stack-orb-s.stack-on .stack-orb-t")?.textContent;

describe("Stack", () => {
  it("dibuja todas las herramientas en círculo, equiespaciadas y decorativas", () => {
    const { container } = render(<Stack />);

    const lista = items(container);
    const n = data.stack.tools.length;
    expect(lista).toHaveLength(n);
    expect(lista[0].style.getPropertyValue("--angle")).toBe("0.00deg");
    expect(lista[1].style.getPropertyValue("--angle")).toBe(`${(360 / n).toFixed(2)}deg`);
    expect(container.querySelector(".stack-orb")).toHaveAttribute("aria-hidden", "true");
  });

  it("para el lector de pantalla ofrece una lista por grupos con todas las herramientas", () => {
    render(<Stack />);

    // Un grupo repetido en la lista querría decir que sus herramientas no están seguidas en data.js
    const esperados = [...new Set(data.stack.tools.map((tool) => tool.group))];
    const grupos = [...document.querySelectorAll(".stack-group")];
    expect(grupos.map((g) => g.querySelector("dt").textContent)).toEqual(esperados);
    grupos.forEach((grupo, i) => {
      const nombres = data.stack.tools.filter((tool) => tool.group === esperados[i]).map((tool) => tool.name);
      expect(within(grupo).getByText(nombres.join(" / "))).toBeInTheDocument();
    });
  });

  it("el centro arranca en la primera herramienta y no gira hasta entrar en pantalla", () => {
    const { container } = render(<Stack />);

    expect(centro(container)).toBe(data.stack.tools[0].name);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(centro(container)).toBe(data.stack.tools[0].name);
    expect(container.querySelector(".stack-orb-w")).not.toHaveClass("stack-in");
  });

  it("al entrar, da una vuelta y el centro avanza una herramienta cada 1,1 s, cuatro veces", () => {
    const { container } = render(<Stack />);

    act(() => entrar());
    expect(container.querySelector(".stack-orb-w")).toHaveClass("stack-in");

    act(() => {
      vi.advanceTimersByTime(1100);
    });
    expect(centro(container)).toBe(data.stack.tools[1].name);
    act(() => {
      vi.advanceTimersByTime(3300);
    });
    expect(centro(container)).toBe(data.stack.tools[4].name); // quinta: índice 4

    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(centro(container)).toBe(data.stack.tools[4].name); // se detiene
  });

  it("al apuntar a una herramienta el centro la muestra y la vuelta se pausa; al salir se suelta", () => {
    const { container } = render(<Stack />);
    act(() => entrar());

    const lista = items(container);
    fireEvent.pointerEnter(lista[11]);
    expect(centro(container)).toBe(data.stack.tools[11].name);
    expect(container.querySelector(".stack-orb")).toHaveClass("stack-paused");

    act(() => {
      vi.advanceTimersByTime(2200);
    });
    expect(centro(container)).toBe(data.stack.tools[11].name); // el ciclo no avanza mientras se apunta

    fireEvent.pointerLeave(lista[11]);
    expect(container.querySelector(".stack-orb")).not.toHaveClass("stack-paused");
  });

  it("sin IntersectionObserver la órbita igual da la vuelta", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    const { container } = render(<Stack />);

    expect(container.querySelector(".stack-orb-w")).toHaveClass("stack-in");
  });

  it("con movimiento reducido no rota el centro", () => {
    vi.stubGlobal("matchMedia", (query) => ({
      matches: query.includes("reduce"),
      media: query,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
    }));
    const { container } = render(<Stack />);
    act(() => entrar());
    act(() => {
      vi.advanceTimersByTime(6000);
    });

    expect(centro(container)).toBe(data.stack.tools[0].name);
  });

  it("cada herramienta tiene un logo registrado o un trazo genérico (un nombre mal escrito no se vería)", () => {
    data.stack.tools.forEach((tool) => {
      if (tool.brand) {
        expect(stackIcons[tool.brand], `logo «${tool.brand}» de ${tool.name}`).toBeDefined();
      } else {
        expect(tool.icon, `ícono de ${tool.name}`).toMatch(/^M/);
      }
    });
  });

  it("dibuja el logo de cada herramienta en la órbita y en el centro, todo decorativo", () => {
    const { container } = render(<Stack />);

    const conLogo = data.stack.tools.filter((tool) => tool.brand).length;
    const sinLogo = data.stack.tools.length - conLogo;
    // Un logo en el círculo de la órbita y otro en el centro, por herramienta
    expect(container.querySelectorAll(".stack-orb svg.stack-logo")).toHaveLength(conLogo * 2);
    // Las que no tienen logo siguen mostrando su trazo
    expect(container.querySelectorAll(".stack-orb svg:not(.stack-logo) path")).toHaveLength(sinLogo * 2);
    container.querySelectorAll(".stack-orb svg").forEach((svg) => {
      expect(svg).toHaveAttribute("aria-hidden", "true");
    });
  });
});
