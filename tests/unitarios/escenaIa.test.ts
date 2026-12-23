import { describe, expect, it } from "vitest";
import { AGENTES, ANILLOS, ARRASTRE_MAXIMO, arrastreAcotado, estaResaltada, inclinacionHaciaPuntero, resaltadoDe, suavizar } from "../../src/utilidades/escenaIa.ts";
import { bloquesIa } from "../../src/datos/contenido.ts";
import { conceptosIa } from "../../src/datos/resumenIa.ts";

describe("resaltado por concepto", () => {
  it("enciende el núcleo y los agentes en el primer concepto", () => {
    const resaltado = resaltadoDe(0);
    expect(estaResaltada(resaltado.partes, "nucleo")).toBe(true);
    expect(estaResaltada(resaltado.partes, "agentes")).toBe(true);
    expect(estaResaltada(resaltado.partes, "hooks")).toBe(false);
    expect(resaltado.rapido).toBe(false);
  });

  it("enciende solo la órbita lejana en las dudas", () => {
    expect(resaltadoDe(1).partes).toEqual(["orbita-lejana"]);
  });

  it("enciende reglas, hooks y pruebas al reducir errores", () => {
    expect([...resaltadoDe(2).partes].sort()).toEqual(["hooks", "pruebas", "reglas"]);
  });

  it("enciende todo y acelera el giro al adaptarse", () => {
    const resaltado = resaltadoDe(3);
    expect(resaltado.rapido).toBe(true);
    for (const anillo of ANILLOS) expect(estaResaltada(resaltado.partes, anillo.id)).toBe(true);
    for (const agente of AGENTES) expect(estaResaltada(resaltado.partes, agente.parte)).toBe(true);
  });

  it("hay un concepto de resumen por cada bloque", () => {
    expect(conceptosIa).toHaveLength(bloquesIa.length);
  });
});

describe("cámara", () => {
  it("inclina como máximo 8 grados hacia el puntero", () => {
    expect(inclinacionHaciaPuntero(0, 0, 100, 100)).toEqual({ rx: 8, ry: -8 });
    expect(inclinacionHaciaPuntero(100, 100, 100, 100)).toEqual({ rx: -8, ry: 8 });
    expect(inclinacionHaciaPuntero(50, 50, 100, 100)).toEqual({ rx: 0, ry: 0 });
    expect(inclinacionHaciaPuntero(10, 10, 0, 0)).toEqual({ rx: 0, ry: 0 });
  });

  it("limita el arrastre", () => {
    expect(arrastreAcotado(0, 1000)).toBe(ARRASTRE_MAXIMO);
    expect(arrastreAcotado(0, -1000)).toBe(-ARRASTRE_MAXIMO);
    expect(arrastreAcotado(0, 10)).toBe(3);
  });

  it("suaviza hasta llegar al objetivo", () => {
    expect(suavizar(0, 10)).toBeGreaterThan(0);
    expect(suavizar(9.99, 10)).toBe(10);
  });
});
