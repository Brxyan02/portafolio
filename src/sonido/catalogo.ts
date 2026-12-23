export type NombrePista = "videojuego" | "ambiental" | "synthwave" | "lofi" | "bloques" | "noche" | "bosque" | "oceano" | "minimal";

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
  { id: "bloques", etiqueta: "Bloques" },
  { id: "noche", etiqueta: "Noche" },
  { id: "bosque", etiqueta: "Bosque" },
  { id: "oceano", etiqueta: "Océano" },
  { id: "minimal", etiqueta: "Minimal tech" },
  { id: "ninguna", etiqueta: "Sin música" },
];

export const eleccionPorDefecto: EleccionMusica = "noche";

export function esEleccion(valor: string | null): valor is EleccionMusica {
  return opcionesMusica.some((opcion) => opcion.id === valor);
}
