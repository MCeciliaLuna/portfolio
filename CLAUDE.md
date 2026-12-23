# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Contexto

Portfolio personal de María Cecilia Luna (React + Vite, SPA estática desplegada en Netlify desde `master`). El contenido de la interfaz está en español; mantené ese idioma en textos visibles, comentarios y mensajes de commit.

## Comandos

```bash
npm run dev              # Vite dev server en http://localhost:5173
npm run build            # Build de producción a dist/
npm run preview          # Sirve dist/ localmente

npx vitest run           # Corre todos los tests una sola vez (npm test queda en watch)
npx vitest run src/components/__tests__/ContactForm.test.jsx   # Un archivo
npx vitest run -t "muestra errores de validación"              # Un test por nombre
npm run test:coverage    # Cobertura (v8)

npm run lint             # ESLint 9 flat config, --max-warnings 0 (el pre-push lo exige)
npm run seo:check        # Tras el build: title, canonical, og:*, noindex y sitemap de dist/ (sale con 1 si hay un P0)
```

## Estado conocido (23/12/2026)

- `npm run lint`: 0 errores y 0 warnings.
- `npx vitest run`: 23 archivos, 147 tests en verde, sin warnings de React. En la salida sólo aparece el `console.error` esperado del caso de fetch rechazado de `ContactForm`.
- `npm run build`: el chunk más pesado es `antd` con 302,67 kB (99,19 kB gzip). Hoy antd solo se usa para `ConfigProvider` (`App.jsx`) y `Result`/`Button` (`NotFound.jsx`, `ErrorBoundary.jsx`).
- Claves de `eslint.config.js`:
  - Preset `reactHooks.configs.flat["recommended-latest"]` (el de la raíz de `configs` es estilo eslintrc y ESLint 9 lo rechaza). Incluye reglas del React Compiler como `react-hooks/refs`: no leas ni escribas `ref.current` durante el render.
  - `globalIgnores` excluye `dist`, `coverage`, `ds-bundle`, `.design-sync` y `.claude` (worktrees de Claude Code): ESLint no lee `.gitignore`.
  - Tests (`src/test/**`, `**/__tests__/**`) tienen globals de Node para poder usar `global.fetch = vi.fn()`.
  - No hay `eslint-plugin-react`, así que `no-unused-vars` no ve usos en JSX: por eso ignora nombres PascalCase. **Un componente o un import sin uso no lo detecta el lint.**
- `curly: all` obliga a llaves en todo `if`; como no hay formateador, `eslint --fix` las deja en una línea (`if (x) {return;}`).

## Arquitectura

### Rutas y carga diferida (`src/App.jsx`, `src/pages/PortfolioPage.jsx`)
React Router 6.30.6. Tres rutas: `/` (`PortfolioPage`, eager), `/me` (`MePage`, tipo linktree) y `*` (`NotFound`). `MePage` y `NotFound` van con `React.lazy`. **Una ruta nueva necesita su HTML y su regla de Netlify** (ver «Deploy»), o en producción da 404. El `BrowserRouter` lleva los future flags `v7_startTransition` y `v7_relativeSplatPath`; los `MemoryRouter` de los tests también, para no imprimir avisos.

En `PortfolioPage` son eager `SEO`, `SkipNavigation`, `Navbar`, `GuideCursor`, `Loader` (sólo si `shouldPlayLoader()`) y `Hero`. El resto va `lazy` bajo un único `Suspense`, en este orden: `Companies`, `References`, `Presentation`, `HowWeWork`, `Projects`, `Stack`, `Certifications`, `Interview`, `Contact`. **Al agregar una sección nueva, seguí ese patrón**: eager sólo lo que entra en el primer viewport.

Todo cuelga de `ErrorBoundary` (fuera del `ConfigProvider`: sus colores van por tokens inline, `--can` y `--ink`) → `ConfigProvider` (tema antd: `colorPrimary: #64113f`, igual a `--ink`, porque antd no acepta `var()`; `borderRadius: 10`) → `Router`.

### Contenido dirigido por datos (`src/db/`)
- `data.js` — export default con `profile` (`linkedin`, `github`, `email`), `presentation`, `howWeWork`, `stack`, `interview`, `hero`, `contact`, `projects`, `certifications` y `companies`. Los ítems de listas usan `uuidv4()` como `id`. `profile.email` es a la vez el destinatario del formulario de contacto.
  - Cada proyecto lleva `tags` (stack), `description` (de qué se trata) y `highlight` (lo más valioso), de hasta 90 caracteres cada texto para que entren en la tarjeta. `imageUrl` y `videoUrl` salen de `scripts/grabar-proyectos.mjs`.
