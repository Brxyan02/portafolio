import { crearPartitura, duracionDePaso, frecuenciaDeNota } from "./secuenciador.ts";
import type { NombrePista } from "./catalogo.ts";
import { crearPartituraDe, duracionBase, duracionDelPaso } from "./partituras.ts";
import type { Acorde } from "./partituras.ts";
import { crearEntorno, filtroFijo, golpe, iniciarReloj, oscilacionLenta, registrar, ruidoContinuo, tono } from "./voces.ts";
import type { Entorno, Forma } from "./voces.ts";

interface Voz {
  forma: Forma;
  desafinacion: number;
  volumen: number;
}

function sostener(entorno: Entorno, acorde: Acorde, inicio: number, duracionPaso: number, ataque: number, liberacion: number, voces: readonly Voz[], destino: AudioNode) {
  const sonando = acorde.pasos * duracionPaso;
  for (const nota of acorde.notas) {
    for (const voz of voces) {
      tono(entorno, {
        forma: voz.forma,
        inicio,
        duracion: sonando + liberacion,
        frecuencias: [[0, frecuenciaDeNota(nota)]],
        volumen: voz.volumen,
        destino,
        ataque,
        mantener: Math.max(0, sonando - ataque),
        desafinacion: voz.desafinacion,
      });
    }
  }
}

function videojuego(entorno: Entorno) {
  const partitura = crearPartitura();
  const paso = duracionDePaso();
  const filtroArpegio = filtroFijo(entorno, "lowpass", 1800, entorno.salida);
  const filtroMelodia = filtroFijo(entorno, "lowpass", 2600, entorno.salida);
  iniciarReloj(
    entorno,
    () => paso,
    (indice, inicio) => {
      const datos = partitura.at(indice % partitura.length);
      if (datos === undefined) return;
      if (datos.bajo !== null) {
        tono(entorno, { forma: "triangle", inicio, duracion: paso * 3.2, frecuencias: [[0, frecuenciaDeNota(datos.bajo)]], volumen: 0.5, destino: entorno.salida });
      }
      if (datos.arpegio !== null) {
        tono(entorno, { forma: "square", inicio, duracion: paso * 1.8, frecuencias: [[0, frecuenciaDeNota(datos.arpegio)]], volumen: 0.11, destino: filtroArpegio });
      }
      if (datos.melodia !== null) {
        tono(entorno, { forma: "square", inicio, duracion: paso * 3.4, frecuencias: [[0, frecuenciaDeNota(datos.melodia)]], volumen: 0.16, destino: filtroMelodia, ataque: 0.012 });
      }
    },
  );
}

function ambiental(entorno: Entorno) {
  const partitura = crearPartituraDe("ambiental");
  const paso = duracionBase(partitura);
  const filtro = filtroFijo(entorno, "lowpass", 900, entorno.salida, 0.5);
  oscilacionLenta(entorno, 0.07, 320, filtro.frequency);
  const voces: readonly Voz[] = [
    { forma: "triangle", desafinacion: -6, volumen: 0.045 },
    { forma: "sine", desafinacion: 6, volumen: 0.05 },
  ];
  iniciarReloj(
    entorno,
    () => paso,
    (indice, inicio) => {
      const acorde = partitura.pasos.at(indice % partitura.pasos.length)?.acorde;
      if (acorde !== null && acorde !== undefined) sostener(entorno, acorde, inicio, paso, 3, 3, voces, filtro);
    },
  );
}

function synthwave(entorno: Entorno) {
  const partitura = crearPartituraDe("synthwave");
  const paso = duracionBase(partitura);
  const contexto = entorno.contexto;
  const filtroBajo = filtroFijo(entorno, "lowpass", 520, entorno.salida);
  const filtroPad = filtroFijo(entorno, "lowpass", 800, entorno.salida);
  const filtroArpegio = filtroFijo(entorno, "lowpass", 1800, entorno.salida, 2);
  const eco = registrar(entorno, contexto.createDelay(1));
  const retroalimentacion = registrar(entorno, contexto.createGain());
  const humedo = registrar(entorno, contexto.createGain());
  eco.delayTime.value = paso * 3;
  retroalimentacion.gain.value = 0.35;
  humedo.gain.value = 0.4;
  filtroArpegio.connect(eco);
  eco.connect(retroalimentacion);
  retroalimentacion.connect(eco);
  eco.connect(humedo);
  humedo.connect(entorno.salida);
  const voces: readonly Voz[] = [
    { forma: "sawtooth", desafinacion: -8, volumen: 0.035 },
    { forma: "sawtooth", desafinacion: 8, volumen: 0.035 },
  ];
  iniciarReloj(
    entorno,
    () => paso,
    (indice, inicio) => {
      const datos = partitura.pasos.at(indice % partitura.pasos.length);
      if (datos === undefined) return;
      if (datos.bajo !== null) {
        tono(entorno, { forma: "sawtooth", inicio, duracion: paso * 1.9, frecuencias: [[0, frecuenciaDeNota(datos.bajo)]], volumen: 0.35, destino: filtroBajo, ataque: 0.004 });
      }
      if (datos.arpegio !== null) {
        tono(entorno, { forma: "sawtooth", inicio, duracion: paso * 0.95, frecuencias: [[0, frecuenciaDeNota(datos.arpegio)]], volumen: 0.07, destino: filtroArpegio, ataque: 0.004 });
      }
      if (datos.acorde !== null) sostener(entorno, datos.acorde, inicio, paso, 0.6, 0.8, voces, filtroPad);
      for (const tipo of datos.golpes) golpe(entorno, tipo, inicio, entorno.salida, tipo === "kick" ? 0.5 : 0.6);
    },
  );
}

