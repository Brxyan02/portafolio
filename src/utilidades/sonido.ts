import { capasPorDefecto, eleccionPorDefecto, esEleccion, opcionesAmbiente } from "../sonido/catalogo.ts";
import type { CapaAmbiental, EleccionMusica } from "../sonido/catalogo.ts";
import type { Motor, NombreEfecto } from "../sonido/motor.ts";

type ModuloMotor = typeof import("../sonido/motor.ts");

const CLAVE = "portafolio:sonido";
const CLAVE_PISTA = "portafolio:pista";
const CLAVE_CAPA = "portafolio:ambiente:";
const consultaMovimiento = "(prefers-reduced-motion: reduce)";

const separacionMinima: ReadonlyMap<NombreEfecto, number> = new Map<NombreEfecto, number>(Object.entries({
  pasar: 90,
  tecla: 40,
  clic: 30,
  abrir: 150,
  cerrar: 150,
  entrar: 500,
  maullido: 300,
} satisfies Record<NombreEfecto, number>) as [NombreEfecto, number][]);

function leerGuardado(): boolean {
  try {
    return window.localStorage.getItem(CLAVE) !== "0";
  } catch {
    return true;
  }
}

function guardar(clave: string, valor: string) {
  try {
    window.localStorage.setItem(clave, valor);
  } catch {
    return;
  }
}

function leerPistaGuardada(): EleccionMusica {
  try {
    const guardada = window.localStorage.getItem(CLAVE_PISTA);
    return esEleccion(guardada) ? guardada : eleccionPorDefecto;
  } catch {
    return eleccionPorDefecto;
  }
}

function leerCapasGuardadas(): ReadonlySet<CapaAmbiental> {
  try {
    return new Set(
      opcionesAmbiente.flatMap(({ id }) => {
        const guardada = window.localStorage.getItem(CLAVE_CAPA + id);
        const activa = guardada === null ? capasPorDefecto.includes(id) : guardada === "1";
        return activa ? [id] : [];
      }),
    );
  } catch {
    return new Set(capasPorDefecto);
  }
}

function movimientoReducido(): boolean {
  return window.matchMedia(consultaMovimiento).matches;
}

let activado = leerGuardado();
let pista = leerPistaGuardada();
let capas = leerCapasGuardadas();
let decididoPorUsuario = false;
let listoParaMusica = false;
let pestanaOculta = document.hidden;
let contexto: AudioContext | null = null;
let motor: Motor | null = null;
let carga: Promise<ModuloMotor> | null = null;
const sinCapas: ReadonlySet<CapaAmbiental> = new Set();
const oyentes = new Set<() => void>();
const ultimaVez = new Map<NombreEfecto, number>();

function avisar() {
  for (const oyente of oyentes) oyente();
}

function cargarMotor(): Promise<ModuloMotor> {
  carga ??= import("../sonido/motor.ts");
  return carga;
}

function permitido(): boolean {
  return !movimientoReducido() || decididoPorUsuario;
}

function sincronizar() {
  const suena = activado && listoParaMusica && !pestanaOculta && permitido();
  motor?.musica(suena && pista !== "ninguna" ? pista : null);
  motor?.ambiente(suena ? capas : sinCapas);
}

export function precargarSonido() {
  cargarMotor().catch(() => undefined);
}

export function iniciarAudio() {
  if (!activado || !permitido() || typeof AudioContext === "undefined") return;
  if (contexto === null) {
    const nuevo = new AudioContext();
    contexto = nuevo;
    cargarMotor()
      .then((modulo) => {
        motor = modulo.crearMotor(nuevo);
        sincronizar();
      })
      .catch(() => {
        contexto = null;
      });
  }
  if (contexto.state === "suspended") contexto.resume().catch(() => undefined);
}

export function efecto(nombre: NombreEfecto) {
  if (!activado || motor === null || contexto?.state !== "running" || !permitido()) return;
  const ahora = performance.now();
  const ultima = ultimaVez.get(nombre) ?? -Infinity;
  if (ahora - ultima < (separacionMinima.get(nombre) ?? 0)) return;
  ultimaVez.set(nombre, ahora);
  motor.efecto(nombre);
}

function activarPorUsuario() {
  if (!movimientoReducido()) return;
  decididoPorUsuario = true;
  listoParaMusica = true;
}

export function fijarActivado(valor: boolean) {
  if (valor) activarPorUsuario();
  if (valor === activado) {
    if (valor) iniciarAudio();
    sincronizar();
    avisar();
    return;
  }
  activado = valor;
  guardar(CLAVE, valor ? "1" : "0");
  if (valor) iniciarAudio();
  sincronizar();
  avisar();
}

export function elegirPista(eleccion: EleccionMusica) {
  pista = eleccion;
  guardar(CLAVE_PISTA, eleccion);
  if (eleccion !== "ninguna") {
    activarPorUsuario();
    if (!activado) {
      activado = true;
      guardar(CLAVE, "1");
    }
    iniciarAudio();
  }
  sincronizar();
  avisar();
}

export function alternarCapa(capa: CapaAmbiental) {
  const siguiente = new Set(capas);
  const activar = !siguiente.has(capa);
  if (activar) siguiente.add(capa);
  else siguiente.delete(capa);
  capas = siguiente;
  guardar(CLAVE_CAPA + capa, activar ? "1" : "0");
  if (activar) {
    activarPorUsuario();
    if (!activado) {
      activado = true;
      guardar(CLAVE, "1");
    }
    iniciarAudio();
  }
  sincronizar();
  avisar();
}

export function marcarListoParaMusica(valor: boolean) {
  listoParaMusica = valor;
  sincronizar();
}

export function suscribirSonido(oyente: () => void): () => void {
  oyentes.add(oyente);
  return () => {
    oyentes.delete(oyente);
  };
}

export function leerActivado(): boolean {
  return activado;
}

export function leerSonando(): boolean {
  return activado && permitido();
}

export function leerCapas(): ReadonlySet<CapaAmbiental> {
  return capas;
}

export function leerPista(): EleccionMusica {
  return pista;
}

document.addEventListener("visibilitychange", () => {
  pestanaOculta = document.hidden;
  if (!pestanaOculta && activado && contexto?.state === "suspended") contexto.resume().catch(() => undefined);
  sincronizar();
});
