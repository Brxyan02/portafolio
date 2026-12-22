import { describe, expect, it } from "vitest";
import * as contenido from "../../src/datos/contenido.ts";

function textosDe(valor: unknown): string[] {
  if (typeof valor === "string") return [valor];
  if (Array.isArray(valor)) return valor.flatMap(textosDe);
  if (typeof valor === "object" && valor !== null) return Object.values(valor).flatMap(textosDe);
  return [];
}

const textos = textosDe(contenido);

describe("contenido publicado", () => {
  it("no incluye correos electrónicos", () => {
    expect(textos.filter((texto) => /\S+@\S+\.\S+/.test(texto))).toEqual([]);
  });

  it("no incluye teléfonos", () => {
    expect(textos.filter((texto) => /\+?\d[\d\s-]{7,}\d/.test(texto))).toEqual([]);
  });

  it("no nombra clientes privados", () => {
    expect(textos.filter((texto) => /phinix|andessur/i.test(texto))).toEqual([]);
  });

  it("solo enlaza por https", () => {
    const urls = [...contenido.enlacesPersonales, ...contenido.proyectos.flatMap((proyecto) => proyecto.enlaces)].map((enlace) => enlace.url);
    expect(urls.filter((url) => !url.startsWith("https://"))).toEqual([]);
  });
});
