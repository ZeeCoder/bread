import { use } from "react";
import LanguageToggle from "@/language-toggle";
import Calculator from "@/calculator/calculator";
import { LanguageContext } from "@/language-context";
import { DESKTOP_QUERY, useMediaQuery } from "@/lib/use-media-query";
import OpenOnPhone from "@/open-on-phone";

const footerLink = "flex h-11 min-w-11 items-center justify-center underline";

const App = () => {
  const { trans } = use(LanguageContext);
  const isDesktop = useMediaQuery(DESKTOP_QUERY);

  // The app is for phones only (decision 022).
  if (isDesktop) return <OpenOnPhone />;

  return (
    <div className="mx-auto flex min-h-dvh max-w-[600px] flex-col pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]">
      <header className="flex items-center justify-between px-5 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <h1 className="text-lg font-semibold tracking-tight">Sourdough</h1>
        <LanguageToggle />
      </header>

      <Calculator
        footer={
          <footer className="mt-8 mb-4 flex flex-wrap items-center justify-center gap-x-4 text-xs text-muted-foreground">
            <span>{trans.madeBy}</span>
            <a className={footerLink} href="mailto:contact@hubertviktor.com">
              E-mail
            </a>
            <a
              className={footerLink}
              href="https://twitter.com/zeecoder"
              rel="noopener noreferrer"
              target="_blank"
            >
              Twitter
            </a>
          </footer>
        }
      />
    </div>
  );
};

export default App;
