import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { centroPhinix, cifrasRepositorio, modulosPhinix, pasosFlujo } from "../../src/datos/diagramas.ts";
import {
  MODULOS_PHINIX,
  PASOS_FLUJO,
  bordeDerecho,
  bordeInferior,
  bordeIzquierdo,
  bordeSuperior,
  disposicionFlujo,
  disposicionPhinix,
  fotogramasDeRuta,
  invertirRuta,
  longitudDeRuta,
  orientacionPara,
  pasoSiguiente,
  puntaDeFlecha,
  puntoEnRuta,
  sinRepetidos,
} from "../../src/proyectos3d/diagramas.ts";
import type { Punto, Rect } from "../../src/proyectos3d/diagramas.ts";

const tamanos = [
  { ancho: 840, alto: 560 },
  { ancho: 1400, alto: 640 },
  { ancho: 310, alto: 380 },
  { ancho: 360, alto: 560 },
];

function dentro(rect: Rect, ancho: number, alto: number): boolean {
  return rect.x >= -0.5 && rect.y >= -0.5 && rect.x + rect.ancho <= ancho + 0.5 && rect.y + rect.alto <= alto + 0.5;
}

function seCruzan(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.ancho - 0.5 && b.x < a.x + a.ancho - 0.5 && a.y < b.y + b.alto - 0.5 && b.y < a.y + a.alto - 0.5;
}

function cercaDe(a: Punto | undefined, b: Punto): boolean {
  return a !== undefined && Math.hypot(a.x - b.x, a.y - b.y) < 0.5;
}

describe("contenido de los diagramas", () => {
  it("Phinix tiene tres módulos en orden y un centro", () => {
    expect(modulosPhinix.map((modulo) => modulo.clave)).toEqual(["erp", "app", "llamadas"]);
    expect(modulosPhinix).toHaveLength(MODULOS_PHINIX);
    expect(centroPhinix.titulo).toContain("base de datos");
  });

  it("el portafolio tiene cinco pasos en el orden del flujo real", () => {
    expect(pasosFlujo.map((paso) => paso.clave)).toEqual(["especificacion", "agente", "pruebas", "revision", "despliegue"]);
    expect(pasosFlujo).toHaveLength(PASOS_FLUJO);
    expect(pasosFlujo[1]?.detalle).toBe("Claude Code, Codex, OpenCode");
  });

  it("las cifras del repositorio son las cuatro esperadas y el tope de JS coincide con el presupuesto", () => {
    expect(cifrasRepositorio.map((cifra) => cifra.clave)).toEqual(["unitarias", "e2e", "js", "trackers"]);
    const presupuesto = readFileSync("scripts/presupuesto.mjs", "utf8");
    const tope = cifrasRepositorio.find((cifra) => cifra.clave === "js")?.valor;
    expect(presupuesto).toContain(`inicialJsGz: ${tope ?? ""} * KB`);
  });
});

describe("secuencia y orientación", () => {
  it("el paso siguiente da la vuelta al final", () => {
    expect(pasoSiguiente(0, 3)).toBe(1);
    expect(pasoSiguiente(2, 3)).toBe(0);
    expect(pasoSiguiente(4, 5)).toBe(0);
    expect(pasoSiguiente(0, 0)).toBe(0);
  });

  it("elige horizontal solo cuando sobra ancho", () => {
    expect(orientacionPara(840, 560)).toBe("horizontal");
    expect(orientacionPara(310, 380)).toBe("vertical");
    expect(orientacionPara(400, 400)).toBe("vertical");
    expect(orientacionPara(500, 200)).toBe("vertical");
    expect(orientacionPara(100, 0)).toBe("vertical");
  });
});

describe("rutas", () => {
  const ruta: Punto[] = [
    { x: 0, y: 0 },
    { x: 100, y: 0 },
    { x: 100, y: 50 },
  ];

  it("mide la longitud y quita repetidos", () => {
    expect(longitudDeRuta(ruta)).toBe(150);
    expect(sinRepetidos([...ruta, { x: 100, y: 50 }])).toHaveLength(3);
  });

  it("encuentra puntos a lo largo de la ruta", () => {
    expect(puntoEnRuta(ruta, 0)).toEqual({ x: 0, y: 0 });
    expect(puntoEnRuta(ruta, 1)).toEqual({ x: 100, y: 50 });
    const medio = puntoEnRuta(ruta, 0.5);
    expect(medio.x).toBeCloseTo(75);
    expect(medio.y).toBe(0);
  });

  it("invierte el sentido sin cambiar la longitud", () => {
    const vuelta = invertirRuta(ruta);
    expect(vuelta.at(0)).toEqual({ x: 100, y: 50 });
    expect(longitudDeRuta(vuelta)).toBe(150);
  });

  it("los fotogramas van de 0 a 1, relativos al origen y con opacidad en los bordes", () => {
    const fotogramas = fotogramasDeRuta(ruta);
    expect(fotogramas.at(0)).toMatchObject({ offset: 0, transform: "translate(0px, 0px)", opacity: 0 });
    expect(fotogramas.at(-1)).toMatchObject({ offset: 1, transform: "translate(100px, 50px)", opacity: 0 });
    const desplazamientos = fotogramas.map((fotograma) => fotograma.offset);
    expect(desplazamientos).toEqual([...desplazamientos].sort((a, b) => a - b));
    expect(new Set(desplazamientos).size).toBe(desplazamientos.length);
    expect(Math.max(...fotogramas.map((fotograma) => fotograma.opacity))).toBe(1);
    expect(fotogramas.some((fotograma) => fotograma.transform === "translate(100px, 0px)")).toBe(true);
  });

  it("una ruta sin longitud no genera fotogramas", () => {
    expect(fotogramasDeRuta([{ x: 5, y: 5 }])).toEqual([]);
  });

  it("la punta de flecha apunta al final de la ruta", () => {
    const punta = puntaDeFlecha([{ x: 0, y: 0 }, { x: 40, y: 0 }], 8);
    expect(punta.startsWith("40,0 ")).toBe(true);
    expect(punta.split(" ")).toHaveLength(3);
    expect(puntaDeFlecha([{ x: 1, y: 1 }], 8)).toBe("");
  });
});

