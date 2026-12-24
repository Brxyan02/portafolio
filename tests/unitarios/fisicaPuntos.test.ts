import { describe, expect, it } from "vitest";
import { puedeFondoReactivo } from "../../src/efectos/capacidades.ts";
import { avanzar, crearRejilla, empujarDesde, estaQuieta, ondaAlClic, PARAMETROS } from "../../src/efectos/fisicaPuntos.ts";

describe("rejilla de puntos", () => {
  it("cubre la pantalla con un margen y empieza en reposo", () => {
    const rejilla = crearRejilla(300, 200, 30);
    expect(rejilla.columnas).toBe(12);
    expect(rejilla.filas).toBe(8);
    expect(rejilla.origenX.length).toBe(96);
    expect(estaQuieta(avanzar(rejilla, 0.016))).toBe(true);
  });

  it("aparta los puntos cercanos al puntero y respeta el radio", () => {
    const rejilla = crearRejilla(300, 300, 30);
    empujarDesde(rejilla, 150, 150, PARAMETROS.radio, 10);
    avanzar(rejilla, 0.016);
    const centro = 5 * rejilla.columnas + 4;
    const lejano = 0;
    expect(Math.hypot(rejilla.desX[centro] ?? 0, rejilla.desY[centro] ?? 0)).toBeGreaterThan(0);
    expect(rejilla.desX[lejano]).toBe(0);
    expect(rejilla.desY[lejano]).toBe(0);
  });

  it("rebota con muelle y vuelve a su sitio sin pasarse del máximo", () => {
    const rejilla = crearRejilla(120, 120, 30);
    ondaAlClic(rejilla, 60, 60);
    let maximo = 0;
    let movimiento = 1;
    for (let cuadro = 0; cuadro < 600 && !estaQuieta(movimiento); cuadro += 1) {
      movimiento = avanzar(rejilla, 1 / 30);
      for (const valor of rejilla.desX) maximo = Math.max(maximo, Math.abs(valor));
    }
    expect(maximo).toBeGreaterThan(1);
    expect(maximo).toBeLessThanOrEqual(PARAMETROS.maximo);
    expect(estaQuieta(movimiento)).toBe(true);
  });
});

describe("cuándo se activa el fondo reactivo", () => {
  const base = { movimientoReducido: false, ahorroDatos: false, nucleos: 8, memoria: 8, tactil: false };

  it("se activa en un equipo normal", () => {
    expect(puedeFondoReactivo(base)).toBe(true);
  });

  it("se apaga con movimiento reducido, ahorro de datos o pocos recursos", () => {
    expect(puedeFondoReactivo({ ...base, movimientoReducido: true })).toBe(false);
    expect(puedeFondoReactivo({ ...base, ahorroDatos: true })).toBe(false);
    expect(puedeFondoReactivo({ ...base, nucleos: 2 })).toBe(false);
    expect(puedeFondoReactivo({ ...base, memoria: 2 })).toBe(false);
  });

  it("en táctil exige un móvil fuerte", () => {
    expect(puedeFondoReactivo({ ...base, tactil: true, nucleos: 4 })).toBe(false);
    expect(puedeFondoReactivo({ ...base, tactil: true, nucleos: 8 })).toBe(true);
  });
});
