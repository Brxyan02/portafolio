import { useEffect } from "react";
import { progresoHorizontal, suscribirDesplazamiento } from "./desplazamiento.ts";

const consulta = "(min-width: 1000px) and (min-height: 700px)";

export default function CarrilHorizontal() {
  useEffect(() => {
    const seccion = document.getElementById("hackatones");
    const contenedor = seccion?.querySelector<HTMLElement>(".contenedor");
    const pista = seccion?.querySelector<HTMLElement>(".logros-pila");
    if (contenedor === undefined || contenedor === null || pista === undefined || pista === null) return;
    const lista = window.matchMedia(consulta);
    const zona: HTMLElement = contenedor;
    const carril: HTMLElement = pista;
    carril.dataset.carril = "true";

    function recorrido(): number {
      return Math.max(carril.scrollWidth - window.innerWidth, 0);
    }

    function medir() {
      if (!lista.matches) {
        zona.style.minHeight = "";
        carril.style.transform = "";
        return;
      }
      zona.style.minHeight = `${String(carril.offsetTop + window.innerHeight + recorrido())}px`;
    }

    medir();
    window.addEventListener("resize", medir);
    const dejar = suscribirDesplazamiento(() => {
      if (!lista.matches) return;
      const arriba = zona.getBoundingClientRect().top + carril.offsetTop;
      const total = recorrido();
      const progreso = progresoHorizontal(arriba, total + window.innerHeight, window.innerHeight);
      carril.style.transform = `translate3d(${(-progreso * total).toFixed(1)}px, 0, 0)`;
    });
    return () => {
      window.removeEventListener("resize", medir);
      dejar();
      zona.style.minHeight = "";
      carril.style.transform = "";
      delete carril.dataset.carril;
    };
  }, []);

  return null;
}
