import { createContext } from "react";

export type PreferenciaVideo = "auto" | "reproducir" | "pausar";

export interface EstadoMedio {
  activo: boolean;
  detenido: boolean;
  completa: boolean;
  preferencia: PreferenciaVideo;
  permitido: boolean;
  alVideo?: (nodo: HTMLVideoElement, entrando: boolean) => void;
}

export const ESTADO_MEDIO_INICIAL: EstadoMedio = { activo: false, detenido: false, completa: false, preferencia: "auto", permitido: false };

export const ContextoMedio = createContext<EstadoMedio>(ESTADO_MEDIO_INICIAL);

interface ConexionNavegador {
  saveData?: boolean;
  effectiveType?: string;
}

export function conexionPermiteVideo(): boolean {
  const conexion = (navigator as Navigator & { connection?: ConexionNavegador }).connection;
  if (conexion === undefined) return true;
  if (conexion.saveData === true) return false;
  return !["slow-2g", "2g", "3g"].includes(conexion.effectiveType ?? "");
}

export function debeReproducir(estado: EstadoMedio, enEscena: boolean): boolean {
  if (!enEscena || !estado.activo || estado.detenido) return false;
  if (estado.completa || estado.preferencia === "reproducir") return true;
  return estado.preferencia === "auto" && estado.permitido;
}
