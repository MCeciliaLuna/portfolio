import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import Hero from "../Hero";
import data from "../../db/data.js";

// Los datos los cambia Cecilia: los tests leen data.js en lugar de fijar textos
const { hero } = data;
const credit = hero.photoCredit;
const lastLineWords = hero.titleLines[hero.titleLines.length - 1].split(" ");

const abrirCredito = () => {
  const boton = screen.getByRole("button", { name: "Ver quién sacó la foto" });
  fireEvent.click(boton);
  return boton;
};

describe("Hero", () => {
  it("el crédito de la foto arranca cerrado y se abre con un toque o Enter", () => {
    const { container } = render(<Hero />);
    const boton = screen.getByRole("button", { name: "Ver quién sacó la foto" });
    const globo = container.querySelector(`#${CSS.escape(boton.getAttribute("aria-controls"))}`);

    expect(boton).toHaveAttribute("aria-expanded", "false");
    expect(globo).not.toHaveClass("is-open");

    abrirCredito();

    expect(boton).toHaveAttribute("aria-expanded", "true");
    expect(globo).toHaveClass("is-open");
    expect(globo).toHaveTextContent(credit.before);
    expect(globo).toHaveTextContent(credit.after);
    const link = screen.getByRole("link", { name: new RegExp(credit.handle) });
    expect(link).toHaveAttribute("href", credit.url);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("Escape y tocar afuera cierran el crédito", () => {
    render(<Hero />);

    const boton = abrirCredito();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(boton).toHaveAttribute("aria-expanded", "false");

    abrirCredito();
    fireEvent.pointerDown(document.body);
    expect(boton).toHaveAttribute("aria-expanded", "false");
  });

  it("la última línea del lema lleva una pincelada por palabra", () => {
    const { container } = render(<Hero />);

    const pintadas = [...container.querySelectorAll(".split-paint")];
    expect(pintadas).toHaveLength(lastLineWords.length);
    pintadas.forEach((palabra) => {
      expect(palabra.querySelector(".split-brush")).not.toBeNull();
    });
  });
});
