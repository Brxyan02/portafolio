import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import "./estilos.css";
import "./diseno/diseno.css";


const raiz = document.getElementById("raiz");
if (raiz === null) throw new Error("Falta el elemento raíz");
createRoot(raiz).render(<StrictMode><App /></StrictMode>);
