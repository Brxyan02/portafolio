import { useSyncExternalStore } from "react";
import type { EleccionMusica } from "../sonido/catalogo.ts";
import { leerPista, leerSonando, suscribirSonido } from "./sonido.ts";

function activadoEnServidor(): boolean {
  return true;
}

function pistaEnServidor(): EleccionMusica {
  return "noche";
}

export function useSonidoActivado(): boolean {
  return useSyncExternalStore(suscribirSonido, leerSonando, activadoEnServidor);
}

export function usePistaElegida(): EleccionMusica {
  return useSyncExternalStore(suscribirSonido, leerPista, pistaEnServidor);
}
