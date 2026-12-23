# Portfolio de Cecilia Luna

Portfolio profesional que fusiona Desarrollo Web Frontend, Diseño UX/UI y Docencia Tecnológica (Teaching). Especializado en React, optimización de performance e interacciones de usuario de alta fidelidad.

## 🚀 Tecnologías

- **Frontend**: React 18.3
- **Build Tool**: Vite 5.3
- **Componentes puntuales**: Ant Design 5.20 (`ConfigProvider`, `Result` y `Button`; los estilos van con tokens CSS propios)
- **Routing**: React Router DOM 6.30
- **SEO Dinámico**: React Helmet Async
- **Icons**: React Icons + Ant Design Icons
- **Testing**: Vitest + React Testing Library
- **Linting**: ESLint
- **Deployment**: Netlify

## 📋 Requisitos Previos

- Node.js 20 (la versión que usa Netlify)
- npm

## 🛠️ Instalación

1. Clonar el repositorio:

```bash
git clone <tu-repositorio>
cd portfolio
```

2. Instalar dependencias:

```bash
npm install
```

## 🏃 Scripts Disponibles

### Desarrollo

```bash
npm run dev
```

Inicia el servidor de desarrollo en `http://localhost:5173` con Hot Module Replacement.

### Build de Producción

```bash
npm run build
```

Genera el build optimizado en la carpeta `dist/`.

### Vista Previa de Producción

```bash
npm run preview
```

Previsualiza el build de producción localmente.

### Linting

```bash
npm run lint      # Ejecutar linting
npm run lint:fix  # Corregir problemas automáticamente
```

### Testing

```bash
npx vitest run        # Ejecutar los tests una sola vez
npm test              # Tests en modo watch
npm run test:ui       # Abrir interfaz de tests
npm run test:coverage # Ver cobertura de tests
```

## 📁 Estructura del Proyecto

```
portfolio/
├── public/
│   ├── images/           # Imágenes estáticas
│   ├── sitemap.xml       # Sitemap para SEO
│   └── robots.txt        # Configuración de crawlers
├── src/
│   ├── components/       # Secciones y piezas (cada .jsx con su .css hermano)
│   │   ├── Hero.jsx, Companies.jsx, References.jsx, Presentation.jsx
│   │   ├── HowWeWork.jsx, Projects.jsx, Stack.jsx, Certifications.jsx
│   │   ├── Interview.jsx, Contact.jsx, ContactForm.jsx, Navbar.jsx
│   │   ├── Loader.jsx, GuideCursor.jsx, PinnedCarousel.jsx, SEO.jsx, ...
│   │   └── __tests__/     # Tests de componentes
│   ├── db/               # Archivos de datos y configuración
│   │   ├── data.js       # Datos del sitio (perfil, secciones, proyectos, stack, certificaciones, empresas)
│   │   └── me.json       # Configuración del perfil de enlaces (redes, sitios web)
│   ├── pages/            # Páginas principales
│   │   ├── MePage.jsx
│   │   ├── NotFound.jsx
│   │   └── PortfolioPage.jsx
│   ├── test/             # Configuración de tests
│   ├── services/         # Cliente de la API del Portal de Referencias
│   ├── utils/            # Hooks y utilidades
│   ├── App.jsx           # Componente principal
│   ├── main.jsx          # Punto de entrada
│   └── index.css         # Estilos globales
├── eslint.config.js      # Configuración de ESLint
├── vite.config.js        # Configuración de Vite
├── vitest.config.js      # Configuración de Vitest
└── package.json
```

## 🎨 Características

- ✅ **Perfil Híbrido (Dev, UX/UI & Teaching)**: Interfaz diseñada desde cero comunicando claramente los 3 roles a través de una sólida arquitectura de la información.
- ✅ **Performance Extrema**: Implementación de Code Splitting con `React.lazy` para diferir carga, alcanzando tiempos de TTI y LCP óptimos.
- ✅ **Animaciones y Micro-interacciones**: revelado al hacer scroll con `IntersectionObserver` (contrato `data-reveal`), sin librerías de animación.
- ✅ **SEO Dinámico On-Page**: Uso de `react-helmet-async` para administrar meta-etiquetas exclusivas para sub-rutas de la SPA y Open Graph.
- ✅ **Accesibilidad (a11y)**: Directiva global `prefers-reduced-motion` para usuarios sensibles al movimiento, ARIA-live en formularios y Skip Navigation.
- ✅ **Seguridad y Resiliencia**: Formulario protegido contra doble-envío (Race Conditions) y límites de input fortificados (Hardening).
- ✅ **Theming con Tokens CSS**: Arquitectura de diseño escalable basada en variables CSS sin valores hardcodeados en JavaScript.

## 📝 Cómo Agregar Contenido

