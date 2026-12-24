export interface Capacidades {
  movimientoReducido: boolean;
  ahorroDatos: boolean;
  nucleos: number;
  memoria: number | undefined;
  tactil: boolean;
}

export function puedeFondoReactivo(capacidades: Capacidades): boolean {
  if (capacidades.movimientoReducido || capacidades.ahorroDatos) return false;
  if (capacidades.nucleos < 4) return false;
  if (capacidades.memoria !== undefined && capacidades.memoria < 4) return false;
  if (capacidades.tactil && capacidades.nucleos < 6) return false;
  return true;
}
