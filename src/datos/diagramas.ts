export type ClaveModulo = "erp" | "app" | "llamadas";

export interface ModuloSistema {
  readonly clave: ClaveModulo;
  readonly titulo: string;
  readonly detalle: string;
}

export const modulosPhinix: readonly ModuloSistema[] = [
  { clave: "erp", titulo: "ERP interno", detalle: "Contratos, inventario y personal" },
  { clave: "app", titulo: "App móvil", detalle: "Trabajadores: vistas de cliente y administrador" },
  { clave: "llamadas", titulo: "Call logger", detalle: "Registro de llamadas de toda la empresa" },
];

export const centroPhinix = { titulo: "API y base de datos", detalle: "Centro del sistema" } as const;

export type ClavePaso = "especificacion" | "agente" | "pruebas" | "revision" | "despliegue";

export interface PasoFlujo {
  readonly clave: ClavePaso;
  readonly titulo: string;
  readonly detalle: string;
}

export const pasosFlujo: readonly PasoFlujo[] = [
  { clave: "especificacion", titulo: "Especificación", detalle: "Contenido y criterios de aceptación en docs/spec" },
  { clave: "agente", titulo: "Agente", detalle: "Claude Code, Codex, OpenCode" },
  { clave: "pruebas", titulo: "Pruebas", detalle: "Unitarias, e2e y presupuesto de peso" },
  { clave: "revision", titulo: "Revisión", detalle: "Lint, hooks de Git y pull request" },
  { clave: "despliegue", titulo: "Despliegue automático", detalle: "GitHub Pages, al integrar en main" },
];

export const textoFlujoGeneral = "Cada cambio recorre estos cinco pasos, en orden.";

export interface CifraRepositorio {
  readonly clave: "unitarias" | "e2e" | "js" | "trackers";
  readonly valor: string;
  readonly etiqueta: string;
  readonly etiquetaCorta: string;
  readonly lectura: string;
}

export const cifrasRepositorio: readonly CifraRepositorio[] = [
  { clave: "unitarias", valor: "170", etiqueta: "pruebas unitarias", etiquetaCorta: "unitarias", lectura: "170 pruebas unitarias" },
  { clave: "e2e", valor: "112", etiqueta: "pruebas e2e", etiquetaCorta: "e2e", lectura: "112 pruebas e2e, ejecutadas en escritorio y en celular" },
  { clave: "js", valor: "120", etiqueta: "KB tope de JS", etiquetaCorta: "KB de JS", lectura: "tope de 120 KB de JavaScript inicial comprimido, verificado en cada cambio" },
  { clave: "trackers", valor: "0", etiqueta: "trackers", etiquetaCorta: "trackers", lectura: "0 rastreadores de terceros" },
];

export const resumenPhinix = "Tres módulos conectados a un mismo centro de datos, de uno en uno:";
export const resumenFlujo = "Camino de cada cambio, de la especificación al despliegue:";
