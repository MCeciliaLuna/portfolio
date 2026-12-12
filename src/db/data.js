import { v4 as uuidv4 } from 'uuid';

const data = {
  "profile": {
    "name": "Cecilia",
    "description": "Disfruto de todo el <strong>proceso creativo</strong> de principio a fin y me encanta estar siempre aprendiendo y actualizándome. Pongo todo mi stack, mi energía y mi compromiso a disposición del equipo porque amo sentir que cada paso tiene un <strong>sentido real</strong>. Me adapto súper fácil a las dinámicas grupales, pero también soy bastante <strong>autogestionable</strong> y (dato de color) ¡no tengo miedo a aparecer en cámaras, ja! Por último, me apasiona <strong>compartir</strong> lo que sé, y una gran convicción es que <strong>los mejores productos nacen cuando hay un propósito claro</strong>, un gran equipo y, obvio, un par de <strong>risas</strong> en el medio.",
    "linkedin": "https://www.linkedin.com/in/mcecilialuna1/",
    "github": "https://github.com/MCeciliaLuna",
    "email": "lunama.cecilia@gmail.com"
  },
  // Textos del wireframe v1.0 (COPY-SUGERIDO v2, 10/12/2026) para las secciones nuevas
  "presentation": {
    "title": "Hago que lo complejo se sienta simple.",
    // Cortes de línea del wireframe; la última va marcada con el óvalo dibujado
    "titleLines": ["Hago que", "lo complejo", "se sienta simple."],
    "text": "Soy desarrolladora full stack y diseñadora UX/UI. Programo desde 2022 y doy clases de programación, así que explicar fácil es parte de mi trabajo.",
    "cvLabel": "Descargar CV",
    "cvUrl": "/CV-cecilia.pdf"
  },
  "howWeWork": {
    "titleLines": ["Así trabajamos,", "paso a paso."],
    "intro": "Desde la primera charla hasta que tu web está online, sabés en qué punto estamos y qué sigue.",
    "steps": [
      { "title": "Charlamos.", "description": "Me contás cómo funciona tu negocio y qué te gustaría resolver. Esta charla no tiene costo." },
      { "title": "Definimos el alcance.", "description": "Te propongo qué conviene hacer primero, con tiempos y precio por escrito. Incluye una ronda de cambios." },
      { "title": "Diseño.", "description": "Ves cómo va a quedar tu web antes de que la programe." },
      { "title": "Desarrollo.", "description": "Programo tu web a medida, pensada para que se use bien desde el celular." },
      { "title": "Publicamos.", "description": "La ponemos online juntos y te explico cómo usarla, para que sigas sin depender de nadie." }
    ]
  },
  "stack": {
    "titleLines": ["Con qué", "construyo."],
    "intro": "Elijo herramientas que hacen que tu web cargue rápido y sea fácil de mantener.",
    // Cada herramienta lleva el trazo de su ícono (atributo d de un <path> en viewBox 24×24)
    "tools": [
      { "group": "Diseño", "name": "UX/UI", "icon": "M4 4h16v16H4zM4 9h16M9 9v11" },
      { "group": "Diseño", "name": "Figma", "icon": "M4 20l4-1 11-11-3-3L5 16zM14 6l3 3" },
      { "group": "Diseño", "name": "Sistemas de diseño", "icon": "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" },
      { "group": "Front-end", "name": "React", "icon": "M12 3a4 9 0 1 0 0 18a4 9 0 1 0 0-18M3 12a9 4 0 1 0 18 0a9 4 0 1 0-18 0M12 12h.01" },
      { "group": "Front-end", "name": "Next.js", "icon": "M8 17V7l8 10V7" },
      { "group": "Front-end", "name": "Vite", "icon": "M13 3L5 14h6l-1 7 8-11h-6z" },
      { "group": "Front-end", "name": "CSS", "icon": "M9 4L7 20M17 4l-2 16M4 9h16M3 15h16" },
      { "group": "Back-end", "name": "Node.js", "icon": "M12 3l8 4.5v9L12 21l-8-4.5v-9z" },
      { "group": "Back-end", "name": "Express", "icon": "M4 12h13M12 6l6 6-6 6" },
      { "group": "Back-end", "name": "MongoDB", "icon": "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" },
      { "group": "Back-end", "name": "Git", "icon": "M6 3v12M6 15a3 3 0 1 0 0 6a3 3 0 0 0 0-6M18 9a3 3 0 1 0 0-6a3 3 0 0 0 0 6M18 9a9 9 0 0 1-9 9" },
      { "group": "Producto e IA", "name": "Product Discovery", "icon": "M10 4a6 6 0 1 0 0 12a6 6 0 0 0 0-12M15 15l5 5" },
      { "group": "Producto e IA", "name": "Metodologías ágiles", "icon": "M4 12a8 8 0 0 1 14-5.3M20 4v4h-4M20 12a8 8 0 0 1-14 5.3M4 20v-4h4" },
      { "group": "Producto e IA", "name": "Claude Code", "icon": "M4 5h16v14H4zM8 10l3 2-3 2M13 15h4" },
      { "group": "Producto e IA", "name": "Antigravity", "icon": "M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8M3 12c0-2 4-4 9-4M21 12c0 2-4 4-9 4" },
      { "group": "Producto e IA", "name": "GoHighLevel", "icon": "M4 5h16l-6 8v6l-4-2v-4z" }
    ]
  },
  "interview": {
    "titleLines": ["Entrevista como caso", "de éxito de Rolling", "Code School."],
    "subtitle": "Todo comenzó como un juego y se volvió una pasión",
    "videoUrl": "https://www.youtube.com/embed/4pwIPI3ecD8?start=231",
    "videoTitle": "Entrevista como caso de éxito para Rolling Code School — Cecilia Luna"
  },
  "hero": {
    "titleLines": ["Vos contame,", "yo me encargo."],
    "subtitle": "Diseño y desarrollo webs para PyMEs y profesionales de Tucumán.",
    "primaryCta": "Charlemos sobre tu proyecto",
    "secondaryCta": "Ver proyectos"
  },
  "contact": {
    "intro": "Contame qué hace tu negocio y qué te gustaría resolver.",
    "claim": "Vos contame, yo me encargo.",
    "legalName": "María Cecilia Luna",
    "legalRest": "Diseño y desarrollo webs · Tucumán, Argentina"
  },
  "projects": [
    {
      id: uuidv4(),
      "title": "Sigmma.net Website",
      "featured": true,
      "tags": "Next.js",
      "description": "Web institucional desarrollada con Nexjs",
      "imageUrl": "/images/projects/sigmma-website_optimized.webp",
      "liveUrl": "https://web.sigmma.net/"
    },
    {
      id: uuidv4(),
      "title": "Fundación Valores Para Mi Ciudad",
      "featured": true,
      "tags": "React · Backend propio",
      "description": "Web institucional desarrollada con ReactJs, backend y DB propia",
      "imageUrl": "/images/projects/fundacion-valores_optimized.webp",
      "liveUrl": "https://valoresparamiciudadtuc.org/"
    },
    {
      id: uuidv4(),
      "title": "Iglesia de Cristo Tucumán Web",
      "description": "Landing page institucional desarrollada con ReactJs",
      "imageUrl": "/images/projects/idc_optimized.webp",
      "liveUrl": "https://iglesiadecristotuc.org/",
    },
    {
      id: uuidv4(),
      "title": "Web informativa para asesor de ventas",
      "description": "Page informativa mobile desarrollada con ReactJs",
      "imageUrl": "/images/projects/web-asesor-santiago.png",
      "liveUrl": "https://santiagoposse-rcmora.vercel.app/",
    },
     {
      id: uuidv4(),
      "title": "Plan Go APP",
      "description": "Diseño de aplicación para agenda de eventos desarrollada en Figma",
      "imageUrl": "/images/projects/PlanGO-app.webp",
      "figmaUrl": "https://www.figma.com/proto/PIE5e4ga4ndZ4NrSnD9VOz/Pantallas-Finales?page-id=0%3A1&node-id=9-1100&p=f&viewport=261%2C173%2C0.28&t=VLgMJdHNW4zjYtsD-1&scaling=scale-down&content-scaling=fixed&starting-point-node-id=9%3A1115"
    },
    {
      id: uuidv4(),
      "title": "Bless Inmobiliaria Web",
      "featured": true,
      "tags": "React · Backend propio · Panel de gestión",
      "description": "Web empresarial desarrollada con ReactJs, backend y DB propia",
      "imageUrl": "/images/projects/blessinmobiliaria_optimized.webp",
      "liveUrl": "https://www.blessinmobiliaria.com"
    },
    {
      id: uuidv4(),
      "title": "Panel de Administración",
      "description": "Panel de administracion de Bless Inmobiliaria + backend propio",
      "imageUrl": "/images/projects/blessinmobiliaria-panel.webp"
    },
    {
      id: uuidv4(),
      "title": "Fortín Tucumano Web",
      "description": "Web para agrupación de hinchas velezanos en Tucumán con Claude Desig y React Vite",
      "imageUrl": "/images/projects/fortin.webp",
      "liveUrl": "https://fortintucumano.netlify.app/",
      "repoUrl": "hhttps://github.com/MCeciliaLuna/fortintucumano-frontend"
    },
    {
      id: uuidv4(),
      "title": "Procrastinant APP",
      "description": "WebApp checklist de gestión de tareas para cursado de Prompt Engineering",
      "imageUrl": "/images/projects/procrastinant-app_optimized.webp",
      "liveUrl": "https://procrastinant-app.vercel.app/",
      "repoUrl": "https://github.com/MCeciliaLuna/procrastinant-app"
    },
        {
      id: uuidv4(),
      "title": "Phrases API",
      "description": "API de frases de autor temáticas desarrollada con Express",
      "imageUrl": "/images/projects/phrases-api.webp",
      "repoUrl": "https://github.com/MCeciliaLuna/phrases-API"
    }
  ],
  "skills": [
    {
      "name": "React",
      "icon": "FaReact",
      "tooltip": "Creación de interfaces dinámicas mediante componentes reutilizables"
    },
    {
      "name": "Next.js",
      "icon": "SiNextdotjs",
      "tooltip": "Aplicaciones de alto rendimiento con renderizado optimizado (SSR/SSG)"
    },
    {
      "name": "Express.js",
      "icon": "SiExpress",
      "tooltip": "Desarrollo de APIs robustas y escalables del lado del servidor"
    },
    {
      "name": "Git",
      "icon": "FaGithub",
      "tooltip": "Gestión eficiente de versiones y colaboración técnica en equipo"
    },
    {
      "name": "Diseño UX/UI",
      "icon": "MdDesignServices",
      "tooltip": "Arquitectura de información y diseño de interfaces centradas en el usuario"
    },
    {
      "name": "Metodologías Ágiles",
      "icon": "MdSpeed",
      "tooltip": "Gestión de proyectos con entregas iterativas y mejora continua"
    },
    {
      "name": "Docencia",
      "icon": "FaChalkboardTeacher",
      "tooltip": "Facilitación de aprendizaje y comunicación efectiva de conceptos técnicos"
    },
    {
      "name": "Node.js",
      "icon": "SiNodedotjs",
      "tooltip": "Desarrollo de servicios backend eficientes y escalables"
    },
    {
      "name": "MongoDB",
      "icon": "SiMongodb",
      "tooltip": "Modelado y gestión de bases de datos NoSQL"
    },
    {
      "name": "IA aplicada",
      "icon": "FaBrain",
      "tooltip": "Uso de herramientas de IA generativa (Claude Code, Antigravity) para optimizar diseño y desarrollo"
    },
    {
      "name": "Automatización",
      "icon": "MdBolt",
      "tooltip": "Automatización de flujos de marketing y gestión con GoHighLevel (GHL)"
    }
  ],
  "certifications": [
    {
      id: uuidv4(),
      "title": "Diplomatura en Product Management",
      "institution": "Centro de E-Learning UTN-BA",
      "year": "2026",
      "imageUrl": "/images/certificates/product-management-certificado.jpg"
    },
    {
      id: uuidv4(),
      "title": "Especialización en Claude Code",
      "institution": "Rolling Code School",
      "year": "2026",
      "imageUrl": "/images/certificates/claude-code-certificado.webp"
    },
    {
      id: uuidv4(),
      "title": "Curso de Prompt Engineering",
      "institution": "Centro de E-Learning UTN-BA",
      "year": "2026",
      "imageUrl": "/images/certificates/prompt-engineering.webp"
    },
    {
      id: uuidv4(),
      "title": "Diplomatura en Desarrollo Web UX/UI",
      "institution": "Centro de E-Learning UTN-BA",
      "year": "2025",
      "imageUrl": "/images/certificates/ux-ui-certificado.webp"
    },
    {
      id: uuidv4(),
      "title": "Diplomatura Universitaria en Agile Management",
      "institution": "Agencia I + UTN Tucumán",
      "year": "2024",
      "imageUrl": "/images/certificates/agile-managment-certificado.webp"
    },
    {
      id: uuidv4(),
      "title": "JS y React Avanzado",
      "institution": "Global Learning Digital Empowerment",
      "year": "2023",
      "imageUrl": "/images/certificates/global-learning-certificado.webp"
    },
    {
      id: uuidv4(),
      "title": "Full Stack Web Developer",
      "institution": "Rolling Code School",
      "year": "2022",
      "imageUrl": "/images/certificates/Certificado.webp"
    }
  ],
  "companies": [
    {
      id: uuidv4(),
      "name": "Sigmma.Net",
      "logo": "/images/companies/sigmma.webp",
      "url": "https://sigmma.net/",
      "role": "Desarrolladora Front-end",
      "startDate": "2024-05",
      "endDate": null
    },
    {
      id: uuidv4(),
      "name": "Instituto NOA",
      "logo": "/images/companies/instituto-noa.webp",
      "url": "https://institutonoa.com.ar/",
      "role": "Profesora",
      "startDate": "2025-08",
      "endDate": null
    },
    {
      id: uuidv4(),
      "name": "Iglesia de Cristo Tucumán",
      "logo": "/images/companies/idc.webp",
      "url": "https://iglesiadecristotuc.org/",
      "role": "Desarrolladora Front-end",
      "startDate": "2025-11",
      "endDate": null
    },
    {
      id: uuidv4(),
      "name": "Bless Inmobiliaria",
      "logo": "/images/companies/bless.webp",
      "url": "https://blessinmobiliaria.com/",
      "role": "Programadora Full Stack",
      "startDate": "2026-02",
      "endDate": null
    },
    {
      id: uuidv4(),
      "name": "Fundacion Valores Para Mi Ciudad",
      "logo": "/images/companies/valores.webp",
      "url": "https://valoresparamiciudadtuc.org/",
      "role": "Programadora Full Stack",
      "startDate": "2026-03",
      "endDate": null
    },
  ]
};

export default data;
