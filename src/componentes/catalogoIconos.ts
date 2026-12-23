import type { marcas } from "./marcasTecnologias.ts";
import type { NombreIcono } from "./Icono.tsx";

export type ClaveMarca = keyof typeof marcas;

export type VarianteIconos = "mono" | "color";

export type Logo = { tipo: "marca"; clave: ClaveMarca } | { tipo: "generico"; icono: NombreIcono };

const marca = (clave: ClaveMarca): Logo => ({ tipo: "marca", clave });
const generico = (icono: NombreIcono): Logo => ({ tipo: "generico", icono });

const logosPorNombre: ReadonlyMap<string, readonly Logo[]> = new Map(Object.entries({
  JavaScript: [marca("javascript")],
  TypeScript: [marca("typescript")],
  Python: [marca("python")],
  Java: [marca("java")],
  "C++": [marca("cplusplus")],
  SQL: [generico("baseDatos")],
  Bash: [marca("gnubash")],
  HTML: [marca("html5")],
  CSS: [marca("css")],
  "Google Apps Script": [marca("googleappsscript")],
  "Node.js": [marca("nodedotjs")],
  Express: [marca("express")],
  React: [marca("react")],
  Nuxt: [marca("nuxt")],
  Fastify: [marca("fastify")],
  "APIs REST": [generico("enlace")],
  "Bases de datos relacionales": [generico("baseDatos")],
  PostgreSQL: [marca("postgresql")],
  Supabase: [marca("supabase")],
  Docker: [marca("docker")],
  Linux: [marca("linux")],
  "Git y GitHub": [marca("git"), marca("github")],
  "CI/CD": [generico("ciclo")],
  Redes: [generico("red")],
  "AWS Cloud Foundations": [marca("amazonwebservices")],
  Scrum: [generico("equipo")],
  "Levantamiento de requerimientos": [generico("lista")],
  Pruebas: [generico("prueba")],
  "Excel avanzado": [generico("tabla")],
  "Power BI": [generico("grafica")],
  Estadística: [generico("grafica")],
  Econometría: [generico("tendencia")],
  Codex: [generico("robot")],
  "Claude Code": [marca("claudecode")],
  OpenCode: [marca("opencode")],
  Antigravity: [generico("robot")],
  MCP: [marca("modelcontextprotocol")],
  Skills: [generico("chispa")],
  Harness: [generico("terminal")],
  "Orquestación de agentes": [generico("red")],
}));

export function logosDe(nombre: string): readonly Logo[] {
  return logosPorNombre.get(nombre) ?? [generico("codigo")];
}

const luminanciaFondo = 0.004;
const contrasteMinimo = 3;
const colorClaro = "#e8f5ee";

function canal(valor: number): number {
  const escala = valor / 255;
  return escala <= 0.03928 ? escala / 12.92 : ((escala + 0.055) / 1.055) ** 2.4;
}

export function luminancia(color: string): number {
  const rojo = Number.parseInt(color.slice(1, 3), 16);
  const verde = Number.parseInt(color.slice(3, 5), 16);
  const azul = Number.parseInt(color.slice(5, 7), 16);
  return 0.2126 * canal(rojo) + 0.7152 * canal(verde) + 0.0722 * canal(azul);
}

export function colorLegible(color: string): string {
  const contraste = (luminancia(color) + 0.05) / (luminanciaFondo + 0.05);
  return contraste >= contrasteMinimo ? color : colorClaro;
}

export function varianteInicial(busqueda: string): VarianteIconos {
  return new URLSearchParams(busqueda).get("iconos") === "color" ? "color" : "mono";
}
