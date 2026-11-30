import { use } from "react";
import { LanguageContext } from "@/language-context";

const LanguageToggle = () => {
  const { language, changeLanguage } = use(LanguageContext);
  const next = language === "en" ? "hu" : "en";

  return (
    <button
      type="button"
      className="grid size-11 place-items-center rounded-full border border-border text-sm font-semibold text-muted-foreground uppercase active:bg-secondary"
      aria-label={`Switch language to ${next.toUpperCase()}`}
      onClick={() => changeLanguage(next)}
    >
      {language}
    </button>
  );
};

export default LanguageToggle;
