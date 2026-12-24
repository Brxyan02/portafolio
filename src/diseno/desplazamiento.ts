export interface EstadoDesplazamiento {
  y: number;
  alto: number;
  progreso: number;
}

type Oyente = (estado: EstadoDesplazamiento) => void;

const oyentes = new Set<Oyente>();
let cuadro = 0;
let instalado = false;

function leer(): EstadoDesplazamiento {
  const alto = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
  const y = window.scrollY;
  return { y, alto, progreso: Math.min(Math.max(y / alto, 0), 1) };
}

function emitir() {
  cuadro = 0;
  const estado = leer();
  for (const oyente of oyentes) oyente(estado);
}

function alDesplazar() {
  if (cuadro === 0) cuadro = requestAnimationFrame(emitir);
}

export function suscribirDesplazamiento(oyente: Oyente): () => void {
  oyentes.add(oyente);
  if (!instalado) {
    instalado = true;
    window.addEventListener("scroll", alDesplazar, { passive: true });
    window.addEventListener("resize", alDesplazar, { passive: true });
  }
  oyente(leer());
  return () => {
    oyentes.delete(oyente);
    if (oyentes.size === 0 && instalado) {
      instalado = false;
      window.removeEventListener("scroll", alDesplazar);
      window.removeEventListener("resize", alDesplazar);
      cancelAnimationFrame(cuadro);
      cuadro = 0;
    }
  };
}

export function progresoDeLinea(alto: number, arriba: number, altoVentana: number, ancla = 0.6): number {
  if (alto <= 0) return 0;
  const recorrido = altoVentana * ancla - arriba;
  return Math.min(Math.max(recorrido / alto, 0), 1);
}

export function progresoHorizontal(arriba: number, alto: number, altoVentana: number): number {
  const recorrido = alto - altoVentana;
  if (recorrido <= 0) return 0;
  return Math.min(Math.max(-arriba / recorrido, 0), 1);
}
