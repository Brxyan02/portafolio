import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const KB = 1024;
const LIMITES = {
  inicialJsGz: 120 * KB,
  diferidoJsGz: 80 * KB,
  sonidoJsGz: 25 * KB,
  iconosJsGz: 25 * KB,
  ilustracionesJsGz: 25 * KB,
  animacionesJsGz: 30 * KB,
  escenaIaJsGz: 20 * KB,
  cssGz: 30 * KB,
  imagen: 400 * KB,
  imagenProyecto: 90 * KB,
  imagenesProyectos: 2000 * KB,
  fuentes: 100 * KB,
  video: 1024 * KB,
  idleWebm: 1024 * KB,
  idleMp4: 1024 * KB,
  audio: 200 * KB,
  cv: 300 * KB,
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
const esAnimaciones = (ruta) => /[\\/](caracteristicasMotion|visual-element)-[^\\/]*\.js$/.test(ruta);
const esEscenaIa = (ruta) => /[\\/]EscenaIa-[^\\/]*\.js$/.test(ruta);
const esIlustraciones = (ruta) => /[\\/]Ilustraciones-[^\\/]*\.js$/.test(ruta);
const esEspecial = (ruta) => esSonido(ruta) || esIconos(ruta) || esAnimaciones(ruta) || esEscenaIa(ruta) || esIlustraciones(ruta);

function importadosEstaticamente(ruta) {
  const texto = readFileSync(ruta, "utf8");
  const encontrados = [...texto.matchAll(/(?:from|import)\s*["']\.\/([^"']+\.js)["']/g)].map((m) => join("dist/assets", m[1]));
  return encontrados;
}

function inicialesDeIndice() {
  const html = readFileSync("dist/index.html", "utf8");
  const raices = [...html.matchAll(/(?:src|href)="\.\/(assets\/[^"]+\.js)"/g)].map((m) => join("dist", m[1]));
  const vistos = new Set();
  const pendientes = [...raices];
  while (pendientes.length > 0) {
    const ruta = pendientes.pop();
    if (ruta === undefined || vistos.has(ruta)) continue;
    vistos.add(ruta);
    pendientes.push(...importadosEstaticamente(ruta));
  }
  return vistos;
}

const iniciales = inicialesDeIndice();
const medidas = {
  inicialJsGz: [...iniciales].reduce((suma, r) => suma + gz(r), 0),
  diferidoJsGz: js.filter((r) => !iniciales.has(r) && !esEspecial(r)).reduce((suma, r) => suma + gz(r), 0),
  sonidoJsGz: js.filter(esSonido).reduce((suma, r) => suma + gz(r), 0),
  iconosJsGz: js.filter(esIconos).reduce((suma, r) => suma + gz(r), 0),
  ilustracionesJsGz: js.filter(esIlustraciones).reduce((suma, r) => suma + gz(r), 0),
  escenaIaJsGz: js.filter(esEscenaIa).reduce((suma, r) => suma + gz(r), 0),
  animacionesJsGz: js.filter(esAnimaciones).reduce((suma, r) => suma + gz(r), 0),
  cssGz: archivos("dist/assets").filter((r) => r.endsWith(".css")).reduce((suma, r) => suma + gz(r), 0),
  imagen: Math.max(0, ...archivos("dist").filter((r) => /\.(webp|png|jpe?g|avif)$/.test(r)).map((r) => statSync(r).size)),
  imagenProyecto: Math.max(0, ...archivos("dist/imagenes/proyectos").filter((r) => /\.(webp|png|jpe?g|avif)$/.test(r)).map((r) => statSync(r).size)),
  imagenesProyectos: archivos("dist/imagenes/proyectos").filter((r) => /\.(webp|png|jpe?g|avif)$/.test(r)).reduce((suma, r) => suma + statSync(r).size, 0),
  fuentes: archivos("dist").filter((r) => /\.woff2$/.test(r)).reduce((suma, r) => suma + statSync(r).size, 0),
  video: Math.max(0, ...archivos("dist").filter((r) => /\.(mp4|webm)$/.test(r)).map((r) => statSync(r).size)),
  idleWebm: statSync("dist/video/idle.webm").size,
  idleMp4: statSync("dist/video/idle.mp4").size,
  cv: Math.max(0, ...archivos("dist").filter((r) => /\.pdf$/.test(r)).map((r) => statSync(r).size)),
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
