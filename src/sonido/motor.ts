import { crearCapa } from "./ambiente.ts";
import type { CapaAmbiental, NombrePista } from "./catalogo.ts";
import { crearPista } from "./pistas.ts";
import { cerrarEntorno, pararReloj, tono } from "./voces.ts";
import type { Entorno } from "./voces.ts";

export type NombreEfecto = "pasar" | "clic" | "abrir" | "cerrar" | "tecla" | "entrar" | "maullido";

export interface Motor {
  efecto: (nombre: NombreEfecto) => void;
  musica: (pista: NombrePista | null) => void;
  ambiente: (capas: ReadonlySet<CapaAmbiental>) => void;
}

interface Saliente {
  entorno: Entorno;
  temporizador: number;
}

const VOLUMEN_MUSICA = 0.12;
const FUNDIDO_ENTRADA = 2;
const CRUCE = 1;
const FUNDIDO_SALIDA = 0.35;
const MAXIMO_SALIENTES = 2;

export function crearMotor(contexto: AudioContext): Motor {
  const compresor = contexto.createDynamicsCompressor();
  compresor.threshold.value = -24;
  compresor.knee.value = 20;
  compresor.ratio.value = 6;
  compresor.attack.value = 0.005;
  compresor.release.value = 0.2;
  compresor.connect(contexto.destination);

  const maestra = contexto.createGain();
  maestra.gain.value = 0.9;
  maestra.connect(compresor);

  const busEfectos = contexto.createGain();
  busEfectos.gain.value = 0.9;
  busEfectos.connect(maestra);

  const busMusica = contexto.createGain();
  busMusica.gain.value = VOLUMEN_MUSICA;
  busMusica.connect(maestra);

  const busAmbiente = contexto.createGain();
  busAmbiente.gain.value = VOLUMEN_MUSICA;
  busAmbiente.connect(maestra);

  const entornoEfectos: Entorno = { contexto, salida: busEfectos, vivas: new Set(), nodos: [], temporizador: null };

  function efecto(nombre: NombreEfecto) {
    const t = contexto.currentTime + 0.005;
    const destino = busEfectos;
    switch (nombre) {
      case "pasar":
        tono(entornoEfectos, { forma: "sine", inicio: t, duracion: 0.05, frecuencias: [[0, 880], [0.05, 1040]], volumen: 0.03, destino });
        return;
      case "clic":
        tono(entornoEfectos, { forma: "square", inicio: t, duracion: 0.09, frecuencias: [[0, 520], [0.09, 330]], volumen: 0.07, destino, filtro: 2400 });
        return;
      case "abrir":
        tono(entornoEfectos, { forma: "triangle", inicio: t, duracion: 0.22, frecuencias: [[0, 280], [0.22, 760]], volumen: 0.09, destino });
        return;
      case "cerrar":
        tono(entornoEfectos, { forma: "triangle", inicio: t, duracion: 0.2, frecuencias: [[0, 700], [0.2, 260]], volumen: 0.08, destino });
        return;
      case "tecla":
        tono(entornoEfectos, { forma: "square", inicio: t, duracion: 0.028, frecuencias: [[0, 1500 + Math.random() * 500]], volumen: 0.025, destino, filtro: 3000 });
        return;
      case "entrar":
        tono(entornoEfectos, { forma: "sawtooth", inicio: t, duracion: 0.8, frecuencias: [[0, 160], [0.7, 1300]], volumen: 0.09, destino, ataque: 0.05, filtro: 1800 });
        tono(entornoEfectos, { forma: "sine", inicio: t + 0.45, duracion: 0.5, frecuencias: [[0, 880], [0.5, 1320]], volumen: 0.05, destino, ataque: 0.05 });
        return;
      case "maullido":
        tono(entornoEfectos, { forma: "sawtooth", inicio: t, duracion: 0.42, frecuencias: [[0, 520], [0.14, 900], [0.42, 600]], volumen: 0.08, destino, ataque: 0.04, filtro: 2200 });
        return;
    }
  }

  let actual: { pista: NombrePista; entorno: Entorno } | null = null;
  const salientes = new Set<Saliente>();

  function cerrarSaliente(saliente: Saliente) {
    window.clearTimeout(saliente.temporizador);
    salientes.delete(saliente);
    cerrarEntorno(saliente.entorno);
  }

  function retirar(entorno: Entorno, duracion: number) {
    const ahora = contexto.currentTime;
    const ganancia = entorno.salida.gain;
    pararReloj(entorno);
    ganancia.cancelScheduledValues(ahora);
    ganancia.setValueAtTime(ganancia.value, ahora);
    ganancia.linearRampToValueAtTime(0, ahora + duracion);
    const saliente: Saliente = {
      entorno,
      temporizador: window.setTimeout(() => {
        cerrarSaliente(saliente);
      }, (duracion + 0.1) * 1000),
    };
    salientes.add(saliente);
    while (salientes.size > MAXIMO_SALIENTES) {
      const masAntigua = salientes.values().next().value;
      if (masAntigua === undefined) break;
      cerrarSaliente(masAntigua);
    }
  }

  function musica(pista: NombrePista | null) {
    if (pista === (actual?.pista ?? null)) return;
    const previa = actual;
    actual = null;
    if (previa !== null) retirar(previa.entorno, pista === null ? FUNDIDO_SALIDA : CRUCE);
    if (pista === null) return;
    const entorno = crearPista(pista, contexto, busMusica);
    const ahora = contexto.currentTime;
    entorno.salida.gain.setValueAtTime(0, ahora);
    entorno.salida.gain.linearRampToValueAtTime(1, ahora + (previa === null ? FUNDIDO_ENTRADA : CRUCE));
    actual = { pista, entorno };
  }

  const capasActivas = new Map<CapaAmbiental, Entorno>();

  function ambiente(capas: ReadonlySet<CapaAmbiental>) {
    for (const [capa, entorno] of capasActivas) {
      if (capas.has(capa)) continue;
      capasActivas.delete(capa);
      retirar(entorno, FUNDIDO_SALIDA);
    }
    for (const capa of capas) {
      if (capasActivas.has(capa)) continue;
      const entorno = crearCapa(capa, contexto, busAmbiente);
      const ahora = contexto.currentTime;
      entorno.salida.gain.setValueAtTime(0, ahora);
      entorno.salida.gain.linearRampToValueAtTime(1, ahora + FUNDIDO_ENTRADA);
      capasActivas.set(capa, entorno);
    }
  }

  return { efecto, musica, ambiente };
}
