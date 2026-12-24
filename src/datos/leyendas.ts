export const leyendasCapturas: Readonly<Record<string, string>> = {
  "imagenes/proyectos/baratazo-demo-poster.webp": "Video: una venta de principio a fin",
  "imagenes/proyectos/lector-demo-poster.webp": "Video: el reproductor siguiendo el texto",
  "imagenes/proyectos/andessur-recorrido-sitio-poster.webp": "Video: recorrido por el sitio público",
  "imagenes/proyectos/andessur-recorrido-cms-poster.webp": "Video: recorrido por el CMS propio",
  "imagenes/proyectos/baratazo-1-pago-mixto.webp": "Venta con carrito y pago mixto",
  "imagenes/proyectos/baratazo-2-descuento.webp": "Regla de descuento por porcentaje",
  "imagenes/proyectos/baratazo-3-anulacion.webp": "Comprobante interno y anulación con motivo",
  "imagenes/proyectos/baratazo-4-cierre-caja.webp": "Cierre de caja con conteo del efectivo",
  "imagenes/proyectos/baratazo-5-panel.webp": "Panel de ventas de los últimos 7 días",
  "imagenes/proyectos/baratazo-6-movil.webp": "Baratazo en el celular",
  "imagenes/proyectos/lector-1-reproductor.webp": "Reproductor con el texto resaltado",
  "imagenes/proyectos/lector-2-biblioteca.webp": "Biblioteca y avance del libro",
  "imagenes/proyectos/lector-3-ajustes.webp": "Ajustes: qué partes se leen en voz alta",
  "imagenes/proyectos/astrotwin-1.webp": "Signos vitales con silueta 3D",
  "imagenes/proyectos/astrotwin-2.webp": "Sueño, ejercicio, hidratación y radiación",
  "imagenes/proyectos/astrotwin-3.webp": "Plan del día con tareas, puntos y racha",
  "imagenes/proyectos/andessur-1-inicio.webp": "Portada del sitio de la ONG",
  "imagenes/proyectos/andessur-2-nosotros.webp": "Página Nosotros con el banner del programa",
  "imagenes/proyectos/andessur-3-programa.webp": "Programa Adopta un pueblo y su museo",
  "imagenes/proyectos/andessur-4-movil-inicio.webp": "Portada del sitio en el celular",
  "imagenes/proyectos/andessur-5-movil-menu.webp": "Menú desplegable en el celular",
  "imagenes/proyectos/andessur-6-movil-programa.webp": "Programa Adopta un pueblo en el celular",
  "imagenes/proyectos/andessur-cms-1-paginas.webp": "Páginas del sitio, ordenables arrastrando",
  "imagenes/proyectos/andessur-cms-2-editor.webp": "Editor visual con barra de componentes",
  "imagenes/proyectos/andessur-cms-3-reglas.webp": "Editor con regla, cuadrícula y líneas guía",
  "imagenes/proyectos/andessur-cms-4-editor-celular.webp": "Editor visual con vista previa móvil",
};

export const leyendasDecorativas: Readonly<Record<string, string>> = {
  phinix: "Tres módulos conectados a un mismo centro de datos",
  portafolio: "Cada cambio recorre el mismo camino hasta el despliegue",
};

export function leyendaDe(src: string): string | undefined {
  return Object.hasOwn(leyendasCapturas, src) ? leyendasCapturas[src] : undefined;
}