describe.each(tamanos)("disposición a $ancho x $alto", ({ ancho, alto }) => {
  it("Phinix: módulos y centro caben, sin cruzarse, y cada ruta une un módulo con el centro", () => {
    const disposicion = disposicionPhinix(ancho, alto);
    expect(disposicion.orientacion).toBe(orientacionPara(ancho, alto));
    expect(disposicion.modulos).toHaveLength(MODULOS_PHINIX);
    expect(disposicion.rutas).toHaveLength(MODULOS_PHINIX);
    const todos = [...disposicion.modulos, disposicion.centro];
    for (const rect of todos) expect(dentro(rect, ancho, alto)).toBe(true);
    for (const [i, a] of todos.entries()) for (const b of todos.slice(i + 1)) expect(seCruzan(a, b)).toBe(false);
    for (const [posicion, modulo] of disposicion.modulos.entries()) {
      const ruta = disposicion.rutas.at(posicion);
      expect(cercaDe(ruta?.at(0), bordeDerecho(modulo))).toBe(true);
      const fin = ruta?.at(-1);
      const destino = disposicion.orientacion === "horizontal" ? bordeIzquierdo(disposicion.centro) : bordeSuperior(disposicion.centro);
      if (disposicion.orientacion === "horizontal") expect(cercaDe(fin, destino)).toBe(true);
      else {
        expect(fin?.y).toBeCloseTo(disposicion.centro.y);
        expect(fin?.x).toBeGreaterThan(disposicion.centro.x);
        expect(fin?.x).toBeLessThan(disposicion.centro.x + disposicion.centro.ancho);
      }
    }
  });

  it("flujo: los cinco pasos caben, sin cruzarse, y cada ruta une un paso con el siguiente", () => {
    const disposicion = disposicionFlujo(ancho, alto);
    expect(disposicion.pasos).toHaveLength(PASOS_FLUJO);
    expect(disposicion.rutas).toHaveLength(PASOS_FLUJO - 1);
    const todos = disposicion.detalle === null ? disposicion.pasos : [...disposicion.pasos, disposicion.detalle];
    for (const rect of todos) expect(dentro(rect, ancho, alto)).toBe(true);
    for (const [i, a] of todos.entries()) for (const b of todos.slice(i + 1)) expect(seCruzan(a, b)).toBe(false);
    for (const [posicion, ruta] of disposicion.rutas.entries()) {
      const desde = disposicion.pasos.at(posicion);
      const hasta = disposicion.pasos.at(posicion + 1);
      expect(desde).toBeDefined();
      expect(hasta).toBeDefined();
      if (desde === undefined || hasta === undefined) continue;
      const bordesDesde = [bordeDerecho(desde), bordeIzquierdo(desde), bordeInferior(desde)];
      const bordesHasta = [bordeDerecho(hasta), bordeIzquierdo(hasta), bordeSuperior(hasta)];
      expect(bordesDesde.some((borde) => cercaDe(ruta.at(0), borde))).toBe(true);
      expect(bordesHasta.some((borde) => cercaDe(ruta.at(-1), borde))).toBe(true);
    }
  });
});

describe("flujo según el espacio", () => {
  it("en horizontal recorre tres columnas y vuelve por la fila de abajo", () => {
    const { pasos, compacto, detalle } = disposicionFlujo(840, 480);
    expect(compacto).toBe(false);
    expect(detalle).toBeNull();
    const [a, b, c, d, e] = pasos;
    expect(a?.y).toBe(b?.y);
    expect(b?.y).toBe(c?.y);
    expect(d?.y).toBe(e?.y);
    expect(d?.x).toBe(c?.x);
    expect(e?.x).toBe(b?.x);
    expect(d?.y).toBeGreaterThan(c?.y ?? 0);
  });

  it("en vertical bajito usa filas compactas y un panel de detalle", () => {
    const compacta = disposicionFlujo(310, 330);
    expect(compacta.compacto).toBe(true);
    expect(compacta.detalle).not.toBeNull();
    const amplia = disposicionFlujo(360, 600);
    expect(amplia.compacto).toBe(false);
    expect(amplia.detalle).toBeNull();
  });
});
