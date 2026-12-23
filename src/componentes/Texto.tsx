export function sinMarcas(texto: string): string {
  return texto.replaceAll("**", "");
}

export function Texto({ valor }: { valor: string }) {
  return (
    <>
      {valor.split("**").map((trozo, posicion) =>
        posicion % 2 === 1 ? (
          <span key={posicion} className="marca-clave">
            {trozo}
          </span>
        ) : (
          trozo
        ),
      )}
    </>
  );
}
