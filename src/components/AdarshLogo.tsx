import React from 'react';

interface AdarshLogoProps {
  variant?: 'light' | 'dark';
  size?: 'header' | 'drawer' | 'footer';
  showIcon?: boolean;
  referenceWordmark?: boolean;
  headerBadge?: boolean;
}

export const AdarshLogo: React.FC<AdarshLogoProps> = ({
  variant = 'light',
  size = 'header',
  headerBadge = false,
}) => {
  const isDark = variant === 'dark';

  const titleClass =
    size === 'footer'
      ? 'text-[26px] sm:text-[34px]'
      : size === 'drawer'
        ? 'text-[17px]'
        : headerBadge
          ? 'text-[14.5px] min-[390px]:text-[16px] sm:text-[19px] lg:text-[21px]'
          : 'text-[14.5px] min-[390px]:text-[16px] sm:text-[19px] lg:text-[21px]';

  const bottomRowSpacing =
    size === 'footer' ? 'mt-1.5' : size === 'drawer' ? 'mt-[3px]' : 'mt-[2.5px] sm:mt-[3px]';

  const taglineClass =
    size === 'footer'
      ? 'text-[10.5px] sm:text-[12.5px] tracking-[0.12em] sm:tracking-[0.16em]'
      : size === 'drawer'
        ? 'text-[7.5px] tracking-[0.07em]'
        : 'text-[6.5px] min-[390px]:text-[7px] sm:text-[8.5px] lg:text-[9px] tracking-[0.05em] sm:tracking-[0.09em]';

  const estdClass =
    size === 'footer'
      ? 'text-[14px] sm:text-[17px] tracking-[0.06em]'
      : size === 'drawer'
        ? 'text-[10.5px] tracking-[0.05em]'
        : 'text-[8.5px] min-[390px]:text-[9.5px] sm:text-[11px] lg:text-[11.5px] tracking-[0.05em]';

  const logoHeightClass =
    size === 'footer'
      ? 'h-[28px] sm:h-[34px]'
      : size === 'drawer'
        ? 'h-[19px]'
        : 'h-[15.5px] min-[390px]:h-[17px] sm:h-[20.5px] lg:h-[23px]';

  return (
    <span className="inline-flex flex-col items-center select-none shrink-0 leading-none">
      {/* Tier 1: Official ADARSH MOTORS Logo */}
      <span
        aria-label="ADARSH MOTORS"
        className={`whitespace-nowrap inline-flex items-start leading-none ${titleClass}`}
      >
        <span className="inline-flex items-center leading-none">
          <img
            src="/assets/adarsh-motors-logo-ultra-hd.png"
            alt="ADARSH MOTORS"
            width={4890}
            height={477}
            decoding="sync"
            className={`${logoHeightClass} w-auto object-contain select-none ${
              isDark ? 'drop-shadow-[0_2px_10px_rgba(239,68,68,0.28)]' : ''
            }`}
            draggable={false}
          />
        </span>
        <sup
          className={`ml-[2px] mt-[0.06em] text-[0.36em] font-sans font-black not-italic tracking-normal leading-none ${
            isDark ? 'text-[#FACC15]' : 'text-[#CA8A04]'
          }`}
        >
          TM
        </sup>
      </span>

      {/* Tier 2: THE BIKER'S PARADISE + ESTD 2001 */}
      <span
        className={`w-full inline-flex ${
          headerBadge ? 'items-center' : 'items-baseline'
        } justify-center gap-1.5 sm:gap-2 whitespace-nowrap leading-none ${bottomRowSpacing}`}
      >
        <span
          className={`font-extrabold uppercase leading-none ${taglineClass} ${
            headerBadge
              ? 'text-slate-700 tracking-[0.07em] sm:tracking-[0.11em]'
              : isDark
                ? 'text-[#FACC15]'
                : 'text-[#B45309]'
          }`}
        >
          THE BIKER&apos;S PARADISE
        </span>
        <span
          aria-hidden="true"
          className={`font-bold leading-none ${taglineClass} ${
            headerBadge
              ? 'text-[#DC2626]'
              : isDark
                ? 'text-white/45'
                : 'text-slate-400'
          }`}
        >
          &bull;
        </span>
        <span
          className={`uppercase tabular-nums leading-none ${estdClass} ${
            headerBadge
              ? 'font-sans font-black text-slate-700'
              : isDark
                ? 'font-serif font-black text-white border-b-[1.5px] pb-[0.5px] border-[#FACC15]'
                : 'font-serif font-black text-[#7F1D1D] border-b-[1.5px] pb-[0.5px] border-[#D97706]'
          }`}
        >
          ESTD 2001
        </span>
      </span>
    </span>
  );
};
