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

function Schaf() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <ellipse cx="108" cy="96" rx="52" ry="34" fill="#f4f0e6" stroke="#243028" strokeWidth="4" />
      <circle cx="62" cy="86" r="22" fill="#f4f0e6" stroke="#243028" strokeWidth="4" />
      <circle cx="56" cy="82" r="3.5" fill="#243028" />
      <rect x="86" y="122" width="10" height="18" rx="3" fill="#c4b8a4" />
      <rect x="124" y="122" width="10" height="18" rx="3" fill="#c4b8a4" />
    </svg>
  );
}

function Schuh() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <path d="M48 78h54l18 22h46c10 0 16 8 16 16v8H48z" fill="#3a8fbf" />
      <path d="M48 108h132" stroke="#243028" strokeWidth="4" />
      <path d="M70 78c8-18 28-22 40-8" fill="none" stroke="#243028" strokeWidth="4" />
    </svg>
  );
}

function Stern() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <path d="M100 22 118 68 168 70 128 100 142 148 100 120 58 148 72 100 32 70 82 68Z" fill="#f0b429" stroke="#243028" strokeWidth="4" />
    </svg>
  );
}

function Stift() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <rect x="86" y="28" width="28" height="88" rx="6" fill="#f0b429" stroke="#243028" strokeWidth="4" />
      <path d="M86 116h28l-14 24z" fill="#f4e2c4" stroke="#243028" strokeWidth="4" />
      <rect x="86" y="28" width="28" height="16" fill="#e25b45" />
    </svg>
  );
}

function Spinne() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <circle cx="100" cy="84" r="22" fill="#243028" />
      <circle cx="100" cy="58" r="14" fill="#243028" />
      <g stroke="#243028" strokeWidth="5" strokeLinecap="round">
        <path d="M82 74 48 52M82 88 44 88M84 100 52 124M118 74 152 52M118 88 156 88M116 100 148 124" />
      </g>
    </svg>
  );
}

function Spiegel() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <ellipse cx="100" cy="78" rx="42" ry="50" fill="#d7eef8" stroke="#243028" strokeWidth="5" />
      <rect x="92" y="124" width="16" height="18" rx="3" fill="#8d4e2a" />
    </svg>
  );
}

function Schere() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <circle cx="70" cy="108" r="16" fill="none" stroke="#243028" strokeWidth="5" />
      <circle cx="118" cy="108" r="16" fill="none" stroke="#243028" strokeWidth="5" />
      <path d="M78 96 128 36M110 96 62 36" stroke="#8aa0a8" strokeWidth="8" strokeLinecap="round" />
    </svg>
  );
}

function Stuhl() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <rect x="62" y="36" width="16" height="70" rx="4" fill="#8d4e2a" />
      <rect x="62" y="78" width="78" height="16" rx="4" fill="#c47a45" />
      <rect x="70" y="94" width="12" height="36" fill="#8d4e2a" />
      <rect x="120" y="94" width="12" height="36" fill="#8d4e2a" />
    </svg>
  );
}

function Pferd() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <ellipse cx="108" cy="96" rx="50" ry="28" fill="#a56b3c" />
      <path d="M70 86c-8-28 8-48 28-40 8 4 10 16 6 24" fill="#a56b3c" />
      <circle cx="78" cy="62" r="3.5" fill="#243028" />
      <rect x="78" y="116" width="10" height="22" fill="#8d4e2a" />
      <rect x="128" y="116" width="10" height="22" fill="#8d4e2a" />
    </svg>
  );
}

function Chor() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <circle cx="64" cy="70" r="16" fill="#f2c14e" />
      <circle cx="100" cy="62" r="18" fill="#e07a3d" />
      <circle cx="138" cy="70" r="16" fill="#3a8fbf" />
      <path d="M48 118c8-22 24-28 32-28s22 8 28 28M84 118c8-24 24-30 32-30s24 8 32 30" fill="#1f5c4d" />
    </svg>
  );
}

function Pflaume() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <ellipse cx="100" cy="92" rx="40" ry="46" fill="#6b3d8a" />
      <path d="M100 48c8-14 22-18 30-24" stroke="#5c4032" strokeWidth="6" fill="none" strokeLinecap="round" />
      <ellipse cx="128" cy="36" rx="16" ry="8" fill="#3d8f5f" transform="rotate(-20 128 36)" />
    </svg>
  );
}

function Erdbeere() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <path d="M100 40c36 8 52 40 40 72-10 26-70 26-80 0-12-32 4-64 40-72z" fill="#e25b45" />
      <path d="M78 48c8-16 36-16 44 0" fill="#3d8f5f" />
    </svg>
  );
}

function Ananas() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <ellipse cx="100" cy="96" rx="36" ry="46" fill="#f0b429" stroke="#243028" strokeWidth="4" />
      <path d="M100 28l-16 28h32zM84 40l-18 22h20M116 40l18 22h-20" fill="#3d8f5f" />
    </svg>
  );
}

