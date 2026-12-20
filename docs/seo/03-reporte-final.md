# Reporte final SEO — portfolio (20/12/2026)

Rama `seo/auditoria-2026-12-20` · base `2dbf83b` · final: ver `git log 2dbf83b..HEAD`. **Nada fue publicado:** sin push ni deploy.

## 1. Resumen ejecutivo

- **Logrado:**
  - `/me` tiene su propio `<head>` en el HTML que sirve el hosting, así que su vista previa en WhatsApp e IG deja de ser la de la home.
  - Las URLs inexistentes ya no responden 200 (falta confirmarlo en Netlify).
  - Helmet ya no duplica metas.
  - El HTML crudo tiene canonical.
  - El sitio declara `es-AR` y el nombre del sitio en JSON-LD.
  - Las fuentes se alojan en el sitio.
  - Performance en móvil (laboratorio) pasó de 0,77 a 0,90 y el LCP bajó 737 ms.
- **Falta:** solo las verificaciones en producción (sección 5). El LCP de laboratorio (3,3 s) queda por encima de 2,5 s por decisión de diseño (DEC-09).
- **Riesgo general: bajo.** Un único cambio sensible: se sacó la regla comodín de Netlify, y hay que probarla en un deploy preview antes de mergear (sección 7).

## 2. Qué se hizo

| PLN | Hallazgo | Commit | Estado | Evidencia |
|---|---|---|---|---|
| — | Auditoría y plan | `4e56863` | ✅ | `00-ficha.md`, `01-auditoria.md`, `02-plan-accion.md` |
| PLN-001 | REN-12, IDX-03 | `718a375` | ✅ | `SEO.test.jsx`: falla sin `data-rh` y pasa con él |
| PLN-002 | REN-02, SOC-01, IA-03 | `718a375` | ✅ | `htmlPorRuta.test.js`; `dist/me/index.html` con title, description, og:url y canonical de `/me` |
| PLN-003 | REN-04, IDX-07 | `718a375` | ✅ local / 🔒 Netlify | `dist/404.html` con `noindex`; `netlify.toml` sin comodín; `public/_redirects` borrado |
| PLN-004 | LOC-01 | `03c4082` | ✅ | `<html lang="es-AR">` en las 3 páginas generadas |
| PLN-005 | SCH-02, SOC-05 | `03c4082` | ✅ | JSON-LD `WebSite` |
| PLN-016 | SOC-04, MET-05 | `03c4082` | ✅ | `image/x-icon`; sin `meta keywords` |
| PLN-008 | CWV-01 | — | ✅ | `evidencia/CWV-01.txt` |
| PLN-009 | CWV-03 | `cb709bf` | ✅ | `perfil-recorte.webp` 245 → 125 kB, 1194×1194, con transparencia |
| PLN-010 | CWV-04 | `cb709bf` | ✅ | 0 requests a Google Fonts; CSP sin `fonts.googleapis.com` ni `fonts.gstatic.com` |
| PLN-006 | IDX-02 | `b883951` | ✅ | `sitemap.xml` solo con `<loc>` |
| PLN-017 | ENV-04, ENV-05 | `b883951` | ⚠️ parcial | `npm run seo:check` y `.nvmrc`; sin `jsx-a11y` (dependencia nueva) |
| PLN-015 | A11Y-01 | `77389d8` | ⚠️ parcial | `<header>` con test de landmark; `<footer>` pendiente |
| PLN-014 | ENV-02 | `718a375` | ⚠️ parcial | El dominio de `SEO.jsx` y del plugin vive en `src/db/seo.js` |
| PLN-013 | CON-01 | `384c1c8` | ✅ | Aviso bajo el botón; test con `toHaveAccessibleDescription` |
| PLN-007, 011, 012, 014 | MET-03, IA-02, MED-04, ENV-02 | — | Cerrados por decisión | DEC-03, DEC-04, DEC-05, DEC-07 (sección 6) |

## 3. Evidencia de verificación (20/12/2026, sobre el último commit)

