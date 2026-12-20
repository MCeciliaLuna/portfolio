# Plan de acción SEO — portfolio (20/12/2026) · Nivel de autonomía: «Todo» (elegido por Ceci el 20/12/2026; P3 incluidos)

## 1. Resumen y alcance propuesto

No hay P0: la home ya entrega título, descripción, Open Graph y JSON-LD en el HTML crudo. Los P1 se reducen a tres causas:

- **`/me` comparte el HTML de la home**, así que su vista previa en redes es la de la home.
- **No hay canonical en el HTML crudo**, y Helmet probablemente duplica metas en el DOM.
- **Una URL inexistente responde 200** (soft 404).

Las tres se resuelven generando en el build un HTML por ruta (`/me` y 404), sin migrar de framework (ver `04-opciones-arquitectura.md`). Ese cambio es de arquitectura: **requiere DEC-02**.

Con nivel B, entran PLN-001 a PLN-004. Con C, también los P2 sin decisiones pendientes.

## 2. Acciones

| Plan ID | Hallazgo | Evidencia | Impacto | Esf. | Prio. | Archivos a tocar | Criterio de aceptación | Dependencias | Estado |
|---|---|---|---|---|---|---|---|---|---|
| PLN-001 | REN-12, IDX-03 | `index.html:25-46`, `SEO.jsx` | Señales duplicadas o contradictorias (dos description u og:url en `/me`); sin canonical en HTML crudo | S | P1 | `index.html`, test nuevo en `src/components/__tests__/` | (a) Un test con jsdom confirma o descarta la duplicación (REN-12). (b) `curl` de `/` muestra 1 canonical absoluto. (c) En el DOM de `/me` hay 1 description, 1 og:url y 1 canonical, apuntando a `/me` | — | [x] `718a375`: test de duplicados rojo sin `data-rh` y verde con él; `dist/index.html` con 1 canonical |
| PLN-002 | REN-02, SOC-01, IA-03 | md5 igual `/` y `/me` | La vista previa de `/me` en WhatsApp e IG muestra la home | M | P1 | `vite.config.js` (plugin de build propio, sin dependencias nuevas), `src/components/SEO.jsx` o un módulo de metadatos compartido | `curl` de `/me` sobre `dist/` devuelve title, description, og:url y canonical de `/me`; build, lint y tests en verde | ⏸ DEC-02, PLN-001 | [x] `718a375`: `dist/me/index.html` con title, description, og:url y canonical de `/me` |
| PLN-003 | REN-04, IDX-07 | `evidencia/REN-04.txt` | Soft 404: cualquier URL inventada es una página 200 | S | P1 | `netlify.toml`, `public/_redirects`, plugin de PLN-002 (genera `dist/404.html` con `noindex`) | `dist/404.html` existe con `noindex`; queda una sola definición de redirects; en un deploy preview, `curl -sI /ruta-xyz` da 404 (tarea humana) | ⏸ DEC-02 | [x] `718a375`: `dist/404.html` con `noindex`; sin regla comodín. 404 en Netlify: 🔒 deploy preview |
| PLN-004 | LOC-01, A11Y-01 | `index.html:2` | Semántica de idioma | S | P2 | `index.html` | `curl` de `/` muestra `<html lang="es-AR">` | — | [x] `03c4082`: `<html lang="es-AR">` en las 3 páginas |
| PLN-005 | SCH-02, SOC-05 | — | Nombre del sitio en Google | S | P2 | `index.html` | Bloque `WebSite` con `name` igual a `og:site_name` y `url` del host; `JSON.parse` OK | — | [x] `03c4082`: `WebSite` con `name` = `og:site_name` |
| PLN-006 | IDX-02 | `public/sitemap.xml` | Higiene | S | P3 | `public/sitemap.xml` | Sin `priority` ni `changefreq`; `lastmod` real (fecha del último cambio de contenido según git) u omitido | Confirmación individual (P3) | [x] `b883951`: sin `priority`, `changefreq` ni `lastmod` (no verificable) |
| PLN-007 | MET-03, MET-05, CON-05 | `Hero.jsx:39`, `data.js:100` | El H1 no lleva la consulta objetivo | S | P2 | `data.js` y quizás `Hero.jsx` y `Hero.css` | Un H1 visible que incluya «diseño y desarrollo web» y «Tucumán», sin romper el diseño (validado por Ceci) | ⏸ DEC-03 | ⏭️ descartado por DEC-03: las palabras clave quedan en el subtítulo del hero |
| PLN-008 | CWV-01, CWV-02, CON-07 | `evidencia/linea-base.txt` | Sin línea base de rendimiento | S | P2 | Ninguno (medición) | LCP, TBT, CLS y Performance en móvil, mediana de 3 corridas, con versión y configuración anotadas | ⏸ DEC-06 | [x] Lighthouse 12.8.2: antes y después en `03-reporte-final.md` |
| PLN-009 | CWV-03 | `public/images/perfil-recorte.webp` 245 kB | LCP móvil | S | P2 | `public/images/perfil-recorte.webp` | ≤ 150 kB sin pérdida visible (validado por Ceci); LCP igual o mejor que la línea base | PLN-008 | [x] `cb709bf`: 245 → 125 kB, misma medida y transparencia |
| PLN-010 | CWV-04 | `index.html:123-128` | Un origen de terceros menos en la ruta crítica | M | P2 | `public/fonts/`, `src/index.css`, `index.html`, `netlify.toml` (CSP) | Sin requests a `fonts.googleapis.com` ni a `gstatic`; la tipografía se ve igual; LCP y CLS iguales o mejores | PLN-008 | [x] `cb709bf`: sin requests a Google Fonts; CSP sin sus orígenes |
| PLN-011 | IA-02 | `public/robots.txt` | Falta documentar la política de bots | S | P2 | `docs/seo/` (y `robots.txt` solo si la decisión lo pide) | Política escrita con fecha | ⏸ DEC-04 | ✅ DEC-04: se deja todo permitido (sin reglas por bot); política documentada acá |
| PLN-012 | MED-04 | CMD-26 | No se sabe de qué canal vienen los leads | M | P2 | Según la decisión (CSP incluida) | Según la decisión | ⏸ DEC-05 | ⏭️ descartado por DEC-05: sin analítica; los leads se cuentan por mail |
| PLN-013 | CON-01 | `ContactForm.jsx` | Confianza y privacidad del formulario | S | P2 | Texto bajo el formulario (lo redacta o valida Ceci) | Aviso visible de que el envío pasa por formsubmit.co | ⏸ DEC-08 | [x] `384c1c8`: aviso bajo el botón, leído por lectores de pantalla (`aria-describedby`) |
| PLN-014 | ENV-02 | 5 archivos con el dominio | Riesgo de olvido al cambiar de dominio | M | P2 | `vite.config.js` (reemplazo en build), `SEO.jsx` | El dominio vive en un solo lugar; el build genera los demás | ⏸ DEC-07 | ⏭️ cerrado por DEC-07: el dominio es definitivo; quedan los 6 lugares listados en CLAUDE.md |
| PLN-015 | A11Y-01 | grep de landmarks | Landmarks `header` y `footer` | S | P3 | `Navbar.jsx`, `Contact.jsx` | Sin cambio visual; tests en verde | Confirmación individual | ⚠️ parcial `77389d8`: `<header>` ✅; `<footer>` no aplicado (exige sacar el pie de `<main>`: cambio de layout) |
| PLN-016 | SOC-04, MET-05 | `index.html:5`, `SEO.jsx:34` | Higiene | S | P3 | `index.html`, `SEO.jsx` | `type="image/x-icon"`; sin `meta keywords` | Confirmación individual | [x] `03c4082`: `image/x-icon`; sin `meta keywords` |
| PLN-017 | ENV-04, ENV-05, A11Y-07, SCH-06 | — | Prevención | M | P3 | `scripts/`, `package.json`, `.nvmrc` | Script `seo:check` post-build; versión de Node documentada | Confirmación individual | ⚠️ parcial `b883951`: `npm run seo:check` y `.nvmrc` ✅; `eslint-plugin-jsx-a11y` no instalado (dependencia nueva, requiere OK) |
| PLN-018 | Lista humana | — | Medición y validación real | — | — | — | Sección 4 completa | Deploy | [ ] ver sección 4 |

