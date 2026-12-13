import type { ReactElement } from "react";

type PictureProps = { id: string };

function Apfel() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <ellipse cx="100" cy="98" rx="54" ry="48" fill="#e25b45" />
      <ellipse cx="80" cy="80" rx="16" ry="10" fill="#f6b2a6" opacity="0.85" />
      <path d="M100 56c6-16 22-22 30-30" stroke="#5c4032" strokeWidth="7" fill="none" strokeLinecap="round" />
      <ellipse cx="132" cy="38" rx="18" ry="9" fill="#3d8f5f" transform="rotate(-25 132 38)" />
    </svg>
  );
}

function Ball() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <circle cx="100" cy="84" r="52" fill="#e25b45" />
      <path d="M58 70c28 16 56 16 84 0" stroke="#fffdf8" strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M70 108c20-14 40-14 60 0" stroke="#fffdf8" strokeWidth="8" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function Ente() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <ellipse cx="108" cy="108" rx="58" ry="22" fill="#f2c14e" />
      <circle cx="78" cy="78" r="28" fill="#f2c14e" />
      <circle cx="70" cy="74" r="4" fill="#243028" />
      <path d="M50 82h28l-6 10z" fill="#e07a3d" />
      <path d="M150 96c16 0 24 14 10 22-16-4-28-8-40-6" fill="#f2c14e" />
    </svg>
  );
}

function Fisch() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <ellipse cx="104" cy="84" rx="58" ry="34" fill="#3a8fbf" />
      <path d="M156 84l32-26v52z" fill="#2f759e" />
      <circle cx="78" cy="78" r="6" fill="#fffdf8" />
      <circle cx="78" cy="78" r="3" fill="#243028" />
      <path d="M92 96c10 8 22 8 32 0" stroke="#1d4e68" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function Haus() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <polygon points="100,22 168,78 32,78" fill="#e25b45" />
      <rect x="48" y="78" width="104" height="64" rx="4" fill="#f4e2c4" />
      <rect x="88" y="102" width="24" height="40" rx="3" fill="#5c4032" />
      <rect x="60" y="92" width="18" height="16" rx="2" fill="#9fd4ea" />
      <rect x="122" y="92" width="18" height="16" rx="2" fill="#9fd4ea" />
    </svg>
  );
}

function Igel() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <ellipse cx="108" cy="96" rx="52" ry="36" fill="#8a5a32" />
      <path d="M70 78l-8-22 18 12 8-24 10 22 16-20 4 22 18-16 2 20 16-10-2 18" fill="#6b4426" />
      <circle cx="70" cy="96" r="22" fill="#f3d2b0" />
      <circle cx="64" cy="92" r="3" fill="#243028" />
      <circle cx="78" cy="92" r="3" fill="#243028" />
      <path d="M66 102h12" stroke="#243028" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function Lampe() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <path d="M58 78h84l-12 28H70z" fill="#f2c14e" />
      <rect x="94" y="106" width="12" height="28" fill="#5c4032" />
      <rect x="72" y="132" width="56" height="10" rx="4" fill="#5c4032" />
      <circle cx="100" cy="48" r="10" fill="#fff4c2" />
    </svg>
  );
}

function Mond() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <rect x="36" y="22" width="128" height="116" rx="28" fill="#1d3a5f" />
      <mask id="mondCut">
        <circle cx="96" cy="80" r="36" fill="white" />
        <circle cx="116" cy="66" r="30" fill="black" />
      </mask>
      <circle cx="96" cy="80" r="36" fill="#f6e7a8" mask="url(#mondCut)" />
      <circle cx="58" cy="46" r="2.4" fill="#fffdf8" />
      <circle cx="146" cy="54" r="2" fill="#fffdf8" />
      <circle cx="68" cy="118" r="1.8" fill="#fffdf8" />
    </svg>
  );
}

function Nest() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <ellipse cx="100" cy="108" rx="62" ry="28" fill="#8a5a32" />
      <ellipse cx="100" cy="100" rx="48" ry="18" fill="#c4925a" />
      <ellipse cx="82" cy="92" rx="16" ry="12" fill="#d7ecf5" />
      <ellipse cx="116" cy="90" rx="16" ry="12" fill="#f7f1e6" />
      <path d="M48 112c10 8 20 4 28-2M150 114c-12 8-24 2-30-4" stroke="#6b4426" strokeWidth="6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function Oma() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <ellipse cx="100" cy="58" rx="40" ry="22" fill="#d9dde2" />
      <circle cx="100" cy="86" r="36" fill="#f3d2b0" />
      <circle cx="86" cy="84" r="4" fill="#243028" />
      <circle cx="114" cy="84" r="4" fill="#243028" />
      <circle cx="78" cy="84" r="12" fill="none" stroke="#5c4032" strokeWidth="3" />
      <circle cx="122" cy="84" r="12" fill="none" stroke="#5c4032" strokeWidth="3" />
      <path d="M78 84h44" stroke="#5c4032" strokeWidth="3" />
      <path d="M90 100c8 8 16 8 22 0" stroke="#243028" strokeWidth="3" fill="none" strokeLinecap="round" />
      <ellipse cx="74" cy="96" rx="6" ry="3" fill="#f0b6b0" />
      <ellipse cx="126" cy="96" rx="6" ry="3" fill="#f0b6b0" />
    </svg>
  );
}

