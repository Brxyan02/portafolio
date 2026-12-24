import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { proyectos } from "../../src/datos/contenido.ts";

const KB = 1024;
const publico = (ruta: string) => join(process.cwd(), "public", ruta);

describe("medios de los proyectos", () => {
  const conCapturas = proyectos.filter((proyecto) => proyecto.capturas.length > 0);

  it("Baratazo, Lector Filósofo, AstroTwin y AndesSur tienen capturas y Phinix ninguna", () => {
    expect(conCapturas.map((proyecto) => proyecto.id)).toEqual(["baratazo", "lector", "astrotwin", "andessur"]);
    expect(proyectos.find((proyecto) => proyecto.id === "phinix")?.capturas).toHaveLength(0);
    expect(proyectos.find((proyecto) => proyecto.id === "phinix")?.video).toBeUndefined();
  });

  it("cada captura existe, pesa 90 KB o menos, mide 1400 px o menos y tiene texto alternativo", () => {
    for (const proyecto of conCapturas) {
      for (const captura of proyecto.capturas) {
        expect(existsSync(publico(captura.src)), captura.src).toBe(true);
        expect(statSync(publico(captura.src)).size, captura.src).toBeLessThanOrEqual(90 * KB);
        expect(captura.ancho).toBeLessThanOrEqual(1400);
        expect(captura.alt.length).toBeGreaterThan(30);
      }
    }
  });

  it("cada video existe, pesa 1 MB o menos y tiene póster pequeño", () => {
    for (const proyecto of proyectos) {
      if (proyecto.video === undefined) continue;
      expect(statSync(publico(proyecto.video.src)).size).toBeLessThanOrEqual(1024 * KB);
      expect(statSync(publico(proyecto.video.poster)).size).toBeLessThanOrEqual(90 * KB);
    }
  });

  it("el video es la primera escena de Baratazo, Lector Filósofo y AndesSur, con webm y mp4", () => {
    for (const id of ["baratazo", "lector", "andessur"]) {
      const proyecto = proyectos.find((candidato) => candidato.id === id);
      const primera = proyecto?.capturas.at(0);
      expect(primera?.video, id).toBeDefined();
      expect(primera?.video?.srcWebm, id).toBeDefined();
      expect(primera?.src).toBe(primera?.video?.poster);
    }
  });

  it("solo el video del Lector Filósofo declara audio", () => {
    const conAudio = proyectos.flatMap((proyecto) => [proyecto.video, ...(proyecto.videosAdicionales ?? []), ...proyecto.capturas.map((captura) => captura.video)]).filter((video) => video?.tieneAudio === true);
    expect(conAudio.length).toBeGreaterThan(0);
    expect(conAudio.every((video) => video?.src.includes("lector-demo"))).toBe(true);
  });

  it("el APK apunta a un archivo de la release v0.1.0", () => {
    const lector = proyectos.find((proyecto) => proyecto.id === "lector");
    expect(lector?.apk).toBe("https://github.com/Brxyan02/lector-filosofo/releases/download/v0.1.0/lector-filosofo.apk");
  });

  it("AndesSur reparte sus capturas entre el sitio público y el CMS propio", () => {
    const andessur = proyectos.find((proyecto) => proyecto.id === "andessur");
    const capturas = andessur?.capturas ?? [];
    expect(capturas).toHaveLength(12);
    expect(capturas.filter((captura) => captura.grupo === "publico")).toHaveLength(7);
    expect(capturas.filter((captura) => captura.grupo === "cms")).toHaveLength(5);
    for (const captura of capturas) expect(captura.alt).not.toMatch(/@|\b\d{9}\b|contraseña|iniciar sesión/i);
  });

  it("los videos de AndesSur tienen mp4 y webm de 1 MB o menos y póster pequeño", () => {
    const andessur = proyectos.find((proyecto) => proyecto.id === "andessur");
    const videos = [andessur?.video, ...(andessur?.videosAdicionales ?? [])];
    expect(videos).toHaveLength(2);
    for (const video of videos) {
      expect(video?.srcWebm).toBeDefined();
      for (const ruta of [video?.src ?? "", video?.srcWebm ?? ""]) expect(statSync(publico(ruta)).size, ruta).toBeLessThanOrEqual(1024 * KB);
      expect(statSync(publico(video?.poster ?? "")).size).toBeLessThanOrEqual(90 * KB);
    }
  });
});
