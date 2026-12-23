import type { CapaAmbiental } from "./catalogo.ts";
import { crearGenerador } from "./lofi.ts";
import { crearEntorno, filtroFijo, fuentePersistente, oscilacionLenta, registrar } from "./voces.ts";
import type { Entorno } from "./voces.ts";

const SEGUNDOS_DE_RUIDO = 8;
const SEMILLA_RUIDO = 20241;
const NIVEL_LLUVIA = 0.5;
const NIVEL_CAFE = 0.3;
const rosas = new WeakMap<BaseAudioContext, AudioBuffer>();

function generarRuidoRosa(muestras: number): Float32Array {
  const generador = crearGenerador(SEMILLA_RUIDO);
  const salida = new Float32Array(muestras);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;
  for (let i = 0; i < muestras; i += 1) {
    const blanco = generador() * 2 - 1;
    b0 = 0.99886 * b0 + blanco * 0.0555179;
    b1 = 0.99332 * b1 + blanco * 0.0750759;
    b2 = 0.969 * b2 + blanco * 0.153852;
    b3 = 0.8665 * b3 + blanco * 0.3104856;
    b4 = 0.55 * b4 + blanco * 0.5329522;
    b5 = -0.7616 * b5 - blanco * 0.016898;
    salida[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + blanco * 0.5362) * 0.11;
    b6 = blanco * 0.115926;
  }
  const empalme = Math.min(2048, Math.floor(muestras / 8));
  for (let i = 0; i < empalme; i += 1) {
    const peso = i / empalme;
    const final = muestras - empalme + i;
    salida[final] = (salida[final] ?? 0) * (1 - peso) + (salida[i] ?? 0) * peso;
  }
  return salida;
}

function bufferRosa(contexto: BaseAudioContext): AudioBuffer {
  const existente = rosas.get(contexto);
  if (existente !== undefined) return existente;
  const muestras = Math.floor(contexto.sampleRate * SEGUNDOS_DE_RUIDO);
  const buffer = contexto.createBuffer(1, muestras, contexto.sampleRate);
  buffer.copyToChannel(generarRuidoRosa(muestras) as Float32Array<ArrayBuffer>, 0);
  rosas.set(contexto, buffer);
  return buffer;
}

export function ruidoRosa(entorno: Entorno, destino: AudioNode) {
  const fuente = fuentePersistente(entorno, entorno.contexto.createBufferSource());
  fuente.buffer = bufferRosa(entorno.contexto);
  fuente.loop = true;
  fuente.connect(destino);
  fuente.start();
}

export function construirLluvia(entorno: Entorno, destino: AudioNode, nivel: number): GainNode {
  const volumen = registrar(entorno, entorno.contexto.createGain());
  volumen.gain.value = nivel;
  volumen.connect(destino);
  const modulada = registrar(entorno, entorno.contexto.createGain());
  modulada.gain.value = 1;
  modulada.connect(volumen);
  oscilacionLenta(entorno, 0.11, 0.18, modulada.gain);
  const pasabajos = filtroFijo(entorno, "lowpass", 5200, modulada);
  oscilacionLenta(entorno, 0.045, 900, pasabajos.frequency);
  const pasaaltos = filtroFijo(entorno, "highpass", 450, pasabajos);
  ruidoRosa(entorno, pasaaltos);
  return volumen;
}

function construirCafe(entorno: Entorno, destino: AudioNode, nivel: number) {
  const volumen = registrar(entorno, entorno.contexto.createGain());
  volumen.gain.value = nivel;
  volumen.connect(destino);
  const murmullo = registrar(entorno, entorno.contexto.createGain());
  murmullo.gain.value = 0.7;
  murmullo.connect(volumen);
  oscilacionLenta(entorno, 0.37, 0.22, murmullo.gain);
  oscilacionLenta(entorno, 0.91, 0.12, murmullo.gain);
  const pasabajos = filtroFijo(entorno, "lowpass", 1500, murmullo);
  const banda = filtroFijo(entorno, "bandpass", 750, pasabajos, 0.5);
  oscilacionLenta(entorno, 0.06, 140, banda.frequency);
  ruidoRosa(entorno, banda);
}

export function crearCapa(capa: CapaAmbiental, contexto: AudioContext, destino: AudioNode): Entorno {
  const entorno = crearEntorno(contexto, destino);
  if (capa === "lluvia") construirLluvia(entorno, entorno.salida, NIVEL_LLUVIA);
  else construirCafe(entorno, entorno.salida, NIVEL_CAFE);
  return entorno;
}
