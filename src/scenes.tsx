import type { PlaceKind, ShapeKind } from "./data";

export function NumberHouse({
  total,
  known,
  missing,
}: {
  total: number;
  known: number;
  missing?: number;
}) {
  return (
    <div className="house" aria-hidden>
      <div className="house-roof">
        <span>{total}</span>
      </div>
      <div className="house-rooms">
        <div className="house-room">{known}</div>
        <div className={missing == null ? "house-room house-room-blank" : "house-room"}>{missing ?? ""}</div>
      </div>
    </div>
  );
}

export function DotCluster({ n, crossed = 0 }: { n: number; crossed?: number }) {
  return (
    <div className="dot-cluster" aria-hidden>
      {Array.from({ length: n }, (_, index) => (
        <span key={index} className={index >= n - crossed ? "bead off" : "bead"} />
      ))}
    </div>
  );
}

export function SumScene({ a, b, op }: { a: number; b: number; op: "+" | "-" }) {
  if (op === "-") {
    return (
      <div className="sum-row" aria-hidden>
        <DotCluster n={a} />
        <span className="op-sign">−</span>
        <DotCluster n={b} />
      </div>
    );
  }
  return (
    <div className="sum-row" aria-hidden>
      <DotCluster n={a} />
      <span className="op-sign">+</span>
      <DotCluster n={b} />
    </div>
  );
}

const SHAPE_FILL = "#3a8fbf";

export function ShapeTile({ kind }: { kind: ShapeKind }) {
  return (
    <svg viewBox="0 0 120 100" aria-hidden className="shape-svg">
      {kind === "kreis" ? <circle cx="60" cy="50" r="36" fill={SHAPE_FILL} /> : null}
      {kind === "dreieck" ? <polygon points="60,12 108,88 12,88" fill={SHAPE_FILL} /> : null}
      {kind === "viereck" ? <rect x="22" y="18" width="76" height="64" rx="8" fill={SHAPE_FILL} /> : null}
      {kind === "rechteck" ? <rect x="14" y="30" width="92" height="40" rx="6" fill={SHAPE_FILL} /> : null}
    </svg>
  );
}

export function PlaceCard({ place }: { place: PlaceKind }) {
  const ball =
    place === "oben"
      ? { cx: 80, cy: 22 }
      : place === "unten"
        ? { cx: 80, cy: 118 }
        : place === "rechts"
          ? { cx: 132, cy: 72 }
          : { cx: 28, cy: 72 };
  return (
    <svg viewBox="0 0 160 140" aria-hidden className="place-svg">
      <rect x="58" y="48" width="64" height="48" rx="6" fill="#f4e2c4" stroke="#243028" strokeWidth="4" />
      <circle cx={ball.cx} cy={ball.cy} r="16" fill="#e25b45" />
    </svg>
  );
}
