import { describe, expect, it } from "vitest";
import { capasPorDefecto, eleccionPorDefecto, esEleccion, opcionesAmbiente, opcionesMusica } from "../../src/sonido/catalogo.ts";

describe("catálogo de música", () => {
  it("empieza con Videojuego y termina con Sin música", () => {
    expect(opcionesMusica.at(0)?.id).toBe("videojuego");
    expect(opcionesMusica.at(-1)?.id).toBe("ninguna");
    expect(eleccionPorDefecto).toBe("lofi");
  });

  it("valida las elecciones guardadas", () => {
    expect(esEleccion("lofi")).toBe(true);
    expect(esEleccion("jazz")).toBe(false);
    expect(esEleccion(null)).toBe(false);
  });

  it("ofrece lluvia y café como capas y ninguna activa por defecto", () => {
    expect(opcionesAmbiente.map((opcion) => opcion.id)).toEqual(["lluvia", "cafe"]);
    expect(capasPorDefecto).toEqual([]);
  });
});
