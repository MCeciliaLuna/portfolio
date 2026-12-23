import { describe, it, expect } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import Projects from "../Projects";
import data from "../../db/data.js";

// Los datos los cambia Cecilia: los tests leen data.js en lugar de fijar cantidades o textos
const { projects } = data;
const ordered = [...projects.filter((p) => p.featured), ...projects.filter((p) => !p.featured)];
const pad = (n) => String(n).padStart(2, "0");

// La tarjeta central es la única sin aria-hidden
const centerCard = (container) => container.querySelector(".pc-c");

describe("Projects", () => {
  it("muestra todos los proyectos de data.js, con los destacados primero", () => {
    const { container } = render(<Projects />);

    const numeros = within(screen.getByRole("group", { name: "Elegir proyecto" })).getAllByRole("button");
    expect(numeros).toHaveLength(projects.length);
    expect(numeros.map((b) => b.textContent)).toEqual(projects.map((_, i) => pad(i + 1)));

    const primero = ordered[0];
    expect(within(centerCard(container)).getByRole("heading", { name: primero.title })).toBeInTheDocument();
  });

  it("cada tarjeta lleva el botón que corresponde a sus links", () => {
    const { container } = render(<Projects />);

    ordered.forEach((project, index) => {
      fireEvent.click(screen.getByRole("button", { name: `Proyecto ${index + 1}` }));
      const card = centerCard(container);
      expect(within(card).getByRole("heading", { name: project.title })).toBeInTheDocument();

      const link = card.querySelector("a.proj-card-link");
      const esperado = project.liveUrl || project.figmaUrl || project.repoUrl;
      if (!esperado) {
        expect(link).toBeNull();
        return;
      }
      expect(link).toHaveAttribute("href", esperado);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("tabindex", "0");
      if (!project.liveUrl && !project.figmaUrl) {
        expect(link).toHaveAccessibleName(`Ver repositorio de ${project.title} en GitHub (se abre en una pestaña nueva)`);
      }
    });
  });

  it("cada tarjeta cuenta el stack, de qué se trata y lo más valioso", () => {
    const { container } = render(<Projects />);

    ordered.forEach((project, index) => {
      fireEvent.click(screen.getByRole("button", { name: `Proyecto ${index + 1}` }));
      const card = within(centerCard(container));
      [project.tags, project.description, project.highlight].filter(Boolean).forEach((texto) => {
        expect(card.getByText(texto)).toBeInTheDocument();
      });
    });
  });

  it("«Ver más proyectos» es un botón que avanza de a tres", () => {
    render(<Projects />);
    const actual = () =>
      screen.getAllByRole("button", { name: /^Proyecto \d+$/ }).findIndex((b) => b.getAttribute("aria-current") === "true");

    expect(actual()).toBe(0);
    fireEvent.click(screen.getByRole("button", { name: "Ver más proyectos" }));
    expect(actual()).toBe(3 % projects.length);
    expect(screen.queryByRole("link", { name: /ver más proyectos/i })).toBeNull();
  });
});
