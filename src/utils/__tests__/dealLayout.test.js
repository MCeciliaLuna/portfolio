import { describe, it, expect } from "vitest";
import { DEAL_CONFIG, DEAL_CONFIG_PHONE, clamp, dealConfigFor, dealFrame, layoutDeal } from "../dealLayout";

describe("clamp", () => {
  it("limita al rango (0 a 1 por defecto)", () => {
    expect(clamp(-3)).toBe(0);
    expect(clamp(0.4)).toBe(0.4);
    expect(clamp(9)).toBe(1);
    expect(clamp(5, 2, 4)).toBe(4);
  });
});

describe("layoutDeal", () => {
  it("en 1440×900 con 7 cartas arma 4 columnas y la sección mide 2.880 px, como el wireframe", () => {
    const layout = layoutDeal(1440, 900, 7);

    expect(layout.cols).toBe(4);
    expect(layout.rows).toBe(2);
    expect(layout.overflow).toBe(0);
    expect(layout.sectionHeight).toBe(2880);
    expect(layout.h / layout.w).toBeCloseTo(DEAL_CONFIG.aspect, 5);
  });

  it("la grilla es simétrica y las cartas de la mitad izquierda entran por la izquierda", () => {
    const { grid, side } = layoutDeal(1440, 900, 7);

    expect(grid[0].x).toBeCloseTo(-grid[3].x, 5);
    expect(grid[1].x).toBeCloseTo(-grid[2].x, 5);
    expect(grid[4].y).toBeGreaterThan(grid[0].y); // segunda fila más abajo
    expect(side).toEqual([-1, -1, 1, 1, -1, -1, 1]);
  });

  it("en un teléfono va una sola columna, alternando el lado de entrada, y la grilla desborda", () => {
    const layout = layoutDeal(390, 844, 7);

    expect(layout.cols).toBe(1);
    expect(layout.rows).toBe(7);
    expect(layout.w).toBeLessThanOrEqual(520);
    expect(layout.side).toEqual([-1, 1, -1, 1, -1, 1, -1]);
    expect(layout.overflow).toBeGreaterThan(0);
    expect(layout.sectionHeight).toBe(Math.round(DEAL_CONFIG_PHONE.length * 844 + layout.overflow * 1.6));
  });

  it("en un teléfono usa la maqueta del tablero mobile: 16 % arriba, 10 % abajo y 3,4 pantallas", () => {
    expect(dealConfigFor(390)).toBe(DEAL_CONFIG_PHONE);
    expect(dealConfigFor(640)).toBe(DEAL_CONFIG);
    expect(DEAL_CONFIG_PHONE).toMatchObject({ columns: 1, length: 3.4, headroom: 0.16, footroom: 0.1 });

    const { grid, h } = layoutDeal(390, 844, 7);
    // La primera carta arranca debajo del 16 % reservado al título
    expect(grid[0].y - h / 2 + 844 / 2).toBeCloseTo(844 * 0.16, 5);
  });

  it("en desktop la grilla ocupa el mismo ancho que el título (márgenes de 120 px)", () => {
    const ancho = ({ w, cols, gap }) => cols * w + (cols - 1) * gap;

    expect(ancho(layoutDeal(1425, 900, 7))).toBeCloseTo(1425 - 240, 5);
    expect(layoutDeal(1425, 900, 7).w).toBeCloseTo(281.3, 1);
    expect(ancho(layoutDeal(1905, 1080, 7))).toBeCloseTo(1905 - 240, 5);
  });

  it("en pantallas medianas nunca es más angosta que el tope del wireframe (90 % hasta 1100 px)", () => {
    const { w, cols, gap } = layoutDeal(1024, 768, 7);

    expect(cols * w + (cols - 1) * gap).toBeCloseTo(1024 * 0.9, 5);
  });

  it("con movimiento reducido la sección sólo mide la pantalla más el recorrido de la grilla", () => {
    expect(layoutDeal(1440, 900, 7, DEAL_CONFIG, true).sectionHeight).toBe(900);
    const phone = layoutDeal(390, 844, 7, DEAL_CONFIG, true);
    expect(phone.sectionHeight).toBe(Math.round(844 + phone.overflow * 1.6));
  });

  it("con una sola carta no rompe", () => {
    const layout = layoutDeal(1440, 900, 1);

    expect(layout.cols).toBe(1);
    expect(layout.grid).toHaveLength(1);
    expect(Number.isFinite(layout.w)).toBe(true);
  });
});

describe("dealFrame", () => {
  const W = 1440;
  const H = 900;
  const layout = layoutDeal(W, H, 7);

  it("al principio ninguna carta se ve", () => {
    const { cards } = dealFrame({ layout, W, H, P: 0 });

    expect(cards.every((c) => !c.visible)).toBe(true);
  });

  it("las cartas salen de a una, en orden", () => {
    const { cards } = dealFrame({ layout, W, H, P: 0.3 });
    const visibles = cards.map((c) => c.visible);

    expect(visibles[0]).toBe(true);
    expect(visibles[6]).toBe(false);
    const primeraOculta = visibles.indexOf(false);
    expect(visibles.slice(primeraOculta).every((v) => !v)).toBe(true);
  });

  it("mientras vuelan están curvadas y con el relleno de color en marcha", () => {
    const { cards } = dealFrame({ layout, W, H, P: 0.3 });
    const volando = cards.find((c) => c.visible && !c.flat);

    expect(volando).toBeDefined();
    expect(Number(volando.vars["--fill"])).toBeGreaterThan(0);
    expect(Number(volando.vars["--sh"])).toBeGreaterThan(0);
  });

  it("al final todas aterrizaron: planas, en su celda y sin relleno", () => {
    const { cards, form, pan } = dealFrame({ layout, W, H, P: 1 });

    expect(pan).toBe(0);
    expect(form).toBeCloseTo(1, 5);
    cards.forEach((card, i) => {
      expect(card.visible).toBe(true);
      expect(card.flat).toBe(true);
      expect(card.vars["--fill"]).toBe("0.000");
      expect(card.transform).toContain(`translate3d(${layout.grid[i].x.toFixed(1)}px,${layout.grid[i].y.toFixed(1)}px,0.0px)`);
    });
  });

  it("el lado interior de la hoja se curva más que el exterior", () => {
    const { cards } = dealFrame({ layout, W, H, P: 0.2 });
    const izquierda = cards[0]; // entra por la izquierda (side -1): --r es el lado curvo
    const derecha = cards[2]; // entra por la derecha: --l es el lado curvo

    if (izquierda.visible) {
      expect(Number(izquierda.vars["--r"])).toBeGreaterThanOrEqual(Number(izquierda.vars["--l"]));
    }
    if (derecha.visible) {
      expect(Number(derecha.vars["--l"])).toBeGreaterThanOrEqual(Number(derecha.vars["--r"]));
    }
  });

  it("con movimiento reducido todo está aterrizado y plano desde el principio", () => {
    const { cards } = dealFrame({ layout, W, H, P: 0, reduced: true });

    expect(cards.every((c) => c.visible && c.flat)).toBe(true);
    expect(cards.every((c) => c.vars["--fill"] === "0.000")).toBe(true);
  });

  it("si las cartas no entran, la grilla sube hasta mostrar las últimas", () => {
    const phone = layoutDeal(390, 844, 7);
    const arriba = dealFrame({ layout: phone, W: 390, H: 844, P: 0.1 });
    const abajo = dealFrame({ layout: phone, W: 390, H: 844, P: 1 });

    expect(arriba.pan).toBe(0);
    expect(abajo.pan).toBeCloseTo(phone.overflow, 5);
  });
});
