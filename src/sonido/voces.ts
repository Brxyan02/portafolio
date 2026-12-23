export type Forma = "sine" | "square" | "triangle" | "sawtooth";

export interface Entorno {
  contexto: AudioContext;
  salida: GainNode;
  vivas: Set<AudioScheduledSourceNode>;
  nodos: AudioNode[];
  temporizador: number | null;
}

export interface Tono {
  forma: Forma;
  inicio: number;
  duracion: number;
  frecuencias: readonly (readonly [number, number])[];
  volumen: number;
  destino: AudioNode;
  ataque?: number;
  mantener?: number;
  filtro?: number;
  desafinacion?: number;
}

export interface Rafaga {
  inicio: number;
  duracion: number;
  volumen: number;
  tipoFiltro: BiquadFilterType;
  frecuencia: number;
  destino: AudioNode;
}

export type TipoGolpe = "kick" | "snare" | "hat" | "tick";

const SILENCIO = 0.0001;
const ANTICIPO = 0.3;
const INTERVALO = 90;
const ruidos = new WeakMap<AudioContext, AudioBuffer>();

export function crearEntorno(contexto: AudioContext, destino: AudioNode): Entorno {
  const salida = contexto.createGain();
  salida.gain.value = 0;
  salida.connect(destino);
  return { contexto, salida, vivas: new Set(), nodos: [salida], temporizador: null };
}

export function registrar<T extends AudioNode>(entorno: Entorno, nodo: T): T {
  entorno.nodos.push(nodo);
  return nodo;
}

export function pararReloj(entorno: Entorno) {
  if (entorno.temporizador === null) return;
  window.clearInterval(entorno.temporizador);
  entorno.temporizador = null;
}

export function cerrarEntorno(entorno: Entorno) {
  pararReloj(entorno);
  for (const fuente of entorno.vivas) {
    fuente.stop();
    fuente.disconnect();
  }
  entorno.vivas.clear();
  for (const nodo of entorno.nodos) nodo.disconnect();
  entorno.nodos.length = 0;
}

export function iniciarReloj(entorno: Entorno, duracionDe: (indice: number) => number, alPaso: (indice: number, tiempo: number) => void) {
  let indice = 0;
  let proximo = entorno.contexto.currentTime + 0.06;
  function programar() {
    while (proximo < entorno.contexto.currentTime + ANTICIPO) {
      alPaso(indice, proximo);
      proximo += duracionDe(indice);
      indice += 1;
    }
  }
  entorno.temporizador = window.setInterval(programar, INTERVALO);
  programar();
}

export function fuentePersistente<T extends AudioScheduledSourceNode>(entorno: Entorno, fuente: T): T {
  entorno.vivas.add(fuente);
  entorno.nodos.push(fuente);
  return fuente;
}

export function oscilacionLenta(entorno: Entorno, frecuencia: number, profundidad: number, objetivo: AudioParam) {
  const oscilador = fuentePersistente(entorno, entorno.contexto.createOscillator());
  const ganancia = registrar(entorno, entorno.contexto.createGain());
  oscilador.frequency.value = frecuencia;
  ganancia.gain.value = profundidad;
  oscilador.connect(ganancia);
  ganancia.connect(objetivo);
  oscilador.start();
}

export function filtroFijo(entorno: Entorno, tipo: BiquadFilterType, frecuencia: number, destino: AudioNode, resonancia = 0.7): BiquadFilterNode {
  const filtro = registrar(entorno, entorno.contexto.createBiquadFilter());
  filtro.type = tipo;
  filtro.frequency.value = frecuencia;
  filtro.Q.value = resonancia;
  filtro.connect(destino);
  return filtro;
}

function bufferDeRuido(contexto: AudioContext): AudioBuffer {
  const existente = ruidos.get(contexto);
  if (existente !== undefined) return existente;
  const buffer = contexto.createBuffer(1, contexto.sampleRate, contexto.sampleRate);
  buffer.copyToChannel(Float32Array.from({ length: contexto.sampleRate }, () => Math.random() * 2 - 1), 0);
  ruidos.set(contexto, buffer);
  return buffer;
}

