export interface Conexion {
  saveData?: boolean;
  effectiveType?: string;
}

export interface CondicionesPrecarga {
  conexion: Conexion | undefined;
  progreso: number;
  terminado: boolean;
  movimientoReducido: boolean;
}

export const UMBRAL_PRECARGA = 0.6;

export function conexionLimitada(conexion: Conexion | undefined): boolean {
  if (conexion === undefined) return false;
  if (conexion.saveData === true) return true;
  return conexion.effectiveType === "2g" || conexion.effectiveType === "slow-2g";
}

export function debePrecargarIdle(condiciones: CondicionesPrecarga): boolean {
  if (condiciones.movimientoReducido || conexionLimitada(condiciones.conexion)) return false;
  return condiciones.terminado || condiciones.progreso >= UMBRAL_PRECARGA;
}

export interface EstadoSecuencia {
  entradaTerminada: boolean;
  idleListo: boolean;
  idleFallo: boolean;
}

export function debeMostrarIdle(estado: EstadoSecuencia): boolean {
  return estado.entradaTerminada && estado.idleListo && !estado.idleFallo;
}

export function estadoTrasReinicio(estado: EstadoSecuencia): EstadoSecuencia {
  return { ...estado, entradaTerminada: false };
}

export function leerConexion(): Conexion | undefined {
  const candidato = (navigator as Navigator & { connection?: Conexion }).connection;
  return candidato;
}
