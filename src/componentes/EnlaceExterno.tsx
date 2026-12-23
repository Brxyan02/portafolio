import type { ReactNode } from "react";
import { Icono, iconoDeMarca } from "./Icono.tsx";

interface Propiedades {
  url: string;
  clase?: string;
  marca?: string;
  sinFlecha?: boolean;
  children: ReactNode;
}

export function EnlaceExterno({ url, clase, marca, sinFlecha = false, children }: Propiedades) {
  const icono = marca === undefined ? undefined : iconoDeMarca(marca);
  return (
    <a className={clase} href={url} target="_blank" rel="noopener noreferrer">
      {icono === undefined ? null : <Icono nombre={icono} tamano={20} />}
      {children}
      {sinFlecha ? null : <Icono nombre="flecha" tamano={16} clase="icono-flecha" />}
      <span className="solo-lectores"> (se abre en una pestaña nueva)</span>
    </a>
  );
}
