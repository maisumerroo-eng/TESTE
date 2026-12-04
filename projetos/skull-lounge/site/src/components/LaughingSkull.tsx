import { skullPolylines } from "@/components/hero/skull-lines";

// Mesmo desenho da caveira 3D, em SVG leve. Mandíbula (polilinhas 7 a 9 de cada lado) solta para rir.
const lines = skullPolylines();
const side = lines.length >> 1; // o espelho de i está em i + side
const jawIdx = new Set([7, 8, 9].flatMap((i) => [i, i + side]));
// y para baixo e escala 100 (viewBox em unidades inteiras).
const d = (pl: [number, number][]) =>
  pl
    .map(([x, y], i) => `${i ? "L" : "M"}${(x * 100).toFixed(1)} ${(-y * 100).toFixed(1)}`)
    .join("");
const skullPath = lines
  .filter((_, i) => !jawIdx.has(i))
  .map(d)
  .join("");
const jawPath = lines
  .filter((_, i) => jawIdx.has(i))
  .map(d)
  .join("");
const eyePaths = [lines[4]!, lines[side + 4]!].map((pl) => d(pl) + "Z");

/** Caveira dourada da marca rindo (mandíbula batendo) para as telas de espera. */
export function LaughingSkull({ className }: { className?: string }) {
  return (
    <svg
      viewBox="-82 -108 164 216"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g className="skull-laugh-head">
        {eyePaths.map((p) => (
          <path key={p} d={p} className="skull-laugh-eye" fill="#FFB347" stroke="none" />
        ))}
        <path d={skullPath} />
        <g className="skull-laugh-jaw">
          <path d={jawPath} />
        </g>
      </g>
    </svg>
  );
}
