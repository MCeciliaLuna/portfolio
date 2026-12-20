# Auditoría SEO — portfolio (20/12/2026)

Rama `seo/auditoria-2026-12-20`, base `2dbf83b`. Fuente: build de producción local (`npm run build` + `vite preview`) y lectura del código. **Sin chequeos remotos ni Lighthouse** (ver «Limitaciones»).

## Resumen: ❌ 7 · ⚠️ 23 · ✅ 39 · ⏭️ 15 · 🔒 19 (103 ítems) | P0: 0 · P1: 8 · P2: 15 · P3: 7

Las severidades cuentan solo los ❌ y ⚠️. IDX-07 e IA-03 repiten la causa de REN-04 y REN-01: se resuelven juntos.

**Lo principal:** no hay ningún P0. Google ve bien la home: título, descripción, Open Graph y JSON-LD están en el HTML crudo. Los problemas reales son tres:

1. `/me` entrega el mismo HTML que la home, así que al compartirla se ve la vista previa de la home.
2. No hay canonical en el HTML crudo.
3. Cualquier URL inexistente responde 200 (soft 404).

## Resultados por bloque

### A — Renderizado (REN)

| ID | Estado | Sev. | Evidencia | Observación |
|---|---|---|---|---|
| REN-01 | ⚠️ | P1 | `evidencia/REN-01-REN-02.txt` | El HTML crudo tiene title, description, og y JSON-LD, pero el contenido (H1, texto, enlaces) solo existe tras ejecutar JS (`<div id="root"></div>`). P1 y no P0: es casi una landing de una URL y los metadatos están en el HTML (matriz 4.4) |
| REN-02 | ❌ | P1 | md5 igual de `/` y `/me` | `/me` hereda title, description y og:url de la home en HTML crudo. Lo correcto solo aparece con JS (`MePage.jsx:34`) |
| REN-03 | ✅ | — | CMD-28 | El HTML base no emite `noindex` |
| REN-04 | ⚠️ | P1 | `evidencia/REN-04.txt` | Una URL inexistente da 200 (`/* → /index.html 200`). Mitigado con `noindex` por JS en `NotFound.jsx:9`. La regla está duplicada en `netlify.toml` y `public/_redirects` |
| REN-05 | ✅ | — | `wc -c` | HTML 7,7 kB; JS más grande 302 kB (< 2 MB) |
| REN-06 | ✅ | — | CMD-03 | `BrowserRouter`; navegación con `<a href>`. `window.location` solo en `ErrorBoundary` |
| REN-07 | ⏭️ | — | — | N/A: no es Next.js |
| REN-08 | ✅ | — | CMD-01 | Sin CRA ni dynamic rendering |
| REN-09 | ✅ | — | `robots.txt`, `ls dist/assets` | No bloquea recursos; assets con hash |
| REN-10 | ⏭️ | — | — | N/A: no es Next.js |
| REN-11 | ✅ | — | Componentes | Las secciones se montan sin interacción (lazy por código, no por clic) |
| REN-12 | ⚠️ | P1 | `index.html:25-46`, `SEO.jsx:31-58` | **Supuesto con alta confianza, no verificado en el DOM:** `react-helmet-async` no borra las etiquetas estáticas de `index.html` que no son suyas. En `/me` quedarían dos `description`, dos `og:title`, dos `og:url` (home y /me), etc. El `<title>` sí se reemplaza. Se verifica con un test o en el navegador antes de corregir |

### B — Rastreo e indexación (IDX)

| ID | Estado | Sev. | Evidencia | Observación |
|---|---|---|---|---|
| IDX-01 | ✅ | — | `public/robots.txt`, curl local 200 `text/plain` | `Allow: /` y `Sitemap:` declarado. En producción: 🔒 |
| IDX-02 | ⚠️ | P3 | `public/sitemap.xml` | Tiene `priority` y `changefreq` (Google los ignora). `lastmod` 2026-12-17 escrito a mano, aunque hubo cambios de contenido después (`git log`): verificar o quitar (P2 por criterio si queda desactualizado) |
| IDX-03 | ❌ | P1 | CMD-04, `seo-check-dist` | No hay canonical en el HTML crudo; solo lo agrega Helmet (`SEO.jsx:58`) |
| IDX-04 | 🔒 | P1 | — | Host y HTTPS: sin chequeo remoto. Subdominio `netlify.app`: Netlify fuerza HTTPS (sin verificar) |
| IDX-05 | 🔒 | P2 | — | Barra final: `/me/` también renderiza MePage por el fallback; el canonical por JS apunta a `/me`. Conducta de Netlify sin verificar |
| IDX-06 | ⏭️ | — | — | Sin redirects permanentes |
| IDX-07 | ⚠️ | P1 | = REN-04 | Soft 404 |
| IDX-08 | ✅ | — | `SEO.jsx:25` | Canonical y og:url salen de la prop `url`, no de `window.location`; sin UTM |
| IDX-09 | ✅ | — | `NotFound.jsx:9` | No hay página de «gracias» (el formulario es AJAX). 404 con `noindex` |
| IDX-10 | 🔒 | P2 | — | Los deploy previews de Netlify: ¿mandan `X-Robots-Tag: noindex`? Sin verificar |
| IDX-11 | ✅ | — | `App.jsx` | URLs en minúscula, sin guiones bajos |
| IDX-12 | ⏭️ | — | — | Sin paginación |

