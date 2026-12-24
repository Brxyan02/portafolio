export interface EnlaceExterno {
  etiqueta: string;
  url: string;
}

export type EstadoProyecto = "produccion" | "demo" | "desarrollo" | "privado";

export type IdIlustracion = "baratazo" | "lector" | "andessur" | "phinix" | "portafolio";

export type GrupoCaptura = "publico" | "cms";

export interface Captura {
  src: string;
  alt: string;
  ancho: number;
  alto: number;
  grupo?: GrupoCaptura;
  video?: VideoProyecto;
}

export interface VideoProyecto {
  src: string;
  srcWebm?: string;
  poster: string;
  etiqueta: string;
  titulo: string;
  descripcion: string;
  ancho: number;
  alto: number;
  enlaceCompleto?: EnlaceExterno;
  tieneAudio?: boolean;
}

export interface Proyecto {
  id: string;
  ilustracion?: IdIlustracion;
  rol?: string;
  nombre: string;
  eslogan: string;
  problema: string;
  queHace: readonly string[];
  tecnologias: readonly string[];
  estado: EstadoProyecto;
  detalleEstado?: string;
  repositorio?: string;
  demo?: string;
  etiquetaDemo?: string;
  apk?: string;
  notaApk?: string;
  videoPresentacion?: string;
  video?: VideoProyecto;
  videosAdicionales?: readonly VideoProyecto[];
  videoAntesDelRepositorio?: boolean;
  nota?: string;
  notaDemo?: string;
  capturas: readonly Captura[];
}

export interface Experiencia {
  puesto: string;
  lugar: string;
  periodo: string;
  ubicacion: string;
  logros: readonly string[];
  tecnologias: readonly string[];
}

export interface OtraExperiencia {
  puesto: string;
  lugar: string;
  periodo: string;
  detalle: string;
}

export interface ImagenLogro {
  src: string;
  alt: string;
  ancho: number;
  alto: number;
}

export interface DetalleLogro {
  titulo: string;
  texto: string;
}

