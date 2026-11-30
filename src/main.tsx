import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Analytics } from "@vercel/analytics/react";
import App from "@/app";
import LanguageProvider from "@/language-provider";
import "@fontsource-variable/inter/index.css";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LanguageProvider>
      <App />
    </LanguageProvider>
    {/* Cookie-free page views and visitors, no consent banner needed (decision 026). */}
    <Analytics />
  </StrictMode>,
);