### C — Metadatos y social (MET, SOC)

| ID | Estado | Sev. | Evidencia | Observación |
|---|---|---|---|---|
| MET-01 | ✅ | — | `index.html:23` | Home: «María Cecilia Luna \| Diseño y desarrollo web en Tucumán» (55 caracteres). `/me` → ver REN-02 |
| MET-02 | ✅ | — | `index.html:25` | Única y específica (~150 caracteres) |
| MET-03 | ⚠️ | P2 | `Hero.jsx:39-46`, `data.js:100` | H1 = «Vos contame, yo me encargo.» (lema). La intención del title («Diseño y desarrollo web en Tucumán») está en un `<p>` (`hero.subtitle`) |
| MET-04 | ✅ | — | — | Sin causas de reescritura |
| MET-05 | ⚠️ | P2 | `index.html`, `data.js` | Las keywords propuestas están en title y description, no en el H1. `<meta name="keywords">` en `SEO.jsx:34`: Google la ignora (inofensiva) |
| SOC-01 | ❌ | P1 | = REN-02 | `/me` (linktree, T4: se comparte por IG y WhatsApp) muestra la vista previa de la home. Home: OG completo ✅ |
| SOC-02 | ✅ | — | `public/images/og.jpg` | 1200×630, 84 kB |
| SOC-03 | ✅ | — | `index.html:42-46` | `twitter:card` presente (P3, vigencia [VERIFICAR]) |
| SOC-04 | ⚠️ | P3 | `index.html:5`, `file favicon.ico` | ICO 48×48 y 32×32 ✅; `type="image/ico"` no es el MIME estándar (`image/x-icon`) |
| SOC-05 | ❌ | P3 | — | Sin `WebSite` JSON-LD para el nombre del sitio (ver SCH-02) |

### D — Datos estructurados (SCH)

| ID | Estado | Sev. | Evidencia | Observación |
|---|---|---|---|---|
| SCH-01 | ✅ | — | `index.html:48-120` | `Person` con `sameAs`, `address` (localidad), `worksFor`, `hasCredential`. `Organization` no aplica (marca personal) |
| SCH-02 | ❌ | P2 | — | Falta `WebSite` (`name` + `url`) en la home |
| SCH-03 | ⏭️ | — | — | Sin páginas internas con breadcrumb |
| SCH-04 | ✅ | — | CMD-08 | Sin `aggregateRating`, `review` ni `FAQPage` |
| SCH-05 | ✅ | — | HTML crudo | JSON-LD estático en `index.html`: visible sin JS; `JSON.parse` OK |
| SCH-06 | ⚠️ | P3 | `index.html` vs `data.js` | Empresas y certificaciones escritas a mano en dos lugares (JSON-LD y `data.js`): riesgo de que se desalineen (criterio) |
| SCH-07 | ✅ | — | `index.html:64-72` | `VideoObject` de la entrevista en `subjectOf`. `ProfilePage`: opcional, [VERIFICAR] |
| SCH-08 | 🔒 | P2 | — | Rich Results Test y validator.schema.org: tarea humana |

### E — Core Web Vitals (CWV)

