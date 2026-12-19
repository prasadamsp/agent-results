export type BopsiMood = "idle" | "happy" | "think" | "cheer";

export function Bopsi({ mood, size = 150 }: { mood: BopsiMood; size?: number }) {
  const smile = mood === "happy" || mood === "cheer";
  return (
    <svg className={`pip pip-${mood}`} width={size} height={size} viewBox="0 0 120 132" aria-hidden>
      {mood === "cheer" ? (
        <>
          <ellipse cx="18" cy="74" rx="12" ry="8" fill="#5eaf68" transform="rotate(-40 18 74)" />
          <ellipse cx="102" cy="74" rx="12" ry="8" fill="#5eaf68" transform="rotate(40 102 74)" />
        </>
      ) : null}
      <ellipse cx="40" cy="114" rx="14" ry="8" fill="#3f8f55" />
      <ellipse cx="80" cy="114" rx="14" ry="8" fill="#3f8f55" />
      <ellipse cx="60" cy="78" rx="40" ry="36" fill="#67b86e" />
      <ellipse cx="60" cy="88" rx="24" ry="18" fill="#e7f6d4" />
      <ellipse cx="44" cy="70" rx="11" ry="12" fill="#fffdf8" />
      <ellipse cx="76" cy="70" rx="11" ry="12" fill="#fffdf8" />
      {smile ? (
        <>
          <path d="M36 70c4-8 12-8 16 0" stroke="#243028" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M68 70c4-8 12-8 16 0" stroke="#243028" strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="44" cy="72" r="4.5" fill="#243028" />
          <circle cx="76" cy="72" r="4.5" fill="#243028" />
        </>
      )}
      {mood === "think" ? (
        <path d="M38 58h12" stroke="#243028" strokeWidth="3" strokeLinecap="round" />
      ) : null}
      <ellipse cx="30" cy="86" rx="7" ry="4" fill="#f3b7ae" />
      <ellipse cx="90" cy="86" rx="7" ry="4" fill="#f3b7ae" />
      {mood === "think" ? (
        <path d="M50 100h20" stroke="#243028" strokeWidth="3" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M46 96c8 12 20 12 28 0" stroke="#243028" strokeWidth="3" fill="none" strokeLinecap="round" />
      )}
      <ellipse cx="60" cy="30" rx="10" ry="7" fill="#2f7a45" />
      <path d="M60 34c8 10 8 16 0 20-8-4-8-10 0-20z" fill="#3d8f5f" />
    </svg>
  );
}
