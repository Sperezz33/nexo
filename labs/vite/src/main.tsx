import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";
import "../../../packages/estilos/primitivos.css";
import "../../../packages/estilos/escalas.css";
import "../../../packages/estilos/semanticos.css";
import "../../../packages/estilos/base.css";
// style.css queda solo con la maquetación del laboratorio, sobre los tokens.
import "./style.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
