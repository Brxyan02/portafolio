import { construirLluvia } from "./ambiente.ts";
import type { Instrumento, PasoReproducido } from "./lofi.ts";
import { frecuenciaDeNota } from "./secuenciador.ts";
import { filtroFijo, golpe, oscilacionLenta, registrar, ruidoContinuo, tono } from "./voces.ts";
import type { Entorno, Forma } from "./voces.ts";

interface Voz {
  forma: Forma;
  desafinacion: number;
  volumen: number;
}

interface Timbre {
  voces: readonly Voz[];
  ataque: number;
  cola: number;
  sostenido: boolean;
  melodia: Voz;
  nivelBajo: number;
}

const timbres: Readonly<Record<Instrumento, Timbre>> = {
  rhodes: {
    voces: [
      { forma: "triangle", desafinacion: -5, volumen: 0.17 },
      { forma: "sine", desafinacion: 5, volumen: 0.14 },
    ],
    ataque: 0.012,
    cola: 0.4,
    sostenido: false,
    melodia: { forma: "sine", desafinacion: 0, volumen: 0.115 },
    nivelBajo: 0.55,
  },
  piano: {
    voces: [
      { forma: "triangle", desafinacion: -3, volumen: 0.13 },
      { forma: "sine", desafinacion: 0, volumen: 0.14 },
      { forma: "sine", desafinacion: 1200, volumen: 0.025 },
    ],
    ataque: 0.006,
    cola: 2.2,
    sostenido: false,
    melodia: { forma: "triangle", desafinacion: 0, volumen: 0.1 },
    nivelBajo: 0.5,
  },
  guitarra: {
    voces: [
      { forma: "triangle", desafinacion: 0, volumen: 0.24 },
      { forma: "sawtooth", desafinacion: 4, volumen: 0.04 },
    ],
    ataque: 0.003,
    cola: 0.9,
    sostenido: false,
    melodia: { forma: "triangle", desafinacion: 0, volumen: 0.14 },
    nivelBajo: 0.5,
  },
  pad: {
    voces: [
      { forma: "sine", desafinacion: -6, volumen: 0.065 },
      { forma: "triangle", desafinacion: 6, volumen: 0.045 },
    ],
    ataque: 1.3,
    cola: 1.6,
    sostenido: true,
    melodia: { forma: "sine", desafinacion: 0, volumen: 0.07 },
    nivelBajo: 0.35,
  },
};

const FUNDIDO_LLUVIA = 4;
const NIVEL_LLUVIA_PAD = 0.12;

export interface CadenaLofi {
  tocar: (reproducido: PasoReproducido, inicio: number) => void;
}

export function crearCadenaLofi(entorno: Entorno): CadenaLofi {
  const contexto = entorno.contexto;
  const filtros: Readonly<Record<Instrumento, BiquadFilterNode>> = {
    rhodes: filtroFijo(entorno, "lowpass", 2200, entorno.salida),
    piano: filtroFijo(entorno, "lowpass", 3200, entorno.salida),
    guitarra: filtroFijo(entorno, "lowpass", 1800, entorno.salida),
    pad: filtroFijo(entorno, "lowpass", 900, entorno.salida),
  };
  const tremolo = registrar(entorno, contexto.createGain());
  tremolo.gain.value = 0.8;
  tremolo.connect(filtros.rhodes);
  oscilacionLenta(entorno, 4.2, 0.18, tremolo.gain);
  const destinos: Readonly<Record<Instrumento, AudioNode>> = { rhodes: tremolo, piano: filtros.piano, guitarra: filtros.guitarra, pad: filtros.pad };

  const vinilo = filtroFijo(entorno, "lowpass", 6000, entorno.salida);
  const nivelVinilo = registrar(entorno, contexto.createGain());
  nivelVinilo.gain.value = 0.006;
  nivelVinilo.connect(vinilo);
  ruidoContinuo(entorno, filtroFijo(entorno, "highpass", 1500, nivelVinilo));

  const lluvia = construirLluvia(entorno, entorno.salida, 0);

  return {
    tocar: ({ paso, seccion, inicioDeSeccion }, inicio) => {
      const instrumento = seccion.instrumento;
      const timbre = timbres[instrumento];
      const base = 60 / seccion.pulsosPorMinuto / 4;
      if (inicioDeSeccion) {
        lluvia.gain.cancelScheduledValues(inicio);
        lluvia.gain.setValueAtTime(lluvia.gain.value, inicio);
        lluvia.gain.linearRampToValueAtTime(instrumento === "pad" ? NIVEL_LLUVIA_PAD : 0, inicio + FUNDIDO_LLUVIA);
      }
      if (paso.bajo !== null) {
        tono(entorno, { forma: "sine", inicio, duracion: base * 3.4, frecuencias: [[0, frecuenciaDeNota(paso.bajo)]], volumen: timbre.nivelBajo, destino: entorno.salida, ataque: 0.012 });
      }
      if (paso.acorde !== null) {
        const sonando = paso.acorde.pasos * base;
        for (const nota of paso.acorde.notas) {
          for (const voz of timbre.voces) {
            tono(entorno, {
              forma: voz.forma,
              inicio,
              duracion: timbre.sostenido ? sonando + timbre.cola : sonando * 1.2 + timbre.cola,
              frecuencias: [[0, frecuenciaDeNota(nota)]],
              volumen: voz.volumen,
              destino: destinos[instrumento],
              ataque: timbre.ataque,
              mantener: timbre.sostenido ? Math.max(0, sonando - timbre.ataque) : 0,
              desafinacion: voz.desafinacion,
            });
          }
        }
      }
      if (paso.melodia !== null) {
        tono(entorno, {
          forma: timbre.melodia.forma,
          inicio,
          duracion: paso.melodia.pasos * base * 1.5 + 0.5,
          frecuencias: [[0, frecuenciaDeNota(paso.melodia.nota)]],
          volumen: timbre.melodia.volumen,
          destino: destinos[instrumento],
          ataque: instrumento === "pad" ? 0.08 : 0.01,
        });
      }
      for (const tipo of paso.golpes) golpe(entorno, tipo, inicio, entorno.salida, tipo === "hat" ? 0.5 : 0.38);
    },
  };
}
