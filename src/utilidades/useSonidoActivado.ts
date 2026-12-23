import { useSyncExternalStore } from "react";
import type { CapaAmbiental, EleccionMusica } from "../sonido/catalogo.ts";
import { leerCapas, leerPista, leerSonando, suscribirSonido } from "./sonido.ts";

function activadoEnServidor(): boolean {
  return true;
}

function pistaEnServidor(): EleccionMusica {
  return "lofi";
}

export function useSonidoActivado(): boolean {
  return useSyncExternalStore(suscribirSonido, leerSonando, activadoEnServidor);
}

export function usePistaElegida(): EleccionMusica {
  return useSyncExternalStore(suscribirSonido, leerPista, pistaEnServidor);
}

const capasEnServidor: ReadonlySet<CapaAmbiental> = new Set();

export function useCapasAmbientales(): ReadonlySet<CapaAmbiental> {
  return useSyncExternalStore(suscribirSonido, leerCapas, () => capasEnServidor);
}
