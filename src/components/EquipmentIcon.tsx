/* Flat equipment illustrations (original artwork) used for pickers and filters. */
const METAL = "#8fa0b3";
const DARK = "#55657a";
const ACCENT = "var(--accent)";

const ICONS: Record<string, React.ReactNode> = {
  "body only": (
    <g>
      <circle cx="32" cy="12" r="6" fill={ACCENT} />
      <path d="M32 19v20M32 24l-13-6M32 24l13-6M32 39l-9 17M32 39l9 17" stroke={METAL} strokeWidth="5" strokeLinecap="round" fill="none" />
    </g>
  ),
  dumbbell: (
    <g>
      <rect x="20" y="29" width="24" height="6" rx="2" fill={METAL} />
      <rect x="8" y="18" width="7" height="28" rx="2" fill={DARK} />
      <rect x="14" y="21" width="6" height="22" rx="2" fill={METAL} />
      <rect x="49" y="18" width="7" height="28" rx="2" fill={DARK} />
      <rect x="44" y="21" width="6" height="22" rx="2" fill={METAL} />
    </g>
  ),
  barbell: (
    <g>
      <rect x="2" y="30" width="60" height="4" rx="2" fill={METAL} />
      <rect x="9" y="16" width="6" height="32" rx="2" fill={DARK} />
      <rect x="15" y="20" width="4" height="24" rx="1.5" fill={ACCENT} />
      <rect x="49" y="16" width="6" height="32" rx="2" fill={DARK} />
      <rect x="45" y="20" width="4" height="24" rx="1.5" fill={ACCENT} />
    </g>
  ),
  "e-z curl bar": (
    <g>
      <path d="M4 32h14l5-5 5 10 5-10 5 10 5-5h17" stroke={METAL} strokeWidth="4" fill="none" strokeLinejoin="round" />
      <rect x="6" y="20" width="5" height="24" rx="2" fill={DARK} />
      <rect x="53" y="20" width="5" height="24" rx="2" fill={DARK} />
    </g>
  ),
  kettlebells: (
    <g>
      <path d="M22 26c0-14 20-14 20 0" stroke={DARK} strokeWidth="5" fill="none" />
      <circle cx="32" cy="39" r="17" fill={DARK} />
      <ellipse cx="26" cy="34" rx="4" ry="6" fill={METAL} opacity=".5" />
    </g>
  ),
  cable: (
    <g>
      <rect x="10" y="4" width="6" height="56" rx="2" fill={DARK} />
      <rect x="10" y="4" width="40" height="6" rx="2" fill={DARK} />
      <circle cx="46" cy="14" r="5" fill={METAL} />
      <path d="M46 19v22" stroke={METAL} strokeWidth="2" />
      <path d="M38 41h16" stroke={ACCENT} strokeWidth="5" strokeLinecap="round" />
      <rect x="18" y="36" width="10" height="20" rx="1" fill={METAL} />
      <path d="M18 41h10M18 46h10M18 51h10" stroke={DARK} strokeWidth="1.5" />
    </g>
  ),
  machine: (
    <g>
      <rect x="8" y="6" width="6" height="52" rx="2" fill={DARK} />
      <rect x="8" y="6" width="44" height="6" rx="2" fill={DARK} />
      <rect x="40" y="18" width="10" height="26" rx="2" fill={METAL} />
      <path d="M40 24h10M40 30h10M40 36h10" stroke={DARK} strokeWidth="1.5" />
      <rect x="18" y="38" width="18" height="6" rx="2" fill={ACCENT} />
      <rect x="22" y="44" width="5" height="14" fill={DARK} />
      <rect x="16" y="20" width="5" height="18" rx="2" fill={ACCENT} />
    </g>
  ),
  bands: (
    <g>
      <path d="M6 40c10-14 20 6 30-6s16-10 22-4" stroke="#ff6b4a" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M6 40c10-14 20 6 30-6s16-10 22-4" stroke="#ffb199" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
  ),
  "medicine ball": (
    <g>
      <circle cx="32" cy="32" r="22" fill={DARK} />
      <path d="M10 32h44M32 10c-9 8-9 36 0 44M32 10c9 8 9 36 0 44" stroke={ACCENT} strokeWidth="2.5" fill="none" />
    </g>
  ),
  "exercise ball": (
    <g>
      <circle cx="32" cy="34" r="24" fill="#5aa9e6" />
      <ellipse cx="24" cy="25" rx="7" ry="9" fill="#fff" opacity=".3" />
      <ellipse cx="32" cy="60" rx="16" ry="2.5" fill="#000" opacity=".3" />
    </g>
  ),
  "foam roll": (
    <g>
      <rect x="6" y="22" width="52" height="20" rx="10" fill="#5aa9e6" />
      <ellipse cx="52" cy="32" rx="6" ry="10" fill="#3d7fb3" />
      <path d="M16 22v20M26 22v20M36 22v20" stroke="#3d7fb3" strokeWidth="2" />
    </g>
  ),
  other: (
    <g>
      <circle cx="32" cy="32" r="20" fill={DARK} />
      <circle cx="32" cy="32" r="6" fill="var(--bg)" />
      <circle cx="32" cy="32" r="14" stroke={METAL} strokeWidth="2" fill="none" />
    </g>
  ),
};

export const EQUIPMENT_LABEL: Record<string, string> = {
  "body only": "Bodyweight", dumbbell: "Dumbbell", barbell: "Barbell", "e-z curl bar": "EZ bar",
  kettlebells: "Kettlebell", cable: "Cable", machine: "Machine", bands: "Band",
  "medicine ball": "Med ball", "exercise ball": "Swiss ball", "foam roll": "Foam roller", other: "Other",
};

export default function EquipmentIcon({ name, className = "h-10 w-10" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      {ICONS[name] ?? ICONS.other}
    </svg>
  );
}
