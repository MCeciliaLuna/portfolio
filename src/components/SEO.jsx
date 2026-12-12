import React from 'react';
import { Helmet } from 'react-helmet-async';

// Estos valores se repiten en index.html (los lee quien no ejecuta JavaScript: WhatsApp,
// LinkedIn, Facebook) y deben mantenerse iguales.
const SITE_URL = "https://mcecilialuna-dev.netlify.app";
const DEFAULT_IMAGE = "/images/og.jpg"; // 1200×630, 109 kB
const DEFAULT_IMAGE_ALT = "Vos contame, yo me encargo. María Cecilia Luna, diseño y desarrollo de webs para PyMEs y profesionales de Tucumán.";

// Open Graph y Twitter exigen la URL completa de la imagen: una ruta relativa no se muestra
const toAbsoluteUrl = (path) =>
  /^https?:\/\//i.test(path) ? path : `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`;

const SEO = ({
  title = "Cecilia Luna | Desarrolladora Full Stack, Diseño UX/UI & Docente",
  description = "Portfolio de Cecilia Luna, desarrolladora Full Stack y UX/UI Designer de Tucumán, Argentina. Especializada en React, Next.js, Node.js y creación de experiencias digitales (Remoto/Local).",
  keywords = "desarrolladora full stack argentina, full stack developer tucuman, frontend developer tucuman, react, next.js, node.js, ux ui designer tucuman, portfolio cecilia luna, desarrollo web remoto, javascript, prompt engineering, claude code",
  url = "/",
  image = DEFAULT_IMAGE,
  imageAlt = image === DEFAULT_IMAGE ? DEFAULT_IMAGE_ALT : title,
  type = "website"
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
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={fullUrl} />
      <meta property="twitter:title" content={title} />
      <meta property="twitter:description" content={description} />
      <meta property="twitter:image" content={imageUrl} />
      <meta property="twitter:image:alt" content={imageAlt} />

      {/* Canonical */}
      <link rel="canonical" href={fullUrl} />
    </Helmet>
  );
};

export default SEO;
