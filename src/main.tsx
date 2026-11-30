import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "@/app";
import LanguageProvider from "@/language-provider";
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/bricolage-grotesque/standard.css";
import "@fontsource-variable/fraunces/full.css";
import "@fontsource-variable/fraunces/full-italic.css";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </StrictMode>,
);
