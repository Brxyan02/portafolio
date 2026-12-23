import { describe, expect, it } from "vitest";
import { autocompletar, coincidencias, destinosPagina, interpretar } from "../../src/utilidades/comandos.ts";

describe("interpretar", () => {
  it("reconoce comandos con y sin tildes", () => {
    expect(interpretar("Tecnologías", 3)).toEqual({ tipo: "seccion", seccion: "tecnologias" });
    expect(interpretar("  sobre mí ", 3)).toEqual({ tipo: "seccion", seccion: "sobre" });
    expect(interpretar("clear", 3)).toEqual({ tipo: "limpiar" });
  });

  it("abre un proyecto por número", () => {
    expect(interpretar("proyecto 2", 3)).toEqual({ tipo: "proyecto", indice: 1 });
    expect(interpretar("proyecto 9", 3).tipo).toBe("error");
  });

  it("salta a una sección con ir", () => {
    expect(interpretar("ir proyectos", 3)).toEqual({ tipo: "ir", destino: "proyectos" });
    expect(interpretar("IR Sobre", 3)).toEqual({ tipo: "ir", destino: "sobre-mi" });
    expect(interpretar("ir nada", 3).tipo).toBe("error");
    expect(interpretar("ir", 3).tipo).toBe("error");
  });

  it("avisa de comandos desconocidos y vacíos", () => {
    expect(interpretar("hola", 3).tipo).toBe("error");
    expect(interpretar("   ", 3)).toEqual({ tipo: "vacio" });
  });
});

describe("orden de secciones", () => {
  it("los destinos de ir siguen el orden de la página", () => {
    expect([...destinosPagina.values()].filter((id, indice, todos) => todos.indexOf(id) === indice)).toEqual([
      "inicio",
      "proyectos",
      "experiencia",
      "ia",
      "tecnologias",
      "hackatones",
      "formacion",
      "sobre-mi",
      "contacto",
    ]);
  });

  it("logros lleva a hackatones", () => {
    expect(interpretar("logros", 5)).toEqual({ tipo: "seccion", seccion: "hackatones" });
    expect(interpretar("ir logros", 5)).toEqual({ tipo: "ir", destino: "hackatones" });
  });

  it("proyecto acepta hasta el quinto", () => {
    expect(interpretar("proyecto 5", 5)).toEqual({ tipo: "proyecto", indice: 4 });
    expect(interpretar("proyecto 6", 5).tipo).toBe("error");
  });
});

describe("autocompletar", () => {
  it("completa un comando único", () => {
    expect(autocompletar("tec").texto).toBe("tecnologias");
    expect(autocompletar("pro").opciones).toEqual(["proyectos", "proyecto"]);
  });

  it("completa el destino de ir", () => {
    expect(autocompletar("ir con").texto).toBe("ir contacto");
    expect(autocompletar("ir e").opciones).toEqual(["experiencia"]);
    expect(autocompletar("ir zz")).toEqual({ texto: "ir zz", opciones: [] });
  });

  it("no cambia lo que no coincide", () => {
    expect(autocompletar("zzz")).toEqual({ texto: "zzz", opciones: [] });
  });

  it("sugiere coincidencias visibles", () => {
    expect(coincidencias("co")).toEqual(["contacto"]);
    expect(coincidencias("")).toEqual([]);
  });
});
