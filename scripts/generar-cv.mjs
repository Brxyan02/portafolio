import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import * as contenido from "../src/datos/contenido.ts";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const destino = join(raiz, "public", "cv", "CV-Brayan-Auccacusi.pdf");
const titulo = "CV Brayan Carlos Auccacusi Conde";
const urlPortafolio = "https://brxyan02.github.io/portafolio/";

const escapar = (texto) => texto.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const limpio = (texto) => escapar(texto.replaceAll("**", ""));
const fuente = (archivo) => readFileSync(join(raiz, "public", "fuentes", archivo)).toString("base64");
const enlace = (url, etiqueta) => `<a href="${url}">${escapar(etiqueta)}</a>`;
const sinProtocolo = (url) => url.replace(/^https:\/\//, "").replace(/\/$/, "");

const lista = (elementos) => `<ul>${elementos.map((e) => `<li>${limpio(e)}</li>`).join("")}</ul>`;

const habilidades = [
  ["IA agéntica", contenido.herramientasIa.join(", ")],
  ...contenido.grupoTecnologias.map((grupo) => [grupo.nombre, grupo.elementos.join(", ")]),
];

const experiencia = contenido.experiencias
  .map(
    (e) => `<article><div class="fila"><h3>${limpio(e.lugar)} <span>· ${limpio(e.puesto)}</span></h3><p class="periodo">${limpio(e.periodo)} · ${limpio(e.ubicacion)}</p></div>${lista(e.logros)}</article>`,
  )
  .join("");

const otras = contenido.otrasExperiencias
  .map((o) => `<li><strong>${limpio(o.puesto)}</strong>, ${limpio(o.lugar)} (${limpio(o.periodo)}). ${limpio(o.detalle)}</li>`)
  .join("");

const proyectos = contenido.proyectos
  .map((p) => {
    const enlaces = contenido
      .enlacesDeProyecto(p)
      .map((e) => enlace(e.url, `${e.etiqueta}: ${sinProtocolo(e.url)}`))
      .join(" · ");
    return `<li><strong>${limpio(p.nombre)}.</strong> ${limpio(p.eslogan)} ${p.tecnologias.length > 0 ? `<em>${limpio(p.tecnologias.join(", "))}.</em>` : ""} ${enlaces}</li>`;
  })
  .join("");

const logros = contenido.hackatones
  .map((h) => {
    const rol = h.rol === undefined ? "" : ` ${limpio(h.rol)}`;
    const sello = h.etiqueta === undefined ? "" : `<strong>${limpio(h.etiqueta)}.</strong> `;
    return `<li>${sello}<strong>${limpio(h.nombre)}.</strong> ${limpio(h.descripcion)}${rol}</li>`;
  })
  .join("");

const estudios = contenido.estudios
  .map((e) => `<li><strong>${limpio(e.titulo)}</strong>, ${limpio(e.institucion)} (${limpio(e.periodo)}). ${limpio(e.detalle)}</li>`)
  .join("");

const certificaciones = contenido.certificaciones.map((g) => `<li><strong>${limpio(g.nombre)}:</strong> ${limpio(g.elementos.join("; "))}.</li>`).join("");

const idiomas = contenido.sobreMi.idiomas.map((i) => `${limpio(i.nombre)}: ${limpio(i.nivel)}`).join(" | ");

const enlaces = [
  ...contenido.enlacesPersonales.map((e) => enlace(e.url, `${e.etiqueta}: ${sinProtocolo(e.url)}`)),
  enlace(urlPortafolio, `Portafolio: ${sinProtocolo(urlPortafolio)}`),
].join(" · ");

const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>${titulo}</title>
<style>
@font-face { font-family: "Space Grotesk"; font-weight: 400; src: url(data:font/woff2;base64,${fuente("space-grotesk-latin-400-normal.woff2")}) format("woff2"); }
@font-face { font-family: "JetBrains Mono"; font-weight: 700; src: url(data:font/woff2;base64,${fuente("jetbrains-mono-latin-700-normal.woff2")}) format("woff2"); }
@page { size: A4; margin: 12mm 14mm; }
* { box-sizing: border-box; }
body { margin: 0; color: #111; font: 400 9pt/1.38 "Space Grotesk", sans-serif; }
h1 { margin: 0; font: 700 19pt/1.1 "JetBrains Mono", monospace; letter-spacing: -0.02em; }
.rol { margin: 2pt 0 0; font: 700 8.5pt/1.3 "JetBrains Mono", monospace; letter-spacing: -0.01em; color: #0b6b34; }
.enlaces { margin: 3pt 0 0; font-size: 8.5pt; }
a { color: #0b4f9c; text-decoration: none; }
h2 { margin: 9pt 0 3pt; padding-bottom: 1.5pt; border-bottom: 1px solid #0b6b34; font: 700 9.5pt/1.2 "JetBrains Mono", monospace; text-transform: uppercase; letter-spacing: 0.04em; color: #0b6b34; }
h3 { margin: 0; font: 700 9pt/1.25 "JetBrains Mono", monospace; letter-spacing: -0.01em; }
h3 span { font-family: "Space Grotesk", sans-serif; font-weight: 400; letter-spacing: 0; }
p { margin: 0 0 2pt; }
ul { margin: 2pt 0 0; padding-left: 12pt; }
li { margin: 0 0 1.5pt; }
article { margin-bottom: 5pt; break-inside: avoid; }
.fila { display: flex; justify-content: space-between; gap: 8pt; align-items: baseline; }
.periodo { margin: 0; color: #444; font-size: 8.5pt; white-space: nowrap; }
dl { display: grid; grid-template-columns: 104pt 1fr; gap: 1.5pt 6pt; margin: 0; }
dt { font: 700 8pt/1.35 "JetBrains Mono", monospace; letter-spacing: -0.01em; }
dd { margin: 0; }
</style>
</head>
<body>
<header>
<h1>${limpio(contenido.persona.nombre)}</h1>
<p class="rol">${limpio(contenido.persona.rol)}</p>
<p class="enlaces">Arequipa, Perú · ${enlaces}</p>
</header>
<h2>Perfil</h2>
<p>${limpio(contenido.persona.resumen)}</p>
<h2>Habilidades técnicas</h2>
<dl>${habilidades.map(([nombre, valor]) => `<dt>${limpio(nombre)}</dt><dd>${limpio(valor)}</dd>`).join("")}</dl>
<h2>Experiencia</h2>
${experiencia}
<h2>Otras experiencias</h2>
<ul>${otras}</ul>
<h2>Proyectos</h2>
<ul>${proyectos}</ul>
<h2>Hackatones y logros</h2>
<ul>${logros}</ul>
<h2>Educación</h2>
<ul>${estudios}</ul>
<h2>Certificaciones, congresos y foros</h2>
<ul>${certificaciones}</ul>
<h2>Idiomas</h2>
<p>${idiomas}</p>
</body>
</html>
`;

function vaciarMetadato(bytes, clave) {
  const texto = bytes.toString("latin1");
  const parche = texto.replace(new RegExp(`/${clave} ?\\((?:[^()\\\\]|\\\\.)*\\)`, "g"), (coincidencia) => `/${clave} ()`.padEnd(coincidencia.length, " "));
  return Buffer.from(parche, "latin1");
}

const navegador = await chromium.launch();
const pagina = await navegador.newPage();
await pagina.setContent(html, { waitUntil: "load" });
await pagina.evaluate(() => document.fonts.ready);
const pdf = await pagina.pdf({ format: "A4", printBackground: false, preferCSSPageSize: true, tagged: true });
await navegador.close();

let final = Buffer.from(pdf);
for (const clave of ["Producer", "Creator", "Author", "Subject", "Keywords"]) final = vaciarMetadato(final, clave);

mkdirSync(dirname(destino), { recursive: true });
writeFileSync(destino, final);

const texto = execFileSync("pdftotext", ["-layout", destino, "-"], { encoding: "utf8" });
if (/@/.test(texto) || /\d{9}/.test(texto.replaceAll(/\s/g, "")) || /\+?\d[\d\s-]{7,}\d/.test(texto)) {
  process.stderr.write("El PDF contiene algo que parece correo o teléfono.\n");
  process.exitCode = 1;
}
process.stdout.write(`${destino}: ${(final.length / 1024).toFixed(1)} KB\n`);
