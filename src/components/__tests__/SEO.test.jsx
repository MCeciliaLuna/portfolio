import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import SEO from "../SEO";
import { routesMeta } from "../../db/seo";

const SITE = "https://mcecilialuna-dev.netlify.app";

// Helmet actualiza el <head> de forma asíncrona
const meta = async (selector) => {
  await waitFor(() => expect(document.head.querySelector(selector)).not.toBeNull());
  return document.head.querySelector(selector).getAttribute("content");
};

const montar = (props) =>
  render(
    <HelmetProvider>
      <SEO {...props} />
    </HelmetProvider>
  );

describe("SEO", () => {
  it("por defecto usa la imagen Open Graph de 1200×630 con URL absoluta, texto alternativo y medidas", async () => {
    montar();

    expect(await meta('meta[property="og:image"]')).toBe(`${SITE}/images/og.jpg`);
    expect(await meta('meta[name="twitter:image"]')).toBe(`${SITE}/images/og.jpg`);
    expect(await meta('meta[property="og:image:width"]')).toBe("1200");
    expect(await meta('meta[property="og:image:height"]')).toBe("630");
    expect(await meta('meta[property="og:image:type"]')).toBe("image/jpeg");
    expect(await meta('meta[property="og:image:alt"]')).toMatch(/vos contame, yo me encargo/i);
    expect(await meta('meta[name="twitter:image:alt"]')).toMatch(/Tucumán/);
  });

  it("completa con el dominio una imagen pasada como ruta relativa", async () => {
    montar({ image: "/images/perfil-hero.webp", title: "Enlaces" });

    expect(await meta('meta[property="og:image"]')).toBe(`${SITE}/images/perfil-hero.webp`);
    // sin las medidas de la imagen por defecto, que no valen para otra imagen
    expect(document.head.querySelector('meta[property="og:image:width"]')).toBeNull();
    expect(await meta('meta[property="og:image:alt"]')).toBe("Enlaces");
  });

  it("respeta una imagen que ya viene con URL completa", async () => {
    montar({ image: "https://ejemplo.test/foto.png" });

    expect(await meta('meta[property="og:image"]')).toBe("https://ejemplo.test/foto.png");
  });

  it("arma la URL canónica con el dominio: sin barra final en la raíz y con la ruta en las demás", async () => {
    const { unmount } = montar({ url: "/" });
    await waitFor(() => expect(document.head.querySelector('link[rel="canonical"]')).not.toBeNull());
    expect(document.head.querySelector('link[rel="canonical"]').getAttribute("href")).toBe(SITE);
    unmount();

    montar({ url: "/me" });
    await waitFor(() => expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(`${SITE}/me`));
    expect(await meta('meta[property="og:url"]')).toBe(`${SITE}/me`);
  });

  it("pide no indexar sólo cuando se lo indica (página 404), y entonces no declara canonical", async () => {
    const { unmount } = montar({ noindex: true });
    expect(await meta('meta[name="robots"]')).toBe("noindex");
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
    unmount();

    montar();
    await waitFor(() => expect(document.head.querySelector('meta[name="description"]')).not.toBeNull());
    expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
  });

  describe("con las etiquetas estáticas de index.html en el <head>", () => {
    const indexHtml = readFileSync(resolve(__dirname, "../../../index.html"), "utf8");
    const headDeIndex = indexHtml.match(/<head>([\s\S]*)<\/head>/)[1];

    afterEach(() => {
      document.head.innerHTML = "";
    });

    it("en /me las reemplaza en vez de sumar duplicadas", async () => {
      document.head.innerHTML = headDeIndex;
      montar(routesMeta.me);

      await waitFor(() =>
        expect(document.head.querySelector('meta[name="description"]').getAttribute("content")).toBe(
          routesMeta.me.description
        )
      );
      for (const selector of [
        'meta[name="description"]',
        'meta[property="og:url"]',
        'meta[property="og:title"]',
        'meta[name="twitter:title"]',
        'link[rel="canonical"]',
      ]) {
        expect(document.head.querySelectorAll(selector), selector).toHaveLength(1);
      }
      expect(document.head.querySelector('link[rel="canonical"]').getAttribute("href")).toBe(`${SITE}/me`);
    });
  });
});
