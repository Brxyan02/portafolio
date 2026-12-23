export type NombrePista = "videojuego" | "ambiental" | "synthwave" | "lofi" | "minimal";

export type EleccionMusica = NombrePista | "ninguna";

export interface OpcionMusica {
  id: EleccionMusica;
  etiqueta: string;
}

export const opcionesMusica: readonly OpcionMusica[] = [
  { id: "videojuego", etiqueta: "Videojuego" },
  { id: "ambiental", etiqueta: "Ambiental" },
  { id: "synthwave", etiqueta: "Synthwave" },
  { id: "lofi", etiqueta: "Lo-fi" },
  { id: "minimal", etiqueta: "Minimal tech" },
  { id: "ninguna", etiqueta: "Sin música" },
];

export type CapaAmbiental = "lluvia" | "cafe";

export interface OpcionAmbiente {
  id: CapaAmbiental;
  etiqueta: string;
}

export const opcionesAmbiente: readonly OpcionAmbiente[] = [
  { id: "lluvia", etiqueta: "Lluvia" },
  { id: "cafe", etiqueta: "Café" },
];

export const capasPorDefecto: readonly CapaAmbiental[] = [];

export const eleccionPorDefecto: EleccionMusica = "lofi";

export function esEleccion(valor: string | null): valor is EleccionMusica {
  return opcionesMusica.some((opcion) => opcion.id === valor);
}
