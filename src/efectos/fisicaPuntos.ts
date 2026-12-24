export interface Rejilla {
  columnas: number;
  filas: number;
  separacion: number;
  origenX: Float32Array;
  origenY: Float32Array;
  desX: Float32Array;
  desY: Float32Array;
  velX: Float32Array;
  velY: Float32Array;
}

export interface ParametrosFisica {
  radio: number;
  empuje: number;
  rigidez: number;
  amortiguacion: number;
  maximo: number;
}

export const PARAMETROS: ParametrosFisica = { radio: 130, empuje: 9, rigidez: 38, amortiguacion: 7.5, maximo: 46 };

export function crearRejilla(ancho: number, alto: number, separacion: number): Rejilla {
  const columnas = Math.max(Math.floor(ancho / separacion) + 2, 1);
  const filas = Math.max(Math.floor(alto / separacion) + 2, 1);
  const total = columnas * filas;
  const rejilla: Rejilla = {
    columnas,
    filas,
    separacion,
    origenX: new Float32Array(total),
    origenY: new Float32Array(total),
    desX: new Float32Array(total),
    desY: new Float32Array(total),
    velX: new Float32Array(total),
    velY: new Float32Array(total),
  };
  for (let fila = 0; fila < filas; fila += 1) {
    for (let columna = 0; columna < columnas; columna += 1) {
      const indice = fila * columnas + columna;
      rejilla.origenX[indice] = columna * separacion;
      rejilla.origenY[indice] = fila * separacion;
    }
  }
  return rejilla;
}

export function empujarDesde(rejilla: Rejilla, x: number, y: number, radio: number, fuerza: number) {
  const total = rejilla.origenX.length;
  for (let indice = 0; indice < total; indice += 1) {
    const dx = (rejilla.origenX[indice] ?? 0) + (rejilla.desX[indice] ?? 0) - x;
    const dy = (rejilla.origenY[indice] ?? 0) + (rejilla.desY[indice] ?? 0) - y;
    const distancia = Math.hypot(dx, dy);
    if (distancia >= radio || distancia === 0) continue;
    const intensidad = (1 - distancia / radio) * fuerza;
    rejilla.velX[indice] = (rejilla.velX[indice] ?? 0) + (dx / distancia) * intensidad;
    rejilla.velY[indice] = (rejilla.velY[indice] ?? 0) + (dy / distancia) * intensidad;
  }
}

export function ondaAlClic(rejilla: Rejilla, x: number, y: number) {
  empujarDesde(rejilla, x, y, 260, 22);
}

function limitar(valor: number, maximo: number): number {
  return Math.min(Math.max(valor, -maximo), maximo);
}

export function avanzar(rejilla: Rejilla, dt: number, parametros: ParametrosFisica = PARAMETROS): number {
  const paso = Math.min(dt, 0.05);
  let movimiento = 0;
  const total = rejilla.origenX.length;
  for (let indice = 0; indice < total; indice += 1) {
    const desX = rejilla.desX[indice] ?? 0;
    const desY = rejilla.desY[indice] ?? 0;
    let velX = rejilla.velX[indice] ?? 0;
    let velY = rejilla.velY[indice] ?? 0;
    velX += (-parametros.rigidez * desX - parametros.amortiguacion * velX) * paso;
    velY += (-parametros.rigidez * desY - parametros.amortiguacion * velY) * paso;
    const nuevoX = limitar(desX + velX * paso * 60, parametros.maximo);
    const nuevoY = limitar(desY + velY * paso * 60, parametros.maximo);
    rejilla.desX[indice] = nuevoX;
    rejilla.desY[indice] = nuevoY;
    rejilla.velX[indice] = velX;
    rejilla.velY[indice] = velY;
    movimiento += Math.abs(nuevoX) + Math.abs(nuevoY) + Math.abs(velX) + Math.abs(velY);
  }
  return movimiento;
}

export function estaQuieta(movimiento: number): boolean {
  return movimiento < 0.4;
}
