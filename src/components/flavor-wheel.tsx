import type { FlavorCategory } from "@/lib/types";

const SIZE = 460;
const C = SIZE / 2;
const R_HOLE = 62;
const R_INNER = 134;
const R_OUTER = 216;

function point(r: number, a: number) {
  return { x: +(C + r * Math.cos(a)).toFixed(2), y: +(C + r * Math.sin(a)).toFixed(2) };
}

function ringPath(r0: number, r1: number, a0: number, a1: number) {
  const end = Math.min(a1, a0 + Math.PI * 2 - 0.0005);
  const large = end - a0 > Math.PI ? 1 : 0;
  const p0 = point(r1, a0);
  const p1 = point(r1, end);
  const p2 = point(r0, end);
  const p3 = point(r0, a0);
  return `M ${p0.x} ${p0.y} A ${r1} ${r1} 0 ${large} 1 ${p1.x} ${p1.y} L ${p2.x} ${p2.y} A ${r0} ${r0} 0 ${large} 0 ${p3.x} ${p3.y} Z`;
}

function isLight(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m?.[1]) return false;
  const n = parseInt(m[1], 16);
  const lum = 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
  return lum > 165;
}

function labelTransform(r: number, a: number) {
  const p = point(r, a);
  let deg = (a * 180) / Math.PI;
  if (Math.cos(a) < 0) deg += 180;
  return { ...p, transform: `rotate(${deg.toFixed(2)} ${p.x} ${p.y})` };
}

const short = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export function FlavorWheel({
  flavors,
  selectedId,
  onSelect,
}: {
  flavors: FlavorCategory[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const span = (Math.PI * 2) / Math.max(flavors.length, 1);
  const selected = flavors.find((f) => f.id === selectedId) ?? null;

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className="mx-auto h-auto w-full max-w-[460px]"
      role="group"
      aria-label="Roda rasa kopi. Pilih kategori untuk melihat penjelasan."
    >
      {flavors.map((f, i) => {
        const a0 = -Math.PI / 2 + i * span;
        const a1 = a0 + span;
        const dim = selectedId !== null && selectedId !== f.id;
        const label = labelTransform((R_HOLE + R_INNER) / 2, (a0 + a1) / 2);
        const sub = span / Math.max(f.examples.length, 1);
        return (
          <g
            key={f.id}
            role="button"
            tabIndex={0}
            aria-label={`Kategori ${f.name}`}
            aria-pressed={selectedId === f.id}
            onClick={() => onSelect(f.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect(f.id);
              }
            }}
            className="cursor-pointer outline-hidden transition-opacity duration-300 focus-visible:opacity-100"
            style={{ opacity: dim ? 0.38 : 1 }}
          >
            <path
              d={ringPath(R_HOLE, R_INNER, a0, a1)}
              fill={f.color}
              stroke="var(--background)"
              strokeWidth={2.5}
            />
            <text
              x={label.x}
              y={label.y}
              transform={label.transform}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={flavors.length > 9 ? 9 : 12}
              fontWeight={700}
              fill={isLight(f.color) ? "var(--foreground)" : "var(--wheel-label)"}
              style={{ pointerEvents: "none" }}
            >
              {short(f.name, 10)}
            </text>
            {f.examples.map((ex, j) => {
              const b0 = a0 + j * sub;
              const b1 = b0 + sub;
              const l = labelTransform((R_INNER + R_OUTER) / 2 + 2, (b0 + b1) / 2);
              return (
                <g key={`${f.id}-${j}`}>
                  <path
                    d={ringPath(R_INNER + 3, R_OUTER, b0, b1)}
                    fill={f.color}
                    fillOpacity={0.24}
                    stroke="var(--background)"
                    strokeWidth={2}
                  />
                  <text
                    x={l.x}
                    y={l.y}
                    transform={l.transform}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={9.5}
                    fontWeight={600}
                    fill="var(--foreground)"
                    style={{ pointerEvents: "none" }}
                  >
                    {short(ex, 14)}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}
      <circle cx={C} cy={C} r={R_HOLE - 6} fill="var(--cream)" />
      <text
        x={C}
        y={C - 7}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={10}
        fontWeight={600}
        fill="var(--muted-foreground)"
      >
        {selected ? "Terpilih" : "Pilih"}
      </text>
      <text
        x={C}
        y={C + 9}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={13}
        fontWeight={700}
        fill="var(--foreground)"
      >
        {selected ? short(selected.name, 11) : "kategori"}
      </text>
    </svg>
  );
}
