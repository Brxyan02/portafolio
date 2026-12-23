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

  it("nombra a Phinix SAC y a la ONG AndesSur solo con descripciones de alto nivel", () => {
    const menciones = textos.filter((texto) => /phinix|andessur/i.test(texto));
    expect(menciones.length).toBeGreaterThan(0);
    expect(textos.filter((texto) => /contraseña|password|token|api[_ ]?key|cliente\s+\w+\s+s\.?a/i.test(texto))).toEqual([]);
  });

  it("enlaza el sitio de AndesSur pero no su repositorio privado", () => {
    const andessur = contenido.proyectos.find((proyecto) => proyecto.id === "andessur");
    expect(andessur?.repositorio).toBeUndefined();
    expect(andessur?.demo).toBe("https://andessur.vercel.app/");
    expect(andessur === undefined ? [] : contenido.enlacesDeProyecto(andessur).map((enlace) => enlace.etiqueta)).toEqual(["Ver sitio"]);
    const phinix = contenido.proyectos.find((proyecto) => proyecto.id === "phinix");
    expect(phinix === undefined ? ["falta"] : contenido.enlacesDeProyecto(phinix)).toEqual([]);
  });

  it("solo enlaza por https", () => {
    const urls = [...contenido.enlacesPersonales, contenido.masProyectos, ...contenido.proyectos.flatMap((proyecto) => contenido.enlacesDeProyecto(proyecto)), ...contenido.hackatones.flatMap((hackaton) => hackaton.enlaces ?? [])].map((enlace) => enlace.url);
    expect(urls.length).toBeGreaterThan(0);
    expect(urls.filter((url) => !url.startsWith("https://"))).toEqual([]);
  });

  it("lista los proyectos en el orden pensado para el reclutador", () => {
    expect(contenido.proyectos.map((proyecto) => proyecto.id)).toEqual(["baratazo", "lector", "astrotwin", "andessur", "phinix", "portafolio"]);
  });

  it("cada proyecto tiene problema, tres o cuatro puntos y estado", () => {
    for (const proyecto of contenido.proyectos) {
      expect(proyecto.problema.length).toBeGreaterThan(20);
      expect(proyecto.queHace.length).toBeGreaterThanOrEqual(3);
      expect(proyecto.queHace.length).toBeLessThanOrEqual(4);
      expect(contenido.etiquetasEstado[proyecto.estado]).toBeTruthy();
    }
  });

  it("el hackatón destacado es el primer puesto del Impact Startup Competition", () => {
    const primero = contenido.hackatones.at(0);
    expect(primero?.destacado).toBe(true);
    expect(primero?.etiqueta).toBe("1.er puesto");
    expect(primero?.nombre).toMatch(/Impact Startup Competition UNSA/);
  });

  it("el logro destacado trae la foto del equipo sin nombres de personas", () => {
    const primero = contenido.hackatones.at(0);
    expect(primero?.imagen?.src).toBe("imagenes/hackaton-isc-primer-puesto.webp");
    expect(primero?.imagen?.alt).toBe("Afiche de Impact Startup Competition UNSA: primer puesto de Technovita en la final local");
    expect(primero?.imagen?.ancho).toBe(800);
    expect(primero?.imagen?.alto).toBe(1000);
    expect(primero?.datos).toContain("Kit ≈ S/ 385 (estimado)");
  });

  it("NASA Space Apps Challenge 2026 es AstroTwin, con rol, estado y dos enlaces https", () => {
    const nasa = contenido.hackatones.find((hackaton) => hackaton.nombre === "NASA Space Apps Challenge 2026");
    expect(nasa?.proyecto).toBe("AstroTwin");
    expect(nasa?.roles).toEqual(["Frontend", "Investigación", "Coordinación ágil"]);
    expect(nasa?.estado).toBe("Certificado de participación · resultados pendientes");
    expect(nasa?.enlaces).toEqual([{ etiqueta: "Ver AstroTwin en vivo", url: "https://spacezzz.vercel.app/" }]);
    expect(nasa?.capturas).toHaveLength(3);
    expect(nasa?.proyectoRelacionado).toBe("astrotwin");
    expect(contenido.hackatones.filter((hackaton) => /nasa/i.test(hackaton.nombre))).toHaveLength(1);
  });

  it("AstroTwin está en proyectos con galería, rol, enlace en vivo y aviso de datos de ejemplo", () => {
    const astro = contenido.proyectos.find((proyecto) => proyecto.id === "astrotwin");
    expect(astro?.capturas.map((captura) => captura.alt)).toEqual([
      "AstroTwin: monitor de signos vitales de un astronauta con silueta 3D",
      "AstroTwin: panel con datos completos de sueño, ejercicio, hidratación, radiación y análisis de sangre",
      "AstroTwin: plan del día con tareas, puntos y racha",
    ]);
    expect(astro?.capturas.every((captura) => captura.ancho === 1400 && captura.alto > 0)).toBe(true);
    expect(astro?.tecnologias).toEqual([]);
    expect(astro?.rol).toMatch(/frontend/i);
    expect(astro?.nota).toMatch(/ejemplo/);
    expect(astro === undefined ? [] : contenido.enlacesDeProyecto(astro).map((enlace) => enlace.etiqueta)).toEqual(["Ver AstroTwin en vivo"]);
  });

  it("no usa enlaces acortados de LinkedIn", () => {
    expect(textos.filter((texto) => texto.includes("lnkd.in"))).toEqual([]);
  });

  it("incluye las hackatones del pitch con su nombre completo", () => {
    const nombres = contenido.hackatones.map((hackaton) => hackaton.nombre);
    expect(nombres).toContain("NASA Space Apps Challenge 2026");
    expect(nombres).toContain("Hackathon BIM + IA UNSA 2026");
  });

  it("incluye las otras experiencias del CV", () => {
    expect(contenido.otrasExperiencias.map((otra) => otra.lugar)).toEqual([
      "La Lucha Sanguchería Criolla",
      "Academia OMEGA",
      "Imprenta Maribel",
      "Randys Mochilas",
      "Servicios de eventos",
    ]);
  });

  it("el botón de CV solo existe si el archivo está marcado como disponible", () => {
    expect(contenido.cv.ruta).toBe("cv/CV-Brayan-Auccacusi.pdf");
    expect(typeof contenido.cv.disponible).toBe("boolean");
  });
});
