import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act, fireEvent } from "@testing-library/react";
import PinnedCarousel from "../PinnedCarousel";

const items = Array.from({ length: 6 }, (_, i) => ({ id: `r${i + 1}`, text: `Texto ${i + 1}` }));

const Carrusel = ({ lista = items }) => (
  <PinnedCarousel
    id="referencias"
    variant="refs"
    label="03 — Referencias"
    titleLines={["Lo que dicen", "de mi trabajo."]}
    ariaLabel="Referencias"
    itemName="Referencia"
    items={lista}
    getKey={(item) => item.id}
    renderCard={(item, { isCenter }) => (
      <article>
        <p>{item.text}</p>
        <a href="#x" tabIndex={isCenter ? 0 : -1}>Link {item.id}</a>
      </article>
    )}
    more={({ jump }) => (
      <button type="button" onClick={jump}>Ver más referencias</button>
    )}
  />
);

// Simula la posición de la sección fija: 2500 px de alto en una pantalla de 900 px (recorrido de 1600 px)
const scrollearA = (top) => {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
    top,
    height: 2500,
    bottom: top + 2500,
    left: 0,
    right: 0,
    width: 1440,
    x: 0,
    y: top,
  });
  act(() => {
    fireEvent.scroll(window);
  });
};

const estado = () => screen.getByRole("status").textContent;

describe("PinnedCarousel", () => {
  beforeEach(() => {
    // jsdom trae 768 px de alto: se fija 900 px para que el recorrido sea de 1600 px (2500 - 900)
    vi.stubGlobal("innerHeight", 900);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("muestra la primera tarjeta al centro y las demás ocultas para el lector", () => {
    const { container } = render(<Carrusel />);

    expect(estado()).toBe("Referencia 01 de 06");
    const tarjetas = [...container.querySelectorAll(".pc-card")];
    expect(tarjetas[0]).toHaveClass("pc-c");
    expect(tarjetas[1]).toHaveClass("pc-r");
    expect(tarjetas[5]).toHaveClass("pc-l");
    expect(tarjetas[0]).not.toHaveAttribute("aria-hidden");
    expect(tarjetas.slice(1).every((t) => t.getAttribute("aria-hidden") === "true")).toBe(true);
  });

  it("solo la tarjeta central tiene links en el orden de Tab", () => {
    render(<Carrusel />);

    expect(screen.getByRole("link", { name: "Link r1" })).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("link", { name: "Link r2", hidden: true })).toHaveAttribute("tabindex", "-1");
  });

  it("el scroll avanza las tarjetas en 3 pasos (23 %, 51 % y 80 % del recorrido)", () => {
    render(<Carrusel />);

    scrollearA(-100); // 6 % del recorrido
    expect(estado()).toBe("Referencia 01 de 06");
    scrollearA(-400); // 25 %
    expect(estado()).toBe("Referencia 02 de 06");
    scrollearA(-850); // 53 %
    expect(estado()).toBe("Referencia 03 de 06");
    scrollearA(-1500); // 94 %
    expect(estado()).toBe("Referencia 04 de 06");
    scrollearA(-50); // vuelve hacia arriba
    expect(estado()).toBe("Referencia 01 de 06");
  });

  it("los números llevan directo a una tarjeta, también después de scrollear", () => {
    render(<Carrusel />);

    fireEvent.click(screen.getByRole("button", { name: "Referencia 5" }));
    expect(estado()).toBe("Referencia 05 de 06");
    expect(screen.getByRole("button", { name: "Referencia 5" })).toHaveAttribute("aria-current", "true");

    scrollearA(-1500); // suma 3 pasos desde la elegida
    expect(estado()).toBe("Referencia 02 de 06");

    fireEvent.click(screen.getByRole("button", { name: "Referencia 3" }));
    expect(estado()).toBe("Referencia 03 de 06");
  });

  it("«Ver más» salta de a tres", () => {
    render(<Carrusel />);

    fireEvent.click(screen.getByRole("button", { name: "Ver más referencias" }));
    expect(estado()).toBe("Referencia 04 de 06");
    fireEvent.click(screen.getByRole("button", { name: "Ver más referencias" }));
    expect(estado()).toBe("Referencia 01 de 06");
  });

  it("un clic en una tarjeta lateral la pasa al centro", () => {
    const { container } = render(<Carrusel />);

    fireEvent.click(container.querySelectorAll(".pc-card")[1]);
    expect(estado()).toBe("Referencia 02 de 06");
  });

  it("con una sola tarjeta no hay recorrido de scroll", () => {
    const { container } = render(<Carrusel lista={items.slice(0, 1)} />);

    expect(container.querySelector("section").style.getPropertyValue("--pc-travel")).toBe("0px");
    expect(estado()).toBe("Referencia 01 de 01");
  });

  it("con tres tarjetas el scroll avanza dos pasos", () => {
    render(<Carrusel lista={items.slice(0, 3)} />);

    scrollearA(-1500);
    expect(estado()).toBe("Referencia 03 de 03");
  });
});
