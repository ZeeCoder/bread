import { use } from "react";
import LanguageToggle from "@/language-toggle";
import Calculator from "@/calculator/calculator";
import { LanguageContext } from "@/language-context";
import { Button } from "@/components/ui/button";
import { DESKTOP_QUERY, useMediaQuery } from "@/lib/use-media-query";
import OpenOnPhone from "@/open-on-phone";
import Designs from "@/designs/designs";

const App = () => {
  const isDesktop = useMediaQuery(DESKTOP_QUERY);

  // The app is for phones only (decision 022).
  if (isDesktop) return <OpenOnPhone />;

  return <Designs current={<Current />} />;
};

/** The design as it is before task 015. */
const Current = () => {
  const { trans } = use(LanguageContext);

  return (
    <div className="relative pt-[max(0.75rem,env(safe-area-inset-top))] pr-[env(safe-area-inset-right)] pb-5 pl-[env(safe-area-inset-left)]">
      <main className="mx-auto max-w-[600px]">
        <div className="mb-3 flex justify-end px-2.5">
          <LanguageToggle />
        </div>
        <Calculator />
      </main>

      <footer className="text-center">
        <h2 className="mt-10 mb-1 text-xl font-bold">{trans.contact}</h2>
        <div className="flex justify-center gap-2">
          <Button variant="link" className="h-11 font-bold text-foreground" asChild>
            <a href="mailto:contact@hubertviktor.com">E-mail</a>
          </Button>
          <Button variant="link" className="h-11 font-bold text-foreground" asChild>
            <a href="https://twitter.com/zeecoder" rel="noopener noreferrer" target="_blank">
              Twitter
            </a>
          </Button>
        </div>
      </footer>
    </div>
  );
};

export default App;