export interface Hackaton {
  nombre: string;
  descripcion: string;
  etiqueta?: string;
  destacado?: boolean;
  imagen?: ImagenLogro;
  datos?: readonly string[];
  detalles?: readonly DetalleLogro[];
  proyecto?: string;
  rol?: string;
  roles?: readonly string[];
  estado?: string;
  enlaces?: readonly EnlaceExterno[];
  secundario?: boolean;
  capturas?: readonly Captura[];
  nota?: string;
  proyectoRelacionado?: string;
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

export interface DatoClave {
  icono: "trofeo" | "prueba" | "maletin";
  valor: string;
  detalle: string;
}

export interface BloqueIa {
  titulo: string;
  parrafos: readonly string[];
}

export interface PasoFlujo {
  titulo: string;
  detalle: string;
}

export interface EtapaTrayectoria {
  titulo: string;
  texto: string;
  periodo?: string;
}

export interface Idioma {
  nombre: string;
  nivel: string;
}

export interface DatosSobreMi {
  porQue: readonly string[];
  trayectoria: readonly EtapaTrayectoria[];
  hoy: readonly string[];
  enfoque: readonly string[];
  idiomas: readonly Idioma[];
}

export const persona = {
  nombre: "Brayan Carlos Auccacusi Conde",
  rol: "Desarrollador de software · IA agéntica y DevOps",
  resumen:
    "Estudiante de 3.er año de Ingeniería de Sistemas (UNSA) con **proyectos reales**: ERP y app móvil en Phinix SAC y CMS para la ONG AndesSur. Trabajo con **agentes de IA** y MCP.",
  descripcionAvatar: "Brayan Carlos Auccacusi Conde con terno negro y los brazos cruzados, bajo un foco de luz",
} as const;

export const enlacesPersonales: readonly EnlaceExterno[] = [
  { etiqueta: "GitHub", url: "https://github.com/Brxyan02" },
  { etiqueta: "LinkedIn", url: "https://www.linkedin.com/in/brayan-carlos-auccacusi-conde" },
];

export const cv: { disponible: boolean; ruta: string; etiqueta: string; tamanoKb: number } = {
  disponible: true,
  tamanoKb: 121,
  ruta: "cv/CV-Brayan-Auccacusi.pdf",
  etiqueta: "Descargar CV",
};

export const datosClave: readonly DatoClave[] = [
  { icono: "trofeo", valor: "1.er puesto", detalle: "ISC UNSA" },
  { icono: "maletin", valor: "2 prácticas", detalle: "reales" },
  { icono: "prueba", valor: "133 pruebas", detalle: "Baratazo" },
];

export const sobreMi: DatosSobreMi = {
  porQue: [
    "Me gusta el desarrollo porque con él resuelvo **problemas reales** de las personas: que no tengan que escribir todo a mano, que un negocio sepa qué le conviene comprar y qué no gracias a una app, que se pueda estudiar una enfermedad con simulaciones o que un trámite con el Estado deje de ser un dolor de cabeza.",
    "La tecnología me atrapó porque mis familiares y amigos siempre me pedían ayuda con el celular: configurarlo, quitar la publicidad, migrar sus datos. Descubrí que me encanta ayudar con eso y que disfruto mirar el mundo desde el lado tecnológico.",
  ],
  trayectoria: [
    { titulo: "Economía", periodo: "2021", texto: "Empecé en la UNSA con datos, costos y decisiones. Esa mirada me sigue sirviendo cuando pienso en el negocio detrás de una app." },
    { titulo: "Programación por mi cuenta", texto: "Además de la teoría clásica (variables, bucles, objetos, algoritmos y metodologías ágiles), aprendí Java, JavaScript y otros lenguajes con cursos de Coursera y YouTube." },
    { titulo: "Datos con Power BI, Excel y SQL", texto: "Me interesé por los datos: paneles, análisis y consultas para ayudar a decidir con números." },
    { titulo: "DevOps", texto: "Conocí balanceadores de carga, CI/CD y DevSecOps, y entendí que un software también se opera, se prueba y se protege." },
    { titulo: "Software real", periodo: "2026", texto: "Pasé de los ejercicios a entregar: un ERP, apps móviles y un CMS para una empresa y una ONG de Arequipa." },
    { titulo: "IA agéntica", periodo: "Hoy", texto: "Trabajo con agentes, MCP, skills y harness. Hoy no concibo desarrollar sin ellos, pero siempre con pruebas y revisión." },
  ],
  hoy: [
    "Estudio Ingeniería de Sistemas (3.er año) y desarrollo en proyectos reales de una empresa de software y una ONG de Arequipa: web, móvil y sistemas ERP.",
    "Levanto requerimientos con las áreas, entrego por iteraciones y **pruebo antes de producción**. Me adapto a la realidad de cada proyecto y priorizo la **seguridad**.",
  ],
  enfoque: ["Scrum", "Levantamiento de requerimientos", "Pruebas", "Seguridad primero"],
  idiomas: [
    { nombre: "Español", nivel: "nativo" },
    { nombre: "Inglés", nivel: "intermedio" },
  ],
};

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

export const resumenIa =
  "Trabajo con agentes de IA, pero con reglas: configuro el entorno de cada proyecto y controlo el resultado con pruebas y revisión.";

export const bloquesIa: readonly BloqueIa[] = [
  {
    titulo: "De escribir código a dirigir agentes",
    parrafos: [
      "Antes programaba escribiendo cada línea a mano, y sigo revisando las tecnologías de vanguardia para no quedarme atrás.",
      "Hoy me apoyo en la **IA agéntica** para trabajar: yo decido qué se construye y por qué, y los agentes me ayudan a llegar más rápido.",
    ],
  },
  {
    titulo: "Las dudas que tuve",
    parrafos: [
      "Al principio dudaba y pensaba que un agente cometería errores. Pero yo también me equivoco cuando escribo código a mano.",
      "Lo importante no es quién escribe, sino **cómo se controla** el resultado.",
    ],
  },
  {
    titulo: "Cómo reduzco los errores",
    parrafos: [
      "Mi enfoque es ser **más eficiente** sin soltar el control. En cada proyecto configuro el entorno de trabajo: MCP, skills, reglas, hooks y harness.",
      "Para evitar bugs me centro en pruebas de usabilidad, **automatización** y orquestación de agentes. Este portafolio lo muestra: especificación primero, ramas, lint y hooks que bloquean comentarios y secretos, pruebas e2e y un presupuesto de peso.",
    ],
  },
  {
    titulo: "Lo que me preocupa y por qué me adapto",
    parrafos: [
      "Me fascina cómo están cambiando los paradigmas del desarrollo y, a la vez, me da algo de temor por el futuro laboral.",
      "Pero en tecnología uno siempre debe **adaptarse**, y prefiero hacerlo aprendiendo desde dentro.",
    ],
  },
];

export const flujoIa: readonly PasoFlujo[] = [
  { titulo: "Especificación", detalle: "Defino qué construir y cómo sabré que está bien." },
  { titulo: "Agente", detalle: "Implementa dentro de las reglas, hooks y MCP del proyecto." },
  { titulo: "Pruebas", detalle: "Unitarias, e2e y de usabilidad corren solas." },
  { titulo: "Revisión", detalle: "Reviso el resultado y decido si sale o vuelve." },
];

export const urlAstroTwin = "https://spacezzz.vercel.app/";

export const capturasAstroTwin: readonly Captura[] = [
  {
    src: "imagenes/proyectos/astrotwin-1.webp",
    alt: "AstroTwin: monitor de signos vitales de un astronauta con silueta 3D",
    ancho: 1400,
    alto: 646,
  },
  {
    src: "imagenes/proyectos/astrotwin-2.webp",
    alt: "AstroTwin: panel con datos completos de sueño, ejercicio, hidratación, radiación y análisis de sangre",
    ancho: 1400,
    alto: 676,
  },
  {
    src: "imagenes/proyectos/astrotwin-3.webp",
    alt: "AstroTwin: plan del día con tareas, puntos y racha",
    ancho: 1400,
    alto: 462,
  },
];

export const capturasBaratazo: readonly Captura[] = [
  {
    src: "imagenes/proyectos/baratazo-1-pago-mixto.webp",
    alt: "Baratazo: pantalla de venta con un carrito de 1 029 soles y pago mixto en efectivo, tarjeta y Yape",
    ancho: 1400,
    alto: 875,
  },
  {
    src: "imagenes/proyectos/baratazo-2-descuento.webp",
    alt: "Baratazo: formulario para crear una regla de descuento por porcentaje con fechas y estado",
    ancho: 1400,
    alto: 875,
  },
  {
    src: "imagenes/proyectos/baratazo-3-anulacion.webp",
    alt: "Baratazo: comprobante interno de una venta y formulario para anularla indicando el motivo",
    ancho: 1400,
    alto: 875,
  },
  {
    src: "imagenes/proyectos/baratazo-4-cierre-caja.webp",
    alt: "Baratazo: cierre de caja con efectivo esperado, tarjeta, Yape y conteo del efectivo",
    ancho: 1400,
    alto: 875,
  },
  {
    src: "imagenes/proyectos/baratazo-5-panel.webp",
    alt: "Baratazo: panel con ventas del día, ticket promedio y gráfico de ventas de los últimos 7 días",
    ancho: 1400,
    alto: 875,
  },
  {
    src: "imagenes/proyectos/baratazo-6-movil.webp",
    alt: "Baratazo en el celular: pantalla de venta con catálogo y panel de administración",
    ancho: 1100,
    alto: 1221,
  },
];

export const capturasLector: readonly Captura[] = [
  {
    src: "imagenes/proyectos/lector-1-reproductor.webp",
    alt: "Lector Filósofo: reproductor con el texto del libro resaltado mientras se escucha y controles de avance y velocidad",
    ancho: 540,
    alto: 1175,
  },
  {
    src: "imagenes/proyectos/lector-2-biblioteca.webp",
    alt: "Lector Filósofo: biblioteca con el libro que se está escuchando y su avance",
    ancho: 540,
    alto: 1175,
  },
  {
    src: "imagenes/proyectos/lector-3-ajustes.webp",
    alt: "Lector Filósofo: ajustes para elegir qué partes del libro se leen en voz alta",
    ancho: 540,
    alto: 1175,
  },
];

function capturaAndesSur(archivo: string, alt: string, ancho: number, alto: number, grupo: GrupoCaptura): Captura {
  return { src: `imagenes/proyectos/${archivo}`, alt, ancho, alto, grupo };
}

export const capturasAndesSur: readonly Captura[] = [
  capturaAndesSur("andessur-1-inicio.webp", "Sitio de la ONG AndesSur en escritorio: portada con el lema «Desarrollo con raíces en las comunidades andinas»", 1300, 812, "publico"),
  capturaAndesSur("andessur-2-nosotros.webp", "Sitio de la ONG AndesSur en escritorio: página Nosotros con el banner de Adopta un pueblo y la sección «¿Qué es Andes Sur?»", 1400, 875, "publico"),
  capturaAndesSur("andessur-3-programa.webp", "Sitio de la ONG AndesSur en escritorio: página del programa Adopta un pueblo y el museo El hilo de la unión, en Cotahuasi", 1400, 875, "publico"),
  capturaAndesSur("andessur-4-movil-inicio.webp", "Sitio de la ONG AndesSur en el celular: portada con el menú compacto", 540, 1169, "publico"),
  capturaAndesSur("andessur-5-movil-menu.webp", "Sitio de la ONG AndesSur en el celular: menú desplegado con las secciones del sitio", 540, 1169, "publico"),
  capturaAndesSur("andessur-6-movil-programa.webp", "Sitio de la ONG AndesSur en el celular: página del programa Adopta un pueblo", 540, 1169, "publico"),
  capturaAndesSur("andessur-cms-1-paginas.webp", "CMS propio de AndesSur: lista de páginas con nombre y ruta, ordenables arrastrando, con tres páginas anidadas bajo Proyectos", 1400, 875, "cms"),
  capturaAndesSur("andessur-cms-2-editor.webp", "CMS propio de AndesSur: editor visual de la página Nosotros con la barra de componentes: texto, imagen, video, botón, línea, línea de tiempo, mapa y fondo", 1400, 875, "cms"),
  capturaAndesSur("andessur-cms-3-reglas.webp", "CMS propio de AndesSur: el editor con la regla, la cuadrícula y las líneas guía activadas", 1400, 875, "cms"),
  capturaAndesSur("andessur-cms-4-editor-celular.webp", "CMS propio de AndesSur: editor en vista móvil con la lista de bloques, la vista del celular y el panel de ajustes", 1400, 875, "cms"),
];

export const notaDatosDeEjemplo = "Los datos que muestra la app son de ejemplo (la propia app lo indica con «Sample data»).";

export function escenaDeVideo(video: VideoProyecto, alt: string, grupo?: GrupoCaptura): Captura {
  const base = { src: video.poster, alt, ancho: video.ancho, alto: video.alto, video };
  return grupo === undefined ? base : { ...base, grupo };
}

const proyectosBase: readonly Proyecto[] = [
  {
    id: "lector",
    ilustracion: "lector",
    nombre: "Lector Filósofo",
    eslogan: "Tus libros, leídos como los leería una persona.",
    problema:
      "Los lectores de PDF suenan robóticos, se confunden en los saltos de línea y leen encabezados, pies y números de página, cuando uno solo quiere escuchar el contenido como si otra persona lo leyera, con una voz acorde al texto.",
    queHace: [
      "Limpia el PDF: quita encabezados, pies y números de página y une los renglones cortados.",
      "Narra con una voz de IA que se ejecuta en mi PC.",
      "Descarga el audio al celular y se escucha sin el PC.",
      "Sigue sonando con la pantalla bloqueada.",
    ],
    tecnologias: ["TypeScript", "Node.js", "Fastify", "React Native (Expo)"],
    estado: "desarrollo",
    detalleEstado: "App móvil para Android",
    repositorio: "https://github.com/Brxyan02/lector-filosofo",
    apk: "https://github.com/Brxyan02/lector-filosofo/releases/download/v0.1.0/lector-filosofo.apk",
    notaApk: "APK para Android de 36,5 MB (release v0.1.0). Android pedirá permitir la instalación desde el navegador.",
    videoAntesDelRepositorio: true,
    video: {
      src: "imagenes/proyectos/lector-demo.mp4",
      srcWebm: "imagenes/proyectos/lector-demo.webm",
      poster: "imagenes/proyectos/lector-demo-poster.webp",
      etiqueta: "Ver video",
      titulo: "Lector Filósofo en el celular",
      descripcion: "Video de 95 segundos, con sonido, del reproductor siguiendo el texto de un libro.",
      ancho: 360,
      alto: 820,
      tieneAudio: true,
    },
    capturas: capturasLector,
  },
  {
    id: "baratazo",
    ilustracion: "baratazo",
    nombre: "Baratazo",
    eslogan: "Cada venta, cada descuento y cada centavo de la caja, a la vista.",
    problema:
      "Una tienda de electrónica necesita vender y cerrar la caja con orden: que cada venta, descuento y anulación quede registrada y que la caja cuadre al final del día.",
    queHace: [
      "Abre caja y vende con pago mixto y descuentos.",
      "Anula ventas con motivo y deja una auditoría de lo que pasó.",
      "Cuadra la caja y genera reportes.",
      "Diseño guiado por el dominio, 133 pruebas automáticas y CI en cada cambio.",
    ],
    tecnologias: ["TypeScript", "Fastify", "PostgreSQL", "React", "Docker"],
    estado: "demo",
    detalleEstado: "Demo en línea · despliegue en Render",
    repositorio: "https://github.com/Brxyan02/POS",
    demo: "https://pos-hzue.onrender.com",
    notaDemo: "Si estuvo inactiva, la demo puede tardar en despertar: espera unos segundos.",
    video: {
      src: "imagenes/proyectos/baratazo-demo.mp4",
      srcWebm: "imagenes/proyectos/baratazo-demo.webm",
      poster: "imagenes/proyectos/baratazo-demo-poster.webp",
      etiqueta: "Ver video de la demo",
      titulo: "Baratazo: una venta de principio a fin",
      descripcion: "Fragmento de 30 segundos: búsqueda de productos, carrito, cobro y comprobante.",
      ancho: 1024,
      alto: 640,
      enlaceCompleto: { etiqueta: "Ver el video completo (157 s) en GitHub", url: "https://github.com/Brxyan02/POS/blob/main/docs/video/baratazo-demo.mp4" },
    },
    capturas: capturasBaratazo,
  },
  {
    id: "astrotwin",
    nombre: "AstroTwin",
    eslogan: "Cuidar el cuerpo y el ánimo de quien vive lejos de la Tierra.",
    problema:
      "En las misiones espaciales largas, el bienestar físico y mental de los astronautas es difícil de seguir y de cuidar. AstroTwin junta esa información en una sola solución interactiva.",
    queHace: [
      "Monitor de signos vitales con una silueta 3D del astronauta.",
      "Panel de datos completos: sueño, ejercicio, hidratación, radiación y análisis de sangre.",
      "Plan diario con tareas, puntos y racha, y chequeo de ánimo por voz.",
      "Dos modos de uso: «misión espacial» y «comunidad rural».",
    ],
    tecnologias: [],
    estado: "demo",
    detalleEstado: "En línea · NASA Space Apps Challenge 2026",
    demo: urlAstroTwin,
    etiquetaDemo: "Ver AstroTwin en vivo",
    rol: "Investigación tecnológica, desarrollo frontend y coordinación ágil del equipo.",
    nota: notaDatosDeEjemplo,
    capturas: capturasAstroTwin,
  },
  {
    id: "andessur",
    ilustracion: "andessur",
    nombre: "ONG AndesSur",
    eslogan: "Una ONG que edita su propio sitio, sin depender de un desarrollador.",
    problema:
      "La organización necesitaba un sitio institucional y poder actualizar su contenido por sí misma, sin pedirle cada cambio a un desarrollador.",
    queHace: [
      "Sitio web institucional diseñado tras levantar requerimientos con las distintas áreas.",
      "CMS propio, al estilo WordPress: editor visual de páginas con texto, imagen, video, botón, línea, línea de tiempo, mapa y fondo.",
      "Vista previa móvil del editor y reglas de edición: regla, cuadrícula y líneas inteligentes.",
      "Páginas ordenables arrastrando, con páginas anidadas en menús desplegables.",
    ],
    tecnologias: ["Nuxt", "Vue", "TypeScript", "Supabase", "Tailwind CSS"],
    estado: "produccion",
    detalleEstado: "Sitio en línea · práctica en curso desde abril de 2026",
    demo: "https://andessur.vercel.app/",
    etiquetaDemo: "Ver sitio",
    nota: "Repositorio privado. Las capturas muestran el sitio público y el CMS propio, sin datos personales.",
    video: {
      src: "imagenes/proyectos/andessur-recorrido-sitio.mp4",
      srcWebm: "imagenes/proyectos/andessur-recorrido-sitio.webm",
      poster: "imagenes/proyectos/andessur-recorrido-sitio-poster.webp",
      etiqueta: "Ver recorrido del sitio",
      titulo: "Recorrido por el sitio público de AndesSur",
      descripcion: "Recorrido de 26 segundos, sin sonido, por la portada, los proyectos, Nosotros y el pie del sitio.",
      ancho: 960,
      alto: 600,
    },
    videosAdicionales: [
      {
        src: "imagenes/proyectos/andessur-recorrido-cms.mp4",
        srcWebm: "imagenes/proyectos/andessur-recorrido-cms.webm",
        poster: "imagenes/proyectos/andessur-recorrido-cms-poster.webp",
        etiqueta: "Ver recorrido del CMS",
        titulo: "Recorrido por el CMS propio de AndesSur",
        descripcion: "Recorrido de 27 segundos, sin sonido, por la lista de páginas y el editor visual.",
        ancho: 960,
        alto: 600,
      },
    ],
    capturas: capturasAndesSur,
  },
  {
    id: "phinix",
    ilustracion: "phinix",
    nombre: "Phinix SAC",
    eslogan: "Contratos, inventario, personal y llamadas de una empresa en un solo sistema.",
    problema:
      "La empresa necesitaba un sistema propio para ordenar contratos, inventario, personal y llamadas, controlar a sus trabajadores desde el celular y producir documentos e informes sin hacerlo todo a mano.",
    queHace: [
      "App móvil de control de trabajadores, con vistas para clientes y para administradores.",
      "ERP interno: generación de contratos, inventario y gestión de personal.",
      "Call logger para comunicar y registrar llamadas con toda la empresa.",
      "Automatización de documentos e informes, con generación de diagramas y animaciones.",
    ],
    tecnologias: ["Scrum", "Git y GitHub", "CI/CD", "Pruebas"],
    estado: "privado",
    detalleEstado: "Privado · en producción interna",
    nota: "Código y datos privados por contrato.",
    capturas: [],
  },
  {
    id: "portafolio",
    ilustracion: "portafolio",
    nombre: "Este portafolio",
    eslogan: "Un portafolio construido como se construye un producto.",
    problema: "Quería demostrar con un caso real cómo trabajo con agentes de IA sin perder el control de la calidad.",
    queHace: [
      "Enfoque spec-first: el contenido y los criterios de aceptación viven en docs/spec.",
      "Guardrails: lint estricto, hooks de Git y CI que bloquean comentarios, secretos y commits riesgosos.",
      "Pruebas unitarias y e2e en escritorio y celular.",
      "Rendimiento con presupuesto de peso verificado en cada cambio.",
    ],
    tecnologias: ["TypeScript", "React", "Git y GitHub", "CI/CD", "Pruebas"],
    estado: "produccion",
    detalleEstado: "En línea · GitHub Pages",
    repositorio: "https://github.com/Brxyan02/portafolio",
    capturas: [],
  },
];

function conEscenasDeVideo(proyecto: Proyecto): Proyecto {
  const { video, videosAdicionales } = proyecto;
  if (video === undefined) return proyecto;
  if (proyecto.id === "baratazo") return { ...proyecto, capturas: [escenaDeVideo(video, "Video de la demo de Baratazo: una venta de principio a fin"), ...proyecto.capturas] };
  if (proyecto.id === "lector") return { ...proyecto, capturas: [escenaDeVideo(video, "Video de Lector Filósofo: el reproductor siguiendo el texto de un libro"), ...proyecto.capturas] };
  if (proyecto.id === "andessur") {
    const cms = videosAdicionales?.at(0);
    const publicas = proyecto.capturas.filter((captura) => captura.grupo !== "cms");
    const deCms = proyecto.capturas.filter((captura) => captura.grupo === "cms");
    const escenasCms = cms === undefined ? [] : [escenaDeVideo(cms, "Video del recorrido por el CMS propio de AndesSur", "cms")];
    return { ...proyecto, capturas: [escenaDeVideo(video, "Video del recorrido por el sitio público de AndesSur", "publico"), ...publicas, ...escenasCms, ...deCms] };
  }
  return proyecto;
}

export const proyectos: readonly Proyecto[] = proyectosBase.map(conEscenasDeVideo);

export const masProyectos: EnlaceExterno = { etiqueta: "Más proyectos en GitHub", url: "https://github.com/Brxyan02?tab=repositories" };

export const etiquetasEstado: Readonly<Record<EstadoProyecto, string>> = {
  produccion: "En producción",
  demo: "Demo en línea",
  desarrollo: "En desarrollo",
  privado: "Privado",
};

export function enlacesDeProyecto(proyecto: Proyecto): readonly EnlaceExterno[] {
  const enlaces: EnlaceExterno[] = [];
  if (proyecto.demo !== undefined) enlaces.push({ etiqueta: proyecto.etiquetaDemo ?? "Ver demo", url: proyecto.demo });
  if (proyecto.apk !== undefined) enlaces.push({ etiqueta: "Descargar APK", url: proyecto.apk });
  if (proyecto.repositorio !== undefined) enlaces.push({ etiqueta: "Repositorio", url: proyecto.repositorio });
  if (proyecto.videoPresentacion !== undefined) enlaces.push({ etiqueta: "Ver presentación", url: proyecto.videoPresentacion });
  return enlaces;
}

export const experiencias: readonly Experiencia[] = [
  {
    puesto: "Practicante de Desarrollo de Software",
    lugar: "Phinix SAC",
    periodo: "2026 – actualidad",
    ubicacion: "Arequipa, Perú",
    logros: [
      "Levanto requerimientos con la empresa y trabajo en equipo con Scrum, con entregas iterativas.",
      "Desarrollo un ERP interno para generar contratos y gestionar inventario y personal.",
      "Desarrollo una app móvil de control de trabajadores, con vistas para clientes y para administradores.",
      "Desarrollo un call logger para comunicar y registrar llamadas con toda la empresa.",
      "Automatizo documentos e informes, con generación de diagramas y animaciones.",
      "Hago pruebas y reviso la seguridad antes de cada salida a producción, con Git y CI/CD.",
    ],
    tecnologias: ["Scrum", "Git y GitHub", "CI/CD", "Pruebas"],
  },
  {
    puesto: "Practicante de Desarrollo Web",
    lugar: "ONG AndesSur",
    periodo: "Abr 2026 – actualidad",
    ubicacion: "Arequipa, Perú",
    logros: [
      "Diseñé y desarrollé el sitio web institucional, levantando requerimientos con las distintas áreas de la organización.",
      "Creé un CMS propio, al estilo WordPress, para que la ONG edite y actualice el contenido del sitio sin depender de un desarrollador.",
    ],
    tecnologias: ["Nuxt", "Supabase", "TypeScript"],
  },
];

export const otrasExperiencias: readonly OtraExperiencia[] = [
  {
    puesto: "Asistente de Logística y Almacenero",
    lugar: "La Lucha Sanguchería Criolla",
    periodo: "Mar – Abr 2026",
    detalle: "Registro de facturas y guías de remisión, cálculo de IGV y control de inventarios.",
  },
  {
    puesto: "Instructor y Asistente de Capacitación",
    lugar: "Academia OMEGA",
    periodo: "Ago – Dic 2025",
    detalle: "Clases personalizadas de Matemáticas, Física e Inglés y elaboración de material didáctico.",
  },
  {
    puesto: "Asistente de Servicios Digitales y Diseño",
    lugar: "Imprenta Maribel",
    periodo: "May – Jul 2025",
    detalle: "Atención al cliente, edición de imágenes y digitalización masiva de documentos.",
  },
  {
    puesto: "Asistente Comercial y Encargado de Tesorería",
    lugar: "Randys Mochilas",
    periodo: "Ene – Abr 2025",
    detalle: "Flujo de efectivo, arqueo de caja, pagos a proveedores y control de stock.",
  },
  {
    puesto: "Staff de Apoyo y Protocolo",
    lugar: "Servicios de eventos",
    periodo: "2023 – 2024",
    detalle: "Atención al público y manejo de imprevistos en eventos de gran afluencia.",
  },
];

export const habilidadBlanda = {
  titulo: "Enseñar me enseñó a comunicar claro",
  texto:
    "Dar clases de Matemáticas, Física e Inglés y preparar material didáctico me obligó a explicar con claridad. Es una habilidad que llevo a cada reunión de requerimientos y a cada documento que escribo.",
} as const;

export const hackatones: readonly Hackaton[] = [
  {
    nombre: "Impact Startup Competition UNSA 2027 — Amazonía Viva",
    etiqueta: "1.er puesto",
    destacado: true,
    descripcion:
      "Competencia de emprendimiento de impacto de la UNSA (ISC UNSA, incubadora Scale). Con el equipo Technovita presentamos ReVerde Amazonía: un dispositivo de campo y una app para recuperar con datos los suelos que dejó la minería en Madre de Dios. Mi rol: Ingeniería de Sistemas y Economía, con el modelo de negocio, los costos y el impacto. Ganamos el 1.er puesto en la final local y el equipo avanza al concurso nacional (fecha por confirmar).",
    imagen: {
      src: "imagenes/hackaton-isc-primer-puesto.webp",
      alt: "Afiche de Impact Startup Competition UNSA: primer puesto de Technovita en la final local",
      ancho: 800,
      alto: 1000,
    },
    datos: ["1.er puesto · final local", "Kit ≈ S/ 385 (estimado)", "Madre de Dios"],
    detalles: [
      {
        titulo: "El problema",
        texto:
          "La minería dejó la tierra muerta en Madre de Dios: ≈139 mil ha deforestadas por minería en la Amazonía peruana y unas 13 000 ha de pozas en la cuenca del Madre de Dios.",
      },
      {
        titulo: "El dispositivo",
        texto:
          "Cabe en una mano y funciona sin celular: placa ESP32, GPS, sensor de suelo, sensor de color, batería con panel solar, un botón y tres luces.",
      },
      {
        titulo: "La app",
        texto:
          "Se usa escaneando un código y mapea el terreno por zonas (fotos del celular, satélite y relieve). Guarda el historial de cada zona, recomienda qué hacer esta semana y hace seguimiento «de rojo a verde» con una medición cada 15 días y un reporte para la ONG. El mercurio se mide en laboratorio, porque la sonda no lo mide.",
      },
      {
        titulo: "El modelo",
        texto:
          "La familia lo usa y paga quien financia la recuperación: Estado, ONG, proyectos de carbono o mineros en formalización. Kit estimado ≈ S/ 385; los montos son estimados y se confirmarán con cotizaciones.",
      },
      {
        titulo: "Validación y siguiente paso",
        texto:
          "+10 fuentes revisadas, 5 soluciones comparadas y un prototipo navegable. Siguiente paso: 15 entrevistas con familias y técnicos de Madre de Dios, y después el Piloto Terreno Semilla.",
      },
    ],
  },
  {
    nombre: "NASA Space Apps Challenge 2026",
    proyecto: "AstroTwin",
    secundario: true,
    descripcion:
      "Con AstroTwin exploramos cómo la tecnología y la inteligencia artificial pueden contribuir al bienestar de los astronautas en misiones espaciales: visualización de información, seguimiento del bienestar emocional y herramientas de apoyo, con recursos científicos y datos de la NASA.",
    rol: "Mi rol: investigación tecnológica, desarrollo frontend, y coordinación del equipo y organización del proyecto con metodologías ágiles.",
    roles: ["Frontend", "Investigación", "Coordinación ágil"],
    estado: "Certificado de participación · resultados pendientes",
    enlaces: [{ etiqueta: "Ver AstroTwin en vivo", url: urlAstroTwin }],
    capturas: capturasAstroTwin,
    nota: notaDatosDeEjemplo,
    proyectoRelacionado: "astrotwin",
  },
  { nombre: "Hackathon BIM + IA UNSA 2026", descripcion: "Hackatón de la UNSA sobre BIM e inteligencia artificial." },
  { nombre: "IdeaHack UNSA", descripcion: "App para transportistas interprovinciales informales, orientada a resolver problemas financieros con tecnología." },
  { nombre: "Hack4Edu", descripcion: "App gamificada que arma una guía de estudio de temas básicos a complejos, pensada para apoyar a los docentes." },
  { nombre: "GameJam UCSP", descripcion: "Videojuego en equipo con temática de Arequipa y base de datos." },
];

export const estudios: readonly Estudio[] = [
  {
    titulo: "Ingeniería de Sistemas",
    institucion: "Universidad Nacional de San Agustín",
    periodo: "2024 – actualidad",
    detalle: "3.er año (6.º ciclo). Desarrollo de software, bases de datos y arquitectura de sistemas.",
  },
  {
    titulo: "Economía",
    institucion: "Universidad Nacional de San Agustín",
    periodo: "2021 – ago 2026",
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
      "Scrum Fundamentals Certified (SFC)",
    ],
  },
  { nombre: "IA", elementos: ["Claude Code (Anthropic)", "Start Writing Prompts like a Pro (Google, Coursera)"] },
  { nombre: "Excel", elementos: ["Work Smarter with Microsoft Excel", "Excel Básico e Intermedio (Fundación Romero)"] },
  { nombre: "Congresos y foros", elementos: ["CIIS 2025 (incluye Taller de IoT)", "Congreso Estudiantil IISE UNSA 2025", "Foro de Desarrollo Económico"] },
];

export const contacto = {
  texto: "Busco prácticas de desarrollo de software e IA. La forma más directa de escribirme es LinkedIn; mi código está en GitHub.",
} as const;
