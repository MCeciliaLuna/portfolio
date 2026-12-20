import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { htmlPorRuta, fullUrl } from "../htmlPorRuta";
import { routesMeta } from "../../db/seo";

// El index.html real del repo: si alguien cambia el formato de una etiqueta, el test lo detecta
const indexHtml = readFileSync(resolve(__dirname, "../../../index.html"), "utf8");

const contar = (html, re) => (html.match(re) || []).length;
const meta = (html, attr, key) =>
  html.match(new RegExp(`<meta ${attr}="${key}" content="([^"]*)"`))?.[1];

describe("htmlPorRuta", () => {
  it("arma el <head> de /me con su título, descripción, URL y canonical", () => {
    const html = htmlPorRuta(indexHtml, routesMeta.me);
    const { title, description } = routesMeta.me;
    const url = fullUrl(routesMeta.me.url);

    expect(html).toContain(`<title>${title}</title>`);
    expect(meta(html, "name", "description")).toBe(description);
    expect(meta(html, "property", "og:title")).toBe(title);
    expect(meta(html, "property", "og:description")).toBe(description);
    expect(meta(html, "property", "og:url")).toBe(url);
    expect(meta(html, "name", "twitter:title")).toBe(title);
    expect(html).toContain(`<link rel="canonical" href="${url}" data-rh="true" />`);
    // una sola de cada una, y sin noindex
    expect(contar(html, /<title>/g)).toBe(1);
    expect(contar(html, /name="description"/g)).toBe(1);
    expect(contar(html, /rel="canonical"/g)).toBe(1);
    expect(html).not.toMatch(/noindex/);
  });

  it("la 404 pide no indexar y no declara canonical", () => {
    const html = htmlPorRuta(indexHtml, routesMeta.notFound);

    expect(html).toContain('<meta name="robots" content="noindex" data-rh="true" />');
    expect(html).not.toMatch(/rel="canonical"/);
    expect(html).toContain(`<title>${routesMeta.notFound.title}</title>`);
  });

  it("no toca el resto del documento (JSON-LD, scripts, root)", () => {
    const html = htmlPorRuta(indexHtml, routesMeta.me);

    expect(html).toContain('<script type="application/ld+json">');
    expect(html).toContain('<div id="root"></div>');
    expect(meta(html, "property", "og:image")).toBe(meta(indexHtml, "property", "og:image"));
  });

  it("escapa comillas y signos en los textos", () => {
    const html = htmlPorRuta(indexHtml, { url: "/x", title: 'A & "B" <c>', description: 'd "e"' });

    expect(html).toContain("<title>A &amp; \"B\" &lt;c&gt;</title>");
    expect(meta(html, "name", "description")).toBe("d &quot;e&quot;");
  });

  it("falla si index.html perdió una etiqueta que tiene que reemplazar", () => {
    const sinDescripcion = indexHtml.replace(/<meta name="description"[^>]*>/, "");

    expect(() => htmlPorRuta(sinDescripcion, routesMeta.me)).toThrow(/description/);
  });
});
