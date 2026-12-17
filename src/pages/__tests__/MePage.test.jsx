import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, within, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";

// El loader usa canvas, que jsdom no implementa: se reemplaza por un marcador
vi.mock("../../components/Loader", () => ({
  default: () => <div data-testid="loader" />,
}));
vi.mock("../../utils/loaderState", () => ({ shouldPlayLoader: vi.fn(() => false) }));

import MePage from "../MePage";
import me from "../../db/me.json";
import { shouldPlayLoader } from "../../utils/loaderState";

const renderizar = () =>
  render(
    <HelmetProvider>
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <MePage />
      </MemoryRouter>
    </HelmetProvider>
  );

describe("MePage", () => {
  beforeEach(() => {
    shouldPlayLoader.mockReturnValue(false);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // Va primero: React avisa una sola vez por prop desconocida en todo el archivo
  it("no emite warnings de props desconocidas de React", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    renderizar();

    expect(spy.mock.calls.flat().join(" ")).not.toContain("fetchPriority");
    spy.mockRestore();
  });

  it("muestra el nombre como título y la página como zona principal", () => {
    renderizar();

    expect(screen.getByRole("heading", { level: 1, name: "María Cecilia Luna" })).toBeInTheDocument();
    expect(screen.getByRole("main", { name: "Links de María Cecilia Luna" })).toBeInTheDocument();
  });

  it("lista los links principales numerados, con nombre accesible y sin duplicar las letras animadas", () => {
    renderizar();

    const nav = screen.getByRole("navigation", { name: "Links principales" });
    const links = within(nav).getAllByRole("link");
    expect(links).toHaveLength(me.websites.length);

    const portfolio = within(nav).getByRole("link", { name: "Portfolio: proyectos, stack y contacto" });
    expect(portfolio).toHaveAttribute("href", "/");
    expect(portfolio).not.toHaveAttribute("target");
    expect(portfolio).toHaveTextContent("01"); // el número; las letras animadas van con aria-hidden

    const entrevista = within(nav).getByRole("link", {
      name: "Caso de éxito, se abre en una pestaña nueva",
    });
    expect(entrevista).toHaveAttribute("target", "_blank");
    expect(entrevista).toHaveAttribute("rel", "noopener noreferrer");

    expect(within(nav).getByRole("link", { name: /^Blog Personal, se abre/ })).toBeInTheDocument();
    expect(within(nav).getByRole("link", { name: /^Blog de opinión, se abre/ })).toBeInTheDocument();
  });

  it("cada link tiene el texto dos veces (normal y de reemplazo), las dos decorativas", () => {
    renderizar();

    const link = screen.getByRole("link", { name: /^Blog Personal/ });
    const animado = link.querySelector(".me-fw");
    expect(animado).toHaveAttribute("aria-hidden", "true");
    expect(animado.querySelectorAll(".me-fa .me-fc")).toHaveLength("Blog Personal".length);
    expect(animado.querySelectorAll(".me-fz .me-fc")).toHaveLength("Blog Personal".length);
    // El espacio entre palabras va una vez por copia (normal y de reemplazo)
    expect(animado.querySelectorAll(".me-sp")).toHaveLength(2);
  });

  it("las redes abren en pestaña nueva y el email es un mailto sin target", () => {
    renderizar();

    const redes = screen.getByRole("list", { name: "Redes y contacto" });
    const linkedin = within(redes).getByRole("link", { name: "LinkedIn, se abre en una pestaña nueva" });
    expect(linkedin).toHaveAttribute("rel", "noopener noreferrer");
    expect(within(redes).getByRole("link", { name: /^GitHub/ })).toHaveAttribute("target", "_blank");
    expect(within(redes).getByRole("link", { name: /^Instagram/ })).toHaveAttribute("target", "_blank");

    const email = within(redes).getByRole("link", { name: "Escribime" });
    expect(email.getAttribute("href")).toMatch(/^mailto:/);
    expect(email).not.toHaveAttribute("target");
  });

  it("muestra el cierre y la foto es decorativa", () => {
    const { container } = renderizar();

    expect(screen.getByText("siempre buena onda")).toBeInTheDocument();
    const foto = container.querySelector(".me-art");
    expect(foto).toHaveAttribute("aria-hidden", "true");
    expect(foto.querySelector("img")).toHaveAttribute("alt", "");
  });

  it("sin loader, la página entra de inmediato", () => {
    const { container } = renderizar();

    expect(screen.queryByTestId("loader")).not.toBeInTheDocument();
    expect(container.querySelector("main")).toHaveClass("me-on");
  });

  it("con loader, la página entra a los 2,2 s (cuando la mancha libera la pantalla)", () => {
    vi.useFakeTimers();
    shouldPlayLoader.mockReturnValue(true);
    const { container } = renderizar();
    const main = container.querySelector("main");

    expect(screen.getByTestId("loader")).toBeInTheDocument();
    expect(main).not.toHaveClass("me-on");

    act(() => {
      vi.advanceTimersByTime(2199);
    });
    expect(main).not.toHaveClass("me-on");

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(main).toHaveClass("me-on");
  });
});
