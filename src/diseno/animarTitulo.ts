import { programar } from "../efectos/cuadroCompartido.ts";
import { faseDeLetra, glifoAleatorio, glifoDeLetra, pausaDeCorrupcion, semillaDeTexto } from "./glifos.ts";

const PAUSA_GLIFO_MS = 120;

export function revelarTitulo(contenedor: HTMLElement, total: number): () => void {
  const letras = [...contenedor.querySelectorAll<HTMLElement>(".mx")];
  const finales = letras.map((letra) => letra.textContent);
  const fases = letras.map(() => "");
  for (const letra of letras) letra.dataset.fase = "oculta";
  contenedor.dataset.listo = "true";
  let inicio = -1;
  const cancelar = programar((ahora) => {
    if (inicio < 0) inicio = ahora;
    const tiempo = ahora - inicio;
    let pendientes = 0;
    for (const [indice, letra] of letras.entries()) {
      const fase = faseDeLetra(indice, total, tiempo);
      if (fase !== "final") pendientes += 1;
      if (fase === "glifo") letra.textContent = glifoDeLetra(indice, total, tiempo);
      if (fase === fases[indice]) continue;
      fases[indice] = fase;
      if (fase === "final") {
        letra.textContent = finales[indice] ?? "";
        delete letra.dataset.fase;
      } else {
        letra.dataset.fase = fase;
      }
    }
    return pendientes > 0;
  });
  return () => {
    cancelar();
    for (const [indice, letra] of letras.entries()) {
      letra.textContent = finales[indice] ?? "";
      delete letra.dataset.fase;
    }
  };
}

export function corromperPeriodicamente(contenedor: HTMLElement, texto: string): () => void {
  const semilla = semillaDeTexto(texto);
  let temporizador = 0;
  let restauracion = 0;
  let visible = true;
  const observador = new IntersectionObserver((entradas) => {
    visible = entradas.some((entrada) => entrada.isIntersecting);
  });
  observador.observe(contenedor);

  function programarCorrupcion() {
    temporizador = window.setTimeout(corromper, pausaDeCorrupcion(semilla, Math.random()));
  }

  function corromper() {
    const letras = [...contenedor.querySelectorAll<HTMLElement>(".mx:not([data-fase])")];
    if (!visible || document.hidden || letras.length === 0) {
      programarCorrupcion();
      return;
    }
    const cantidad = Math.random() < 0.5 ? 1 : 2;
    const originales = new Map<HTMLElement, string>();
    for (let vez = 0; vez < cantidad; vez += 1) {
      const letra = letras.at(Math.floor(Math.random() * letras.length));
      if (letra === undefined || originales.has(letra)) continue;
      originales.set(letra, letra.textContent);
      letra.dataset.fase = "glifo";
      letra.textContent = glifoAleatorio(Math.floor(Math.random() * 100000));
    }
    restauracion = window.setTimeout(() => {
      for (const [letra, original] of originales) {
        letra.textContent = original;
        delete letra.dataset.fase;
      }
      programarCorrupcion();
    }, PAUSA_GLIFO_MS);
  }

  programarCorrupcion();
  return () => {
    window.clearTimeout(temporizador);
    window.clearTimeout(restauracion);
    observador.disconnect();
    for (const letra of contenedor.querySelectorAll<HTMLElement>(".mx[data-fase]")) delete letra.dataset.fase;
  };
}
