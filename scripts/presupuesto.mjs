import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const KB = 1024;
const LIMITES = {
  inicialJsGz: 120 * KB,
  sonidoJsGz: 25 * KB,
  iconosJsGz: 25 * KB,
  cssGz: 30 * KB,
  imagen: 400 * KB,
  fuentes: 120 * KB,
  video: 1024 * KB,
  audio: 200 * KB,
};

function archivos(carpeta) {
  return readdirSync(carpeta, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? archivos(join(carpeta, e.name)) : [join(carpeta, e.name)],
  );
}

const gz = (ruta) => gzipSync(readFileSync(ruta)).length;
const js = archivos("dist/assets").filter((r) => r.endsWith(".js"));
const esSonido = (ruta) => /[\\/]motor-[^\\/]*\.js$/.test(ruta);
const esIconos = (ruta) => /[\\/]marcasTecnologias-[^\\/]*\.js$/.test(ruta);
const medidas = {
  inicialJsGz: js.filter((r) => !esSonido(r) && !esIconos(r)).reduce((suma, r) => suma + gz(r), 0),
  sonidoJsGz: js.filter(esSonido).reduce((suma, r) => suma + gz(r), 0),
  iconosJsGz: js.filter(esIconos).reduce((suma, r) => suma + gz(r), 0),
  cssGz: archivos("dist/assets").filter((r) => r.endsWith(".css")).reduce((suma, r) => suma + gz(r), 0),
  imagen: Math.max(0, ...archivos("dist").filter((r) => /\.(webp|png|jpe?g|avif)$/.test(r)).map((r) => statSync(r).size)),
  fuentes: archivos("dist").filter((r) => /\.woff2$/.test(r)).reduce((suma, r) => suma + statSync(r).size, 0),
  video: Math.max(0, ...archivos("dist").filter((r) => /\.(mp4|webm)$/.test(r)).map((r) => statSync(r).size)),
  audio: Math.max(0, ...archivos("dist").filter((r) => /\.(m4a|mp3|opus|ogg)$/.test(r)).map((r) => statSync(r).size)),
};

let fallo = false;
for (const [nombre, limite] of Object.entries(LIMITES)) {
  const valor = medidas[nombre];
  const excede = valor > limite;
  fallo ||= excede;
  process.stdout.write(`${excede ? "EXCEDE" : "ok    "} ${nombre}: ${(valor / KB).toFixed(1)} KB de ${(limite / KB).toFixed(0)} KB\n`);
}
process.exitCode = fallo ? 1 : 0;