| ID | Estado | Sev. | Evidencia | Observación |
|---|---|---|---|---|
| CWV-01 | 🔒 | P2 | `evidencia/linea-base.txt` | **No verificado:** sin Lighthouse (Node 20 < 22.19, sin red autorizada). Sin datos de campo |
| CWV-02 | ⚠️ | P2 | `Hero.jsx:39-46`, `loaderState.js:9` | LCP probable: foto del hero, con `preload` + `fetchpriority="high"` ✅. **Riesgo:** el Loader de entrada (primera visita) demora el H1 unos 2,4 s (`delay={withLoader ? 2400 : 0}`). Sin medir |
| CWV-03 | ⚠️ | P2 | `ls -la public/images` | La imagen LCP en móvil (`perfil-recorte.webp`, 1194×1194) pesa 245 kB: presupuesto sugerido ≲ 150 kB (criterio). En desktop, 77 kB ✅. `width`/`height` ✅ |
| CWV-04 | ⚠️ | P2 | `index.html:123-128` | Google Fonts externo (2 familias, una variable 200–800) con `display=swap` y preconnect. Alojarlas en el sitio quita un origen de la ruta crítica |
| CWV-05 | ⚠️ | P2 | `build.txt` | JS inicial ≈ 27 kB + 99 kB gzip (antd entero para `ConfigProvider`): dentro del presupuesto de 170 kB, pero antd es el 78 % (deuda conocida, CLAUDE.md) |
| CWV-06 | ✅ | — | CMD-26, `Interview.jsx:123-130` | Sin analítica; el iframe de YouTube con `loading="lazy"` en una sección lazy |
| CWV-07 | 🔒 | P2 | — | INP/TBT sin medir |
| CWV-08 | 🔒 | P2 | — | CLS sin medir. Imágenes con dimensiones ✅ |
| CWV-09 | 🔒 | P2 | `netlify.toml` | Cache inmutable de `/assets/*` ✅; compresión en producción sin verificar |
| CWV-10 | ✅ | — | `vite.config.js` | Vite 5: `manualChunks` objeto es válido (la trampa es de Vite 8) |
| CWV-11 | 🔒 | P2 | — | TTFB sin medir |
| CWV-12 | ✅ | — | `index.html:6` | Viewport presente; mismo contenido en móvil y desktop |
| CWV-13 | ⏭️ | — | — | Informativo |

### F — Contenido y confianza (CON)

| ID | Estado | Sev. | Evidencia | Observación |
|---|---|---|---|---|
| CON-01 | ⚠️ | P2 | `Contact.jsx`, `ContactForm.jsx` | Contacto real (mail, LinkedIn, GitHub) ✅. El formulario envía nombre y mail a un tercero (formsubmit.co) sin aviso de privacidad. **No es asesoramiento legal:** decisión de Ceci |
| CON-02 | ⏭️ | — | — | No es agencia de viajes |
| CON-03 | ⏭️ | — | — | Sin venta online |
| CON-04 | ✅ | — | — | Sin páginas por ciudad ni doorways |
| CON-05 | ⚠️ | P2 | = MET-03 | La intención de la consulta está en el title y el subtítulo, no en el H1 |
| CON-06 | ✅ | — | CLAUDE.md, `References.jsx` | Referencias con consentimiento, texto plano, sin estrellas en schema |
| CON-07 | ⚠️ | P2 | `Loader.jsx`, `loaderState.js` | El Loader de pantalla completa en la primera visita tapa el contenido al cargar (criterio: parecido a un intersticial; se respeta `prefers-reduced-motion`) |
| CON-08 | ✅ | — | CMD-27 | Sin `pushState`, `replaceState` ni `beforeunload` |
| CON-09 | ⏭️ | — | — | Sin blog |
| CON-10 | ⏭️ | — | — | Sin precios |
| CON-11 | ✅ | — | — | Contenido visible sin interacción |
| CON-12 | ✅ | — | — | Sin texto oculto, cloaking ni enlaces pagos |

### G — IA y crawlers (IA)

| ID | Estado | Sev. | Evidencia | Observación |
|---|---|---|---|---|
| IA-01 | ✅ | — | CMD-28 | Sin `nosnippet` ni `max-snippet` |
| IA-02 | ⚠️ | P2 | `public/robots.txt` | Hoy todo permitido (sin reglas por bot), pero sin decisión documentada (DEC-04) |
| IA-03 | ⚠️ | P1 | = REN-01 | Los bots que no ejecutan JS ven metadatos y JSON-LD de la home, pero no el contenido ni el head de `/me` |
| IA-04 | ✅ | — | `public/llms.txt` | Existe, versionado, sin datos sensibles nuevos (el mail ya es público). No priorizar |
| IA-05 | ✅ | — | — | `main` y `nav` presentes (ver A11Y-01) |
| IA-06 | 🔒 | P2 | — | Netlify no tiene WAF propio configurado en el repo; verificar a mano |
| IA-07 | 🔒 | P3 | — | Informe de IA de Search Console |
| IA-08 | 🔒 | P3 | — | Bing |

### H — Localización (LOC)

| ID | Estado | Sev. | Evidencia | Observación |
|---|---|---|---|---|
| LOC-01 | ❌ | P2 | `index.html:2` | `lang="es"` (debería ser `es-AR`); `og:locale es_AR` ✅ |
| LOC-02 | ✅ | — | — | Sin hreflang (monolingüe) |
| LOC-03 | ✅ | — | `index.html:63`, `data.js:7`, `me.json:30` | Mismo mail en los tres lugares; sin teléfono ni dirección exacta publicados |
| LOC-04 | 🔒 | P3 | — | Perfil de Empresa de Google: opcional para freelance (decisión de Ceci) |
| LOC-05 | ⏭️ | — | — | Sin dato |
| LOC-06 | ✅ | — | Copy | Voseo coherente |

