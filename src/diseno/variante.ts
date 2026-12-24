export type Variante = "a" | "b" | "c";

const permitidas: readonly Variante[] = ["a", "b", "c"];

export function varianteDeBusqueda(busqueda: string): Variante {
  const valor = new URLSearchParams(busqueda).get("diseno")?.toLowerCase();
  return permitidas.find((variante) => variante === valor) ?? "a";
}

export function varianteActual(): Variante {
  const valor = document.documentElement.dataset.diseno;
  return permitidas.find((variante) => variante === valor) ?? "a";
}
