import type { ReactNode } from "react";

interface Propiedades {
  url: string;
  clase?: string;
  children: ReactNode;
}

export function EnlaceExterno({ url, clase, children }: Propiedades) {
  return (
    <a className={clase} href={url} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="solo-lectores"> (se abre en una pestaña nueva)</span>
    </a>
  );
}
