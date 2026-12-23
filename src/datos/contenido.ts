export interface EnlaceExterno {
  etiqueta: string;
  url: string;
}

export interface Proyecto {
  nombre: string;
  descripcion: string;
  tecnologias: readonly string[];
  enlaces: readonly EnlaceExterno[];
}

export interface Experiencia {
  puesto: string;
  lugar: string;
  periodo: string;
  logros: readonly string[];
}

export interface Hackaton {
  nombre: string;
  descripcion: string;
}

export interface GrupoTecnologias {
  nombre: string;
  elementos: readonly string[];
}

export interface Estudio {
  titulo: string;
  institucion: string;
  periodo: string;
  detalle: string;
}

export interface GrupoCertificaciones {
  nombre: string;
  elementos: readonly string[];
}

export const persona = {
  nombre: "Brayan Carlos Auccacusi Conde",
  rol: "Desarrollador de software · IA agéntica y DevOps",
  resumen:
    "Estudio Ingeniería de Sistemas en la UNSA, en Arequipa. Construyo aplicaciones web, móviles y sistemas ERP con Scrum, Git y CI/CD, y trabajo cada día con agentes de IA.",
  descripcionAvatar: "Brayan Carlos Auccacusi Conde con terno negro y los brazos cruzados, bajo un foco de luz",
} as const;

export const enlacesPersonales: readonly EnlaceExterno[] = [
  { etiqueta: "GitHub", url: "https://github.com/Brxyan02" },
  { etiqueta: "LinkedIn", url: "https://www.linkedin.com/in/brayan-carlos-auccacusi-conde" },
];

export const sobreMi: readonly string[] = [
  "Estudié Economía y hoy curso el tercer año de Ingeniería de Sistemas. Esa mezcla me deja pensar en datos, costos y decisiones, no solo en código.",
  "He trabajado en proyectos reales para una empresa de software y una ONG de Arequipa: levantando requerimientos con las áreas, entregando por iteraciones y probando antes de salir a producción.",
  "Me adapto a la realidad de cada proyecto y priorizo la seguridad.",
];

export const grupoTecnologias: readonly GrupoTecnologias[] = [
  { nombre: "Lenguajes", elementos: ["TypeScript", "JavaScript", "Python", "Java", "SQL", "C++", "HTML", "CSS", "Bash", "Google Apps Script"] },
  { nombre: "Frameworks y librerías", elementos: ["React", "Node.js", "Express", "Nuxt"] },
  { nombre: "Backend y datos", elementos: ["PostgreSQL", "APIs REST", "Supabase", "Bases de datos relacionales"] },
  { nombre: "DevOps", elementos: ["Docker", "Git y GitHub", "Linux", "CI/CD", "AWS Cloud Foundations", "Redes"] },
  { nombre: "Metodologías", elementos: ["Scrum", "Pruebas", "Levantamiento de requerimientos"] },
  { nombre: "Datos y análisis", elementos: ["Power BI", "Excel avanzado", "Estadística", "Econometría"] },
];

export const herramientasIa: readonly string[] = [
  "Codex",
  "Claude Code",
  "OpenCode",
  "Antigravity",
  "MCP",
  "Skills",
  "Harness",
  "Orquestación de agentes",
];

export const textoIa =
  "Uso agentes de IA para acelerar y ordenar el desarrollo, pero con reglas. Este mismo portafolio se construyó con especificación primero, ramas, pruebas y un CI que bloquea comentarios en el código, secretos expuestos y commits que revelen detalles sensibles.";

