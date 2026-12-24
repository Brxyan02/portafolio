import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import { varianteDeBusqueda } from "./diseno/variante.ts";
import "./estilos.css";
import "./diseno/diseno.css";
import "./diseno/variantes.css";


document.documentElement.dataset.diseno = varianteDeBusqueda(window.location.search);

const raiz = document.getElementById("raiz");
if (raiz === null) throw new Error("Falta el elemento raíz");
createRoot(raiz).render(<StrictMode><App /></StrictMode>);
