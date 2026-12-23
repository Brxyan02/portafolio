export type NombreSeccion = "sobre" | "tecnologias" | "ia" | "experiencia" | "hackatones" | "formacion" | "contacto";

export type Orden =
  | { tipo: "vacio" }
  | { tipo: "ayuda" }
  | { tipo: "limpiar" }
  | { tipo: "ir"; destino: string }
  | { tipo: "proyectos" }
  | { tipo: "proyecto"; indice: number }
  | { tipo: "seccion"; seccion: NombreSeccion }
  | { tipo: "error"; mensaje: string };

export interface Completado {
  texto: string;
  opciones: readonly string[];
}

export const destinosPagina: ReadonlyMap<string, string> = new Map([
  ["inicio", "inicio"],
  ["proyectos", "proyectos"],
  ["experiencia", "experiencia"],
  ["ia", "ia"],
  ["tecnologias", "tecnologias"],
  ["hackatones", "hackatones"],
  ["logros", "hackatones"],
  ["formacion", "formacion"],
  ["sobre", "sobre-mi"],
  ["sobre mi", "sobre-mi"],
  ["contacto", "contacto"],
]);

export function idDeSeccion(seccion: NombreSeccion | "proyectos"): string {
  return destinosPagina.get(seccion) ?? "inicio";
}

export const comandosVisibles = [
  "proyectos",
  "experiencia",
  "ia",
  "tecnologias",
  "hackatones",
  "formacion",
  "sobre",
  "contacto",
  "ayuda",
  "limpiar",
] as const;

const comandosCompletables: readonly string[] = [...comandosVisibles, "proyecto", "ir"];

const ordenes = new Map<string, Orden>([
  ["ayuda", { tipo: "ayuda" }],
  ["help", { tipo: "ayuda" }],
  ["limpiar", { tipo: "limpiar" }],
  ["clear", { tipo: "limpiar" }],
  ["cls", { tipo: "limpiar" }],
  ["proyectos", { tipo: "proyectos" }],
  ["proyecto", { tipo: "proyectos" }],
  ["sobre", { tipo: "seccion", seccion: "sobre" }],
  ["sobre mi", { tipo: "seccion", seccion: "sobre" }],
  ["sobre-mi", { tipo: "seccion", seccion: "sobre" }],
  ["tecnologias", { tipo: "seccion", seccion: "tecnologias" }],
  ["ia", { tipo: "seccion", seccion: "ia" }],
  ["ia agentica", { tipo: "seccion", seccion: "ia" }],
  ["experiencia", { tipo: "seccion", seccion: "experiencia" }],
  ["hackatones", { tipo: "seccion", seccion: "hackatones" }],
  ["logros", { tipo: "seccion", seccion: "hackatones" }],
  ["formacion", { tipo: "seccion", seccion: "formacion" }],
  ["contacto", { tipo: "seccion", seccion: "contacto" }],
]);

export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

export function interpretar(texto: string, totalProyectos: number): Orden {
  const limpio = normalizar(texto.slice(0, 64));
  if (limpio === "") return { tipo: "vacio" };
  const salto = /^ir (.+)$/.exec(limpio);
  if (salto?.[1] !== undefined) {
    const destino = destinosPagina.get(salto[1]);
    if (destino !== undefined) return { tipo: "ir", destino };
    return { tipo: "error", mensaje: `no existe la sección ${salto[1]}. Usa ir ${[...destinosPagina.keys()].filter((nombre) => nombre !== "sobre mi").join(", ")}.` };
  }
  if (limpio === "ir") return { tipo: "error", mensaje: "indica a dónde ir, por ejemplo: ir proyectos." };
  const numerado = /^proyectos? ?(\d+)$/.exec(limpio);
  if (numerado?.[1] !== undefined) {
    const indice = Number(numerado[1]);
    if (indice >= 1 && indice <= totalProyectos) return { tipo: "proyecto", indice: indice - 1 };
    return { tipo: "error", mensaje: `no existe el proyecto ${numerado[1]}. Usa proyecto 1 a ${String(totalProyectos)}.` };
  }
  return ordenes.get(limpio) ?? { tipo: "error", mensaje: `comando no encontrado: ${texto.trim()}. Escribe ayuda para ver los comandos.` };
}

function prefijoComun(palabras: readonly string[]): string {
  const [primera = "", ...resto] = palabras;
  let longitud = primera.length;
  for (const palabra of resto) {
    while (longitud > 0 && !palabra.startsWith(primera.slice(0, longitud))) longitud -= 1;
  }
  return primera.slice(0, longitud);
}

export function autocompletar(texto: string): Completado {
  const base = normalizar(texto);
  const destino = /^ir (\S*)$/.exec(base)?.[1];
  if (destino !== undefined) {
    const nombres = [...destinosPagina.keys()].filter((nombre) => nombre.startsWith(destino) && !nombre.includes(" "));
    if (nombres.length === 0) return { texto, opciones: [] };
    return { texto: `ir ${prefijoComun(nombres)}`, opciones: nombres };
  }
  if (base === "" || /\s/.test(texto.trim())) return { texto, opciones: [] };
  const opciones = comandosCompletables.filter((comando) => comando.startsWith(base));
  if (opciones.length === 0) return { texto, opciones: [] };
  const completo = prefijoComun(opciones);
  const conEspacio = opciones.length === 1 && (completo === "proyecto" || completo === "ir");
  return { texto: conEspacio ? `${completo} ` : completo, opciones };
}

export function coincidencias(texto: string): readonly string[] {
  const base = normalizar(texto).split(" ")[0] ?? "";
  if (base === "") return [];
  return comandosVisibles.filter((comando) => comando.startsWith(base) || (base === "proyecto" && comando === "proyectos"));
}