- `me.json` — `name`, `socialLabel`, `closing`, `socialMedia` y `websites`, que consume `/me`.

**No hardcodees contenido en los componentes**: agregá o editá el objeto en `src/db/` y el componente lo renderiza. Ningún componente usa `dangerouslySetInnerHTML`: los textos de `data.js` son planos.

### Referencias: única sección con datos de una API externa
`References.jsx` no lee `src/db/`: muestra las referencias publicadas del Portal de Referencias (repo `referencias-web-monorepo`) vía `GET {VITE_REFERENCES_API_URL}/api/public/references` (`src/services/referencesApi.js`).
- La variable va en `.env.local` para desarrollo (plantilla en `.env.example`) y en las Environment variables de Netlify para producción; Vite la fija en el build, así que un cambio requiere redeploy. **Si cambia el host, actualizá también `connect-src` de la CSP en `netlify.toml`**, o la sección desaparece sin error visible.
- La petición se memoiza a nivel de módulo: `Navbar` y la sección comparten un único fetch vía `usePublishedReferences()`. En tests, llamá a `resetReferencesCache()` en `beforeEach` y usá `vi.stubEnv`.
- Sin variable, con error, timeout (10 s) o lista vacía, la sección y su link del Navbar no se renderizan.
- **El texto lo escriben terceros: renderizalo siempre plano, nunca con `dangerouslySetInnerHTML`.** LinkedIn sólo se enlaza si es una URL `https://` de `linkedin.com`.

### Iconos: indirección por nombre
Los datos referencian iconos por string y un mapa los resuelve:
- `src/utils/iconMap.js` — iconos de `@ant-design/icons` para `me.json` (`"LinkedinOutlined"`), resueltos por `DynamicIcon`. Uno nuevo hay que importarlo y registrarlo, si no `DynamicIcon` emite un `console.warn` y no renderiza nada.
- `src/utils/stackIcons.js` — logos de `react-icons/si` para `stack.tools[].brand` en `data.js` (`"SiReact"`). Las herramientas sin logo llevan en `icon` el trazo de un `<path>` 24×24.

### Animación de scroll: contrato `data-reveal` (`src/utils/useScrollReveal.js`)
El hook se invoca una vez por página y observa **todo el DOM** vía `IntersectionObserver` + `MutationObserver` (necesario porque las secciones `lazy` se montan después). Para animar un elemento alcanza con marcarlo:

```jsx
<div data-reveal="up|left|right|scale" data-delay="150">
```

Los estilos base viven en `index.css` (`[data-reveal]` / `.revealed`), con su bloque `prefers-reduced-motion`. No hace falta ningún hook ni wrapper por componente.

### Muestra animada de proyectos (`src/components/ProjectPreview.jsx`)
Un MP4 de hasta 5 s sobre la imagen fija. Se reproduce una sola vez, sin loop, cuando la tarjeta es la central y está a la vista; con `prefers-reduced-motion`, sin `videoUrl` o si el navegador lo bloquea, queda la imagen. Va con `preload="none"`: no se descarga hasta que le toca. `scripts/grabar-proyectos.mjs` graba los videos con el Chrome instalado y bloquea todo pedido que no sea de lectura: **no lo uses para iniciar sesión ni enviar formularios.** El portal de SIGMMA va sin link porque es el ingreso de pasajeros de una agencia cliente.

### Estilos: tokens CSS + CSS por componente
- `src/index.css` define **todos** los tokens en `:root` (design system v1.0): `--ink`, `--acc`, `--s2`, `--s1`, `--cta`, `--can`, cada uno con su variante `--*-rgb` para `rgba(var(--x-rgb), .16)`; fuentes `--font-display` (Ranchers) y `--font-body` (National Park), alojadas en `src/assets/fonts/` (subset latino, `@font-face` en `index.css` y `preload` en `index.html`); curvas `--ease-*`.
- Cada componente importa su propio `.css` hermano (`Hero.jsx` → `Hero.css`) con clases planas prefijadas por componente (`hero-*`, `me-*`, `how-*`). No hay CSS Modules.
- **Regla del proyecto: nada de colores hardcodeados en JS ni en CSS de componente — usá las variables de `:root`.** La única excepción es `colorPrimary` de antd en `App.jsx`.
- **No hay Tailwind ni configuración de PostCSS** (se quitaron el 17/12/2026): no introduzcas clases utilitarias.
- antd se usa puntualmente (`ConfigProvider`, `Result`, `Button`), no como sistema de diseño.

