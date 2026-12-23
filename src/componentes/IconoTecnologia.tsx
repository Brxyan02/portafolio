import { useSyncExternalStore } from "react";
import { Icono } from "./Icono.tsx";
import { colorLegible, logosDe, varianteInicial } from "./catalogoIconos.ts";
import type { Logo, VarianteIconos } from "./catalogoIconos.ts";

type Marcas = typeof import("./marcasTecnologias.ts").marcas;

let cargadas: Marcas | null = null;
let promesa: Promise<void> | null = null;
const oyentes = new Set<() => void>();

function cargar() {
  promesa ??= import("./marcasTecnologias.ts").then((modulo) => {
    cargadas = modulo.marcas;
    oyentes.forEach((oyente) => {
      oyente();
    });
  });
}

function suscribir(oyente: () => void) {
  oyentes.add(oyente);
  cargar();
  return () => {
    oyentes.delete(oyente);
  };
}

const instantanea = () => cargadas;

const variante: VarianteIconos = typeof window === "undefined" ? "mono" : varianteInicial(window.location.search);

function LogoUnico({ logo, marcas }: { logo: Logo; marcas: Marcas | null }) {
  if (logo.tipo === "generico") return <Icono nombre={logo.icono} tamano={22} clase="logo-capa logo-base" />;
  const marca = marcas?.[logo.clave];
  if (marca === undefined) return <Icono nombre="codigo" tamano={22} clase="logo-capa logo-base" />;
  const vista = "vista" in marca ? marca.vista : "0 0 24 24";
  const color = colorLegible(marca.color);
  const capaMarca = (
    <svg className="logo-capa logo-marca" viewBox={vista} width={22} height={22} aria-hidden="true" focusable="false" fill={color}>
      <path d={marca.ruta} />
    </svg>
  );
  if (variante === "color") return capaMarca;
  return (
    <>
      <svg className="logo-capa logo-base" viewBox={vista} width={22} height={22} aria-hidden="true" focusable="false" fill="currentColor">
        <path d={marca.ruta} />
      </svg>
      {capaMarca}
    </>
  );
}

export function IconoTecnologia({ nombre }: { nombre: string }) {
  const marcas = useSyncExternalStore(suscribir, instantanea, () => null);
  return (
    <>
      {logosDe(nombre).map((logo, indice) => (
        <span key={indice} className={`logo logo-${variante}`} aria-hidden="true">
          <LogoUnico logo={logo} marcas={marcas} />
        </span>
      ))}
    </>
  );
}

export function FichaTecnologia({ nombre, acento = false, ancha = false }: { nombre: string; acento?: boolean; ancha?: boolean }) {
  const clases = ["ficha", "ficha-logo", acento ? "ficha-acento" : "", ancha ? "ficha-ancha" : ""].filter(Boolean).join(" ");
  return (
    <li className={clases}>
      <IconoTecnologia nombre={nombre} />
      <span>{nombre}</span>
    </li>
  );
}

export function LogoDestacado({ nombre }: { nombre: string }) {
  return (
    <li className="destacada ficha-logo">
      <span className="logos">
        <IconoTecnologia nombre={nombre} />
      </span>
      <span>{nombre}</span>
    </li>
  );
}
