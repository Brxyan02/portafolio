export function irASeccion(id: string, movimientoReducido: boolean) {
  const destino = document.getElementById(id);
  if (destino === null) return;
  destino.scrollIntoView({ behavior: movimientoReducido ? "auto" : "smooth", block: "start" });
  destino.focus({ preventScroll: true });
}