### I — Medición (MED)

| ID | Estado | Sev. | Evidencia | Observación |
|---|---|---|---|---|
| MED-01 | 🔒 | P1 | `public/googled576703f3c5aac2f.html` | Hay verificación por archivo HTML (propiedad de prefijo de URL). Una propiedad de dominio no es posible en un subdominio de `netlify.app` |
| MED-02 | 🔒 | P1 | — | Sitemap enviado: verificar a mano |
| MED-03 | 🔒 | P3 | — | Bing Webmaster Tools |
| MED-04 | ❌ | P2 | CMD-26 | Sin eventos de conversión. Severidad bajada de P1 a P2: cada envío del formulario llega por mail, así que los leads se cuentan igual; lo que falta es saber de qué canal vienen |
| MED-05 | ⏭️ | — | — | Sin tags que requieran consentimiento |
| MED-06 | ✅ | — | CMD-29 | Sin UTM internos |
| MED-07 | ⏭️ | P3 | — | Opcional |
| MED-08 | ⏭️ | P3 | — | Opcional (sin CrUX) |
| MED-09 | 🔒 | P2 | — | Exportar la línea base de Search Console antes del deploy |

### J — Accesibilidad (A11Y)

| ID | Estado | Sev. | Evidencia | Observación |
|---|---|---|---|---|
| A11Y-01 | ⚠️ | P2 | grep de landmarks | `lang` (ver LOC-01). Hay `main` y `nav`; no hay `<header>` ni `<footer>` |
| A11Y-02 | ✅ | — | grep de h1–h3 | Un H1 por página; h2 por sección; h3 en tarjetas |
| A11Y-03 | ✅ | — | CMD-27 | Sin `div onClick` |
| A11Y-04 | ✅ | — | grep `<img` | `alt=""` en decorativas; `alt` descriptivo en certificados |
| A11Y-05 | ✅ | — | Tests por label | Formulario con labels |
| A11Y-06 | 🔒 | P3 | — | Contraste: herramienta [VERIFICAR] |
| A11Y-07 | ⚠️ | P3 | `eslint.config.js` | Sin `eslint-plugin-jsx-a11y` |

### K — Calidad y entorno (ENV)

| ID | Estado | Sev. | Evidencia | Observación |
|---|---|---|---|---|
| ENV-01 | 🔒 | P1 | — | Cabeceras de producción y de los deploy previews sin verificar |
| ENV-02 | ⚠️ | P2 | CLAUDE.md | El dominio está fijo en `index.html`, `SEO.jsx`, `sitemap.xml`, `robots.txt` y `llms.txt` |
| ENV-03 | ⏭️ | P3 | — | LHCI requiere Node ≥ 22 |
| ENV-04 | ⚠️ | P3 | — | Sin chequeo SEO post-build (el script del Apéndice E sirve) |
| ENV-05 | ⚠️ | P3 | — | Sin `engines` ni `.nvmrc` (Netlify fija Node 20 en `netlify.toml`) |
| ENV-06 | ✅ | — | Sin `.github` | El deploy es solo Netlify desde `master` |

## Hechos confirmados / Supuestos / Recomendaciones

- **Hechos confirmados** (con comando): `/` y `/me` sirven el mismo HTML; no hay canonical en el HTML crudo; una ruta inexistente da 200 en local y la regla de Netlify hace lo mismo; `lang="es"`; sitemap con `priority` y `changefreq`; la imagen LCP móvil pesa 245 kB; no hay analítica.
- **Supuestos:** REN-12 (metas duplicadas en el DOM por Helmet); que el Loader empeore el LCP (CWV-02); que en producción el comportamiento sea igual al local.
- **Recomendaciones:** ver `02-plan-accion.md`.

## Limitaciones y herramientas que fallaron (G9)

- **Lighthouse:** no está instalado; Lighthouse 13 exige Node ≥ 22.19 y la máquina tiene Node 20.20.2. `npx lighthouse@12` sale a la red y no se autorizó. CWV queda «no verificado».
- **Chequeos remotos** (CMD-12 a CMD-15): no se autorizó salir a la red.
- **DOM renderizado** (CMD-23): no se abrió navegador; REN-12 queda como supuesto.
- **`seo-check-dist`:** marca como P1 el archivo de verificación de Google (falso positivo, se ignora).

## Lista humana preliminar (🔒)

Search Console (propiedad, sitemap, inspección de `/` y `/me`, informe de IA) · Bing Webmaster Tools · cabeceras y 404 de producción · deploy previews con `noindex` · PageSpeed Insights móvil de `/` y `/me` · Rich Results Test · vista previa de `/me` en WhatsApp después del cambio.
