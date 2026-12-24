export interface Estrella {
  x: number;
  y: number;
}

export function semilla(inicial: number): () => number {
  let estado = inicial >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generarEstrellas(cantidad: number, inicial: number): Estrella[] {
  const azar = semilla(inicial);
  return Array.from({ length: cantidad }, () => ({ x: azar() * 100, y: azar() * 100 }));
}

export function sombrasDeCapa(estrellas: readonly Estrella[], color: string): string {
  return estrellas
    .flatMap((estrella) => [`${estrella.x.toFixed(2)}vw ${estrella.y.toFixed(2)}vh 0 ${color}`, `${estrella.x.toFixed(2)}vw ${(estrella.y + 100).toFixed(2)}vh 0 ${color}`])
    .join(",");
}

export function desplazamientoDeCapa(scroll: number, factor: number, alto: number): number {
  const recorrido = scroll * factor;
  return -(((recorrido % alto) + alto) % alto);
}
