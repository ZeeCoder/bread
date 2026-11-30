import { use, useLayoutEffect, useState, type ReactNode } from "react";
import { LanguageContext } from "@/language-context";
import { cn } from "@/lib/utils";
import Bold from "@/designs/bold";
import Clean from "@/designs/clean";
import Wild from "@/designs/wild";

export const DESIGNS = ["now", "clean", "bold", "wild"] as const;
export type Design = (typeof DESIGNS)[number];

const fromUrl = (): Design => {
  const asked = new URLSearchParams(window.location.search).get("design");
  return (DESIGNS as readonly string[]).includes(asked ?? "") ? (asked as Design) : "clean";
};

/** The language toggle, styled per design. */
const Toggle = ({ design }: { design: Design }) => {
  const { language, changeLanguage } = use(LanguageContext);
  const next = language === "en" ? "hu" : "en";
  return (
    <button
      type="button"
      aria-label={`Switch language to ${next.toUpperCase()}`}
      onClick={() => changeLanguage(next)}
      className={cn(
        "grid size-11 place-items-center text-sm font-semibold uppercase",
        design === "clean" && "rounded-full border border-border text-muted-foreground",
        design === "bold" &&
          "rounded-xl border-[2.5px] border-foreground bg-[var(--bold-salt)] text-base font-extrabold shadow-[3px_3px_0_var(--foreground)]",
        design === "wild" &&
          "rounded-full bg-[#ffd23f] text-base font-black text-[#1d140c] rotate-6",
      )}
    >
      {language}
    </button>
  );
};

/** The redesign prototypes (task 015), and a switcher between them. Remove once one is picked. */
const Designs = ({ current }: { current: ReactNode }) => {
  const [design, setDesign] = useState(fromUrl);

  useLayoutEffect(() => {
    document.documentElement.dataset.design = design;
    const url = new URL(window.location.href);
    url.searchParams.set("design", design);
    window.history.replaceState(null, "", url);
  }, [design]);

  const toggle = <Toggle design={design} />;

  return (
    <>
      <nav
        aria-label="Design"
        className="flex justify-center gap-1 bg-black px-2 py-1 pt-[max(0.25rem,env(safe-area-inset-top))] font-sans text-xs text-white"
      >
        {DESIGNS.map((each) => (
          <button
            key={each}
            type="button"
            aria-pressed={each === design}
            className={cn(
              "h-11 flex-1 rounded-md uppercase tracking-wider",
              each === design ? "bg-white font-bold text-black" : "opacity-70",
            )}
            onClick={() => setDesign(each)}
          >
            {each}
          </button>
        ))}
      </nav>
      {design === "now" && current}
      {design === "clean" && <Clean toggle={toggle} />}
      {design === "bold" && <Bold toggle={toggle} />}
      {design === "wild" && <Wild toggle={toggle} />}
    </>
  );
};

export default Designs;
