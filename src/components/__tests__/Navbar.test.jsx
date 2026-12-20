import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { Suspense, lazy } from "react";
import { render, screen, act, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Navbar from "../Navbar";
import { resetReferencesCache } from "../../services/referencesApi";

// IntersectionObserver controlable: guarda qué elementos observa cada instancia
// para poder simular que una sección entra en la franja de lectura.
let observadores = [];

class IntersectionObserverFalso {
  constructor(callback) {
    this.callback = callback;
    this.elementos = new Set();
    observadores.push(this);
  }
  observe(el) {
    this.elementos.add(el);
  }
  unobserve(el) {
    this.elementos.delete(el);
  }
  disconnect() {
    this.elementos.clear();
  }
  takeRecords() {
    return [];
  }
}

const intersectar = (id) => {
  const el = document.getElementById(id);
  const observador = observadores.find((o) => o.elementos.has(el));
  if (!observador) {
    throw new Error(`La sección #${id} no está observada`);
  }
  act(() => {
    observador.callback([{ target: el, isIntersecting: true }]);
  });
};

// Imita el patrón de PortfolioPage: secciones con React.lazy que se montan
// después del Navbar. Se crea un lazy nuevo por test porque React cachea el
// módulo resuelto y, si se reutiliza, las secciones montarían de forma síncrona.
const crearSeccionesLazy = () =>
  lazy(() =>
    Promise.resolve({
      default: () => (
        <>
          <section id="certificaciones">Certificaciones</section>
          <section id="stack">Stack</section>
          <section id="proyectos">Proyectos</section>
          <section id="entrevista">Entrevista</section>
        </>
      ),
    })
  );

const renderPagina = () => {
  const SeccionesLazy = crearSeccionesLazy();
  return render(
    <MemoryRouter initialEntries={["/"]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Navbar />
      <main>
        <section id="inicio">Inicio</section>
        <section id="presentacion">Presentación</section>
        <Suspense fallback={null}>
          <SeccionesLazy />
        </Suspense>
      </main>
    </MemoryRouter>
  );
};

describe("Navbar: link de la sección activa", () => {
  beforeEach(() => {
    observadores = [];
    resetReferencesCache();
    // Sin URL de la API: no hay fetch y el link Referencias no se muestra
    vi.stubEnv("VITE_REFERENCES_API_URL", "");
    vi.stubGlobal("IntersectionObserver", IntersectionObserverFalso);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  const abrirMenu = () => fireEvent.click(screen.getByRole("button", { name: "Abrir menú de navegación" }));

  it("marca en el menú la sección activa (secciones eager)", async () => {
    renderPagina();
    await screen.findByText("Proyectos", { selector: "section" });

    intersectar("presentacion");
    abrirMenu();

    expect(screen.getByRole("link", { name: /Presentación/ })).toHaveAttribute("aria-current", "true");
    expect(screen.getByRole("link", { name: /Inicio/ })).not.toHaveAttribute("aria-current");
  });

  it("marca en el menú las secciones lazy que se montan después del Navbar", async () => {
    renderPagina();
    await screen.findByText("Proyectos", { selector: "section" });
    abrirMenu();

    for (const [id, nombre] of [
      ["certificaciones", /Certificaciones/],
      ["stack", /Stack/],
      ["proyectos", /Proyectos/],
      ["entrevista", /Entrevista/],
    ]) {
      intersectar(id);
      expect(screen.getByRole("link", { name: nombre })).toHaveAttribute("aria-current", "true");
      expect(screen.getByRole("link", { name: /Presentación/ })).not.toHaveAttribute("aria-current");
    }
  });

  it("el menú numera las secciones con su número fijo, oculta Referencias sin datos y se cierra con Escape devolviendo el foco", async () => {
    renderPagina();
    await screen.findByText("Proyectos", { selector: "section" });
    const abrir = screen.getByRole("button", { name: "Abrir menú de navegación" });
    expect(abrir).toHaveAttribute("aria-expanded", "false");

    abrirMenu();

    const menu = screen.getByRole("dialog", { name: "Menú de navegación" });
    expect(menu).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cerrar menú" })).toHaveFocus();
    expect(screen.getByRole("link", { name: "01 Inicio" })).toBeInTheDocument();
    // Sin Referencias se salta el 03: los números coinciden con las etiquetas de cada sección
    expect(screen.getByRole("link", { name: "02 Empresas" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "04 Presentación" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "10 Contacto" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Referencias/ })).not.toBeInTheDocument();
    expect(document.querySelector("main")).not.toBeNull();

    vi.useFakeTimers();
    fireEvent.keyDown(document, { key: "Escape" });
    act(() => {
      vi.advanceTimersByTime(100);
    });
    vi.useRealTimers();

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(abrir).toHaveFocus();
  });

  it("muestra el nombre, el sobre para escribir y el botón Charlemos", async () => {
    renderPagina();
    expect(screen.getByRole("link", { name: "Ir al inicio" })).toHaveTextContent("María Cecilia Luna");
    expect(screen.getByRole("link", { name: "Escribime" })).toHaveAttribute("href", expect.stringMatching(/^mailto:/));
    // Arriba de todo el botón volver arriba existe pero no se ve ni recibe foco
    const volver = document.querySelector(".nav-totop");
    expect(volver).toHaveAttribute("aria-label", "Volver arriba");
    expect(volver).not.toHaveClass("nav-on");
    expect(volver).toHaveAttribute("tabindex", "-1");
    // Las secciones lazy se resuelven después: se esperan para que no queden fuera de act()
    await screen.findByText("Proyectos", { selector: "section" });
  });

  it("es el encabezado de la página (landmark banner) y contiene el nombre", async () => {
    renderPagina();
    expect(screen.getByRole("banner")).toContainElement(screen.getByRole("link", { name: "Ir al inicio" }));
    await screen.findByText("Proyectos", { selector: "section" });
  });
});
