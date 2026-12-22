import { useSyncExternalStore } from "react";

const consulta = "(prefers-reduced-motion: reduce)";

function suscribir(aviso: () => void): () => void {
  const lista = window.matchMedia(consulta);
  lista.addEventListener("change", aviso);
  return () => {
    lista.removeEventListener("change", aviso);
  };
}

function leer(): boolean {
  return window.matchMedia(consulta).matches;
}

function leerEnServidor(): boolean {
  return false;
}

export function useMovimientoReducido(): boolean {
  return useSyncExternalStore(suscribir, leer, leerEnServidor);
}