export function ruidoContinuo(entorno: Entorno, destino: AudioNode) {
  const fuente = fuentePersistente(entorno, entorno.contexto.createBufferSource());
  fuente.buffer = bufferDeRuido(entorno.contexto);
  fuente.loop = true;
  fuente.connect(destino);
  fuente.start();
}

export function tono(entorno: Entorno, { forma, inicio, duracion, frecuencias, volumen, destino, ataque = 0.008, mantener = 0, filtro, desafinacion = 0 }: Tono) {
  const contexto = entorno.contexto;
  const [primero, ...resto] = frecuencias;
  if (primero === undefined) return;
  const oscilador = contexto.createOscillator();
  const envolvente = contexto.createGain();
  oscilador.type = forma;
  oscilador.detune.value = desafinacion;
  oscilador.frequency.setValueAtTime(primero[1], inicio + primero[0]);
  for (const [desfase, frecuencia] of resto) oscilador.frequency.linearRampToValueAtTime(frecuencia, inicio + desfase);
  envolvente.gain.setValueAtTime(SILENCIO, inicio);
  envolvente.gain.exponentialRampToValueAtTime(volumen, inicio + ataque);
  if (mantener > 0) envolvente.gain.setValueAtTime(volumen, inicio + ataque + mantener);
  envolvente.gain.exponentialRampToValueAtTime(SILENCIO, inicio + duracion);
  oscilador.connect(envolvente);
  let pasabajos: BiquadFilterNode | null = null;
  if (filtro === undefined) {
    envolvente.connect(destino);
  } else {
    pasabajos = contexto.createBiquadFilter();
    pasabajos.type = "lowpass";
    pasabajos.frequency.value = filtro;
    envolvente.connect(pasabajos);
    pasabajos.connect(destino);
  }
  entorno.vivas.add(oscilador);
  oscilador.start(inicio);
  oscilador.stop(inicio + duracion + 0.02);
  oscilador.onended = () => {
    entorno.vivas.delete(oscilador);
    oscilador.disconnect();
    envolvente.disconnect();
    pasabajos?.disconnect();
  };
}

export function rafaga(entorno: Entorno, { inicio, duracion, volumen, tipoFiltro, frecuencia, destino }: Rafaga) {
  const contexto = entorno.contexto;
  const fuente = contexto.createBufferSource();
  const envolvente = contexto.createGain();
  const filtro = contexto.createBiquadFilter();
  fuente.buffer = bufferDeRuido(contexto);
  filtro.type = tipoFiltro;
  filtro.frequency.value = frecuencia;
  envolvente.gain.setValueAtTime(volumen, inicio);
  envolvente.gain.exponentialRampToValueAtTime(SILENCIO, inicio + duracion);
  fuente.connect(filtro);
  filtro.connect(envolvente);
  envolvente.connect(destino);
  entorno.vivas.add(fuente);
  fuente.start(inicio, Math.random() * 0.5);
  fuente.stop(inicio + duracion + 0.02);
  fuente.onended = () => {
    entorno.vivas.delete(fuente);
    fuente.disconnect();
    filtro.disconnect();
    envolvente.disconnect();
  };
}

export function golpe(entorno: Entorno, tipo: TipoGolpe, inicio: number, destino: AudioNode, volumen: number, variante = 0) {
  switch (tipo) {
    case "kick":
      tono(entorno, { forma: "sine", inicio, duracion: 0.22, frecuencias: [[0, 130], [0.12, 42]], volumen: volumen * 0.9, destino, ataque: 0.003 });
      return;
    case "snare":
      rafaga(entorno, { inicio, duracion: 0.13, volumen: volumen * 0.35, tipoFiltro: "bandpass", frecuencia: 1800, destino });
      tono(entorno, { forma: "triangle", inicio, duracion: 0.1, frecuencias: [[0, 190], [0.1, 150]], volumen: volumen * 0.2, destino, ataque: 0.003 });
      return;
    case "hat":
      rafaga(entorno, { inicio, duracion: 0.045, volumen: volumen * 0.14, tipoFiltro: "highpass", frecuencia: 7500, destino });
      return;
    case "tick":
      tono(entorno, { forma: "sine", inicio, duracion: 0.014, frecuencias: [[0, 1800 + ((variante * 379) % 1500)]], volumen: volumen * 0.2, destino, ataque: 0.001 });
      return;
  }
}
