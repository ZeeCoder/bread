import { use } from "react";
import { version } from "../../package.json";
import Lang from "@/Lang/Lang";
import Calculator from "@/Calculator/Calculator";
import { DefaultRecipe } from "@/DefaultRecipe";
import { LanguageContext } from "@/language-context";
import { Button } from "@/components/ui/button";

const App = () => {
  const { trans } = use(LanguageContext);

  return (
    <div className="relative pt-[max(0.75rem,env(safe-area-inset-top))] pr-[env(safe-area-inset-right)] pb-5 pl-[env(safe-area-inset-left)] sm:pt-8">
      <main className="mx-auto max-w-[600px]">
        <div className="mb-3 flex justify-end px-2.5 sm:mb-5 sm:px-0">
          <Lang />
        </div>
        <Calculator key={DefaultRecipe.id} recipe={DefaultRecipe} />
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
        <div className="mt-2.5 text-sm text-muted-foreground opacity-70">v{version}</div>
      </footer>
    </div>
  );
};

export default App;
