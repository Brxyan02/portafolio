import { describe, expect, it } from "vitest";
import {
  conexionLimitada,
  debeMostrarIdle,
  debePrecargarIdle,
  estadoTrasReinicio,
} from "../../src/utilidades/secuenciaVideo.ts";

const base = { conexion: undefined, progreso: 0, terminado: false, movimientoReducido: false };

describe("debePrecargarIdle", () => {
  it("espera al 60 % de la entrada", () => {
    expect(debePrecargarIdle({ ...base, progreso: 0.3 })).toBe(false);
    expect(debePrecargarIdle({ ...base, progreso: 0.6 })).toBe(true);
  });

  it("precarga de inmediato si la entrada ya terminó", () => {
    expect(debePrecargarIdle({ ...base, terminado: true })).toBe(true);
  });

  it("no precarga con movimiento reducido", () => {
    expect(debePrecargarIdle({ ...base, progreso: 1, terminado: true, movimientoReducido: true })).toBe(false);
  });

  it("no precarga con ahorro de datos ni conexión 2g", () => {
    expect(debePrecargarIdle({ ...base, progreso: 1, conexion: { saveData: true } })).toBe(false);
    expect(debePrecargarIdle({ ...base, progreso: 1, conexion: { effectiveType: "2g" } })).toBe(false);
    expect(debePrecargarIdle({ ...base, progreso: 1, conexion: { effectiveType: "slow-2g" } })).toBe(false);
    expect(debePrecargarIdle({ ...base, progreso: 1, conexion: { effectiveType: "4g" } })).toBe(true);
  });
});

describe("conexionLimitada", () => {
  it("es falsa sin información", () => {
    expect(conexionLimitada(undefined)).toBe(false);
  });
});

describe("secuencia", () => {
  const listo = { entradaTerminada: true, idleListo: true, idleFallo: false };

  it("muestra el idle solo con entrada terminada, idle listo y sin fallo", () => {
    expect(debeMostrarIdle(listo)).toBe(true);
    expect(debeMostrarIdle({ ...listo, idleFallo: true })).toBe(false);
    expect(debeMostrarIdle({ ...listo, idleListo: false })).toBe(false);
  });

  it("al reiniciar oculta el idle", () => {
    const reiniciado = estadoTrasReinicio(listo);
    expect(reiniciado.entradaTerminada).toBe(false);
    expect(debeMostrarIdle(reiniciado)).toBe(false);
  });
});
