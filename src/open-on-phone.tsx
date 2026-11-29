import { use, useMemo } from "react";
import { encode } from "uqr";
import { LanguageContext } from "@/language-context";
import LanguageToggle from "@/language-toggle";

/** The QR code of `url`, one SVG path of dark squares. */
const QrCode = ({ url, label }: { url: string; label: string }) => {
  const { size, path } = useMemo(() => {
    // `border` is the quiet zone scanners need around the code.
    const qr = encode(url, { border: 2 });
    const squares = qr.data.flatMap((row, y) =>
      row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : "")),
    );
    return { size: qr.size, path: squares.join("") };
  }, [url]);

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      className="size-48 rounded-lg bg-white"
    >
      <path d={path} fill="black" />
    </svg>
  );
};

/** What a desktop gets instead of the calculator: the app is for phones only (decision 022). */
const OpenOnPhone = () => {
  const { trans } = use(LanguageContext);
  const url = window.location.origin;

  return (
    <div className="flex min-h-dvh flex-col p-5">
      <div className="flex justify-end">
        <LanguageToggle />
      </div>
      <main className="m-auto flex max-w-sm flex-col items-center gap-5 pb-16 text-center">
        <h1 className="text-2xl font-bold">{trans.phoneOnly}</h1>
        <QrCode url={url} label={trans.qrCode} />
        <p className="text-lg">
          {trans.openOnPhone}{" "}
          <a href={url} className="font-bold underline underline-offset-4">
            {window.location.host}
          </a>
        </p>
      </main>
    </div>
  );
};

export default OpenOnPhone;
