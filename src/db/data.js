import { v4 as uuidv4 } from "uuid";

const data = {
  profile: {
    linkedin: "https://www.linkedin.com/in/mcecilialuna1/",
    github: "https://github.com/MCeciliaLuna",
    email: "lunama.cecilia@live.com",
  },
  // Textos del wireframe v1.0 (COPY-SUGERIDO v2, 10/12/2026) para las secciones nuevas
  presentation: {
    title: "Hago que lo complejo se sienta simple.",
    // Cortes de línea del wireframe
    titleLines: ["Hago que", "lo complejo", "se sienta simple."],
    // Palabra del titular que va rodeada por el óvalo dibujado (sin la puntuación)
    titleHighlight: "simple",
    text: "Soy desarrolladora full stack y diseñadora UX/UI. Programo desde 2022 y doy clases de programación, así que explicar fácil es parte de mi trabajo.",
    cvLabel: "Descargar CV",
    cvUrl: "/CV-cecilia.pdf",
  },
  howWeWork: {
    titleLines: ["Así trabajamos,", "paso a paso."],
    intro:
      "Desde la primera charla hasta que tu web está online, sabés en qué punto estamos y qué sigue.",
    steps: [
      {
        title: "Charlamos.",
        description:
          "Me contás cómo funciona tu negocio y qué te gustaría resolver.",
      },
      {
        title: "Definimos el alcance.",
        description:
          "Te propongo qué conviene hacer primero, con tiempos y precio por escrito. Incluye una ronda de cambios.",
      },
      {
        title: "Diseño.",
        description: "Ves cómo va a quedar tu web antes de que la programe.",
      },
      {
        title: "Desarrollo.",
        description:
          "Programo tu web, pensada para que se use y vea bien desde cualquier dispositivo.",
      },
      {
        title: "Publicamos.",
        description:
          "La ponemos online juntos y acompaño en el proceso de establecimiento.",
      },
    ],
  },
  stack: {
    titleLines: ["Con qué", "construyo."],
    intro:
      "Elijo herramientas que hacen que tu web cargue rápido y sea fácil de mantener.",
    // Cada herramienta lleva su logo: "brand" es el nombre en src/utils/stackIcons.js; las que no
    // tienen logo (conceptos) llevan el trazo de un ícono genérico en "icon" (atributo d de un
    // <path> en viewBox 24×24). Las de un mismo grupo van seguidas.
    tools: [
      { group: "Diseño", name: "UX/UI", icon: "M4 4h16v16H4zM4 9h16M9 9v11" },
      {
        group: "Diseño",
        name: "Sistemas de diseño",
        icon: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
      },
      { group: "Front-end", name: "React", brand: "SiReact" },
      { group: "Front-end", name: "Next.js", brand: "SiNextdotjs" },
      { group: "Front-end", name: "TypeScript", brand: "SiTypescript" },
      { group: "Front-end", name: "Vite", brand: "SiVite" },
      { group: "Front-end", name: "Tailwind", brand: "SiTailwindcss" },
      { group: "Front-end", name: "Material UI", brand: "SiMui" },
      { group: "Front-end", name: "Framer Motion", brand: "SiFramer" },
      { group: "Back-end", name: "Node.js", brand: "SiNodedotjs" },
      { group: "Back-end", name: "Express", brand: "SiExpress" },
      { group: "Back-end", name: "MongoDB", brand: "SiMongodb" },
      { group: "Calidad y entrega", name: "Git", brand: "SiGit" },
      { group: "Calidad y entrega", name: "Vitest", brand: "SiVitest" },
      { group: "Calidad y entrega", name: "Playwright", brand: "SiPlaywright" },
      { group: "Calidad y entrega", name: "GitHub Actions", brand: "SiGithubactions" },
      { group: "Calidad y entrega", name: "Docker", brand: "SiDocker" },
      {
        group: "Producto e IA",
        name: "Product Management",
        icon: "M10 4a6 6 0 1 0 0 12a6 6 0 0 0 0-12M15 15l5 5",
      },
      {
        group: "Producto e IA",
        name: "Metodologías ágiles",
        icon: "M4 12a8 8 0 0 1 14-5.3M20 4v4h-4M20 12a8 8 0 0 1-14 5.3M4 20v-4h4",
      },
      { group: "Producto e IA", name: "Claude Code", brand: "SiClaudecode" },
      { group: "Producto e IA", name: "Antigravity", brand: "SiAntigravity" },
    ],
  },
  interview: {
    titleLines: ["Entrevista como caso", "de éxito de Rolling", "Code School."],
    subtitle: "Todo comenzó como un juego y se volvió una pasión",
    videoUrl: "https://www.youtube-nocookie.com/embed/4pwIPI3ecD8?start=231",
    videoTitle:
      "Entrevista como caso de éxito para Rolling Code School — Cecilia Luna",
  },
  hero: {
    titleLines: ["Vos contame,", "yo me encargo."],
    subtitle: "Diseño y desarrollo web profesional. Tucumán, Argentina.",
    primaryCta: "Charlemos sobre tu proyecto",
    secondaryCta: "Ver proyectos",
    photoCredit: {
      before: "Gracias",
      handle: "@munineventos",
      after: "por este fotón!",
      url: "https://www.instagram.com/munineventos/",
    },
  },
  contact: {
    intro: "Contame qué hace tu negocio y qué te gustaría resolver.",
    claim: "Vos contame, yo me encargo.",
    legalName: "María Cecilia Luna",
    legalRest: "Diseño y desarrollo web · Tucumán, Argentina",
    privacyNote: "Tu mensaje me llega por mail a través de FormSubmit (formsubmit.co). Uso tus datos solo para responderte.",
  },
  // tags: stack; description: de qué se trata; highlight: lo más valioso (hasta 90 caracteres cada texto).
  // imageUrl y videoUrl salen de scripts/grabar-proyectos.mjs
  projects: [
    {
      id: uuidv4(),
      title: "SIGMMA.net Website",
      featured: true,
      tags: "Next.js · React · CSS Modules",
      description: "Web comercial de SIGMMA.net, el ERP para agencias de viajes y turismo.",
      highlight: "Revisa sola precios y módulos: si un dato no cierra, no se publica.",
      imageUrl: "/images/projects/sigmma.webp",
      videoUrl: "/videos/projects/sigmma.mp4",
      liveUrl: "https://web.sigmma.net/",
    },
    {
      id: uuidv4(),
      title: "Portal de pasajeros SIGMMA.net",
      featured: true,
      tags: "Next.js · React · TypeScript · MUI",
      description: "Portal donde los pasajeros de cada agencia entran a ver sus viajes.",
      highlight: "Un mismo portal para muchas agencias, cada una con su marca. Hecho en equipo.",
      imageUrl: "/images/projects/portal.webp",
      videoUrl: "/videos/projects/portal.mp4",
      // Sin link: es el ingreso de pasajeros de una agencia cliente
    },
    {
      id: uuidv4(),
      title: "Fundación Valores Para Mi Ciudad",
      featured: true,
      tags: "React · Vite · Framer Motion",
      description: "Web de una ONG tucumana que promueve valores, educación, salud e inclusión.",
      highlight: "Pensada para que la encuentren en buscadores y se pueda usar solo con teclado.",
      imageUrl: "/images/projects/fundacion.webp",
      videoUrl: "/videos/projects/fundacion.mp4",
      liveUrl: "https://valoresparamiciudadtuc.org/",
    },
    {
      id: uuidv4(),
      title: "Bless Inmobiliaria Web",
      featured: true,
      tags: "React · Node.js · Express · MongoDB",
      description: "Web pública con catálogo, panel interno para cargar propiedades y API propia.",
      highlight: "El sistema completo, de punta a punta: frontend, backend y panel con permisos.",
      imageUrl: "/images/projects/bless.webp",
      videoUrl: "/videos/projects/bless.mp4",
      liveUrl: "https://www.blessinmobiliaria.com",
    },
    {
      id: uuidv4(),
      title: "Iglesia de Cristo Tucumán Web",
      tags: "React · TypeScript · Tailwind CSS",
      description: "Web institucional: quiénes son, en qué creen y cómo contactarlos.",
      highlight: "Reescrita desde cero en su versión 2, con foco en accesibilidad.",
      imageUrl: "/images/projects/iglesia.webp",
      videoUrl: "/videos/projects/iglesia.mp4",
      liveUrl: "https://iglesiadecristotuc.org/",
    },
    {
      id: uuidv4(),
      title: "Web informativa para asesor de ventas",
      tags: "React · TypeScript · Tailwind CSS",
      description: "Página de un asesor de servicios sociales que lleva cada consulta a su WhatsApp.",
      highlight: "Un dato sin validar nunca se publica: se oculta o dice «Consultar».",
      imageUrl: "/images/projects/asesor.webp",
      videoUrl: "/videos/projects/asesor.mp4",
      liveUrl: "https://santiagoposse-rcmora.vercel.app/",
    },
    {
      id: uuidv4(),
      title: "Fortín Tucumano Web",
      tags: "React · Vite · CSS",
      description: "Web de la peña de hinchas de Vélez en Tucumán.",
      highlight: "Se recorre en horizontal, con scroll y parallax programados a medida.",
      imageUrl: "/images/projects/fortin.webp",
      videoUrl: "/videos/projects/fortin.mp4",
      liveUrl: "https://fortintucumano.netlify.app/",
    },
    {
      id: uuidv4(),
      title: "Plan Go APP",
      tags: "Figma · UX/UI",
      description: "Diseño de una app para descubrir eventos y sumarlos a tu agenda.",
      highlight: "Recomienda planes según tus gustos, tu presupuesto y con quién salís.",
      imageUrl: "/images/projects/plango.webp",
      videoUrl: "/videos/projects/plango.mp4",
      figmaUrl:
        "https://www.figma.com/proto/PIE5e4ga4ndZ4NrSnD9VOz/Pantallas-Finales?page-id=0%3A1&node-id=9-1100&p=f&viewport=261%2C173%2C0.28&t=VLgMJdHNW4zjYtsD-1&scaling=scale-down&content-scaling=fixed&starting-point-node-id=9%3A1115",
    },
  ],
  // Aptitudes principales que se ven junto al título de Certificaciones
  certificationSkills: [
    "Desarrollo full stack",
    "JavaScript y React",
    "Diseño UX/UI",
    "IA aplicada al desarrollo",
    "Producto digital",
    "Gestión ágil",
  ],
  // "detail" (horas y nota, o período) es opcional: sin él, el detalle muestra sólo las aptitudes.
  // Las imágenes van con el DNI, el QR y el código tapados: el validador de la UTN muestra el DNI.
  certifications: [
    {
      id: uuidv4(),
      title: "Diplomatura en Product Management (Certificado de Participación)",
      institution: "Centro de E-Learning UTN-BA",
      year: "2026",
      detail: "90 h",
      skills: ["Descubrimiento de producto", "Estrategia de producto", "Entrega de producto"],
      imageUrl: "/images/certificates/product-management-certificado.webp",
    },
    {
      id: uuidv4(),
      title: "Especialización en Claude Code",
      institution: "Rolling Code School",
      year: "2026",
      skills: ["Desarrollo asistido por IA", "Automatización de tareas", "Revisión de código con IA"],
      imageUrl: "/images/certificates/claude-code-certificado.webp",
    },
    {
      id: uuidv4(),
      title: "Prompt Engineering para desarrolladores FrontEnd",
      institution: "Centro de E-Learning UTN-BA",
      year: "2026",
      detail: "82 h · Excelente",
      skills: ["Integración de IA en proyectos web", "Prompts para desarrollo", "Automatización de pruebas con IA"],
      imageUrl: "/images/certificates/prompt-engineering.webp",
    },
    {
      id: uuidv4(),
      title: "Diplomatura en Desarrollo Web UX/UI",
      institution: "Centro de E-Learning UTN-BA",
      year: "2025",
      detail: "105 h · Sobresaliente",
      skills: ["Investigación de usuarios", "Wireframes y prototipos", "Diseño de interfaces en Figma"],
      imageUrl: "/images/certificates/ux-ui-certificado.webp",
    },
    {
      id: uuidv4(),
      title: "Diplomatura Universitaria en Agile Management",
      institution: "Agencia I + UTN Tucumán",
      year: "2024",
      detail: "130 h",
      skills: ["Gestión ágil de proyectos", "Management 3.0", "Coordinación de equipos"],
      imageUrl: "/images/certificates/agile-managment-certificado.webp",
    },
    {
      id: uuidv4(),
      title: "JavaScript y React - Nivel Avanzado",
      institution: "Global Learning Digital Empowerment",
      year: "2023",
      skills: ["JavaScript avanzado", "Componentes en React", "Consumo de APIs"],
      imageUrl: "/images/certificates/global-learning-certificado.webp",
    },
    {
      id: uuidv4(),
      title: "Full Stack Web Developer",
      institution: "Rolling Code School",
      year: "2022",
      detail: "Febrero a octubre de 2022",
      skills: ["Front-end con React", "APIs con Node.js y Express", "Bases de datos con MongoDB"],
      imageUrl: "/images/certificates/Certificado.webp",
    },
  ],
  companies: [
    {
      id: uuidv4(),
      name: "SIGMMA",
      logo: "/images/companies/sigmma.webp",
      url: "https://sigmma.net/",
      role: "Desarrolladora Full Stack",
      startDate: "2024-05",
      endDate: null,
    },
    {
      id: uuidv4(),
      name: "Instituto NOA",
      logo: "/images/companies/instituto-noa.webp",
      url: "https://institutonoa.com.ar/",
      role: "Profesora",
      startDate: "2025-08",
      endDate: null,
    },
    {
      id: uuidv4(),
      name: "Iglesia de Cristo Tucumán",
      logo: "/images/companies/idc.webp",
      url: "https://iglesiadecristotuc.org/",
      role: "Desarrolladora Front-end",
      startDate: "2025-11",
      endDate: null,
    },
    {
      id: uuidv4(),
      name: "Bless Inmobiliaria",
      logo: "/images/companies/bless.webp",
      url: "https://blessinmobiliaria.com/",
      role: "Programadora Full Stack",
      startDate: "2026-02",
      endDate: null,
    },
    {
      id: uuidv4(),
      name: "Fundación Valores Para Mi Ciudad",
      logo: "/images/companies/valores.webp",
      url: "https://valoresparamiciudadtuc.org/",
      role: "Desarrolladora Front-end",
      startDate: "2026-03",
      endDate: null,
    },
  ],
};

export default data;
