import { describe, expect, it, vi } from "vitest";
import { proyectos } from "../../src/datos/contenido.ts";
import { resumenesProyectos } from "../../src/datos/resumenProyectos.ts";
import {
  contarPalabras,
  desplazamientoParallax,
  direccionDeCambio,
  hashDeProyecto,
  idDesdeHash,
  indiceTrasTecla,
  resumenValido,
  rotacionActiva,
  avanzarProgreso,
  crearReanudador,
  ESPERA_REANUDACION_MS,
  siguienteAutomatico,
  valorContado,
} from "../../src/utilidades/exploradorProyectos.ts";

describe("navegación por teclado", () => {
  it("avanza y retrocede de forma circular", () => {
    expect(indiceTrasTecla("ArrowDown", 5, 6)).toBe(0);
    expect(indiceTrasTecla("ArrowUp", 0, 6)).toBe(5);
    expect(indiceTrasTecla("ArrowRight", 1, 6)).toBe(2);
    expect(indiceTrasTecla("ArrowLeft", 1, 6)).toBe(0);
  });

  it("salta con Inicio, Fin y números", () => {
    expect(indiceTrasTecla("Home", 3, 6)).toBe(0);
    expect(indiceTrasTecla("End", 0, 6)).toBe(5);
    expect(indiceTrasTecla("3", 0, 6)).toBe(2);
    expect(indiceTrasTecla("7", 0, 6)).toBeNull();
    expect(indiceTrasTecla("0", 0, 6)).toBeNull();
    expect(indiceTrasTecla("a", 0, 6)).toBeNull();
  });

  it("calcula la dirección del cambio", () => {
    expect(direccionDeCambio(1, 3)).toBe(1);
    expect(direccionDeCambio(3, 1)).toBe(-1);
  });
});

describe("rotación automática", () => {
  const libre = { movimientoReducido: false, pausaPermanente: false, interaccionReciente: false, punteroEnEscenario: false, focoEnEscenario: false, enPantalla: true, pestanaVisible: true };

  it("rota solo sin interferencias", () => {
    expect(rotacionActiva(libre)).toBe(true);
    expect(rotacionActiva({ ...libre, movimientoReducido: true })).toBe(false);
    expect(rotacionActiva({ ...libre, pausaPermanente: true })).toBe(false);
    expect(rotacionActiva({ ...libre, interaccionReciente: true })).toBe(false);
    expect(rotacionActiva({ ...libre, punteroEnEscenario: true })).toBe(false);
    expect(rotacionActiva({ ...libre, focoEnEscenario: true })).toBe(false);
    expect(rotacionActiva({ ...libre, enPantalla: false })).toBe(false);
    expect(rotacionActiva({ ...libre, pestanaVisible: false })).toBe(false);
  });

  it("el progreso se llena en 8 segundos y se congela si no está activa", () => {
    expect(avanzarProgreso(0, 4000, true)).toBe(0.5);
    expect(avanzarProgreso(0.5, 9000, true)).toBe(1);
    expect(avanzarProgreso(0.3, 5000, false)).toBe(0.3);
    expect(avanzarProgreso(0.3, -50, true)).toBe(0.3);
  });

  it("reanuda sola tras 8 segundos sin interacción y reinicia con cada una", () => {
    vi.useFakeTimers();
    const cambios: boolean[] = [];
    const reanudador = crearReanudador(ESPERA_REANUDACION_MS, (enPausa) => {
      cambios.push(enPausa);
    });
    reanudador.registrar();
    vi.advanceTimersByTime(5000);
    reanudador.registrar();
    vi.advanceTimersByTime(7999);
    expect(cambios).toEqual([true, true]);
    vi.advanceTimersByTime(1);
    expect(cambios).toEqual([true, true, false]);
    reanudador.registrar();
    reanudador.cancelar();
    vi.advanceTimersByTime(20000);
    expect(cambios).toEqual([true, true, false, true]);
    vi.useRealTimers();
  });


  it("vuelve al primero tras el último", () => {
    expect(siguienteAutomatico(5, 6)).toBe(0);
    expect(siguienteAutomatico(0, 6)).toBe(1);
  });
});

describe("resúmenes de tres líneas", () => {
  it("cada proyecto tiene resumen y cada línea tiene 14 palabras o menos", () => {
    for (const proyecto of proyectos) {
      const resumen = resumenesProyectos[proyecto.id];
      expect(resumen, proyecto.id).toBeDefined();
      if (resumen !== undefined) expect(resumenValido(resumen), proyecto.id).toBe(true);
    }
  });

  it("cuenta palabras ignorando las marcas", () => {
    expect(contarPalabras("Una **idea clave** aquí")).toBe(4);
    expect(contarPalabras("  ")).toBe(0);
  });
});

describe("dirección web", () => {
  const ids = ["baratazo", "lector"];

  it("lee el proyecto del hash", () => {
    expect(idDesdeHash("#proyectos/lector", ids)).toBe("lector");
    expect(idDesdeHash("#proyecto-baratazo", ids)).toBe("baratazo");
    expect(idDesdeHash("#proyectos/nada", ids)).toBeNull();
    expect(idDesdeHash("#contacto", ids)).toBeNull();
    expect(hashDeProyecto("lector")).toBe("#proyectos/lector");
  });
});

describe("movimiento", () => {
  it("limita el parallax a 8 px", () => {
    expect(desplazamientoParallax(0, 100)).toBe(-8);
    expect(desplazamientoParallax(100, 100)).toBe(8);
    expect(desplazamientoParallax(50, 100)).toBe(0);
    expect(desplazamientoParallax(500, 100)).toBe(8);
    expect(desplazamientoParallax(10, 0)).toBe(0);
  });

  it("cuenta hasta el valor final", () => {
    expect(valorContado(0, 133)).toBe(0);
    expect(valorContado(1, 133)).toBe(133);
    expect(valorContado(0.5, 133)).toBeGreaterThan(66);
  });
});