| Gate | Resultado |
|---|---|
| VG-01 | `npm run lint` exit 0 · `npx vitest run` 22 archivos, 140 tests en verde (antes 21 y 132) · `npm run build` exit 0 |
| VG-02 | `npm run seo:check`: `/` y `/me` con title, description, canonical absoluto, og:* y `lang="es-AR"`; `noindex` solo en `/404`. Pendiente: «sin `<h1>` en HTML inicial» (REN-01, aceptado con la opción A) |
| VG-03 | Title, description y canonical distintos entre `/` y `/me` |
| VG-04 | `robots.txt` sin cambios (`Allow: /` + `Sitemap:`); sitemap con 2 URL del host, sin `lastmod`, `priority` ni `changefreq` |
| VG-05 | Sin enlaces internos rotos (`seo:check`) |
| VG-06 | Lighthouse móvil, mediana de 3: LCP 3.319 ms (objetivo 2,5 s: **no cumple**, mejoró 737 ms), CLS 0, TBT 102 ms, Performance 0,90 ✅ |
| VG-07 | Sin errores nuevos de a11y por grep; se sumó el landmark `banner` |
| VG-08 | Solo archivos previstos. Sin secretos. Sin dependencias nuevas. `netlify.toml` cambió según el plan aprobado (redirects y CSP) |
| VG-09 | Ver sección 2 |
| VG-10 | `/` y `/me` siguen existiendo. `/me/` y las URLs con hash siguen igual. **Se quitó el comodín:** cualquier ruta que no sea `/` ni `/me` da 404 (comportamiento buscado) |

## 4. Métricas antes y después

Lighthouse 12.8.2, móvil simulado, `vite preview`; detalle en `evidencia/CWV-01.txt`.

| Métrica | Antes (20/12/2026) | Después (20/12/2026) | Δ | Estado |
|---|---|---|---|---|
| LCP `/`, mediana de 3 | 4.056 ms | 3.319 ms | −737 ms | ⚠️ > 2,5 s |
| TBT `/` | 174 ms | 102 ms | −72 ms | ✅ |
| CLS `/` | 0,000 (una corrida 0,132) | 0,000 en las 3 | — | ✅ |
| Performance `/` | 0,77 | 0,90 | +0,13 | ✅ |
| `/me`, 1 corrida: Performance y LCP | 0,89 · 3.456 ms | 0,93 · 2.950 ms | −506 ms | ⚠️ |
| Imagen LCP móvil | 245 kB | 125 kB | −49,14 % (base: peso anterior) | ✅ |
| Rutas con `<head>` propio en HTML crudo | 1/2 | 2/2 | | ✅ |
| Rutas con contenido completo en HTML crudo | 0/2 | 0/2 | | ⚠️ aceptado (opción A) |
| URLs indexables en el sitemap | 2/2 | 2/2 | | ✅ |
| Bloques JSON-LD válidos | 1 | 2 | +1 | ✅ |
| Datos de campo (CrUX) | no verificado: sitio sin datos de campo conocidos | — | | 🔒 |

**Límites de la medición:** es laboratorio contra localhost (sin la latencia ni la compresión de Netlify). El Loader de entrada corre en cada medición porque Lighthouse no activa `prefers-reduced-motion`.

## 5. Pendientes humanos

- [ ] Revisar la rama: `git log 2dbf83b..HEAD` y `git diff 2dbf83b..HEAD`
- [ ] **Antes de mergear:** abrir un deploy preview en Netlify y comprobar:
  - `/` y `/me` dan 200 y `/me` **no** redirige a `/me/`
  - `/ruta-xyz` da 404 con la página de error
  - `/robots.txt`, `/sitemap.xml`, `/llms.txt` y `/CV-cecilia.pdf` siguen respondiendo
  - las fuentes se ven y la consola no muestra errores de CSP
- [ ] Push y deploy (los hacés vos)
- [ ] Search Console: enviar el sitemap, inspeccionar `/` y `/me` y pedir indexación de `/me`
- [ ] Vista previa de `/me`: pegar el link en WhatsApp sin enviarlo y probarlo en el Sharing Debugger de Facebook (la caché de Meta puede guardar la vista previa vieja: «Scrape again»)
- [ ] Rich Results Test y validator.schema.org sobre la home (`Person` y `WebSite`)
- [ ] PageSpeed Insights móvil de `/` y `/me` en producción
- [ ] Revisar si los deploy previews mandan `X-Robots-Tag: noindex`
- [ ] Bing Webmaster Tools (opcional)

## 6. Decisiones

