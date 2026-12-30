import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "@fontsource-variable/manrope";
import "./styles.css";

ReactDOM.if ("scrollRestoration" in history) history.scrollRestoration = "manual";
window.scrollTo(0, 0);
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
