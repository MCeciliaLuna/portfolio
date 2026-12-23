import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, within, fireEvent } from "@testing-library/react";
import Certifications from "../Certifications";
import data from "../../db/data.js";

// jsdom no implementa <dialog>.showModal(): se simula con el atributo open
const restos = [];
beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close() {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
});

afterEach(() => {
  restos.splice(0).forEach((restaurar) => restaurar());
  vi.restoreAllMocks();
});

// Simula la maqueta de 1440×900 (jsdom devuelve 0 para todas las medidas)
const simularMedidas = ({ sectionTop = 0 } = {}) => {
  const desc = (nombre) => Object.getOwnPropertyDescriptor(HTMLElement.prototype, nombre);
  const ow = desc("offsetWidth");
  const oh = desc("offsetHeight");
  Object.defineProperty(HTMLElement.prototype, "offsetWidth", {
    configurable: true,
    get() {
      return this.classList.contains("cert-pane") ? 1440 : 0;
    },
  });
  Object.defineProperty(HTMLElement.prototype, "offsetHeight", {
    configurable: true,
    get() {
      if (this.classList.contains("cert-pane")) {
        return 900;
      }
      return this.classList.contains("cert-section") ? 2880 : 0;
    },
  });
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function medir() {
    return { top: this.classList.contains("cert-section") ? sectionTop : 0, height: 0, left: 0, width: 0, right: 0, bottom: 0, x: 0, y: 0 };
  });
  restos.push(() => {
    Object.defineProperty(HTMLElement.prototype, "offsetWidth", ow);
    Object.defineProperty(HTMLElement.prototype, "offsetHeight", oh);
  });
};

describe("Certifications", () => {
  it("arma una carta por certificado, curvada en 8 tiras (4 por lado) más su versión plana", () => {
    const { container } = render(<Certifications />);

    const cartas = container.querySelectorAll("[data-card]");
    expect(cartas).toHaveLength(data.certifications.length);
    cartas.forEach((carta) => {
      expect(carta.querySelectorAll(".cert-str .cert-sp")).toHaveLength(8);
      expect(carta.querySelectorAll(".cert-flat")).toHaveLength(1);
      expect(carta.children).toHaveLength(2); // el motor usa children[0] (curva) y children[1] (plana)
    });
    expect(container.querySelector(".cert-stage")).toHaveAttribute("aria-hidden", "true");
  });

  it("la primera tira de cada lado toca el centro y las demás se encadenan hacia el borde", () => {
    const { container } = render(<Certifications />);

    const carta = container.querySelector("[data-card]");
    const [derecha, izquierda] = carta.querySelectorAll(".cert-str > .cert-sp");
    expect(derecha.style.width).toBe("12.5%");
    expect(derecha.style.left).toBe("50%");
    expect(izquierda.style.width).toBe("12.5%");
    expect(izquierda.style.right).toBe("50%");
    // cada tira siguiente va dentro de la anterior, ocupando todo su ancho
    const segunda = derecha.querySelector(":scope > .cert-sn > .cert-sp");
    expect(segunda.style.width).toBe("100%");
    expect(segunda.style.left).toBe("100%");
    // la tira de partida más 3 anidadas = 4 por lado
    expect(derecha.querySelectorAll(".cert-sp")).toHaveLength(3);
  });

  it("ofrece un botón por certificado, por teclado y lector de pantalla", () => {
    render(<Certifications />);

    const botones = screen.getAllByRole("button", { name: /^Ver certificado:/ });
    expect(botones).toHaveLength(data.certifications.length);
    expect(botones[0]).toHaveAccessibleName(
      `Ver certificado: ${data.certifications[0].title}, ${data.certifications[0].institution}, ${data.certifications[0].year}`
    );
  });

  it("al activar un botón abre el certificado y «Cerrar» lo cierra", () => {
    const { container } = render(<Certifications />);
    const dialogo = container.querySelector("dialog");
    expect(dialogo).not.toHaveAttribute("open");

    fireEvent.click(screen.getAllByRole("button", { name: /^Ver certificado:/ })[1]);
    expect(dialogo).toHaveAttribute("open");
    const cert = data.certifications[1];
    expect(
      within(dialogo).getByRole("img", { name: `Certificado: ${cert.title}, ${cert.institution}, ${cert.year}` })
    ).toBeInTheDocument();

    fireEvent.click(within(dialogo).getByRole("button", { name: "Cerrar" }));
    expect(dialogo).not.toHaveAttribute("open");
  });

  it("muestra las aptitudes principales junto al título", () => {
    render(<Certifications />);

    const lista = screen.getByRole("list", { name: "Aptitudes principales" });
    expect(within(lista).getAllByRole("listitem").map((li) => li.textContent)).toEqual(data.certificationSkills);
  });

  it("cada certificado abierto muestra sus aptitudes y, si tiene, sus horas y nota", () => {
    const { container } = render(<Certifications />);
    const dialogo = container.querySelector("dialog");

    data.certifications.forEach((cert, i) => {
      fireEvent.click(screen.getAllByRole("button", { name: /^Ver certificado:/, hidden: true })[i]);

      const aptitudes = within(dialogo).getAllByRole("listitem").map((li) => li.textContent);
      expect(aptitudes).toEqual(cert.skills);
      expect(aptitudes.length).toBeGreaterThan(0);
      expect(dialogo.querySelector(".cert-modal-detail")?.textContent).toBe(cert.detail);
      expect(dialogo).toHaveAccessibleDescription(expect.stringContaining(cert.skills[0]));
    });
  });

  it("un clic sobre una carta también abre su certificado", () => {
    const { container } = render(<Certifications />);

    fireEvent.click(container.querySelectorAll("[data-card]")[2]);
    expect(container.querySelector("dialog")).toHaveAttribute("open");
  });

  it("al medirse a 1440×900 la sección toma 2.880 px y las cartas esperan escondidas", () => {
    simularMedidas({ sectionTop: 0 });
    const { container } = render(<Certifications />);

    expect(container.querySelector("section").style.height).toBe("2880px");
    const carta = container.querySelector("[data-card]");
    expect(Number.parseFloat(carta.style.width)).toBeGreaterThan(200);
    expect(carta.style.visibility).toBe("hidden");
  });

  it("con la sección recorrida hasta el final todas las cartas aterrizaron planas", () => {
    simularMedidas({ sectionTop: -1980 }); // 2880 - 900 = 1980 px de recorrido
    const { container } = render(<Certifications />);

    container.querySelectorAll("[data-card]").forEach((carta) => {
      expect(carta.style.visibility).toBe("visible");
      expect(carta.children[0].style.visibility).toBe("hidden"); // la curva se esconde
      expect(carta.children[1].style.visibility).toBe(""); // la plana se muestra
      expect(carta.style.getPropertyValue("--fill")).toBe("0.000");
    });
  });
});
