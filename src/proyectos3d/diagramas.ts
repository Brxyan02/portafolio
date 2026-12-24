export interface Punto {
  readonly x: number;
  readonly y: number;
}

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly ancho: number;
  readonly alto: number;
}

export type Orientacion = "horizontal" | "vertical";

export interface Fotograma {
  readonly offset: number;
  readonly transform: string;
  readonly opacity: number;
}

export interface DisposicionPhinix {
  readonly orientacion: Orientacion;
  readonly modulos: readonly Rect[];
  readonly centro: Rect;
  readonly rutas: readonly (readonly Punto[])[];
}

export interface DisposicionFlujo {
  readonly orientacion: Orientacion;
  readonly compacto: boolean;
  readonly pasos: readonly Rect[];
  readonly rutas: readonly (readonly Punto[])[];
  readonly detalle: Rect | null;
}

export const INTERVALO_PHINIX = 3800;
export const INTERVALO_FLUJO = 3000;
export const MODULOS_PHINIX = 3;
export const PASOS_FLUJO = 5;

const RAZON_HORIZONTAL = 1.15;
const ANCHO_MINIMO_HORIZONTAL = 560;
const BORDE_DE_OPACIDAD = 0.1;
const ALTO_MINIMO_NO_COMPACTO = 440;

function limitar(valor: number, minimo: number, maximo: number): number {
  return Math.min(Math.max(valor, minimo), maximo);
}

function redondear(valor: number): number {
  return Math.round(valor * 100) / 100;
}

export function orientacionPara(ancho: number, alto: number): Orientacion {
  return alto > 0 && ancho >= ANCHO_MINIMO_HORIZONTAL && ancho / alto >= RAZON_HORIZONTAL ? "horizontal" : "vertical";
}

export function pasoSiguiente(paso: number, total: number): number {
  return total <= 0 ? 0 : (paso + 1) % total;
}

export function bordeDerecho(rect: Rect): Punto {
  return { x: rect.x + rect.ancho, y: rect.y + rect.alto / 2 };
}

export function bordeIzquierdo(rect: Rect): Punto {
  return { x: rect.x, y: rect.y + rect.alto / 2 };
}

export function bordeSuperior(rect: Rect): Punto {
  return { x: rect.x + rect.ancho / 2, y: rect.y };
}

export function bordeInferior(rect: Rect): Punto {
  return { x: rect.x + rect.ancho / 2, y: rect.y + rect.alto };
}

function distancia(a: Punto, b: Punto): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function sinRepetidos(puntos: readonly Punto[]): Punto[] {
  return puntos.filter((punto, posicion) => {
    const previo = puntos.at(posicion - 1);
    return posicion === 0 || previo === undefined || distancia(previo, punto) > 0.01;
  });
}

export function longitudDeRuta(puntos: readonly Punto[]): number {
  const limpia = sinRepetidos(puntos);
  return limpia.reduce((suma, punto, posicion) => {
    const previo = limpia.at(posicion - 1);
    return posicion === 0 || previo === undefined ? suma : suma + distancia(previo, punto);
  }, 0);
}

export function invertirRuta(puntos: readonly Punto[]): Punto[] {
  return [...puntos].reverse();
}

export function puntoEnRuta(puntos: readonly Punto[], avance: number): Punto {
  const limpia = sinRepetidos(puntos);
  const primero = limpia.at(0) ?? { x: 0, y: 0 };
  const total = longitudDeRuta(limpia);
  if (total === 0) return primero;
  let restante = limitar(avance, 0, 1) * total;
  for (let posicion = 1; posicion < limpia.length; posicion += 1) {
    const desde = limpia.at(posicion - 1);
    const hasta = limpia.at(posicion);
    if (desde === undefined || hasta === undefined) continue;
    const largo = distancia(desde, hasta);
    if (restante <= largo) {
      const fraccion = largo === 0 ? 0 : restante / largo;
      return { x: desde.x + (hasta.x - desde.x) * fraccion, y: desde.y + (hasta.y - desde.y) * fraccion };
    }
    restante -= largo;
  }
  return limpia.at(-1) ?? primero;
}

function opacidadEn(avance: number): number {
  if (avance < BORDE_DE_OPACIDAD) return avance / BORDE_DE_OPACIDAD;
  if (avance > 1 - BORDE_DE_OPACIDAD) return (1 - avance) / BORDE_DE_OPACIDAD;
  return 1;
}

