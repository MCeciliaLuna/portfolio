// Metadatos por ruta: una sola fuente para SEO.jsx (en el navegador) y para el plugin de
// vite.config.js, que en el build genera dist/me/index.html y dist/404.html con estos valores
// (los leen WhatsApp, LinkedIn y los bots que no ejecutan JavaScript).
// index.html repite los de la home: si cambian acá, cambialos también allá.
export const SITE_URL = "https://mcecilialuna-dev.netlify.app";

export const routesMeta = {
  home: {
    url: "/",
    title: "María Cecilia Luna | Diseño y desarrollo web en Tucumán",
    description:
      "Diseño y desarrollo web a medida para PyMEs y profesionales de Tucumán. Primero charlamos, después diseño y programo. Vos contame, yo me encargo.",
  },
  me: {
    url: "/me",
    title: "Enlaces | María Cecilia Luna",
    description:
      "Portfolio, entrevista, LinkedIn y GitHub de María Cecilia Luna, diseño y desarrollo web en Tucumán.",
  },
  notFound: {
    url: "/404",
    title: "Página no encontrada | María Cecilia Luna",
    description: "La página que buscás no existe.",
    noindex: true,
  },
};