## 3. Decisiones que requieren a Ceci

| DEC | Pregunta | Opciones (★ = recomendación) | Qué bloquea | Respuesta |
|---|---|---|---|---|
| DEC-01 | Nivel de autonomía | A (solo documentos) · **B ★** (P0/P1) · C (hasta P2) | Fase 4 | «Todo» (20/12/2026) |
| DEC-02 | ¿Cómo damos HTML propio a `/me` y 404 real? | **A ★** plugin de build propio que genera `me/index.html` y `404.html` · B prerender completo con `vite-react-ssg` · C dejar como está (detalle en `04-opciones-arquitectura.md`) | PLN-002, PLN-003 | A, plugin de build (20/12/2026) |
| DEC-03 | H1 del Hero (propuesta de copy a validar) | **A ★** sumar dentro del H1 una línea chica tipo antetítulo: «Diseño y desarrollo web en Tucumán», con el lema como parte visual · B el subtítulo pasa a ser el H1 y el lema queda como `<p>` destacado · C dejar el lema | PLN-007 | C: el H1 queda como está; las palabras clave van en el subtítulo (20/12/2026) |
| DEC-04 | Política de bots de IA | **1 ★** permitir buscadores y asistentes y decidir aparte el entrenamiento (hoy: todo permitido, sin reglas) · 2 permitir todo (dejar igual y documentar) · 3 bloquear solo entrenamiento · 4 bloquear todos (no recomendada) | PLN-011 | 2: permitir todo y documentar (20/12/2026). Revisar si cambia la política de algún operador |
| DEC-05 | Medición de conversiones | **A ★** nada por ahora (los leads llegan por mail) · B Netlify Analytics (del lado del servidor, pago, sin cookies) · C GA4 o Clarity (requiere CSP y una decisión de consentimiento) | PLN-012 | A: nada por ahora (20/12/2026) |
| DEC-06 | Medición de CWV | **A ★** `npx lighthouse@12` (compatible con Node 20 [VERIFICAR]; sale a la red para descargarlo) · B la mide Ceci con PageSpeed Insights · C sin medición | PLN-008 a PLN-010 | A, se usó 12.8.2 (20/12/2026) |
| DEC-07 | ¿El dominio `mcecilialuna-dev.netlify.app` es definitivo? | Sí · No, hay un dominio propio en camino (conviene esperar para PLN-014) | PLN-014 | Sí, es definitivo (20/12/2026) |
| DEC-08 | ¿Aviso de privacidad del formulario? | Sí, texto breve (lo valida Ceci; no es asesoramiento legal) · No | PLN-013 | Sí: aviso breve (20/12/2026). Texto a validar por Ceci |

