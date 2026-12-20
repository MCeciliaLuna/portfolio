# Opciones de arquitectura de render — portfolio (20/12/2026)

## Situación actual y problema

Hoy es una SPA de Vite: Netlify devuelve el mismo `index.html` (md5 `62ba069d…`) para `/`, `/me` y cualquier URL (`/* → /index.html 200`). Eso causa tres cosas:

- `/me` se comparte con la vista previa de la home (REN-02, SOC-01).
- No hay 404 real (REN-04, IDX-07).
- Los bots que no ejecutan JS no ven el contenido (REN-01, IA-03).

Hay solo 2 URLs indexables.

## Opciones

| Opción | Descripción | Esfuerzo | Riesgo SEO | Impacto en hosting | Mantenimiento | Reversibilidad |
|---|---|---|---|---|---|---|
| **A ★. Plugin de build propio** | Un plugin chico en `vite.config.js` (hook `closeBundle`, sin dependencias nuevas) copia `dist/index.html` a `dist/me/index.html` con el head de `/me` y a `dist/404.html` con `noindex`. Se quita el fallback `/*` de `netlify.toml` y `_redirects`, y Netlify sirve el `404.html` con status 404. Los metadatos de `/me` salen de un único módulo que usan el plugin y `SEO.jsx` | M | Bajo: resuelve el head por ruta y el 404 real. El contenido sigue llegando por JS (REN-01 queda ⚠️, aceptable para una landing) | Hay que verificar en un deploy preview cómo maneja Netlify `/me` y `/me/` | Bajo: una ruta nueva = sumarla a la lista del plugin | Alta: revertir el commit |
| B. Prerender completo (`vite-react-ssg`) | HTML con todo el contenido por ruta | L | Mínimo: resuelve también REN-01 | Igual que A | Medio: dependencia nueva ([VERIFICAR] mantenimiento y soporte de React 18 y RR 6); `useScrollReveal`, `Loader`, `matchMedia` y `IntersectionObserver` en el render inicial pueden dar errores de hidratación | Media |
| C. Mantener la SPA | Solo PLN-001 (canonical y dedupe en `index.html`) | S | `/me` sigue con la vista previa de la home; soft 404 mitigado con `noindex` por JS | Ninguno | Ninguno | — |

## Recomendación ★ y por qué

**A.** Con 2 URLs, resuelve los tres P1 con el menor costo y sin dependencias nuevas. Lo que deja pendiente (contenido sin JS) pesa poco en una landing que Google renderiza y cuyos metadatos ya están en el HTML. B se puede evaluar más adelante si se suman páginas (por ejemplo, un detalle por proyecto).

## Preguntas para Ceci

1. ¿Aprobás la opción A?
2. ¿`/me` se indexa (como está hoy en el sitemap) o le ponemos `noindex` porque duplica enlaces de la home? Recomendación: indexarla. Es la página que se comparte y tiene su propia intención («enlaces de María Cecilia Luna»).
