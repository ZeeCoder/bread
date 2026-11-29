import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "@/App/App";
import LanguageProvider from "@/LanguageProvider";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </StrictMode>,
);
