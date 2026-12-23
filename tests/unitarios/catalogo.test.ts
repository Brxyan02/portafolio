import { describe, expect, it } from "vitest";
import { eleccionPorDefecto, esEleccion, opcionesMusica } from "../../src/sonido/catalogo.ts";

describe("catálogo de música", () => {
  it("empieza con Videojuego y termina con Sin música", () => {
    expect(opcionesMusica.at(0)?.id).toBe("videojuego");
    expect(opcionesMusica.at(-1)?.id).toBe("ninguna");
    expect(eleccionPorDefecto).toBe("noche");
  });

  it("valida las elecciones guardadas", () => {
    expect(esEleccion("lofi")).toBe(true);
    expect(esEleccion("jazz")).toBe(false);
    expect(esEleccion(null)).toBe(false);
  });

  it("mantiene el orden pedido del menú y Noche como valor por defecto", () => {
    expect(opcionesMusica.map((opcion) => opcion.etiqueta)).toEqual([
      "Videojuego",
      "Ambiental",
      "Synthwave",
      "Lo-fi",
      "Bloques",
      "Noche",
      "Bosque",
      "Océano",
      "Minimal tech",
      "Sin música",
    ]);
    for (const id of ["bloques", "noche", "bosque", "oceano"]) expect(esEleccion(id)).toBe(true);
    expect(eleccionPorDefecto).toBe("noche");
  });
});
