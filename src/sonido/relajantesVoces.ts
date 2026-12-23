import { respuestaDeImpulso } from "./bloquesVoces.ts";
import type { PistaRelajante, RelajanteReproducido } from "./relajantes.ts";
import { frecuenciaDeNota } from "./secuenciador.ts";
import { filtroFijo, oscilacionLenta, rafaga, registrar, tono } from "./voces.ts";
import type { Entorno } from "./voces.ts";

export interface CadenaRelajante {
  tocar: (reproducido: RelajanteReproducido, inicio: number) => void;
}

interface Base {
  entorno: Entorno;
  seco: BiquadFilterNode;
}

function crearBase(entorno: Entorno, envioReverb: number): Base {
  const contexto = entorno.contexto;
  const seco = filtroFijo(entorno, "lowpass", 3600, entorno.salida);
  const envio = registrar(entorno, contexto.createGain());
  envio.gain.value = envioReverb;
  seco.connect(envio);
  const reverberacion = registrar(entorno, contexto.createConvolver());
  reverberacion.buffer = respuestaDeImpulso(contexto);
  const humedo = registrar(entorno, contexto.createGain());
  humedo.gain.value = 0.7;
  envio.connect(reverberacion);
  reverberacion.connect(humedo);
  humedo.connect(entorno.salida);
  return { entorno, seco };
}

function cadenaNoche(entorno: Entorno): CadenaRelajante {
  const { seco } = crearBase(entorno, 0.55);
  const filtroPad = filtroFijo(entorno, "lowpass", 420, entorno.salida);
  const filtroEstrellas = filtroFijo(entorno, "lowpass", 6500, seco);
  return {
    tocar: ({ paso, seccion }, inicio) => {
      const base = 60 / seccion.pulsosPorMinuto / 2;
      if (paso.acorde !== null) {
        const sonando = paso.acorde.pasos * base;
        for (const nota of paso.acorde.notas) {
          const f = frecuenciaDeNota(nota);
          tono(entorno, { forma: "sine", inicio, duracion: sonando + 4, frecuencias: [[0, f]], volumen: 0.073, destino: filtroPad, ataque: 3.5, mantener: Math.max(0, sonando - 3.5), desafinacion: -4 });
          tono(entorno, { forma: "triangle", inicio, duracion: sonando + 4, frecuencias: [[0, f]], volumen: 0.04, destino: filtroPad, ataque: 3.5, mantener: Math.max(0, sonando - 3.5), desafinacion: 5 });
        }
      }
      if (paso.melodia !== null) {
        const f = frecuenciaDeNota(paso.melodia.nota);
        tono(entorno, { forma: "sine", inicio, duracion: 2.6, frecuencias: [[0, f]], volumen: 0.2, destino: seco, ataque: 0.002 });
        tono(entorno, { forma: "sine", inicio, duracion: 0.9, frecuencias: [[0, f * 3]], volumen: 0.05, destino: seco, ataque: 0.002 });
      }
      for (const nota of paso.campanillas) {
        const f = frecuenciaDeNota(nota);
        tono(entorno, { forma: "sine", inicio, duracion: 3.4, frecuencias: [[0, f]], volumen: 0.07, destino: filtroEstrellas, ataque: 0.003 });
        tono(entorno, { forma: "sine", inicio, duracion: 1.2, frecuencias: [[0, f * 4]], volumen: 0.012, destino: filtroEstrellas, ataque: 0.002 });
      }
    },
  };
}

