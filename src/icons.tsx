export function SpeakerIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden>
      <path d="M8 18h8l10-8v28L16 30H8z" fill="currentColor" />
      <path d="M32 16a12 12 0 0 1 0 16" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M37 11a18 18 0 0 1 0 26" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

export function HouseIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden>
      <path d="M8 22 24 8l16 14v16a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2z" fill="currentColor" />
      <rect x="20" y="26" width="8" height="14" rx="1" fill="#fffdf8" />
    </svg>
  );
}

export function AgainIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden>
      <path
        d="M14 24a12 12 0 1 0 4-9"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M14 10v8h8" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function GrownupIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden>
      <circle cx="24" cy="16" r="8" fill="currentColor" />
      <path d="M10 40c2-8 8-12 14-12s12 4 14 12" fill="currentColor" />
    </svg>
  );
}

export function MusicIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden>
      <path d="M18 34V14l18-4v20" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinejoin="round" />
      <circle cx="14" cy="34" r="5" fill="currentColor" />
      <circle cx="32" cy="30" r="5" fill="currentColor" />
      {muted ? <path d="M10 10l28 28" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" /> : null}
    </svg>
  );
}

export function LockIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden>
      <rect x="12" y="22" width="24" height="18" rx="4" fill="currentColor" />
      <path d="M18 22v-6a6 6 0 0 1 12 0v6" fill="none" stroke="currentColor" strokeWidth="3.5" />
    </svg>
  );
}

export function StarIcon({ kind }: { kind: "wait" | "gold" | "soft" }) {
  return (
    <svg viewBox="0 0 24 24" className={`star star-${kind}`} aria-hidden>
      <path d="M12 2.4 14.7 8.7 21.5 9.4 16.5 14l1.4 6.6L12 17.4 6.1 20.6 7.5 14 2.5 9.4 9.3 8.7Z" />
    </svg>
  );
}
