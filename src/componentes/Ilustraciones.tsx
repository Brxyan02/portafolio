import type { ReactElement } from "react";
import type { IdIlustracion } from "../datos/contenido.ts";
import "./ilustraciones.css";

const barrasInventario = [
  { x: 214, alto: 44 },
  { x: 236, alto: 76 },
  { x: 258, alto: 58 },
  { x: 280, alto: 96 },
] as const;

function IlustracionBaratazo() {
  return (
    <>
      <defs>
        <clipPath id="il-recorte-ticket">
          <rect x="52" y="58" width="132" height="110" />
        </clipPath>
      </defs>
      <rect x="48" y="30" width="140" height="28" rx="8" className="il-trazo" />
      <rect x="66" y="52" width="104" height="4" rx="2" className="il-relleno" />
      <g clipPath="url(#il-recorte-ticket)">
        <g className="il-ticket">
          <path d="M70 58 H166 V150 L158 144 L150 150 L142 144 L134 150 L126 144 L118 150 L110 144 L102 150 L94 144 L86 150 L78 144 L70 150 Z" className="il-papel" />
          <rect x="80" y="70" width="52" height="5" rx="2" className="il-relleno" />
          <rect x="80" y="84" width="76" height="4" rx="2" className="il-tenue il-item" style={{ animationDelay: "1.6s" }} />
          <rect x="80" y="95" width="64" height="4" rx="2" className="il-tenue il-item" style={{ animationDelay: "2.1s" }} />
          <rect x="80" y="106" width="70" height="4" rx="2" className="il-tenue il-item" style={{ animationDelay: "2.6s" }} />
          <rect x="80" y="122" width="34" height="6" rx="2" className="il-relleno" />
          <rect x="124" y="122" width="32" height="6" rx="2" className="il-relleno il-total" style={{ animationDelay: "3.1s" }} />
        </g>
      </g>
      <line x1="204" y1="150" x2="302" y2="150" className="il-trazo" />
      {barrasInventario.map((barra, indice) => (
        <rect key={barra.x} x={barra.x} y={150 - barra.alto} width="14" height={barra.alto} rx="3" className="il-barra" style={{ animationDelay: `${String(indice * 0.35)}s` }} />
      ))}
      <rect x="204" y="38" width="46" height="5" rx="2" className="il-tenue" />
    </>
  );
}

const ondas = [0, 1, 2] as const;
const lineasDocumento = [
  { y: 56, ancho: 68 },
  { y: 68, ancho: 60 },
  { y: 80, ancho: 68 },
  { y: 92, ancho: 54 },
  { y: 104, ancho: 64 },
  { y: 116, ancho: 58 },
] as const;
const ecualizador = [26, 52, 38, 70, 46, 60, 34, 48] as const;

function IlustracionLector() {
  return (
    <>
      <rect x="30" y="26" width="92" height="128" rx="8" className="il-trazo" />
      <rect x="42" y="38" width="44" height="4" rx="2" className="il-tenue il-tachado" />
      {lineasDocumento.map((linea, indice) => (
        <rect key={linea.y} x="42" y={linea.y} width={linea.ancho} height="4" rx="2" className="il-relleno il-escrito" style={{ animationDelay: `${String(indice * 0.45)}s` }} />
      ))}
      <rect x="92" y="138" width="18" height="4" rx="2" className="il-tenue il-tachado" />
      {ondas.map((onda) => (
        <path key={onda} d={`M${String(138 + onda * 14)} ${String(90 - 16 - onda * 10)} a${String(20 + onda * 10)} ${String(20 + onda * 10)} 0 0 1 0 ${String(32 + onda * 20)}`} className="il-onda" style={{ animationDelay: `${String(onda * 0.3)}s` }} />
      ))}
      {ecualizador.map((alto, indice) => (
        <rect key={indice} x={196 + indice * 14} y={90 - alto / 2} width="8" height={alto} rx="4" className="il-ecualizador" style={{ animationDelay: `${String(indice * 0.18)}s` }} />
      ))}
    </>
  );
}