### SEO: dos fuentes que hay que mantener sincronizadas
1. `index.html` — meta de la home, Open Graph, Twitter Card (`name="twitter:*"`) y JSON-LD `Person` y `WebSite` con el dominio **absoluto** hardcodeado. Las etiquetas que también emite `SEO.jsx` llevan `data-rh="true"`: así Helmet las reemplaza en vez de duplicarlas. Una etiqueta nueva que maneje `SEO.jsx` lleva ese atributo.
2. `src/db/seo.js` — `SITE_URL` y `routesMeta` (title, description, url y noindex de cada ruta). Lo leen `SEO.jsx` (meta dinámicos vía `react-helmet-async`) y el plugin de build (ver «Deploy»).

Un cambio de dominio obliga a tocar `index.html`, `src/db/seo.js`, el script `seo:check` de `package.json`, `public/sitemap.xml`, `public/robots.txt` y `public/llms.txt`. La auditoría SEO del 20/12/2026 y sus pendientes están en `docs/seo/`.

### Formulario de contacto
`ContactForm.jsx` postea a `https://formsubmit.co/ajax/{profile.email}` sin backend propio. Valida en cliente, mueve el foco al primer campo con error y bloquea el doble envío con `loading`. El test lo mockea con `global.fetch = vi.fn()`.

## Testing

`vitest.config.js`: `globals: true`, entorno `jsdom`, setup en `src/test/setup.js` (que provee `@testing-library/jest-dom`, `cleanup` automático y stubs de `matchMedia`, `IntersectionObserver` y `ResizeObserver` — sin esos stubs cualquier componente con scroll reveal explota). Excluye `.claude/**` (worktrees). Tests en `src/components/__tests__/`, `src/pages/__tests__/` y `src/utils/__tests__/`, escritos en español con React Testing Library y consultas por rol/label. Los datos los cambia Cecilia por su cuenta: **los tests no deben fijar cantidades ni textos de `data.js`**, sino leerlos de los datos.

## Deploy

Netlify (`netlify.toml`): build `npm run build` → `dist`, Node 20 (también en `.nvmrc`) y cache inmutable para `/assets/*`. **No hay regla comodín `/* → /index.html`:** el plugin `html-por-ruta` de `vite.config.js` escribe `dist/me.html` (con el `<head>` de `/me`; un `me/index.html` haría que Netlify redirija `/me` a `/me/`, que leen WhatsApp y los bots sin JS) y `dist/404.html` (`noindex`, que Netlify sirve con status 404). Una ruta nueva va en `routesMeta`, en el plugin y como regla 200 en `netlify.toml`. Vite compila con `base: '/'` (rutas absolutas: con `'./'` el 404 de una URL anidada queda sin estilos).

Headers: `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` y una **CSP aplicada** con orígenes externos explícitos (`youtube-nocookie.com`, `formsubmit.co` y la API de Referencias). **Un origen externo nuevo (imagen, iframe, API, fuente) requiere sumarlo a la CSP**, si no el navegador lo bloquea. HSTS lo manda Netlify por defecto.

`public/` se copia tal cual (incluye `CV-cecilia.pdf`, `sitemap.xml`, `robots.txt`, `llms.txt`). `package-lock.json` está versionado.

**Riesgo residual conocido:** `npm audit` sigue marcando react-router (el arreglo sólo está en v7) y la cadena de Vitest 3 y Vite 5 (dev). Son advisories de SSR, open redirect con datos externos en `<Link>`/`navigate` y del dev server: no aplican al sitio publicado. Cerrarlas requiere migraciones mayores.

## Directorios que no se editan a mano

`dist/`, `ds-bundle/`, `.ds-sync/` y `.design-sync/` son artefactos generados (`ds-bundle/` es el bundle del design system exportado desde este mismo código). `.claude/worktrees/` guarda las copias del repo que crea Claude Code. `docs/planes/` guarda planes temporales de trabajo.
