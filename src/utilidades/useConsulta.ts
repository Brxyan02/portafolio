import { useSyncExternalStore } from "react";

export function useConsulta(consulta: string): boolean {
  return useSyncExternalStore(
    (aviso) => {
      const lista = window.matchMedia(consulta);
      lista.addEventListener("change", aviso);
      return () => {
        lista.removeEventListener("change", aviso);
      };
    },
    () => window.matchMedia(consulta).matches,
    () => false,
  );
}