El portafolio consume datos dinámicos desde [data.js](src/db/data.js).

### Agregar un Proyecto

Edita `src/db/data.js` y agrega un objeto al array `projects` utilizando `uuidv4()` para generar un ID único:

```javascript
{
  id: uuidv4(),
  title: "Nombre del Proyecto",
  featured: true, // Opcional: los destacados van primero
  tags: "React · Vite", // Stack
  description: "De qué se trata, hasta 90 caracteres.",
  highlight: "Lo más valioso para contar, hasta 90 caracteres.",
  imageUrl: "/images/projects/proyecto.webp", // Imagen fija
  videoUrl: "/videos/projects/proyecto.mp4", // Opcional: muestra animada de hasta 5 s
  liveUrl: "https://proyecto.com", // El botón usa liveUrl, figmaUrl o repoUrl, en ese orden. Sin ninguno, no hay botón
}
```

La imagen fija y el video se graban juntos. Agregá el recorrido de la página en `PROYECTOS`, dentro de [grabar-proyectos.mjs](scripts/grabar-proyectos.mjs), y corré:

```bash
node scripts/grabar-proyectos.mjs proyecto
```

Necesita Google Chrome y ImageMagick. Solo abre páginas públicas y bloquea el envío de formularios.

### Agregar una Certificación

Edita `src/db/data.js` y agrega un objeto al array `certifications`:

```javascript
{
  id: uuidv4(),
  "title": "Nombre del Curso",
  "institution": "Instituto",
  "year": "2026",
  "detail": "82 h · Excelente", // Opcional: horas y nota, o período
  "skills": ["Aptitud 1", "Aptitud 2", "Aptitud 3"], // Se ven al abrir el certificado
  "imageUrl": "/images/certificates/certificado.webp"
}
```

Las aptitudes que se ven junto al título de la sección están en `certificationSkills`. **Antes de subir la imagen, tapá el DNI, el QR y el código de validación:** el validador de la UTN muestra el DNI completo.

### Agregar una herramienta al Stack

Edita `src/db/data.js` y agrega un objeto a `stack.tools`. Si la herramienta tiene logo, `brand` es el nombre del ícono de `react-icons/si`; si no, `icon` es el trazo de un `<path>` en viewBox 24×24:

```javascript
{ group: "Front-end", name: "Vite", brand: "SiVite" }
```

> **Nota**: un `brand` nuevo hay que importarlo y registrarlo en `src/utils/stackIcons.js`.

## 🌐 Deployment

El proyecto está configurado para deployment automático en Netlify:

1. Conecta tu repositorio a Netlify
2. La configuración en `netlify.toml` ya está lista
3. Cada push a la rama principal desplegará automáticamente

### Variables de Entorno

| Variable | Uso |
|---|---|
| `VITE_REFERENCES_API_URL` | URL base de la API del Portal de Referencias. Sin ella, la sección Referencias y su link del Navbar no se muestran. |

- **Desarrollo**: copiá `.env.example` a `.env.local` y completala.
- **Producción**: cargala en las Environment variables de Netlify. Vite la fija en el build, así que un cambio requiere redeploy.
- **Si cambia el host de la API**, sumalo también a `connect-src` de la CSP en `netlify.toml`; si no, el navegador bloquea la petición y la sección desaparece sin error visible.

## 🔍 SEO

El sitio maneja todo el SEO y metadatos de forma dinámica utilizando `react-helmet-async`. Antes de hacer un despliegue en un dominio nuevo, actualiza:

1. **SEO.jsx**: Abre `src/components/SEO.jsx` y modifica la constante `SITE_URL` con el dominio final en producción. Las rutas internas heredarán esta URL para sus tags Canonical y Open Graph.
2. **index.html**: Actualiza el dominio absoluto de los meta estáticos, Open Graph, Twitter Card y el JSON-LD `Person`.
3. **sitemap.xml**: Reemplaza las URLs en `public/sitemap.xml` con tu dominio real.
4. **robots.txt**: Actualiza la ruta del sitemap en `public/robots.txt`.
5. **llms.txt**: Actualiza los links de `public/llms.txt`.

## 🧪 Tests

El proyecto utiliza Vitest y React Testing Library. Los tests están organizados en:

- `src/components/__tests__/`: Tests de componentes
- `src/pages/__tests__/`: Tests de páginas
- `src/utils/__tests__/`: Tests de hooks y utilidades
- Coverage configurado para excluir archivos de configuración

## 📧 Contacto

El formulario de contacto usa [FormSubmit](https://formsubmit.co/). El email de destino se configura en `src/db/data.js` dentro del objeto `profile`:

```javascript
  "profile": {
    "email": "tu@email.com",
    ...
  }
```

## 📄 Licencia

Este proyecto es personal y privado.

## 🙏 Créditos

Desarrollado por Cecilia Luna
