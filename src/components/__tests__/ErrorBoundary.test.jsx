import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import ErrorBoundary from "../ErrorBoundary";

const Rompe = () => {
  throw new Error("x");
};

describe("ErrorBoundary", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("usa los tokens del design system en la pantalla de error", () => {
    // React y el propio boundary registran el error: se silencia para no ensuciar la salida
    vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <Rompe />
      </ErrorBoundary>
    );

    const contenedor = screen.getByText("¡Ups! Algo salió mal.").closest('[style*="min-height"]');
    expect(contenedor.getAttribute("style")).toContain("var(--can)");
    expect(screen.getByRole("button", { name: "Volver al inicio" }).getAttribute("style")).toContain("var(--ink)");
  });
});
