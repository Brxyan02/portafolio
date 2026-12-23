import { PalabraClave } from "./PalabraClave.tsx";

export function sinMarcas(texto: string): string {
  return texto.replaceAll("**", "");
}

export function Texto({ valor }: { valor: string }) {
  return (
    <>
      {valor.split("**").map((trozo, posicion) =>
        posicion % 2 === 1 ? (
          <PalabraClave key={posicion}>{trozo}</PalabraClave>
        ) : (
          trozo
        ),
      )}
    </>
  );
}
