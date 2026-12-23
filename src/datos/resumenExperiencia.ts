import type { NombreIcono } from "../componentes/Icono.tsx";

interface DatoVisual {
  texto: string;
  icono: NombreIcono;
}

interface ResumenExperiencia {
  logros: readonly [DatoVisual, DatoVisual, DatoVisual];
  entregables: readonly DatoVisual[];
}

export const resumenExperiencia: ReadonlyMap<string, ResumenExperiencia> = new Map<string, ResumenExperiencia>([
  ["Phinix SAC", {
    logros: [
      { texto: "Generar contratos y gestionar inventario y personal", icono: "lista" },
      { texto: "App móvil de control de trabajadores", icono: "equipo" },
      { texto: "Comunicar y registrar llamadas con toda la empresa", icono: "volumen" },
    ],
    entregables: [
      { texto: "ERP", icono: "capas" },
      { texto: "App móvil", icono: "tabla" },
      { texto: "Call logger", icono: "volumen" },
    ],
  }],
  ["ONG AndesSur", {
    logros: [
      { texto: "Diseñé y desarrollé el sitio web institucional", icono: "codigo" },
      { texto: "Requerimientos con las distintas áreas de la organización", icono: "equipo" },
      { texto: "Creé un CMS propio, al estilo WordPress", icono: "lista" },
    ],
    entregables: [
      { texto: "Sitio + CMS propio", icono: "capas" },
    ],
  }],
]);
