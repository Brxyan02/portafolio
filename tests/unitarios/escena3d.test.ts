import { describe, expect, it } from "vitest";
import { capturasAndesSur, capturasBaratazo, capturasLector } from "../../src/datos/contenido.ts";
import { leyendaDe } from "../../src/datos/leyendas.ts";
import {
  anguloDeCarrusel,
  esMovil,
  estaDentro,
  inclinacionDePuntero,
  indicePrincipal,
  INCLINACION_MAXIMA,
  partirCapturas,
  pasoDeCarrusel,
  radioDeCarrusel,
} from "../../src/proyectos3d/escena3d.ts";

const caja = { left: 100, top: 100, width: 400, height: 200 };

describe("inclinación hacia el puntero", () => {
  it("es cero en el centro y simétrica en los bordes", () => {
    expect(inclinacionDePuntero(300, 200, caja, 6)).toEqual({ rotX: -0, rotY: 0 });
    expect(inclinacionDePuntero(500, 200, caja, 6).rotY).toBe(6);
    expect(inclinacionDePuntero(100, 200, caja, 6).rotY).toBe(-6);
    expect(inclinacionDePuntero(300, 100, caja, 6).rotX).toBe(6);
  });

  it("no pasa del máximo fuera de la caja", () => {
    expect(Math.abs(inclinacionDePuntero(5000, -5000, caja, 7).rotY)).toBe(7);
    expect(Math.abs(inclinacionDePuntero(5000, -5000, caja, 7).rotX)).toBe(7);
  });

  it("mantiene el máximo moderado", () => {
    expect(INCLINACION_MAXIMA).toBeLessThanOrEqual(8);
  });

  it("detecta si el puntero está dentro", () => {
    expect(estaDentro(300, 200, caja)).toBe(true);
    expect(estaDentro(50, 200, caja)).toBe(false);
  });
});

describe("reparto de capturas", () => {
  it("separa las capturas móviles de las de escritorio", () => {
    const { principales, moviles } = partirCapturas(capturasBaratazo);
    expect(principales).toHaveLength(5);
    expect(moviles).toHaveLength(1);
    expect(partirCapturas(capturasLector).principales).toHaveLength(0);
    expect(partirCapturas(capturasAndesSur).moviles).toHaveLength(3);
    expect(partirCapturas(capturasAndesSur).principales).toHaveLength(7);
  });

  it("el índice principal ignora las capturas móviles", () => {
    expect(indicePrincipal(capturasBaratazo, 0)).toBe(0);
    expect(indicePrincipal(capturasBaratazo, 3)).toBe(3);
    expect(indicePrincipal(capturasBaratazo, 5)).toBe(4);
    expect(indicePrincipal(capturasAndesSur, 4)).toBe(2);
    expect(indicePrincipal(capturasAndesSur, 7)).toBe(4);
  });

  it("reconoce capturas verticales", () => {
    for (const captura of capturasLector) expect(esMovil(captura)).toBe(true);
  });
});

describe("carrusel curvo", () => {
  it("usa un arco de hasta 52 grados entre paneles", () => {
    expect(pasoDeCarrusel(3)).toBe(52);
    expect(pasoDeCarrusel(10)).toBe(36);
    expect(anguloDeCarrusel(2, 3)).toBe(-104);
    expect(radioDeCarrusel(1, 3)).toBeGreaterThan(1);
  });
});

describe("leyendas de las capturas", () => {
  it("cada captura tiene una leyenda corta de una línea", () => {
    for (const captura of [...capturasBaratazo, ...capturasLector, ...capturasAndesSur]) {
      const leyenda = leyendaDe(captura.src);
      expect(leyenda).toBeDefined();
      expect((leyenda ?? "").length).toBeLessThanOrEqual(48);
    }
  });
});
