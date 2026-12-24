export function velocidadDeMarquesina(base: number, deltaScroll: number, dt: number): number {
  const impulso = dt > 0 ? Math.abs(deltaScroll) / dt : 0;
  return base + Math.min(impulso * 0.35, 900);
}
