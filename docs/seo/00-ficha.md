# Ficha técnica — portfolio (generada el 20/12/2026, rama seo/auditoria-2026-12-20, base 2dbf83b)

## Valores de entrada

| Placeholder | Valor | Origen |
|---|---|---|
| `{{REPO}}` | portfolio (`package.json`: `portfolio-nuevo`) | Carpeta y `package.json` |
| `{{DOMINIO_PRODUCCION}}` | `https://mcecilialuna-dev.netlify.app` | Detectado en `src/components/SEO.jsx:6` e `index.html:30`. **Sin chequeos remotos**: no se autorizó salir a la red |
| `{{DOMINIO_STAGING}}` | — (Netlify genera deploy previews, no hay staging propio) | `netlify.toml` |
| `{{OBJETIVO_NEGOCIO}}` | Supuesto: captar consultas de diseño y desarrollo web de PyMEs y profesionales de Tucumán | Copy de `index.html:25`. **A confirmar por Ceci** |
| `{{KEYWORDS_PRIMARIAS}}` | Propuestas: «diseño web tucumán», «desarrollo web tucumán» | `SEO.jsx:17`. Sin datos de volumen. **A confirmar** |
| `{{CONVERSION_PRINCIPAL}}` | Formulario (formsubmit.co) y, en segundo lugar, mail y LinkedIn | `ContactForm.jsx`, `Contact.jsx`, `me.json` |
| `{{NIVEL_AUTONOMIA}}` | A por defecto, mientras Ceci no elija (recomendado: B) | Regla 0.2 del prompt |

## Stack

| Ítem | Valor | Evidencia |
|---|---|---|
| Framework y versión | Vite 5 (`^5.3.1`) + `@vitejs/plugin-react` 4 | `package.json` |
| React, router y head | React 18.3, React Router DOM 6.30 (`BrowserRouter`), `react-helmet-async` 3 | `package.json`, `src/App.jsx:22`, `src/main.jsx:9` |
| Modo de salida | SPA renderizada en el navegador (CSR): un único `index.html` | `vite.config.js`, md5 igual para `/` y `/me` (`evidencia/REN-01-REN-02.txt`) |
| Gestor y Node | npm (`package-lock.json`); Node v20.20.2 local, `NODE_VERSION = "20"` en Netlify; sin `engines` ni `.nvmrc` | `node -v`, `netlify.toml` |
| Build | `vite build` → `dist/`; `manualChunks` objeto (`vendor`, `antd`) | `vite.config.js` |
| Hosting | Netlify: fallback `/* → /index.html 200` (en `netlify.toml` y en `public/_redirects`), CSP, cache inmutable de `/assets/*` | `netlify.toml`, `public/_redirects` |
| Variables de entorno (solo nombres) | `VITE_REFERENCES_API_URL`. El dominio está fijo en el código (5 archivos) | CLAUDE.md del repo, `SEO.jsx:6` |
| i18n | No hay. `<html lang="es">` | `index.html:2` |
| Analítica, terceros y consentimiento | Sin analítica ni banner. Terceros: Google Fonts, iframe de youtube-nocookie (`loading="lazy"`), formsubmit.co y la API de Referencias | CMD-26, `netlify.toml` (CSP) |
| Archivos SEO | `robots.txt`, `sitemap.xml` (2 URL), `llms.txt`, archivo de verificación de Google, `images/og.jpg` 1200×630 (84 kB), `favicon.ico` 48 y 32 px, JSON-LD `Person` en `index.html` | `ls public` |
| Línea base | lint OK · 132 tests OK · build OK | `evidencia/linea-base.txt` |
| Skills y herramientas | Usada: `superpowers:using-superpowers` (proceso). Disponibles sin usar: `seo-audit` (se siguió el método del prompt), `search-seo-skills:*` (sin conector de Search Console: se descartan), `core-web-vitals` (sin medición posible), Claude in Chrome (comparación de DOM renderizado, pendiente de autorización). Sin subagentes: un solo agente | K1 y K6 |

## Rutas públicas detectadas

| Ruta | Tipo de página | ¿Indexable? | Fuente |
|---|---|---|---|
| `/` | T5 marca personal + T3 captación (una sola página con anclas) | Sí | `src/App.jsx:27` |
| `/me` | T4 linktree / bio-link | Sí (está en el sitemap) | `src/App.jsx:28` |
| `*` | 404 | No (`noindex` por JS) | `src/App.jsx:29`, `NotFound.jsx:9` |

## Clasificación del proyecto

| Ruta | Tipo | Confianza | Evidencia | Política de indexación propuesta |
|---|---|---|---|---|
| `/` | T5 + T3 | Alta: JSON-LD `Person`, bio y credenciales, formulario «Charlemos», copy «Diseño y desarrollo web en Tucumán» | `index.html:48-120`, `Contact.jsx`, `data.js` (hero) | Indexar |
| `/me` | T4 | Alta: lista de enlaces, sin secciones de contenido, ruta corta para compartir en redes | `MePage.jsx`, `me.json` | Indexar como página de marca, o `noindex` si se considera duplicada (DEC-02, criterio) |
| `*` | 404 | Alta | `NotFound.jsx` | `noindex` y status 404 real |

Estrategia según la matriz 4.4 (SPA Vite, landing casi única): metadatos completos en `index.html` y contenido crítico en HTML. El prerender es recomendable porque `/me` necesita OG propio.

## Preguntas abiertas para Ceci

Ver «Decisiones que requieren a Ceci» en `02-plan-accion.md`.