function Rose() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <path d="M100 78v62" stroke="#3d8f5f" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="78" cy="110" rx="16" ry="8" fill="#3d8f5f" transform="rotate(-30 78 110)" />
      <circle cx="100" cy="62" r="16" fill="#c4364e" />
      <circle cx="84" cy="70" r="14" fill="#e25b45" />
      <circle cx="116" cy="70" r="14" fill="#e25b45" />
      <circle cx="92" cy="50" r="12" fill="#e25b45" />
      <circle cx="112" cy="50" r="12" fill="#e25b45" />
    </svg>
  );
}

function Auto() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <rect x="30" y="78" width="140" height="36" rx="12" fill="#3a8fbf" />
      <path d="M62 78l18-30h48l20 30" fill="#9fd4ea" />
      <circle cx="64" cy="116" r="16" fill="#243028" />
      <circle cx="140" cy="116" r="16" fill="#243028" />
      <circle cx="64" cy="116" r="7" fill="#d7e4ea" />
      <circle cx="140" cy="116" r="7" fill="#d7e4ea" />
    </svg>
  );
}

function Blume() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <rect x="94" y="78" width="12" height="62" rx="6" fill="#3d8f5f" />
      <ellipse cx="70" cy="118" rx="22" ry="10" fill="#3d8f5f" transform="rotate(-30 70 118)" />
      <circle cx="100" cy="62" r="16" fill="#f2c14e" />
      <circle cx="100" cy="34" r="16" fill="#e57aa0" />
      <circle cx="128" cy="54" r="16" fill="#e57aa0" />
      <circle cx="118" cy="84" r="16" fill="#e57aa0" />
      <circle cx="82" cy="84" r="16" fill="#e57aa0" />
      <circle cx="72" cy="54" r="16" fill="#e57aa0" />
      <circle cx="100" cy="62" r="12" fill="#f2c14e" />
    </svg>
  );
}

function Banane() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <path
        d="M48 48c18 8 28 28 30 52 8 28 36 46 70 40-8 14-40 18-62 4-28-16-46-48-48-78 0-8 4-16 10-18z"
        fill="#f2c14e"
      />
      <path d="M52 50c8-10 18-14 24-8" stroke="#5c4032" strokeWidth="6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function Tomate() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <circle cx="100" cy="92" r="48" fill="#e25b45" />
      <path d="M100 44l10 22h-20z" fill="#3d8f5f" />
      <path d="M78 58c8 8 14 10 22 8 8 2 14 0 22-8-6 4-12 4-22 2-8 4-16 4-22-2z" fill="#3d8f5f" />
      <ellipse cx="82" cy="82" rx="10" ry="6" fill="#f6b2a6" opacity="0.7" />
    </svg>
  );
}

function Elefant() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <ellipse cx="108" cy="96" rx="58" ry="40" fill="#8aa0a8" />
      <circle cx="62" cy="78" r="28" fill="#8aa0a8" />
      <ellipse cx="40" cy="84" rx="16" ry="22" fill="#7d939c" />
      <path d="M48 96c-2 22 8 36 18 40" stroke="#6d828a" strokeWidth="12" fill="none" strokeLinecap="round" />
      <circle cx="54" cy="74" r="4" fill="#243028" />
      <rect x="78" y="118" width="12" height="22" rx="4" fill="#6d828a" />
      <rect x="128" y="118" width="12" height="22" rx="4" fill="#6d828a" />
    </svg>
  );
}

function Sonne() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <g stroke="#f0a202" strokeWidth="8" strokeLinecap="round">
        <path d="M100 18v22M100 122v20M42 80H22M178 80h-20M52 36l14 14M148 36l-14 14M52 124l14-14M148 124l-14-14" />
      </g>
      <circle cx="100" cy="80" r="34" fill="#f2c14e" />
    </svg>
  );
}

const pictures: Record<string, () => ReactElement> = {
  apfel: Apfel,
  ball: Ball,
  ente: Ente,
  fisch: Fisch,
  haus: Haus,
  igel: Igel,
  lampe: Lampe,
  mond: Mond,
  nest: Nest,
  oma: Oma,
  rose: Rose,
  sonne: Sonne,
  auto: Auto,
  blume: Blume,
  banane: Banane,
  tomate: Tomate,
  elefant: Elefant,
};

export function Picture({ id }: PictureProps) {
  const Draw = pictures[id];
  if (!Draw) return null;
  return (
    <div className="sticker">
      <Draw />
    </div>
  );
}

export function TenFrames({ n }: { n: number }) {
  const frames = n <= 10 ? [n] : [10, n - 10];
  return (
    <div className="frames" aria-hidden>
      {frames.map((filled, frameIndex) => (
        <div className="ten-frame" key={frameIndex}>
          {Array.from({ length: 10 }, (_, dot) => (
            <span
              key={dot}
              className={dot < filled ? "dot on" : "dot"}
              style={{ animationDelay: `${dot * 28}ms` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
