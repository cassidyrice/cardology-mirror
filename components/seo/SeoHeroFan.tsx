import guide from "@/lib/reading-guide.json";

/** Use the same pip patterns as the calculator, app and library. */
export function SeoHeroFan({
  codes = ["Q♥", "8♦", "A♠"],
  className = "",
}: {
  codes?: [string, string, string] | string[];
  className?: string;
}) {
  return (
    <div
      className={`seo-fan flex h-32 items-end justify-center ${className}`}
      aria-hidden="true"
    >
      {codes.map((code, i) => {
        const src = guide[code as keyof typeof guide]?.face;
        if (!src) return null;
        const rotate = i === 0 ? "-rotate-12" : i === 2 ? "rotate-12" : "rotate-0";
        const z = i === 1 ? "z-10" : "z-0";
        const overlap = i === 0 ? "translate-x-4" : i === 2 ? "-translate-x-4" : "";
        return (
          <span key={code} style={{display:"block", width:84, height:118}} dangerouslySetInnerHTML={{__html:src}}
            className={`seo-fan-card relative ${z} ${rotate} ${overlap}`}
          />
        );
      })}
    </div>
  );
}
