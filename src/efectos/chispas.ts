const CANTIDAD = 9;
const DURACION_MS = 560;

export function direccionesDeChispas(cantidad: number): number[] {
  return Array.from({ length: cantidad }, (_, indice) => (indice / cantidad) * Math.PI * 2);
}

export function chispasDeClic(x: number, y: number) {
  const contenedor = document.createElement("div");
  contenedor.className = "chispas";
  contenedor.setAttribute("aria-hidden", "true");
  contenedor.style.transform = `translate3d(${String(x)}px, ${String(y)}px, 0)`;
  for (const angulo of direccionesDeChispas(CANTIDAD)) {
    const chispa = document.createElement("span");
    chispa.className = "chispa";
    chispa.style.setProperty("--dx", `${(Math.cos(angulo) * 34).toFixed(1)}px`);
    chispa.style.setProperty("--dy", `${(Math.sin(angulo) * 34).toFixed(1)}px`);
    contenedor.append(chispa);
  }
  document.body.append(contenedor);
  window.setTimeout(() => {
    contenedor.remove();
  }, DURACION_MS + 80);
}