function IlustracionAndessur() {
  return (
    <>
      <rect x="28" y="18" width="264" height="144" rx="10" className="il-trazo" />
      <line x1="28" y1="40" x2="292" y2="40" className="il-trazo" />
      <circle cx="44" cy="29" r="3.5" className="il-relleno" />
      <circle cx="56" cy="29" r="3.5" className="il-tenue" />
      <circle cx="68" cy="29" r="3.5" className="il-tenue" />
      <rect x="42" y="50" width="236" height="12" rx="4" className="il-bloque il-tenue" style={{ animationDelay: "0s" }} />
      <rect x="42" y="70" width="236" height="36" rx="6" className="il-bloque il-relleno-suave" style={{ animationDelay: "0.25s" }} />
      <rect x="42" y="114" width="72" height="36" rx="6" className="il-bloque il-tenue" style={{ animationDelay: "0.5s" }} />
      <rect x="124" y="114" width="72" height="36" rx="6" className="il-bloque il-seleccion" style={{ animationDelay: "0.75s" }} />
      <rect x="206" y="114" width="72" height="36" rx="6" className="il-bloque il-tenue" style={{ animationDelay: "1s" }} />
      <rect x="54" y="80" width="90" height="6" rx="3" className="il-relleno il-bloque" style={{ animationDelay: "0.4s" }} />
      <rect x="54" y="92" width="62" height="4" rx="2" className="il-tenue il-bloque" style={{ animationDelay: "0.5s" }} />
    </>
  );
}

const nodosFlujo = [
  { x: 24, y: 76, ancho: 62, etiqueta: "Contrato", demora: 0 },
  { x: 118, y: 76, ancho: 62, etiqueta: "ERP", demora: 0.5 },
  { x: 236, y: 28, ancho: 68, etiqueta: "Inventario", demora: 1 },
  { x: 236, y: 76, ancho: 68, etiqueta: "Personal", demora: 1.2 },
  { x: 236, y: 124, ancho: 68, etiqueta: "Informe", demora: 1.4 },
] as const;

function IlustracionPhinix() {
  return (
    <>
      <rect x="86" y="90" width="32" height="2" className="il-linea il-linea-x" style={{ animationDelay: "0.25s" }} />
      <rect x="180" y="90" width="28" height="2" className="il-linea il-linea-x" style={{ animationDelay: "0.75s" }} />
      <rect x="207" y="42" width="2" height="96" className="il-linea il-linea-y" style={{ animationDelay: "0.85s" }} />
      <rect x="208" y="42" width="28" height="2" className="il-linea il-linea-x" style={{ animationDelay: "1.1s" }} />
      <rect x="208" y="90" width="28" height="2" className="il-linea il-linea-x" style={{ animationDelay: "1.2s" }} />
      <rect x="208" y="138" width="28" height="2" className="il-linea il-linea-x" style={{ animationDelay: "1.3s" }} />
      <rect x="86" y="89" width="5" height="4" rx="2" className="il-paquete il-paquete-corto" style={{ animationDelay: "0.4s" }} />
      <rect x="180" y="89" width="5" height="4" rx="2" className="il-paquete il-paquete-corto" style={{ animationDelay: "1.1s" }} />
      <rect x="208" y="89" width="5" height="4" rx="2" className="il-paquete il-paquete-corto" style={{ animationDelay: "1.7s" }} />
      {nodosFlujo.map((nodo) => (
        <g key={nodo.etiqueta} className="il-nodo" style={{ animationDelay: `${String(nodo.demora)}s` }}>
          <rect x={nodo.x} y={nodo.y} width={nodo.ancho} height="28" rx="7" className="il-caja" />
          <text x={nodo.x + nodo.ancho / 2} y={nodo.y + 18} textAnchor="middle" className="il-texto">
            {nodo.etiqueta}
          </text>
        </g>
      ))}
    </>
  );
}

const lineasTerminal = ["ok  typecheck", "ok  lint", "ok  tests", "ok  build", "ok  presupuesto"] as const;

function IlustracionPortafolio() {
  return (
    <>
      <rect x="34" y="18" width="252" height="144" rx="10" className="il-trazo" />
      <line x1="34" y1="40" x2="286" y2="40" className="il-trazo" />
      <circle cx="50" cy="29" r="3.5" className="il-relleno" />
      <circle cx="62" cy="29" r="3.5" className="il-tenue" />
      <circle cx="74" cy="29" r="3.5" className="il-tenue" />
      <text x="50" y="62" className="il-texto il-texto-comando">
        $ pnpm check
      </text>
      {lineasTerminal.map((linea, indice) => (
        <text key={linea} x="50" y={80 + indice * 15} className="il-texto il-linea-terminal" style={{ animationDelay: `${String(0.5 + indice * 0.45)}s` }}>
          {linea}
        </text>
      ))}
      <rect x="50" y="154" width="7" height="3" className="il-cursor" />
    </>
  );
}

const dibujos: Readonly<Record<IdIlustracion, () => ReactElement>> = {
  baratazo: IlustracionBaratazo,
  lector: IlustracionLector,
  andessur: IlustracionAndessur,
  phinix: IlustracionPhinix,
  portafolio: IlustracionPortafolio,
};

export function Ilustracion({ id }: { id: IdIlustracion }) {
  const Dibujo = dibujos[id];
  return (
    <svg className={`ilustracion-svg il-${id}`} viewBox="0 0 320 180" aria-hidden="true" focusable="false">
      <Dibujo />
    </svg>
  );
}
