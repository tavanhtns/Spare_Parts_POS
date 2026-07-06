/** SVG mockup illustrations for spare parts, keyed by SKU prefix */
const PART_IMAGES: Record<string, React.ReactNode> = {
  OIL: (
    <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full p-2">
      <rect x="30" y="8" width="20" height="8" rx="3" fill="#f87171"/>
      <rect x="26" y="16" width="28" height="48" rx="6" fill="#ef4444"/>
      <rect x="30" y="20" width="8" height="36" rx="3" fill="#fca5a5" opacity="0.5"/>
      <rect x="26" y="38" width="28" height="4" rx="1" fill="#dc2626"/>
      <text x="40" y="56" textAnchor="middle" fontSize="8" fill="white" fontWeight="bold">10W40</text>
    </svg>
  ),
  FLT: (
    <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full p-2">
      <ellipse cx="40" cy="20" rx="22" ry="8" fill="#60a5fa"/>
      <rect x="18" y="20" width="44" height="36" fill="#3b82f6"/>
      <ellipse cx="40" cy="56" rx="22" ry="8" fill="#2563eb"/>
      {[28,34,40,46,52].map(y => (
        <line key={y} x1="18" y1={y} x2="62" y2={y} stroke="#93c5fd" strokeWidth="1.5" opacity="0.6"/>
      ))}
      <rect x="34" y="12" width="12" height="8" rx="2" fill="#1d4ed8"/>
    </svg>
  ),
  BRK: (
    <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full p-2">
      <path d="M20 25 Q40 15 60 25 L60 58 Q40 68 20 58 Z" fill="#6b7280"/>
      <path d="M24 28 Q40 20 56 28 L56 55 Q40 63 24 55 Z" fill="#f97316"/>
      <circle cx="40" cy="41" r="10" fill="#374151"/>
      <circle cx="40" cy="41" r="5" fill="#6b7280"/>
      <circle cx="40" cy="41" r="2" fill="#9ca3af"/>
    </svg>
  ),
  SPK: (
    <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full p-2">
      <rect x="32" y="8" width="16" height="10" rx="3" fill="#9ca3af"/>
      <rect x="30" y="18" width="20" height="24" rx="4" fill="#6b7280"/>
      <rect x="34" y="18" width="4" height="24" fill="#d1d5db" opacity="0.4"/>
      <rect x="36" y="42" width="8" height="18" rx="3" fill="#4b5563"/>
      <path d="M36 58 L40 48 L44 58" fill="#fbbf24"/>
      <line x1="38" y1="60" x2="42" y2="60" stroke="#fbbf24" strokeWidth="2"/>
    </svg>
  ),
  BLT: (
    <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full p-2">
      <ellipse cx="25" cy="40" rx="14" ry="20" fill="none" stroke="#374151" strokeWidth="5"/>
      <ellipse cx="55" cy="40" rx="10" ry="14" fill="none" stroke="#374151" strokeWidth="5"/>
      <line x1="25" y1="20" x2="55" y2="26" stroke="#374151" strokeWidth="5"/>
      <line x1="25" y1="60" x2="55" y2="54" stroke="#374151" strokeWidth="5"/>
      <ellipse cx="25" cy="40" rx="14" ry="20" fill="none" stroke="#6b7280" strokeWidth="2"/>
      <ellipse cx="55" cy="40" rx="10" ry="14" fill="none" stroke="#6b7280" strokeWidth="2"/>
    </svg>
  ),
  CLT: (
    <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full p-2">
      <circle cx="40" cy="40" r="28" fill="#4b5563"/>
      <circle cx="40" cy="40" r="28" fill="none" stroke="#9ca3af" strokeWidth="2"/>
      <circle cx="40" cy="40" r="18" fill="#6b7280"/>
      <circle cx="40" cy="40" r="8" fill="#374151"/>
      <circle cx="40" cy="40" r="4" fill="#9ca3af"/>
      {[0,60,120,180,240,300].map(a => {
        const rad = a * Math.PI / 180;
        return <line key={a} x1={40 + 11*Math.cos(rad)} y1={40 + 11*Math.sin(rad)} x2={40 + 17*Math.cos(rad)} y2={40 + 17*Math.sin(rad)} stroke="#9ca3af" strokeWidth="3" strokeLinecap="round"/>;
      })}
    </svg>
  ),
  RAD: (
    <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full p-2">
      <circle cx="40" cy="36" r="22" fill="#e5e7eb"/>
      <circle cx="40" cy="36" r="22" fill="none" stroke="#9ca3af" strokeWidth="3"/>
      <circle cx="40" cy="36" r="15" fill="#d1d5db"/>
      <circle cx="40" cy="36" r="8" fill="#9ca3af"/>
      <rect x="30" y="55" width="20" height="12" rx="4" fill="#6b7280"/>
      <rect x="34" y="52" width="12" height="6" rx="2" fill="#4b5563"/>
    </svg>
  ),
  CAM: (
    <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full p-2">
      {[10,22,34,46,58].map((x, i) => (
        <g key={x}>
          <rect x={x} y={i%2===0?28:36} width="14" height="16" rx="5" fill="#6b7280" stroke="#9ca3af" strokeWidth="1.5"/>
          <rect x={x+4} y={i%2===0?32:40} width="6" height="8" rx="2" fill="#374151"/>
        </g>
      ))}
    </svg>
  ),
  TRM: (
    <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full p-2">
      <path d="M10 50 Q20 30 50 32 L65 35" stroke="#6b7280" strokeWidth="10" fill="none" strokeLinecap="round"/>
      <path d="M10 50 Q20 30 50 32 L65 35" stroke="#9ca3af" strokeWidth="6" fill="none" strokeLinecap="round"/>
      <ellipse cx="65" cy="35" rx="6" ry="10" fill="#4b5563"/>
      <ellipse cx="65" cy="35" rx="4" ry="7" fill="#374151"/>
    </svg>
  ),
};

const FALLBACK = (
  <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full p-2">
    <circle cx="40" cy="40" r="26" fill="#f1f5f9" stroke="#e2e8f0" strokeWidth="2"/>
    <path d="M28 44 C28 36 36 30 40 30 C44 30 52 36 52 44" stroke="#94a3b8" strokeWidth="3" fill="none" strokeLinecap="round"/>
    <circle cx="40" cy="46" r="4" fill="#94a3b8"/>
  </svg>
);

export function getPartImage(sku: string): React.ReactNode {
  const prefix = sku.split('-')[0];
  return PART_IMAGES[prefix] ?? FALLBACK;
}
