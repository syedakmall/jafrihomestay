/**
 * Flat drawing of the semi-D, used until a real exterior photo is uploaded.
 * Our half has the accent roof and tint door; the neighbour's half is muted.
 */
export function HouseArt({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 600 440"
      className={className}
      role="img"
      aria-label="Lukisan rumah Semi-D Jafri's Homestay"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* sun */}
      <circle cx="488" cy="86" r="38" fill="var(--tint)" />
      {/* clouds */}
      <path
        d="M70 92 h70 a16 16 0 0 0 -22 -20 a22 22 0 0 0 -40 6 a14 14 0 0 0 -8 14 Z"
        fill="var(--white)"
      />
      {/* ground */}
      <rect x="0" y="378" width="600" height="62" fill="var(--well-deep)" />
      <path d="M0 378 H600" stroke="var(--ink)" strokeWidth="3" />

      {/* neighbour half */}
      <rect x="84" y="200" width="216" height="178" fill="var(--well-deep)" stroke="var(--ink)" strokeWidth="3" />
      <path d="M60 206 L190 112 L300 112 L300 206 Z" fill="var(--go)" stroke="var(--ink)" strokeWidth="3" />
      <rect x="112" y="248" width="64" height="52" rx="4" fill="var(--paper)" stroke="var(--ink)" strokeWidth="3" />
      <path d="M144 248 V300" stroke="var(--ink)" strokeWidth="3" />
      <rect x="206" y="294" width="44" height="84" rx="4" fill="var(--go)" stroke="var(--ink)" strokeWidth="3" />

      {/* our half */}
      <rect x="300" y="200" width="216" height="178" fill="var(--well)" stroke="var(--ink)" strokeWidth="3" />
      <path d="M300 206 L300 112 L410 112 L540 206 Z" fill="var(--accent)" stroke="var(--ink)" strokeWidth="3" />
      <path d="M318 150 H400 M318 176 H460" stroke="var(--accent-deep)" strokeWidth="3" />
      {/* porch */}
      <path d="M338 276 H424" stroke="var(--ink)" strokeWidth="6" />
      <rect x="360" y="288" width="44" height="90" rx="22" fill="var(--tint)" stroke="var(--ink)" strokeWidth="3" />
      <circle cx="394" cy="336" r="3.5" fill="var(--ink)" />
      {/* window with curtains */}
      <rect x="436" y="240" width="62" height="58" rx="4" fill="var(--white)" stroke="var(--ink)" strokeWidth="3" />
      <path d="M440 244 Q452 270 446 294 L440 294 Z M494 244 Q482 270 488 294 L494 294 Z" fill="var(--tint)" />
      <path d="M436 298 H498" stroke="var(--ink)" strokeWidth="5" />
      {/* plant */}
      <path d="M448 346 c-14 -10 -16 -30 -6 -38 c8 8 10 24 6 38 Z" fill="var(--accent)" stroke="var(--ink)" strokeWidth="2.5" />
      <path d="M454 346 c12 -12 26 -14 32 -6 c-8 8 -22 10 -32 6 Z" fill="var(--accent)" stroke="var(--ink)" strokeWidth="2.5" />
      <path d="M440 348 H470 L466 378 H444 Z" fill="var(--go)" stroke="var(--ink)" strokeWidth="3" />

      {/* fence */}
      <path d="M14 352 H84 M516 352 H590 M28 338 V378 M56 338 V378 M540 338 V378 M568 338 V378" stroke="var(--ink)" strokeWidth="3" />

      {/* house number sign */}
      <path d="M560 300 V378" stroke="var(--ink)" strokeWidth="3" />
      <rect x="536" y="272" width="48" height="34" rx="8" fill="var(--white)" stroke="var(--ink)" strokeWidth="3" />
      <text
        x="560"
        y="296"
        textAnchor="middle"
        fontSize="17"
        fontWeight="700"
        fill="var(--ink)"
        fontFamily="var(--font-display-face), system-ui, sans-serif"
      >
        No 2
      </text>
    </svg>
  );
}

/** Flat drawing of a resort condo block with our unit lit tint, for stays of kind "condo". */
export function CondoArt({ className = "" }: { className?: string }) {
  const floors = 8;
  const rows = Array.from({ length: floors }, (_, i) => i);
  return (
    <svg
      viewBox="0 0 600 440"
      className={className}
      role="img"
      aria-label="Lukisan kondo resort"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="96" cy="84" r="34" fill="var(--tint)" />
      <path d="M430 74 h66 a15 15 0 0 0 -20 -18 a21 21 0 0 0 -38 6 a13 13 0 0 0 -8 12 Z" fill="var(--white)" />

      {/* tower */}
      <rect x="196" y="58" width="208" height="320" rx="6" fill="var(--well)" stroke="var(--ink)" strokeWidth="3" />
      <rect x="186" y="46" width="228" height="16" rx="4" fill="var(--accent)" stroke="var(--ink)" strokeWidth="3" />
      {rows.map((r) => {
        const y = 76 + r * 36;
        const ours = r === 0; // top-most drawn floor stands in for level 8
        return (
          <g key={r}>
            {[214, 262, 310, 358].map((x, c) => {
              const lit = ours && c === 2;
              return (
                <rect
                  key={x}
                  x={x}
                  y={y}
                  width="30"
                  height="22"
                  rx="3"
                  fill={lit ? "var(--tint)" : "var(--white)"}
                  stroke="var(--ink)"
                  strokeWidth={lit ? 3 : 2}
                />
              );
            })}
            <path d={`M206 ${y + 28} H394`} stroke="var(--go)" strokeWidth="2" />
          </g>
        );
      })}
      {/* heart over our unit */}
      <path d="M325 62 c-4 -6 -12 -4 -12 2 c0 5 7 9 12 13 c5 -4 12 -8 12 -13 c0 -6 -8 -8 -12 -2 Z" fill="var(--accent-deep)" />
      <rect x="282" y="334" width="36" height="44" rx="4" fill="var(--go)" stroke="var(--ink)" strokeWidth="3" />

      {/* ground + pool */}
      <rect x="0" y="378" width="600" height="62" fill="var(--well-deep)" />
      <path d="M0 378 H600" stroke="var(--ink)" strokeWidth="3" />
      <rect x="398" y="392" width="168" height="34" rx="17" fill="var(--accent)" stroke="var(--ink)" strokeWidth="3" />
      <path d="M418 410 q10 -8 20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke="var(--white)" strokeWidth="3" />

      {/* palm */}
      <path d="M118 378 C122 330 126 300 138 262" stroke="var(--ink)" strokeWidth="6" />
      <path d="M138 262 c-30 -10 -52 4 -60 18 c22 -8 42 -8 60 -18 Z" fill="var(--accent)" stroke="var(--ink)" strokeWidth="2.5" />
      <path d="M138 262 c26 -18 52 -10 62 2 c-22 -2 -42 -2 -62 -2 Z" fill="var(--accent)" stroke="var(--ink)" strokeWidth="2.5" />
      <path d="M138 262 c-8 -26 6 -46 20 -52 c-6 20 -10 36 -20 52 Z" fill="var(--accent)" stroke="var(--ink)" strokeWidth="2.5" />
      <path d="M138 262 c-24 -20 -40 -16 -50 -8 c20 0 34 4 50 8 Z" fill="var(--accent)" stroke="var(--ink)" strokeWidth="2.5" />
    </svg>
  );
}

export function StayArt({ kind, className = "" }: { kind: string; className?: string }) {
  return kind === "condo" ? <CondoArt className={className} /> : <HouseArt className={className} />;
}
