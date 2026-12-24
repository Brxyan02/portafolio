import { useState } from "react";

const capas = [
  { clave: "erp", titulo: "ERP", filas: [72, 54, 64, 48] },
  { clave: "app", titulo: "App móvil", filas: [60, 80, 40, 66] },
  { clave: "llamadas", titulo: "Call logger", filas: [46, 70, 58, 74] },
] as const;

export function CapasPhinix({ reducido }: { reducido: boolean }) {
  const [separadas, setSeparadas] = useState(!reducido);
  return (
    <div className="capas" data-separadas={separadas} data-plano={reducido}>
      <div className="capas-pila" aria-hidden="true">
        {capas.map((capa, posicion) => (
          <div key={capa.clave} className="capa" data-k={posicion}>
            <span className="capa-titulo">{capa.titulo}</span>
            {capa.filas.map((ancho) => (
              <span key={ancho} className="capa-fila" style={{ width: `${String(ancho)}%` }} />
            ))}
          </div>
        ))}
        <span className="capa-conector capa-conector-a" />
        <span className="capa-conector capa-conector-b" />
      </div>
      <button
        type="button"
        className="capas-alternar"
        aria-pressed={separadas}
        onClick={() => {
          setSeparadas((valor) => !valor);
        }}
      >
        {separadas ? "Unir capas" : "Separar capas"}
      </button>
    </div>
  );
}

const lineasCodigo = ["$ pnpm check", "ok  typecheck", "ok  lint", "ok  tests", "ok  build", "ok  presupuesto"] as const;
const capasDeCodigo = [
  { clave: "spec", lineas: ["docs/spec/", "criterios de aceptación"] },
  { clave: "reglas", lineas: ["lint estricto", "hooks de Git", "CI"] },
  { clave: "pruebas", lineas: ["unitarias", "e2e escritorio", "e2e celular"] },
] as const;

export function TerminalEnCapas() {
  return (
    <div className="terminal3d" aria-hidden="true">
      <div className="terminal3d-plano">
        <div className="terminal3d-barra">
          <span />
          <span />
          <span />
        </div>
        {lineasCodigo.map((linea) => (
          <p key={linea} className="terminal3d-linea">
            {linea}
          </p>
        ))}
      </div>
      {capasDeCodigo.map((capa, posicion) => (
        <div key={capa.clave} className="terminal3d-capa" data-k={posicion}>
          {capa.lineas.map((linea) => (
            <p key={linea}>{linea}</p>
          ))}
        </div>
      ))}
    </div>
  );
}
