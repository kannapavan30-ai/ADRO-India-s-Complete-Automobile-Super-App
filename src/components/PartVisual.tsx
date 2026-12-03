import React, { useState } from 'react';
import { BUNDLED_ACCESSORY_ASSETS } from '../data/bundledAssets';
import type { PartGraphicKind } from '../lib/partsCatalog';

interface PartVisualProps {
  imageUrl?: string;
  graphicKind?: PartGraphicKind;
  alt: string;
  brand?: string;
  className?: string;
}

const TechnicalPartSvg: React.FC<{ kind: PartGraphicKind; brand?: string }> = ({
  kind,
  brand,
}) => {
  switch (kind) {
    case 'oil-can':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full p-4" aria-hidden="true">
          <rect x="46" y="28" width="68" height="74" rx="10" fill="#0F172A" />
          <rect x="52" y="48" width="56" height="36" rx="4" fill="#DC2626" />
          <path d="M58 28 L58 18 L78 18 L78 28 Z" fill="#DC2626" />
          <path d="M92 28 L104 28 L104 42 C104 42 96 42 96 36 Z" fill="#334155" />
          <rect x="58" y="54" width="44" height="6" rx="2" fill="#FFFFFF" />
          <rect x="58" y="65" width="32" height="4" rx="2" fill="#FCA5A5" />
          <text
            x="80"
            y="78"
            textAnchor="middle"
            fontSize="8"
            fontWeight="700"
            fill="#FFFFFF"
            fontFamily="monospace"
          >
            {(brand || 'SYNTHETIC').slice(0, 10).toUpperCase()}
          </text>
        </svg>
      );

    case 'oil-filter':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full p-4" aria-hidden="true">
          <rect x="48" y="24" width="64" height="72" rx="10" fill="#DC2626" />
          <rect x="52" y="20" width="56" height="10" rx="3" fill="#0F172A" />
          <circle cx="80" cy="25" r="4" fill="#94A3B8" />
          <rect x="54" y="46" width="52" height="24" rx="3" fill="#FFFFFF" opacity="0.95" />
          <text
            x="80"
            y="60"
            textAnchor="middle"
            fontSize="8"
            fontWeight="800"
            fill="#0F172A"
            fontFamily="monospace"
          >
            OIL FILTER
          </text>
          <path d="M48 86 H112" stroke="#991B1B" strokeWidth="3" />
          <path d="M62 96 L72 96 L72 102 L88 102 L88 96 L98 96" stroke="#0F172A" strokeWidth="3" fill="none" />
        </svg>
      );

    case 'air-filter':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full p-4" aria-hidden="true">
          <rect x="30" y="24" width="100" height="72" rx="8" fill="#0F172A" />
          <rect x="38" y="32" width="84" height="56" rx="4" fill="#DC2626" opacity="0.18" />
          {Array.from({ length: 11 }).map((_, idx) => (
            <line
              key={idx}
              x1={44 + idx * 7}
              y1="34"
              x2={44 + idx * 7}
              y2="86"
              stroke="#DC2626"
              strokeWidth="3"
              strokeLinecap="round"
            />
          ))}
          <rect x="38" y="32" width="84" height="56" rx="4" fill="none" stroke="#E2E8F0" strokeWidth="2" />
        </svg>
      );

    case 'ac-filter':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full p-4" aria-hidden="true">
          <rect x="28" y="28" width="104" height="64" rx="6" fill="#E2E8F0" stroke="#475569" strokeWidth="3" />
          {Array.from({ length: 12 }).map((_, idx) => (
            <line
              key={idx}
              x1="34"
              y1={35 + idx * 4.6}
              x2="126"
              y2={35 + idx * 4.6}
              stroke="#64748B"
              strokeWidth="1.5"
            />
          ))}
          <path d="M52 20 L58 26 M80 18 L80 26 M108 20 L102 26" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'fuel-filter':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full p-4" aria-hidden="true">
          <rect x="52" y="22" width="56" height="74" rx="8" fill="#94A3B8" stroke="#334155" strokeWidth="3" />
          <rect x="56" y="38" width="48" height="28" fill="#FFFFFF" />
          <text x="80" y="55" textAnchor="middle" fontSize="8" fontWeight="800" fill="#0F172A" fontFamily="monospace">
            FUEL
          </text>
          <rect x="66" y="14" width="10" height="8" rx="2" fill="#475569" />
          <rect x="84" y="14" width="10" height="8" rx="2" fill="#475569" />
          <rect x="62" y="96" width="36" height="6" rx="2" fill="#0F172A" />
        </svg>
      );

    case 'brake-pad':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full p-4" aria-hidden="true">
          <path
            d="M32 62 C32 42 54 34 80 34 C106 34 128 42 128 62 L122 86 C108 78 52 78 38 86 Z"
            fill="#0F172A"
          />
          <path
            d="M42 60 C42 46 60 40 80 40 C100 40 118 46 118 60 L114 76 C100 70 60 70 46 76 Z"
            fill="#DC2626"
          />
          <line x1="80" y1="40" x2="80" y2="72" stroke="#0F172A" strokeWidth="3" />
          <circle cx="38" cy="54" r="4" fill="#E2E8F0" />
          <circle cx="122" cy="54" r="4" fill="#E2E8F0" />
        </svg>
      );

    case 'spark-plug':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full p-4" aria-hidden="true">
          <rect x="74" y="14" width="12" height="10" rx="2" fill="#94A3B8" />
          <rect x="70" y="24" width="20" height="32" rx="3" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="72" y1="34" x2="88" y2="34" stroke="#DC2626" strokeWidth="3" />
          <line x1="72" y1="42" x2="88" y2="42" stroke="#DC2626" strokeWidth="2" />
          <rect x="64" y="56" width="32" height="14" rx="2" fill="#334155" />
          <rect x="69" y="70" width="22" height="22" fill="#64748B" />
          <path d="M77 92 V102 H87" stroke="#0F172A" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'chain-kit':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full p-4" aria-hidden="true">
          <circle cx="62" cy="60" r="32" fill="none" stroke="#0F172A" strokeWidth="8" strokeDasharray="7 4" />
          <circle cx="62" cy="60" r="22" fill="none" stroke="#94A3B8" strokeWidth="3" />
          <circle cx="62" cy="60" r="10" fill="#0F172A" />
          <circle cx="112" cy="66" r="16" fill="none" stroke="#D97706" strokeWidth="6" strokeDasharray="5 3" />
          <path d="M62 28 L112 50 M62 92 L112 82" stroke="#D97706" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'headlight-led':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full p-4" aria-hidden="true">
          <circle cx="80" cy="60" r="34" fill="#0F172A" stroke="#CBD5E1" strokeWidth="4" />
          <circle cx="80" cy="60" r="24" fill="#1E293B" />
          <circle cx="80" cy="60" r="12" fill="#F8FAFC" />
          <path d="M56 60 H68 M92 60 H104" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'clutch-plate':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full p-4" aria-hidden="true">
          <circle cx="80" cy="60" r="34" fill="none" stroke="#475569" strokeWidth="10" strokeDasharray="8 5" />
          <circle cx="80" cy="60" r="22" fill="none" stroke="#DC2626" strokeWidth="5" />
          <circle cx="80" cy="60" r="10" fill="#0F172A" />
        </svg>
      );

    case 'battery':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full p-4" aria-hidden="true">
          <rect x="36" y="34" width="88" height="60" rx="6" fill="#0F172A" />
          <rect x="48" y="24" width="16" height="10" rx="2" fill="#DC2626" />
          <rect x="96" y="24" width="16" height="10" rx="2" fill="#334155" />
          <rect x="44" y="46" width="72" height="32" rx="4" fill="#FFFFFF" />
          <text x="80" y="66" textAnchor="middle" fontSize="11" fontWeight="800" fill="#DC2626" fontFamily="monospace">
            12V AGM
          </text>
        </svg>
      );

    case 'wiper':
    default:
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full p-4" aria-hidden="true">
          <path d="M26 78 Q80 42 134 52" stroke="#0F172A" strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M26 88 Q80 54 134 64" stroke="#334155" strokeWidth="5" fill="none" strokeLinecap="round" />
          <rect x="74" y="48" width="12" height="10" rx="2" fill="#DC2626" />
        </svg>
      );
  }
};

export const PartVisual: React.FC<PartVisualProps> = ({
  imageUrl,
  graphicKind,
  alt,
  brand,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={(e) => {
          const el = e.currentTarget as HTMLImageElement;
          if (graphicKind) {
            setImgFailed(true);
            return;
          }
          el.onerror = null;
          el.src = BUNDLED_ACCESSORY_ASSETS.akrapovic[0];
        }}
        className={`w-full h-full object-cover object-center ${className}`}
      />
    );
  }

  return (
    <div
      className={`w-full h-full bg-gradient-to-br from-slate-50 via-white to-slate-100 flex flex-col items-center justify-center relative ${className}`}
    >
      <TechnicalPartSvg kind={graphicKind || 'oil-filter'} brand={brand} />
      {brand && (
        <span className="absolute bottom-2 left-2.5 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
          {brand}
        </span>
      )}
    </div>
  );
};
