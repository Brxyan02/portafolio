export const ordenSecciones: readonly string[] = ["proyectos", "experiencia", "ia", "tecnologias", "hackatones", "formacion", "sobre-mi", "contacto"];

export function numeroDeSeccion(id: string): string {
  const posicion = ordenSecciones.indexOf(id);
  return String(posicion < 0 ? 0 : posicion + 1).padStart(2, "0");
}

export function seccionActivaPorCentro(cajas: readonly { id: string; arriba: number; abajo: number }[], linea: number): string | null {
  const dentro = cajas.find((caja) => caja.arriba <= linea && caja.abajo > linea);
  return dentro?.id ?? null;
}