## 4. Tareas humanas (no son código)

- [ ] Search Console: confirmar la propiedad (verificación por archivo HTML), enviar `sitemap.xml` e inspeccionar `/` y `/me`
- [ ] Exportar la línea base de Search Console **antes** del deploy, sin usar la ventana de la core update del 02/12 al 18/12/2026
- [ ] Tras el deploy: `curl -sI` de una ruta inexistente (esperado 404), de `/robots.txt` y de `/sitemap.xml`
- [ ] Revisar si los deploy previews de Netlify mandan `X-Robots-Tag: noindex`
- [ ] Probar la vista previa de `/me` pegando el link en WhatsApp sin enviarlo, y en el Sharing Debugger de Facebook
- [ ] Rich Results Test y validator.schema.org sobre la home
- [ ] PageSpeed Insights móvil de `/` y `/me` (si se elige DEC-06 B)
- [ ] Bing Webmaster Tools (opcional, importando desde Search Console)
- [ ] Push y deploy (los hace Ceci)

## 5. Fuera de alcance, riesgos e ítems [VERIFICAR]

- **Fuera de alcance:** quitar antd (CWV-05, deuda conocida, cambio aparte); subir Vite, React o React Router de versión mayor.
- **Riesgo PLN-001:** el truco de marcar las etiquetas estáticas para que Helmet las reemplace depende de cómo se comporta `react-helmet-async` 3. [VERIFICAR] con un test antes de aplicarlo.
- **Riesgo PLN-002/003:** sacar el fallback `/* → /index.html` deja sin ruta a cualquier URL nueva del router que no tenga su HTML generado. Hay que mantener la lista cerrada de rutas.
- **[VERIFICAR] en un deploy preview:** que Netlify sirva `/me` desde `me/index.html` sin redirigir a `/me/` (pretty URLs) y que `404.html` salga con status 404.
- **[VERIFICAR]:** compatibilidad de `lighthouse@12` con Node 20 (`npm view lighthouse@12 engines`).
| DEC-09 | Loader de entrada frente al LCP | A que no retrase el H1 · **B** dejarlo · C una vez por sesión | LCP de laboratorio | B: queda como está (20/12/2026). El LCP de laboratorio de `/` (3,3 s) se acepta como costo de diseño |
