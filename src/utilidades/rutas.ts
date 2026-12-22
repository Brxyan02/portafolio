export function rutaPublica(ruta: string): string {
  return `${import.meta.env.BASE_URL}${ruta}`;
}
