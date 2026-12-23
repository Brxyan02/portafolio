import { useEffect } from "react";
import { efecto, iniciarAudio } from "./sonido.ts";

const selector = "a[href], button, [role='button'], summary";

function interactivoDe(evento: Event): HTMLElement | null {
  return evento.target instanceof Element ? evento.target.closest<HTMLElement>(selector) : null;
}

function silenciado(elemento: HTMLElement): boolean {
  return elemento.hasAttribute("data-sin-sonido") || elemento.matches(":disabled");
}

export function useSonidosDeInterfaz() {
  useEffect(() => {
    let ultimo: HTMLElement | null = null;
    function alEntrarPuntero(evento: PointerEvent) {
      if (evento.pointerType !== "mouse") return;
      const elemento = interactivoDe(evento);
      if (elemento === ultimo) return;
      ultimo = elemento;
      if (elemento !== null && !silenciado(elemento)) efecto("pasar");
    }
    function alPulsar(evento: MouseEvent) {
      iniciarAudio();
      const elemento = interactivoDe(evento);
      if (elemento !== null && !silenciado(elemento)) efecto("clic");
    }
    document.addEventListener("pointerover", alEntrarPuntero);
    document.addEventListener("click", alPulsar);
    return () => {
      document.removeEventListener("pointerover", alEntrarPuntero);
      document.removeEventListener("click", alPulsar);
    };
  }, []);
}