function cadenaBosque(entorno: Entorno): CadenaRelajante {
  const { seco } = crearBase(entorno, 0.4);
  const filtroPad = filtroFijo(entorno, "lowpass", 950, seco);
  const filtroGuitarra = filtroFijo(entorno, "lowpass", 1700, seco);
  return {
    tocar: ({ paso, seccion }, inicio) => {
      const base = 60 / seccion.pulsosPorMinuto / 2;
      if (paso.acorde !== null) {
        const sonando = paso.acorde.pasos * base;
        for (const nota of paso.acorde.notas.slice(1)) {
          const f = frecuenciaDeNota(nota);
          tono(entorno, { forma: "triangle", inicio, duracion: sonando + 3, frecuencias: [[0, f]], volumen: 0.05, destino: filtroPad, ataque: 2.5, mantener: Math.max(0, sonando - 2.5), desafinacion: -5 });
          tono(entorno, { forma: "sine", inicio, duracion: sonando + 3, frecuencias: [[0, f]], volumen: 0.05, destino: filtroPad, ataque: 2.5, mantener: Math.max(0, sonando - 2.5), desafinacion: 5 });
        }
      }
      if (paso.arpegio !== null) {
        const f = frecuenciaDeNota(paso.arpegio);
        tono(entorno, { forma: "triangle", inicio, duracion: 2.2, frecuencias: [[0, f]], volumen: 0.2, destino: filtroGuitarra, ataque: 0.003 });
        tono(entorno, { forma: "sawtooth", inicio, duracion: 0.5, frecuencias: [[0, f]], volumen: 0.035, destino: filtroGuitarra, ataque: 0.002 });
      }
      if (paso.melodia !== null) {
        const f = frecuenciaDeNota(paso.melodia.nota);
        const sonando = paso.melodia.pasos * base;
        const vibrato: readonly (readonly [number, number])[] = [[0, f], [0.3, f], [0.55, f * 1.004], [0.8, f * 0.997], [1.05, f * 1.004], [1.3, f]];
        tono(entorno, { forma: "sine", inicio, duracion: sonando + 0.7, frecuencias: vibrato, volumen: 0.16, destino: seco, ataque: 0.16, mantener: Math.max(0, sonando * 0.6) });
        tono(entorno, { forma: "triangle", inicio, duracion: sonando + 0.7, frecuencias: [[0, f]], volumen: 0.03, destino: seco, ataque: 0.16, mantener: Math.max(0, sonando * 0.6) });
        rafaga(entorno, { inicio, duracion: 0.22, volumen: 0.012, tipoFiltro: "bandpass", frecuencia: f * 2, destino: seco });
      }
    },
  };
}

function cadenaOceano(entorno: Entorno): CadenaRelajante {
  const { seco } = crearBase(entorno, 0.5);
  const contexto = entorno.contexto;
  const oleaje = registrar(entorno, contexto.createGain());
  oleaje.gain.value = 0.75;
  oleaje.connect(seco);
  oscilacionLenta(entorno, 0.07, 0.3, oleaje.gain);
  const filtroPad = filtroFijo(entorno, "lowpass", 1000, oleaje);
  oscilacionLenta(entorno, 0.045, 700, filtroPad.frequency);
  return {
    tocar: ({ paso, seccion }, inicio) => {
      const base = 60 / seccion.pulsosPorMinuto / 2;
      if (paso.acorde !== null) {
        const sonando = paso.acorde.pasos * base;
        for (const nota of paso.acorde.notas) {
          const f = frecuenciaDeNota(nota);
          const comun = { duracion: sonando + 5, frecuencias: [[0, f]] as const, destino: filtroPad, ataque: 5, mantener: Math.max(0, sonando - 5) };
          tono(entorno, { ...comun, forma: "sine", inicio, volumen: 0.082, desafinacion: -5 });
          tono(entorno, { ...comun, forma: "triangle", inicio, volumen: 0.047, desafinacion: 5 });
          tono(entorno, { ...comun, forma: "sawtooth", inicio, volumen: 0.01 });
        }
      }
      if (paso.melodia !== null) {
        const f = frecuenciaDeNota(paso.melodia.nota);
        const cola = paso.melodia.pasos * base * 0.9 + 3;
        tono(entorno, { forma: "triangle", inicio, duracion: cola, frecuencias: [[0, f]], volumen: 0.12, destino: seco, ataque: 0.006, desafinacion: -2 });
        tono(entorno, { forma: "sine", inicio, duracion: cola, frecuencias: [[0, f]], volumen: 0.16, destino: seco, ataque: 0.006 });
      }
    },
  };
}

export function crearCadenaRelajante(nombre: PistaRelajante, entorno: Entorno): CadenaRelajante {
  switch (nombre) {
    case "noche":
      return cadenaNoche(entorno);
    case "bosque":
      return cadenaBosque(entorno);
    case "oceano":
      return cadenaOceano(entorno);
  }
}
