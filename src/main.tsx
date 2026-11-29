import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "@/app";
import LanguageProvider from "@/language-provider";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </StrictMode>,
);
