import React, { lazy, Suspense } from "react";
import ReactDOM from "react-dom/client";
import "@fontsource-variable/manrope";
import "./styles.css";
import "./styles/design-system.css";
import "./styles/motion.css";
import { LoadingScreen } from "./components/LoadingScreen";

const App = lazy(() => import("./App"));
const DesignSystemShowcase = lazy(() => import("./components/DesignSystemShowcase"));
const route = window.location.pathname.replace(/\/+$/, "");
const isDesignSystemRoute = route === "/design-system";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Suspense fallback={<LoadingScreen />}>
      {isDesignSystemRoute ? <DesignSystemShowcase /> : <App />}
    </Suspense>
  </React.StrictMode>,
);
