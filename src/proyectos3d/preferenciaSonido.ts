export const CLAVE_SONIDO = "sonido-video";

export function debeIniciarConSonido(tieneAudio: boolean | undefined): boolean {
  try {
    return tieneAudio === true && sessionStorage.getItem(CLAVE_SONIDO) === "1";
  } catch {
    return false;
  }
}
