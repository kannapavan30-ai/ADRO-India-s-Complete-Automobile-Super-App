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

export const BrandEmblem: React.FC<{ name: string }> = ({ name }) => {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200/80 flex items-center justify-center font-display font-bold text-xs text-slate-800 tracking-tight">
      {initials}
    </div>
  );
};