export function fotogramasDeRuta(puntos: readonly Punto[]): Fotograma[] {
  const limpia = sinRepetidos(puntos);
  const inicio = limpia.at(0);
  const total = longitudDeRuta(limpia);
  if (inicio === undefined || total === 0) return [];
  let recorrido = 0;
  const vertices = limpia.map((punto, posicion) => {
    const previo = limpia.at(posicion - 1);
    if (posicion > 0 && previo !== undefined) recorrido += distancia(previo, punto);
    return recorrido / total;
  });
  const avances = [...new Set([0, BORDE_DE_OPACIDAD, 1 - BORDE_DE_OPACIDAD, 1, ...vertices.map(redondearAvance)])].sort((a, b) => a - b);
  return avances.map((avance) => {
    const punto = puntoEnRuta(limpia, avance);
    return {
      offset: avance,
      transform: `translate(${String(redondear(punto.x - inicio.x))}px, ${String(redondear(punto.y - inicio.y))}px)`,
      opacity: redondear(opacidadEn(avance)),
    };
  });
}

function redondearAvance(avance: number): number {
  return Math.round(avance * 1_000_000) / 1_000_000;
}

export function puntaDeFlecha(puntos: readonly Punto[], tamano: number): string {
  const limpia = sinRepetidos(puntos);
  const fin = limpia.at(-1);
  const previo = limpia.at(-2);
  if (fin === undefined || previo === undefined) return "";
  const angulo = Math.atan2(fin.y - previo.y, fin.x - previo.x);
  const lado = (giro: number): string => {
    const x = fin.x - Math.cos(angulo + giro) * tamano;
    const y = fin.y - Math.sin(angulo + giro) * tamano;
    return `${String(redondear(x))},${String(redondear(y))}`;
  };
  return `${String(redondear(fin.x))},${String(redondear(fin.y))} ${lado(0.5)} ${lado(-0.5)}`;
}

export function disposicionPhinix(ancho: number, alto: number): DisposicionPhinix {
  const orientacion = orientacionPara(ancho, alto);
  return orientacion === "horizontal" ? phinixHorizontal(ancho, alto) : phinixVertical(ancho, alto);
}

function phinixHorizontal(ancho: number, alto: number): DisposicionPhinix {
  const hueco = 22;
  const altoModulo = limitar((alto - 2 * hueco) / 3, 60, 150);
  const pila = 3 * altoModulo + 2 * hueco;
  const y0 = (alto - pila) / 2;
  const anchoCentro = Math.min(ancho * 0.28, 280);
  const anchoModulo = Math.min(ancho * 0.42, 400);
  const separacion = Math.min(ancho - anchoModulo - anchoCentro, 300);
  const x0 = (ancho - (anchoModulo + separacion + anchoCentro)) / 2;
  const altoCentro = Math.min(160, pila * 0.45);
  const centro: Rect = { x: x0 + anchoModulo + separacion, y: (alto - altoCentro) / 2, ancho: anchoCentro, alto: altoCentro };
  const modulos = Array.from({ length: MODULOS_PHINIX }, (_, posicion): Rect => ({ x: x0, y: y0 + posicion * (altoModulo + hueco), ancho: anchoModulo, alto: altoModulo }));
  const busX = x0 + anchoModulo + separacion / 2;
  const entrada = bordeIzquierdo(centro);
  const rutas = modulos.map((modulo) => {
    const salida = bordeDerecho(modulo);
    return [salida, { x: busX, y: salida.y }, { x: busX, y: entrada.y }, entrada];
  });
  return { orientacion: "horizontal", modulos, centro, rutas };
}

function phinixVertical(ancho: number, alto: number): DisposicionPhinix {
  const carril = 26;
  const huecoY = 10;
  const huecoBus = 30;
  const altoCentro = 60;
  const altoModulo = limitar((alto - altoCentro - huecoBus - 2 * huecoY) / 3, 60, 112);
  const total = 3 * altoModulo + 2 * huecoY + huecoBus + altoCentro;
  const y0 = Math.max(0, (alto - total) / 2);
  const modulos = Array.from({ length: MODULOS_PHINIX }, (_, posicion): Rect => ({ x: 0, y: y0 + posicion * (altoModulo + huecoY), ancho: ancho - carril, alto: altoModulo }));
  const ultimo = modulos.at(-1);
  const base = ultimo === undefined ? y0 : ultimo.y + ultimo.alto;
  const centro: Rect = { x: 0, y: base + huecoBus, ancho, alto: altoCentro };
  const busX = ancho - carril / 2 + 4;
  const rutas = modulos.map((modulo) => {
    const salida = bordeDerecho(modulo);
    return [salida, { x: busX, y: salida.y }, { x: busX, y: centro.y }];
  });
  return { orientacion: "vertical", modulos, centro, rutas };
}

