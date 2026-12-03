import React, { useState } from "react";
import { CarFront, Bike } from "lucide-react";

export const AdroLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 select-none">
      <svg
        width="30"
        height="30"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="36" height="36" rx="10" fill="#E84A24" />
        <path
          d="M9 24.5L15.4 10.5H20.6L27 24.5H22.2L20.9 21.3H15.1L13.8 24.5H9ZM16.3 18H19.7L18 13.7L16.3 18Z"
          fill="white"
        />
        <circle cx="29" cy="8" r="2.5" fill="#FFD166" />
      </svg>
      <span className="font-display font-extrabold tracking-tight text-xl text-[#111827] leading-none">
        ADRO
      </span>
      {!compact && (
        <span className="hidden sm:inline-block text-[11px] font-medium text-[#6B7280] border-l border-slate-200 pl-2">
          Auto Super-App
        </span>
      )}
    </span>
  );
};

export const VehicleImage: React.FC<{
  src: string;
  alt: string;
  category?: "car" | "bike";
  className?: string;
}> = ({ src, alt, category = "car", className = "w-full h-full object-cover" }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200 flex flex-col items-center justify-center p-4 text-slate-400">
        {category === "bike" ? (
          <Bike className="w-10 h-10 mb-1.5 text-slate-400" strokeWidth={1.5} />
        ) : (
          <CarFront className="w-10 h-10 mb-1.5 text-slate-400" strokeWidth={1.5} />
        )}
        <span className="text-xs font-medium text-slate-500 text-center line-clamp-1">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

const BRAND_LOGO_ASSETS: { match: (key: string) => boolean; src: string }[] = [
  { match: (k) => k.includes("maruti") || k.includes("suzuki"), src: "/assets/brands/suzuki.png" },
  { match: (k) => k.includes("tata"), src: "/assets/brands/tata.png" },
  { match: (k) => k.includes("mahindra"), src: "/assets/brands/mahindra.png" },
  { match: (k) => k.includes("hyundai"), src: "/assets/brands/hyundai.png" },
  { match: (k) => k.includes("kia"), src: "/assets/brands/kia.png" },
  { match: (k) => k.includes("toyota"), src: "/assets/brands/toyota.png" },
  { match: (k) => k.includes("honda 2w"), src: "/assets/brands/honda-2w.svg" },
  { match: (k) => k.includes("honda"), src: "/assets/brands/honda.png" },
  { match: (k) => k.includes("skoda"), src: "/assets/brands/skoda.png" },
  { match: (k) => k.includes("renault"), src: "/assets/brands/renault.png" },
  { match: (k) => k.includes("ford"), src: "/assets/brands/ford.png" },
  { match: (k) => k.includes("royal enfield"), src: "/assets/brands/royal-enfield-old.svg" },
  { match: (k) => k.includes("bajaj"), src: "/assets/brands/bajaj.svg" },
  { match: (k) => k.includes("tvs"), src: "/assets/brands/tvs.svg" },
  { match: (k) => k.includes("hero"), src: "/assets/brands/hero.svg" },
  { match: (k) => k.includes("ktm"), src: "/assets/brands/ktm.png" },
  { match: (k) => k.includes("ather"), src: "/assets/brands/ather.svg" },
  { match: (k) => k.includes("ola"), src: "/assets/brands/ola-ring.svg" },
  { match: (k) => k.includes("kawasaki"), src: "/assets/brands/kawasaki.svg" },
];

export const BrandEmblem: React.FC<{ name: string; size?: "sm" | "md" }> = ({
  name,
  size = "md",
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const key = name.trim().toLowerCase();
  const asset = BRAND_LOGO_ASSETS.find((entry) => entry.match(key));

  const boxClass =
    size === "sm"
      ? "w-10 h-7 rounded-lg bg-white border border-slate-200/80 px-1 py-0.5 flex items-center justify-center shrink-0 overflow-hidden"
      : "w-14 h-10 sm:w-16 sm:h-10 rounded-xl bg-white border border-slate-200/80 px-1.5 py-1 flex items-center justify-center shrink-0 overflow-hidden";

  if (asset && !imgFailed) {
    return (
      <div className={boxClass} title={`${name} Logo`}>
        <img
          src={asset.src}
          alt={`${name} logo`}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className={boxClass} title={name}>
      <span className="font-display font-bold text-xs text-slate-700 tracking-tight">
        {initials}
      </span>
    </div>
  );
};
