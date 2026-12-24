import type { ReactNode } from "react";

type Stroke = { d: string; w: number; o: number; dash?: string };

type Shape = {
  rotate: number;
  seed: number;
  blobOpacity: number;
  blob: string;
  strokes: Stroke[];
};

// Deterministic hand-painted highlighter variants. Each SVG paints an
// irregular yellow blob (so ink text always stays AA-readable) plus layered
// dry-brush strokes with broken gaps; a feTurbulence + feDisplacementMap
// filter roughens the edges and adds grain/uneven opacity. Deterministic
// per-word variant selection keeps it from looking stamped.
const shapes: Shape[] = [
  {
    rotate: -1.2,
    seed: 3,
    blobOpacity: 0.93,
    blob: "M6 16 C48 8 92 18 138 10 C184 2 226 14 268 8 C284 6 296 12 299 22 C303 40 296 58 300 80 C258 92 214 82 170 92 C122 100 78 86 34 92 C20 94 8 88 3 80 C-2 60 8 40 6 16 Z",
    strokes: [
      { d: "M-4 29 C58 20 118 36 180 24 C224 16 266 30 304 22", w: 15, o: 0.42, dash: "42 9 26 12 54 8" },
      { d: "M-2 52 C60 59 112 44 172 54 C222 63 258 46 303 55", w: 8, o: 0.46, dash: "34 7 18 9 46 6" },
      { d: "M4 78 C66 71 122 84 184 74 C226 67 264 78 298 71", w: 5, o: 0.62, dash: "28 6 12 7 40 5" },
      { d: "M12 12 C46 18 68 6 98 12", w: 3.2, o: 0.55 },
      { d: "M294 36 C303 28 307 18 309 10", w: 4.5, o: 0.42 },
    ],
  },
  {
    rotate: 0.9,
    seed: 17,
    blobOpacity: 0.92,
    blob: "M4 14 C50 22 90 8 142 16 C194 24 236 10 286 18 C296 22 302 34 298 46 C292 60 303 74 295 86 C250 95 204 82 156 92 C104 101 54 86 12 90 C2 82 7 66 2 52 C-2 38 8 26 4 14 Z",
    strokes: [
      { d: "M0 38 C60 28 118 46 178 32 C228 22 274 40 304 28", w: 12, o: 0.4, dash: "36 10 20 6 48 9" },
      { d: "M-4 66 C56 58 114 76 174 64 C224 56 266 72 304 62", w: 9, o: 0.44, dash: "30 8 14 7 40 6" },
      { d: "M8 84 C66 78 120 90 180 80 C228 72 268 84 300 76", w: 4, o: 0.6, dash: "22 6 10 7 32 5" },
      { d: "M36 8 C104 18 180 6 262 14", w: 4.5, o: 0.42, dash: "48 8 30 10" },
      { d: "M-2 22 C10 26 22 20 34 24", w: 3, o: 0.5 },
    ],
  },
  {
    rotate: -0.5,
    seed: 29,
    blobOpacity: 0.94,
    blob: "M8 24 C52 16 96 10 146 16 C196 22 240 6 280 14 C292 16 300 26 297 36 C293 50 300 64 296 76 C288 86 268 88 252 84 C210 94 164 84 118 92 C78 98 42 88 14 86 C4 78 8 62 3 50 C0 40 6 32 8 24 Z",
    strokes: [
      { d: "M-2 45 C58 38 110 54 166 42 C214 34 258 46 300 36", w: 16, o: 0.36, dash: "48 12 28 10 60 9" },
      { d: "M0 76 C62 70 116 84 174 72 C222 64 264 78 300 68", w: 8, o: 0.48, dash: "30 7 16 8 42 6" },
      { d: "M8 16 C62 24 116 10 174 18 C218 24 258 12 294 18", w: 4.5, o: 0.5, dash: "34 6 18 7 44 6" },
      { d: "M40 58 C108 64 176 50 248 58", w: 3, o: 0.55, dash: "26 6 12 8" },
      { d: "M286 86 C298 78 304 66 308 54", w: 5, o: 0.4 },
    ],
  },
  {
    rotate: 1.4,
    seed: 43,
    blobOpacity: 0.93,
    blob: "M5 18 C44 12 84 20 126 12 C172 4 216 16 262 10 C280 8 296 14 300 26 C304 42 295 54 299 68 C302 78 290 88 276 88 C230 94 184 82 138 92 C94 100 54 86 18 88 C6 84 2 74 5 62 C9 48 0 32 5 18 Z",
    strokes: [
      { d: "M-4 32 C56 24 112 38 170 26 C218 18 264 32 304 24", w: 13, o: 0.4, dash: "38 9 22 8 50 7" },
      { d: "M-2 55 C58 62 116 46 176 58 C224 68 268 50 304 60", w: 11, o: 0.35, dash: "28 7 14 9 44 7" },
      { d: "M2 80 C64 74 122 86 184 76 C228 68 266 78 298 72", w: 5.5, o: 0.58, dash: "24 6 12 7 36 5" },
      { d: "M18 8 C80 16 142 4 206 12", w: 4, o: 0.48, dash: "40 7 24 9" },
      { d: "M292 44 C302 36 306 24 308 14", w: 3.8, o: 0.5 },
    ],
  },
];

type Props = {
  children: ReactNode;
  variant?: number;
  className?: string;
};

// Hand-painted textured highlighter behind an emphasised word. Decorative SVG
// sits behind the text (no layout impact), is aria-hidden, and is static
// (no animation, so prefers-reduced-motion changes nothing).
export function ScribbleMark({ children, variant, className = "" }: Props) {
  const key =
    typeof children === "string" || typeof children === "number" ? String(children) : "";
  const hash = key
    ? [...key].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7)
    : 0;
  const index =
    typeof variant === "number"
      ? ((variant % shapes.length) + shapes.length) % shapes.length
      : hash % shapes.length;
  const shape = shapes[index];
  const uid = `scribble-${index}-${hash.toString(36)}`;

  return (
    <span className={`scribble-mark ${className}`}>
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 300 100"
        preserveAspectRatio="none"
        className="scribble-mark__svg"
      >
        <defs>
          <filter
            id={uid}
            x="-14%"
            y="-30%"
            width="128%"
            height="160%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.035 0.11"
              numOctaves={2}
              seed={shape.seed}
              result="warp"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="warp"
              scale="13"
              xChannelSelector="R"
              yChannelSelector="G"
              result="rough"
            />
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.65 0.32"
              numOctaves={2}
              seed={shape.seed + 5}
              result="grain"
            />
            <feColorMatrix
              in="grain"
              type="matrix"
              values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.25 0 0 0 0.75"
              result="grainAlpha"
            />
            <feComposite in="rough" in2="grainAlpha" operator="in" result="textured" />
          </filter>
        </defs>
        <g transform={`rotate(${shape.rotate} 150 50)`} filter={`url(#${uid})`}>
          <path d={shape.blob} fill="currentColor" fillOpacity={shape.blobOpacity} />
          {shape.strokes.map((stroke, i) => (
            <path
              key={i}
              d={stroke.d}
              fill="none"
              stroke="currentColor"
              strokeWidth={stroke.w}
              strokeOpacity={stroke.o}
              strokeDasharray={stroke.dash}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </g>
      </svg>
      <span className="scribble-mark__text">{children}</span>
    </span>
  );
}
