import { use } from "react";
import { Button } from "@/components/ui/button";
import { LanguageContext } from "@/language-context";

const LanguageToggle = () => {
  const { language, changeLanguage } = use(LanguageContext);
  const next = language === "en" ? "hu" : "en";

  return (
    <Button
      size="icon-lg"
      className="size-11 bg-add text-base font-bold uppercase text-white hover:bg-add/90"
      aria-label={`Switch language to ${next.toUpperCase()}`}
      onClick={() => changeLanguage(next)}
    >
      {language}
    </Button>
  );
};

export default LanguageToggle;
