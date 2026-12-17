import React from 'react';
import { Helmet } from 'react-helmet-async';

// Estos valores se repiten en index.html (los lee quien no ejecuta JavaScript: WhatsApp,
// LinkedIn, Facebook) y deben mantenerse iguales.
const SITE_URL = "https://mcecilialuna-dev.netlify.app";
const DEFAULT_IMAGE = "/images/og.jpg"; // 1200×630, 84 kB
const DEFAULT_IMAGE_ALT = "Vos contame, yo me encargo. María Cecilia Luna. Diseño y desarrollo web profesional. Tucumán, Argentina.";

// Open Graph y Twitter exigen la URL completa de la imagen: una ruta relativa no se muestra
const toAbsoluteUrl = (path) =>
  /^https?:\/\//i.test(path) ? path : `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`;

const SEO = ({
  title = "María Cecilia Luna | Diseño y desarrollo web en Tucumán",
  description = "Diseño y desarrollo web a medida para PyMEs y profesionales de Tucumán. Primero charlamos, después diseño y programo. Vos contame, yo me encargo.",
  keywords = "diseño web tucumán, desarrollo web tucumán, diseño y desarrollo web profesional, desarrolladora full stack tucumán, diseñadora ux ui tucumán, react, next.js, node.js, portfolio maría cecilia luna",
  url = "/",
  image = DEFAULT_IMAGE,
  imageAlt = image === DEFAULT_IMAGE ? DEFAULT_IMAGE_ALT : title,
  type = "website",
  // Sólo para páginas que no deben aparecer en buscadores (la 404 responde 200 por el redirect de la SPA)
  noindex = false
}) => {
  const fullUrl = `${SITE_URL}${url === '/' ? '' : url}`;
  const imageUrl = toAbsoluteUrl(image);
  // Las medidas sólo se conocen de la imagen por defecto
  const isDefaultImage = image === DEFAULT_IMAGE;

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      {noindex && <meta name="robots" content="noindex" />}

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:alt" content={imageAlt} />
      {isDefaultImage && <meta property="og:image:type" content="image/jpeg" />}
      {isDefaultImage && <meta property="og:image:width" content="1200" />}
      {isDefaultImage && <meta property="og:image:height" content="630" />}
      <meta property="og:locale" content="es_AR" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={fullUrl} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />
      <meta name="twitter:image:alt" content={imageAlt} />

      {/* Canonical */}
      <link rel="canonical" href={fullUrl} />
    </Helmet>
  );
};

export default SEO;
