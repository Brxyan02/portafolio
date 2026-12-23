import { describe, expect, it } from "vitest";
import { crearPartituraDe, duracionBase, duracionDelPaso } from "../../src/sonido/partituras.ts";
import type { PistaGenerada } from "../../src/sonido/partituras.ts";

const pistas: readonly PistaGenerada[] = ["ambiental", "synthwave", "lofi", "minimal"];

describe("partituras", () => {
  it("cada pista dura un número entero de compases y cierra el bucle", () => {
    expect(crearPartituraDe("ambiental").pasos).toHaveLength(32);
    for (const nombre of ["synthwave", "lofi", "minimal"] as const) expect(crearPartituraDe(nombre).pasos).toHaveLength(64);
  });

  it("usa los pulsos por minuto pedidos", () => {
    expect(crearPartituraDe("ambiental").pulsosPorMinuto).toBe(60);
    expect(crearPartituraDe("synthwave").pulsosPorMinuto).toBe(100);
    expect(crearPartituraDe("lofi").pulsosPorMinuto).toBe(78);
    expect(crearPartituraDe("minimal").pulsosPorMinuto).toBe(110);
  });

  it("mantiene todas las notas en un registro audible y suave", () => {
    for (const nombre of pistas) {
      for (const paso of crearPartituraDe(nombre).pasos) {
        const notas = [...(paso.acorde?.notas ?? []), ...(paso.bajo === null ? [] : [paso.bajo]), ...(paso.arpegio === null ? [] : [paso.arpegio])];
        for (const nota of notas) {
          expect(nota).toBeGreaterThanOrEqual(36);
          expect(nota).toBeLessThanOrEqual(84);
        }
      }
    }
  });

  it("el swing conserva la duración de cada par de pasos", () => {
    for (const nombre of pistas) {
      const partitura = crearPartituraDe(nombre);
      expect(duracionDelPaso(partitura, 0) + duracionDelPaso(partitura, 1)).toBeCloseTo(2 * duracionBase(partitura), 10);
    }
    expect(duracionDelPaso(crearPartituraDe("lofi"), 0)).toBeGreaterThan(duracionDelPaso(crearPartituraDe("lofi"), 1));
    expect(duracionDelPaso(crearPartituraDe("synthwave"), 0)).toBe(duracionDelPaso(crearPartituraDe("synthwave"), 1));
  });

  it("ambiental cambia de acorde cada ocho pasos y no tiene percusión", () => {
    const { pasos } = crearPartituraDe("ambiental");
    const cambios = pasos.flatMap((paso, indice) => (paso.acorde === null ? [] : [indice]));
    expect(cambios).toEqual([0, 8, 16, 24]);
    expect(pasos.every((paso) => paso.golpes.length === 0)).toBe(true);
  });

  it("synthwave alterna octavas en el bajo y marca el bombo en cada pulso", () => {
    const { pasos } = crearPartituraDe("synthwave");
    expect(pasos[0]?.bajo).toBe(45);
    expect(pasos[2]?.bajo).toBe(57);
    expect(pasos[1]?.bajo).toBeNull();
    expect(pasos.filter((paso) => paso.golpes.includes("kick"))).toHaveLength(16);
  });

  it("lo-fi usa acordes de séptima y bombo con caja en contratiempo", () => {
    const { pasos } = crearPartituraDe("lofi");
    expect(pasos[0]?.acorde?.notas).toHaveLength(4);
    expect(pasos[4]?.golpes).toContain("snare");
    expect(pasos[0]?.golpes).toContain("kick");
  });

  it("minimal tiene un pad de una sola nota y ticks dispersos", () => {
    const { pasos } = crearPartituraDe("minimal");
    const pads = pasos.flatMap((paso) => (paso.acorde === null ? [] : [paso.acorde]));
    expect(pads).toHaveLength(1);
    expect(pads[0]?.notas).toHaveLength(1);
    expect(pads[0]?.pasos).toBe(64);
    expect(pasos.filter((paso) => paso.golpes.includes("tick")).length).toBe(16);
  });
});