| DEC | Estado |
|---|---|
| DEC-01 autonomía | Tomada: «Todo» |
| DEC-02 arquitectura | Tomada: A, plugin de build |
| DEC-06 medición | Tomada: `lighthouse@12` |
| DEC-03 H1 | Tomada: el H1 queda como está; las palabras clave van en el subtítulo |
| DEC-04 bots de IA | Tomada: todo permitido, sin reglas por bot |
| DEC-05 analítica | Tomada: sin analítica por ahora |
| DEC-07 dominio | Tomada: `mcecilialuna-dev.netlify.app` es definitivo |
| DEC-08 privacidad | Tomada: aviso breve bajo el formulario (texto a validar por Ceci) |
| DEC-09 Loader y LCP | Tomada: el Loader queda. El LCP de laboratorio de `/` (3,3 s) se acepta como costo de diseño |

## 7. Riesgos antes del deploy y plan de reversión

- **Sin regla comodín:** si Netlify redirige `/me` → `/me/` o no sirve `404.html` con status 404, se corrige en `netlify.toml`. Revertir es `git revert 718a375`, que devuelve el comodín.
- **Ruta nueva en el futuro:** hay que sumarla al plugin (`vite.config.js`), a `src/db/seo.js` y a `netlify.toml`. Si no, da 404. Está comentado en los tres lugares.
- **CSP:** se quitaron los orígenes de Google Fonts. Si en el futuro se vuelve a usar Google Fonts, hay que sumarlos.
- **Caché de Meta y WhatsApp:** la vista previa vieja de `/me` puede durar días.
- **CLAUDE.md del repo desactualizado:** menciona Google Fonts en la CSP, la 404 con 200 y el redirect SPA. Hay una propuesta de texto en el mensaje de cierre; no se editó sin OK.

## 8. Próximos pasos y monitoreo

- **Semanal:** cobertura y soft 404 en Search Console y `robots.txt` y sitemap intactos tras cada deploy.
- **Mensual:** consultas de marca y no marca y mails recibidos por el formulario.
- **Trimestral:** volver a correr el prompt.
- **Ventanas de comparación:** no usar del 02/12 al 18/12/2026 (core update) y evitar los últimos 2 o 3 días sin asentar.

## 9. Resumen consolidable

```
repo: portfolio  stack: Vite 5 + React 18 + RR 6 (SPA con HTML por ruta en build)  tipo(s): T5/T3 (/), T4 (/me)  nivel: Todo
hallazgos: {P0: 0, P1: 8, P2: 15, P3: 7}   resueltos: {P1: 8 (local; 404 a confirmar en Netlify), P2: 4 + 2 parciales, P3: 5}
humanos_pendientes: 9   decisiones_pendientes: 0   riesgo: bajo
```

## 10. Ítems [VERIFICAR] resueltos

| Dato | Fuente | Fecha |
|---|---|---|
| `lighthouse@12.8.2` exige Node ≥ 18.16 y corre con Node 20.20.2 | `npm view lighthouse@12 version engines` | 20/12/2026 |
| `react-helmet-async` 3.0.0 solo reemplaza etiquetas con `data-rh` | `node_modules/react-helmet-async/lib/index.esm.js:473` y test rojo/verde | 20/12/2026 |
| Vite 5 reescribe con hash el `href` de `<link rel="preload" as="font">` en `index.html` | `dist/index.html` tras el build | 20/12/2026 |
| Sin resolver: cómo maneja Netlify `/me` frente a `/me/` con `me/index.html` y la regla 200 | Deploy preview (humano) | — |

## 11. Skills y herramientas

| Herramienta | Uso | Resultado |
|---|---|---|
| `superpowers:using-superpowers` | Proceso | — |
| Lighthouse 12.8.2 (npx) + Chrome local | CWV-01, VG-06 | 8 corridas |
| ImageMagick (`convert`) | PLN-009 | Recompresión calidad 75 |
| Script `seo-check-dist` (Apéndice E, adaptado) | VG-02 a VG-05 | Quedó en el repo como `npm run seo:check` |
| `search-seo-skills:*` | Descartadas | Sin conector de Search Console |
| Claude in Chrome | Descartada | El DOM renderizado se verificó con tests de jsdom |
| Subagentes | No usados | — |
