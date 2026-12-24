export function opacidadDeRevelado(arriba: number, alto: number, altoVentana: number): number {
  const entrada = altoVentana * 0.92;
  const salida = altoVentana * 0.55;
  if (arriba >= entrada) return 0.18;
  if (arriba <= salida - alto * 0.2) return 1;
  return 0.18 + 0.82 * ((entrada - arriba) / (entrada - (salida - alto * 0.2)));
}