export const proyectos: readonly Proyecto[] = [
  {
    nombre: "Baratazo",
    descripcion:
      "Punto de venta para una tienda de electrónica. Abre caja, vende con pago mixto, aplica descuentos, anula con motivo, cuadra la caja y genera reportes y auditoría. Probado con una demo local.",
    tecnologias: ["TypeScript", "Fastify", "PostgreSQL", "React", "Docker"],
    enlaces: [{ etiqueta: "Repositorio", url: "https://github.com/Brxyan02/POS" }],
  },
  {
    nombre: "Gunbound numérico",
    descripcion:
      "Juego de artillería por turnos sobre un motor físico 2D, con los algoritmos numéricos programados desde cero, sin cajas negras.",
    tecnologias: ["Python"],
    enlaces: [{ etiqueta: "Repositorio", url: "https://github.com/Brxyan02/metodos-numericos-gunbound" }],
  },
  {
    nombre: "Notas full stack",
    descripcion: "Aplicación de una página para crear, editar, archivar y etiquetar notas, con API en Java y despliegue en la nube.",
    tecnologias: ["Java", "JavaScript"],
    enlaces: [
      { etiqueta: "Demo", url: "https://challenge-deploy-backend.vercel.app" },
      { etiqueta: "Repositorio", url: "https://github.com/Brxyan02/challenge-deploy-backend" },
    ],
  },
];

export const experiencias: readonly Experiencia[] = [
  {
    puesto: "Practicante de desarrollo de software",
    lugar: "Empresa de software, Arequipa",
    periodo: "2026 – actualidad",
    logros: [
      "Levanté requerimientos con la empresa y trabajé en equipo con Scrum y entregas iterativas.",
      "Desarrollo un ERP interno para contratos, inventario y gestión de personal.",
      "Desarrollo una app móvil de control de trabajadores, con vistas para clientes y administradores, y una app de registro de llamadas.",
      "Hago pruebas y reviso la seguridad antes de cada salida a producción, con Git y CI/CD.",
    ],
  },
  {
    puesto: "Practicante de desarrollo web",
    lugar: "ONG, Arequipa",
    periodo: "Abr 2026 – actualidad",
    logros: [
      "Diseñé y desarrollé el sitio institucional levantando requerimientos con las distintas áreas.",
      "Creé un CMS propio, al estilo WordPress, para que la ONG actualice su contenido sin depender de un desarrollador.",
    ],
  },
];

export const hackatones: readonly Hackaton[] = [
  { nombre: "Hackatón NASA", descripcion: "Sistema de monitoreo de la salud física y mental de astronautas, con los datos resumidos en un panel." },
  { nombre: "IdeaHack UNSA", descripcion: "App para transportistas interprovinciales informales, orientada a resolver problemas financieros con tecnología." },
  { nombre: "Hack4Edu", descripcion: "App gamificada que arma una guía de estudio de temas básicos a complejos, pensada para apoyar a los docentes." },
  { nombre: "GameJam UCSP", descripcion: "Videojuego en equipo con temática de Arequipa y base de datos." },
];

export const estudios: readonly Estudio[] = [
  {
    titulo: "Ingeniería de Sistemas",
    institucion: "Universidad Nacional de San Agustín",
    periodo: "2024 – actualidad",
    detalle: "Tercer año. Desarrollo de software, bases de datos y arquitectura de sistemas.",
  },
  {
    titulo: "Economía",
    institucion: "Universidad Nacional de San Agustín",
    periodo: "2021 – 2026",
    detalle: "Econometría, estadística aplicada y evaluación de proyectos.",
  },
  {
    titulo: "Especialización en Finanzas Avanzadas",
    institucion: "Centro de Especialización Universitaria",
    periodo: "2024",
    detalle: "Programa de especialización.",
  },
];

export const certificaciones: readonly GrupoCertificaciones[] = [
  { nombre: "Nube y sistemas", elementos: ["AWS Academy Graduate: Cloud Foundations", "Linux Unhatched (Cisco)"] },
  {
    nombre: "Programación y datos",
    elementos: [
      "Cisco C++ Essentials 1 y 2 y Advanced",
      "IBM Databases and SQL for Data Science with Python",
      "Data Analytics Essentials",
      "Scrum Fundamentals Certified",
    ],
  },
  { nombre: "IA", elementos: ["Claude Code (Anthropic)", "Start Writing Prompts like a Pro (Google, Coursera)"] },
];

export const contacto = {
  texto: "Busco prácticas de desarrollo de software e IA. Escríbeme por LinkedIn o revisa mi código en GitHub.",
} as const;
