import type { BloqueReproducido } from "./bloques.ts";
import { crearGenerador } from "./lofi.ts";
import { frecuenciaDeNota } from "./secuenciador.ts";
import { filtroFijo, registrar, tono } from "./voces.ts";
import type { Entorno } from "./voces.ts";

const SEGUNDOS_DE_REVERBERACION = 3.6;
const SEMILLA_REVERBERACION = 4417;
const DESFASE_ARPEGIO = 0.07;

export function respuestaDeImpulso(contexto: BaseAudioContext): AudioBuffer {
  const muestras = Math.floor(contexto.sampleRate * SEGUNDOS_DE_REVERBERACION);
  const buffer = contexto.createBuffer(2, muestras, contexto.sampleRate);
  for (let canal = 0; canal < 2; canal += 1) {
    const generador = crearGenerador(SEMILLA_REVERBERACION + canal);
    const datos = new Float32Array(muestras);
    for (let i = 0; i < muestras; i += 1) datos[i] = (generador() * 2 - 1) * (1 - i / muestras) ** 3.2;
    buffer.copyToChannel(datos, canal);
  }
  return buffer;
}

export interface CadenaBloques {
  tocar: (reproducido: BloqueReproducido, inicio: number) => void;
}

export function crearCadenaBloques(entorno: Entorno): CadenaBloques {
  const contexto = entorno.contexto;
  const seco = filtroFijo(entorno, "lowpass", 3400, entorno.salida);
  const envio = registrar(entorno, contexto.createGain());
  envio.gain.value = 0.45;
  seco.connect(envio);
  const reverberacion = registrar(entorno, contexto.createConvolver());
  reverberacion.buffer = respuestaDeImpulso(contexto);
  const humedo = registrar(entorno, contexto.createGain());
  humedo.gain.value = 0.7;
  envio.connect(reverberacion);
  reverberacion.connect(humedo);
  humedo.connect(entorno.salida);
  const filtroPad = filtroFijo(entorno, "lowpass", 700, entorno.salida);
  const filtroCampanilla = filtroFijo(entorno, "lowpass", 5200, seco);

  return {
    tocar: ({ paso, seccion }, inicio) => {
      const base = 60 / seccion.pulsosPorMinuto / 2;
      if (paso.acorde !== null) {
        const sonando = paso.acorde.pasos * base;
        paso.acorde.notas.forEach((nota, indice) => {
          const entrada = inicio + indice * DESFASE_ARPEGIO;
          const grave = indice === 0;
          tono(entorno, { forma: "triangle", inicio: entrada, duracion: sonando * 0.9 + 3, frecuencias: [[0, frecuenciaDeNota(nota)]], volumen: grave ? 0.2 : 0.11, destino: seco, ataque: 0.008, desafinacion: -3 });
          tono(entorno, { forma: "sine", inicio: entrada, duracion: sonando * 0.9 + 3, frecuencias: [[0, frecuenciaDeNota(nota)]], volumen: grave ? 0.2 : 0.11, destino: seco, ataque: 0.008 });
        });
        for (const nota of paso.acorde.notas.slice(1)) {
          tono(entorno, { forma: "sine", inicio, duracion: sonando + 3.5, frecuencias: [[0, frecuenciaDeNota(nota)]], volumen: 0.03, destino: filtroPad, ataque: 3, mantener: Math.max(0, sonando - 3), desafinacion: 5 });
        }
      }
      if (paso.melodia !== null) {
        const f = frecuenciaDeNota(paso.melodia.nota);
        const cola = paso.melodia.pasos * base * 0.9 + 3;
        tono(entorno, { forma: "triangle", inicio, duracion: cola, frecuencias: [[0, f]], volumen: 0.2, destino: seco, ataque: 0.006, desafinacion: -2 });
        tono(entorno, { forma: "sine", inicio, duracion: cola, frecuencias: [[0, f]], volumen: 0.24, destino: seco, ataque: 0.006 });
        tono(entorno, { forma: "sine", inicio, duracion: cola * 0.4, frecuencias: [[0, f * 2]], volumen: 0.04, destino: seco, ataque: 0.004 });
      }
      if (paso.campanilla !== null) {
        const f = frecuenciaDeNota(paso.campanilla);
        for (const [multiplo, volumen, vida] of [[1, 0.035, 3], [2, 0.016, 1.8], [3, 0.01, 1.1], [4.2, 0.006, 0.7]] as const) {
          tono(entorno, { forma: "sine", inicio, duracion: vida, frecuencias: [[0, f * multiplo]], volumen, destino: filtroCampanilla, ataque: 0.004 });
        }
      }
    },
  };
}