function lofi(entorno: Entorno) {
  const partitura = crearPartituraDe("lofi");
  const base = duracionBase(partitura);
  const contexto = entorno.contexto;
  const filtroRhodes = filtroFijo(entorno, "lowpass", 2200, entorno.salida);
  const tremolo = registrar(entorno, contexto.createGain());
  tremolo.gain.value = 0.8;
  tremolo.connect(filtroRhodes);
  oscilacionLenta(entorno, 4.2, 0.18, tremolo.gain);
  const vinilo = filtroFijo(entorno, "lowpass", 6000, entorno.salida);
  const vinilo2 = registrar(entorno, contexto.createGain());
  vinilo2.gain.value = 0.006;
  vinilo2.connect(vinilo);
  const filtroVinilo = filtroFijo(entorno, "highpass", 1500, vinilo2);
  ruidoContinuo(entorno, filtroVinilo);
  const voces: readonly Voz[] = [
    { forma: "triangle", desafinacion: -5, volumen: 0.15 },
    { forma: "sine", desafinacion: 5, volumen: 0.12 },
  ];
  iniciarReloj(
    entorno,
    (indice) => duracionDelPaso(partitura, indice),
    (indice, inicio) => {
      const datos = partitura.pasos.at(indice % partitura.pasos.length);
      if (datos === undefined) return;
      if (datos.bajo !== null) {
        tono(entorno, { forma: "sine", inicio, duracion: base * 3.4, frecuencias: [[0, frecuenciaDeNota(datos.bajo)]], volumen: 0.5, destino: entorno.salida, ataque: 0.012 });
      }
      if (datos.acorde !== null) {
        const decaimiento = datos.acorde.pasos * base * 1.2 + 0.4;
        for (const nota of datos.acorde.notas) {
          for (const voz of voces) {
            tono(entorno, {
              forma: voz.forma,
              inicio,
              duracion: decaimiento,
              frecuencias: [[0, frecuenciaDeNota(nota)]],
              volumen: voz.volumen,
              destino: tremolo,
              ataque: 0.012,
              desafinacion: voz.desafinacion,
            });
          }
        }
      }
      for (const tipo of datos.golpes) golpe(entorno, tipo, inicio, entorno.salida, tipo === "hat" ? 0.5 : 0.38);
    },
  );
}

function minimal(entorno: Entorno) {
  const partitura = crearPartituraDe("minimal");
  const paso = duracionBase(partitura);
  const filtroBajo = filtroFijo(entorno, "lowpass", 650, entorno.salida, 3);
  oscilacionLenta(entorno, 0.09, 450, filtroBajo.frequency);
  const filtroPad = filtroFijo(entorno, "lowpass", 1200, entorno.salida);
  const voces: readonly Voz[] = [
    { forma: "sine", desafinacion: 0, volumen: 0.1 },
    { forma: "triangle", desafinacion: 4, volumen: 0.06 },
  ];
  iniciarReloj(
    entorno,
    () => paso,
    (indice, inicio) => {
      const datos = partitura.pasos.at(indice % partitura.pasos.length);
      if (datos === undefined) return;
      if (datos.bajo !== null) {
        tono(entorno, { forma: "sawtooth", inicio, duracion: paso * 1.8, frecuencias: [[0, frecuenciaDeNota(datos.bajo)]], volumen: 0.38, destino: filtroBajo, ataque: 0.003 });
      }
      if (datos.acorde !== null) sostener(entorno, datos.acorde, inicio, paso, 4, 4, voces, filtroPad);
      for (const tipo of datos.golpes) golpe(entorno, tipo, inicio, entorno.salida, 0.8, indice);
    },
  );
}

const constructores: ReadonlyMap<NombrePista, (entorno: Entorno) => void> = new Map<NombrePista, (entorno: Entorno) => void>([
  ["videojuego", videojuego],
  ["ambiental", ambiental],
  ["synthwave", synthwave],
  ["lofi", lofi],
  ["minimal", minimal],
]);

export function crearPista(nombre: NombrePista, contexto: AudioContext, destino: AudioNode): Entorno {
  const entorno = crearEntorno(contexto, destino);
  constructores.get(nombre)?.(entorno);
  return entorno;
}