function Schokolade() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <rect x="52" y="40" width="96" height="84" rx="8" fill="#6b3d2a" />
      <path d="M84 40v84M116 40v84M52 68h96M52 96h96" stroke="#8d5a3c" strokeWidth="4" />
    </svg>
  );
}

function Elefanten() {
  return <Elefant />;
}

function Regenbogen() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <path d="M30 120a70 70 0 0 1 140 0" fill="none" stroke="#e25b45" strokeWidth="10" />
      <path d="M44 120a56 56 0 0 1 112 0" fill="none" stroke="#f0b429" strokeWidth="10" />
      <path d="M58 120a42 42 0 0 1 84 0" fill="none" stroke="#3a8fbf" strokeWidth="10" />
    </svg>
  );
}

function Waschbaer() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <circle cx="100" cy="86" r="40" fill="#8aa0a8" />
      <ellipse cx="78" cy="82" rx="14" ry="10" fill="#243028" />
      <ellipse cx="122" cy="82" rx="14" ry="10" fill="#243028" />
      <circle cx="78" cy="82" r="4" fill="#fffdf8" />
      <circle cx="122" cy="82" r="4" fill="#fffdf8" />
      <ellipse cx="100" cy="104" rx="10" ry="7" fill="#f4f0e6" />
    </svg>
  );
}

function Lokomotive() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <rect x="36" y="58" width="88" height="52" rx="8" fill="#e25b45" />
      <rect x="124" y="74" width="40" height="36" rx="6" fill="#3a8fbf" />
      <circle cx="64" cy="118" r="14" fill="#243028" />
      <circle cx="112" cy="118" r="14" fill="#243028" />
      <rect x="52" y="36" width="16" height="24" fill="#243028" />
    </svg>
  );
}

function Marienkaefer() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <ellipse cx="100" cy="90" rx="46" ry="36" fill="#e25b45" />
      <path d="M100 54v72" stroke="#243028" strokeWidth="4" />
      <circle cx="100" cy="58" r="14" fill="#243028" />
      <circle cx="82" cy="82" r="6" fill="#243028" />
      <circle cx="118" cy="98" r="6" fill="#243028" />
    </svg>
  );
}

function Feuerwehr() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <rect x="34" y="62" width="132" height="48" rx="8" fill="#e25b45" />
      <rect x="46" y="72" width="36" height="22" rx="3" fill="#d7eef8" />
      <circle cx="68" cy="118" r="12" fill="#243028" />
      <circle cx="132" cy="118" r="12" fill="#243028" />
    </svg>
  );
}

function Schmetterling() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <ellipse cx="68" cy="78" rx="32" ry="24" fill="#f0b429" />
      <ellipse cx="132" cy="78" rx="32" ry="24" fill="#e07a3d" />
      <ellipse cx="100" cy="86" rx="8" ry="28" fill="#243028" />
    </svg>
  );
}

function Waschmaschine() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <rect x="52" y="28" width="96" height="108" rx="10" fill="#d7eef8" stroke="#243028" strokeWidth="4" />
      <circle cx="100" cy="90" r="28" fill="#fffdf8" stroke="#3a8fbf" strokeWidth="6" />
    </svg>
  );
}

function Hubschrauber() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <ellipse cx="100" cy="92" rx="48" ry="22" fill="#3a8fbf" />
      <path d="M40 58h120" stroke="#243028" strokeWidth="6" strokeLinecap="round" />
      <path d="M100 58v16" stroke="#243028" strokeWidth="5" />
      <rect x="140" y="84" width="28" height="8" fill="#243028" />
    </svg>
  );
}

function Kindergarten() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden>
      <rect x="48" y="70" width="104" height="58" fill="#f4e2c4" stroke="#243028" strokeWidth="4" />
      <path d="M40 70 100 28 160 70" fill="#e25b45" />
      <rect x="88" y="92" width="24" height="36" fill="#8d4e2a" />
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
  schaf: Schaf,
  schuh: Schuh,
  stern: Stern,
  stift: Stift,
  spinne: Spinne,
  spiegel: Spiegel,
  schere: Schere,
  stuhl: Stuhl,
  pferd: Pferd,
  chor: Chor,
  pflaume: Pflaume,
  erdbeere: Erdbeere,
  ananas: Ananas,
  schokolade: Schokolade,
  elefanten: Elefanten,
  regenbogen: Regenbogen,
  waschbaer: Waschbaer,
  lokomotive: Lokomotive,
  marienkaefer: Marienkaefer,
  feuerwehr: Feuerwehr,
  schmetterling: Schmetterling,
  waschmaschine: Waschmaschine,
  hubschrauber: Hubschrauber,
  kindergarten: Kindergarten,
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