export function disposicionFlujo(ancho: number, alto: number): DisposicionFlujo {
  const orientacion = orientacionPara(ancho, alto);
  return orientacion === "horizontal" ? flujoHorizontal(ancho, alto) : alto < ALTO_MINIMO_NO_COMPACTO ? flujoCompacto(ancho, alto) : flujoVertical(ancho, alto);
}

function flujoHorizontal(ancho: number, alto: number): DisposicionFlujo {
  const huecoX = 48;
  const huecoY = 60;
  const anchoPaso = Math.min((ancho - 2 * huecoX) / 3, 300);
  const altoPaso = Math.min(150, (alto - huecoY) / 2);
  const x0 = (ancho - (3 * anchoPaso + 2 * huecoX)) / 2;
  const y0 = (alto - (2 * altoPaso + huecoY)) / 2;
  const celda = (fila: number, columna: number): Rect => ({ x: x0 + columna * (anchoPaso + huecoX), y: y0 + fila * (altoPaso + huecoY), ancho: anchoPaso, alto: altoPaso });
  const pasos = [celda(0, 0), celda(0, 1), celda(0, 2), celda(1, 2), celda(1, 1)];
  const [a, b, c, d, e] = pasos;
  if (a === undefined || b === undefined || c === undefined || d === undefined || e === undefined) return { orientacion: "horizontal", compacto: false, pasos, rutas: [], detalle: null };
  const rutas = [
    [bordeDerecho(a), bordeIzquierdo(b)],
    [bordeDerecho(b), bordeIzquierdo(c)],
    [bordeInferior(c), bordeSuperior(d)],
    [bordeIzquierdo(d), bordeDerecho(e)],
  ];
  return { orientacion: "horizontal", compacto: false, pasos, rutas, detalle: null };
}

function rutasVerticales(pasos: readonly Rect[]): Punto[][] {
  return pasos.slice(0, -1).map((paso, posicion) => {
    const siguiente = pasos[posicion + 1];
    return siguiente === undefined ? [] : [bordeInferior(paso), bordeSuperior(siguiente)];
  });
}

function flujoVertical(ancho: number, alto: number): DisposicionFlujo {
  const huecoY = 22;
  const altoPaso = limitar((alto - 4 * huecoY) / PASOS_FLUJO, 56, 92);
  const total = PASOS_FLUJO * altoPaso + 4 * huecoY;
  const y0 = Math.max(0, (alto - total) / 2);
  const pasos = Array.from({ length: PASOS_FLUJO }, (_, posicion): Rect => ({ x: 0, y: y0 + posicion * (altoPaso + huecoY), ancho, alto: altoPaso }));
  return { orientacion: "vertical", compacto: false, pasos, rutas: rutasVerticales(pasos), detalle: null };
}

function flujoCompacto(ancho: number, alto: number): DisposicionFlujo {
  const altoDetalle = 58;
  const huecoDetalle = 10;
  const huecoY = 12;
  const altoPaso = limitar((alto - altoDetalle - huecoDetalle - 4 * huecoY) / PASOS_FLUJO, 30, 40);
  const bloque = PASOS_FLUJO * altoPaso + 4 * huecoY;
  const y0 = Math.max(0, (alto - bloque - huecoDetalle - altoDetalle) / 2);
  const pasos = Array.from({ length: PASOS_FLUJO }, (_, posicion): Rect => ({ x: 0, y: y0 + posicion * (altoPaso + huecoY), ancho, alto: altoPaso }));
  const detalle: Rect = { x: 0, y: y0 + bloque + huecoDetalle, ancho, alto: altoDetalle };
  return { orientacion: "vertical", compacto: true, pasos, rutas: rutasVerticales(pasos), detalle };
}
