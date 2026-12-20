import { SITE_URL } from "../db/seo.js";

// Arma el HTML de una ruta a partir del index.html del build, cambiando sólo el <head>:
// title, description, Open Graph, Twitter, canonical y robots. Lo usa el plugin de vite.config.js.
// Si no encuentra una etiqueta, falla: mejor un build roto que una vista previa equivocada.

const escapeText = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escapeAttr = (s) => escapeText(s).replace(/"/g, "&quot;");

const replaceOnce = (html, pattern, replacer, label) => {
  if (!pattern.test(html)) {
    throw new Error(`[html-por-ruta] no encontré ${label} en index.html`);
  }
  return html.replace(pattern, replacer);
};

const setMeta = (html, attr, key, value) =>
  replaceOnce(
    html,
    new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`),
    (_, before, after) => `${before}${escapeAttr(value)}${after}`,
    `<meta ${attr}="${key}">`
  );

export const fullUrl = (url) => `${SITE_URL}${url === "/" ? "" : url}`;

export const htmlPorRuta = (baseHtml, { url, title, description, noindex = false }) => {
  let html = replaceOnce(baseHtml, /<title>[^<]*<\/title>/, `<title>${escapeText(title)}</title>`, "<title>");

  html = setMeta(html, "name", "description", description);
  html = setMeta(html, "property", "og:url", fullUrl(url));
  html = setMeta(html, "property", "og:title", title);
  html = setMeta(html, "property", "og:description", description);
  html = setMeta(html, "name", "twitter:title", title);
  html = setMeta(html, "name", "twitter:description", description);

  const canonical = /<link rel="canonical" href="[^"]*" data-rh="true" \/>/;
  if (noindex) {
    // Una página de error no declara canonical y pide no ser indexada
    html = replaceOnce(
      html,
      canonical,
      '<meta name="robots" content="noindex" data-rh="true" />',
      '<link rel="canonical">'
    );
  } else {
    html = replaceOnce(
      html,
      canonical,
      `<link rel="canonical" href="${escapeAttr(fullUrl(url))}" data-rh="true" />`,
      '<link rel="canonical">'
    );
  }
  return html;
};
