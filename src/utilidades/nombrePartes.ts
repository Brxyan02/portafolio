import { persona } from "../datos/contenido.ts";

const palabras = persona.nombre.split(" ");

export const nombres = palabras.slice(0, 2).join(" ");
export const apellidos = palabras.slice(2).join(" ");
