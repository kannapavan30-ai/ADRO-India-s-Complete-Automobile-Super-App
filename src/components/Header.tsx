import React from "react";
import { Menu, MapPin, Heart, Search, Mic, X, Warehouse } from "lucide-react";
import { AdroLogo } from "./BrandMark";
import { AppTab, LanguageCode, VehicleCategory } from "../types/adro";
import { TRANSLATIONS } from "../data/i18n";

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  vehicleCategory: VehicleCategory;
  onChangeVehicleCategory: (cat: VehicleCategory) => void;
  onOpenDrawer: () => void;
  selectedCity: string;
  onOpenCityModal: () => void;
  wishlistCount: number;
  onOpenWishlist: () => void;
  onOpenGarage: () => void;
  coinBalance: number;
  onOpenRewards: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: (q: string) => void;
  onVoiceSearch: () => void;
  isListening: boolean;
  language: LanguageCode;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  vehicleCategory,
  onChangeVehicleCategory,
  onOpenDrawer,
  selectedCity,
  onOpenCityModal,
  wishlistCount,
  onOpenWishlist,
  onOpenGarage,
  coinBalance,
  onOpenRewards,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onVoiceSearch,
  isListening,
  language,
}) => {
  const t = TRANSLATIONS[language];

  const navItems: { id: AppTab; label: string }[] = [
    { id: "home", label: t.navHome },
    { id: "new", label: t.navNew },
    { id: "used", label: t.navUsed },
    { id: "amv", label: t.navAmv },
    { id: "utilities", label: t.navUtilities },
  ];

  const dynamicPlaceholder =
    language === "en"
      ? vehicleCategory === "bike"
        ? "Search Bikes, Superbikes, RC Number, or Bike Parts..."
        : "Search Cars, RC Number, FASTag, or Car Spare Parts..."
      : t.searchPlaceholder;

  return (
    <>
      {/* Sticky Top Bar (compact 52px-56px height, respects mobile 15% sticky cap) */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-13 sm:h-15 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Hamburger + ADRO Logo + City Selector */}
          <div className="flex items-center gap-1 sm:gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onOpenDrawer}
              aria-label="Open menu"
              className="min-w-[38px] min-h-[38px] sm:min-w-[42px] sm:min-h-[42px] flex items-center justify-center rounded-xl text-slate-800 hover:bg-slate-100 active:scale-95 transition shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => onSelectTab("home")}
              className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-[#E84A24] rounded-lg"
            >
              <AdroLogo compact />
            </button>

            <button
              type="button"
              onClick={onOpenCityModal}
              className="flex items-center gap-1 px-1.5 sm:px-2 py-1.5 min-h-[38px] rounded-lg hover:bg-slate-100 text-left transition min-w-0"
              title="Change city"
            >
              <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#E84A24] shrink-0" />
              <span className="text-xs sm:text-sm font-medium text-slate-800 underline decoration-slate-400 underline-offset-4 truncate max-w-[78px] sm:max-w-[140px]">
                {selectedCity}
              </span>
            </button>
          </div>

          {/* Center (Desktop): Clean Single-Line Nav Links */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Primary navigation">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active ? "text-[#E84A24]" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-[#E84A24] rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: My Garage + ADRO Coins Pill Badge + Wishlist */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenGarage}
              aria-label="Open My Garage"
              title="My Garage"
              className="h-9 px-2.5 sm:px-3 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition shrink-0"
            >
              <Warehouse className="w-3.5 h-3.5 text-[#143E47] shrink-0" />
              <span className="hidden sm:inline">{t.myGarage}</span>
            </button>

            <button
              type="button"
              onClick={onOpenRewards}
              aria-label={`${coinBalance} ADRO Coins — Open Rewards Wallet`}
              title="ADRO Rewards & Coupons Wallet"
              className="h-9 px-2.5 sm:px-3 rounded-full bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-300/90 hover:border-amber-400 text-amber-950 text-xs font-extrabold flex items-center gap-1 whitespace-nowrap shadow-2xs transition shrink-0 tabular-nums"
            >
              <span aria-hidden="true">🪙</span>
              <span>{coinBalance.toLocaleString("en-IN")}</span>
              <span className="hidden md:inline font-bold text-amber-900">ADRO Coins</span>
            </button>

            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label={`Wishlist (${wishlistCount} saved)`}
              className="relative min-w-[38px] min-h-[38px] sm:min-w-[42px] sm:min-h-[42px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-700 transition shrink-0"
            >
              <Heart className={`w-4.5 h-4.5 sm:w-5 sm:h-5 ${wishlistCount > 0 ? "text-[#E84A24] fill-[#E84A24]" : ""}`} />
              {wishlistCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#E84A24] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Global Search Bar + Car | Bike Master Switch beside Mic */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSearchSubmit(searchQuery);
            }}
            className="flex items-center gap-1.5 sm:gap-2 max-w-3xl mx-auto lg:max-w-full h-11 sm:h-12 pl-3.5 sm:pl-4 pr-1.5 rounded-full bg-[#F1F3F6] border border-transparent focus-within:border-slate-300 focus-within:bg-white transition"
          >
            <Search className="w-4 h-4 sm:w-5 sm:h-5 text-slate-500 shrink-0 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={dynamicPlaceholder}
              aria-label="Search ADRO"
              className="flex-1 min-w-0 h-full bg-transparent text-xs sm:text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-700 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {/* Voice Search Microphone */}
            <button
              type="button"
              onClick={onVoiceSearch}
              aria-label="Voice search"
              title="Voice search"
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center shrink-0 transition ${
                isListening
                  ? "bg-[#E84A24] text-white"
                  : "text-slate-600 hover:bg-slate-200/80"
              }`}
            >
              <Mic className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
            </button>

            {/* Tactile Global Car | Bike Master Switch right beside Mic (Logo-only) */}
            <div
              role="group"
              aria-label="Global Vehicle Mode Switch"
              className="inline-flex items-center p-0.5 rounded-full bg-white border border-slate-200/90 shadow-xs shrink-0"
            >
              <button
                type="button"
                onClick={() => onChangeVehicleCategory("car")}
                aria-pressed={vehicleCategory === "car"}
                aria-label="Cars mode"
                title="Cars"
                className={`h-8 px-2.5 sm:px-3 rounded-full flex items-center justify-center transition-all ${
                  vehicleCategory === "car"
                    ? "bg-[#E84A24] text-white shadow-xs"
                    : "text-slate-800 hover:text-slate-950"
                }`}
              >
                <svg
                  viewBox="0 0 48 20"
                  className="w-8 h-4 shrink-0"
                  aria-hidden="true"
                >
                  {/* Sports Coupe Body + Wheel Arch & Window Cutouts */}
                  <path
                    fill="currentColor"
                    fillRule="evenodd"
                    d="M4.2 14.5C2.8 14.2 2.2 13.0 2.3 11.4C2.5 9.9 3.3 8.8 4.1 8.1L3.7 7.4L5.6 7.5C8.9 6.2 15.2 3.8 20.6 3.7C24.2 3.6 26.8 5.2 30.8 7.5C36.6 7.8 41.2 8.7 44.3 10.6C45.2 11.2 45.4 12.1 45.3 13.1C45.6 14.0 45.2 14.8 43.9 15.1L41.8 15.3A4.55 4.55 0 0 0 33.1 15.3L14.3 15.3A4.55 4.55 0 0 0 5.4 15.1ZM13.5 6.8C14.7 6.2 15.9 5.7 16.5 5.6L16.8 8.0C15.5 7.9 14.1 7.6 13.5 6.8ZM17.6 5.4C19.6 4.8 22.6 4.4 24.8 4.9C25.9 5.2 27.1 6.2 28.4 7.3L26.7 7.3C26.2 7.3 25.9 7.6 25.9 8.0L26.1 8.4L17.9 8.3Z"
                  />
                  {/* Solid Rear & Front Wheels */}
                  <circle cx="9.8" cy="13.4" r="3.6" fill="currentColor" />
                  <circle cx="37.5" cy="13.4" r="3.6" fill="currentColor" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => onChangeVehicleCategory("bike")}
                aria-pressed={vehicleCategory === "bike"}
                aria-label="Bikes mode"
                title="Sportbikes & Two-Wheelers"
                className={`h-8 px-2.5 sm:px-3 rounded-full flex items-center justify-center transition-all ${
                  vehicleCategory === "bike"
                    ? "bg-[#E84A24] text-white shadow-xs"
                    : "text-slate-800 hover:text-slate-950"
                }`}
              >
                <svg
                  viewBox="0 0 44 26"
                  className="w-7.5 h-5 shrink-0"
                  aria-hidden="true"
                >
                  {/* Rear & Front Wheels (Hollow Tyre Ring + Inner Hub) */}
                  <path
                    fill="currentColor"
                    fillRule="evenodd"
                    d="M9.6 12.2A5.8 5.8 0 1 0 9.6 23.8A5.8 5.8 0 1 0 9.6 12.2ZM9.6 14.8A3.2 3.2 0 1 1 9.6 21.2A3.2 3.2 0 1 1 9.6 14.8Z"
                  />
                  <circle cx="9.6" cy="18.0" r="1.85" fill="currentColor" />
                  <path
                    fill="currentColor"
                    fillRule="evenodd"
                    d="M33.2 12.2A5.8 5.8 0 1 0 33.2 23.8A5.8 5.8 0 1 0 33.2 12.2ZM33.2 14.8A3.2 3.2 0 1 1 33.2 21.2A3.2 3.2 0 1 1 33.2 14.8Z"
                  />
                  <circle cx="33.2" cy="18.0" r="1.85" fill="currentColor" />
                  {/* Rear Hugger & Front Fender Arcs */}
                  <path
                    fill="currentColor"
                    d="M10.1 11.5C12.8 11.2 15.1 12.7 16.0 15.2L15.1 15.5C14.1 13.3 12.2 12.2 10.0 12.1Z"
                  />
                  <path
                    fill="currentColor"
                    d="M27.4 16.1C27.5 13.0 30.2 10.9 34.4 11.6L34.2 12.3C30.9 11.8 28.6 13.5 28.1 16.3Z"
                  />
                  {/* Rear Swingarm & Front Fork */}
                  <path
                    fill="currentColor"
                    d="M9.6 17.1L16.8 16.4L16.8 18.7L9.6 18.9Z"
                  />
                  <path
                    fill="currentColor"
                    d="M29.4 12.0L31.0 11.4L34.0 17.6L32.4 18.4Z"
                  />
                  {/* Under-tail License Plate Bracket */}
                  <path
                    fill="currentColor"
                    d="M6.8 10.4L3.8 12.7L4.4 13.1L7.8 10.8Z"
                  />
                  {/* Sportbike Tail, Seat, Sculpted Tank, Tall Windscreen & Fairing */}
                  <path
                    fill="currentColor"
                    d="M4.7 7.1C6.8 7.5 10.6 8.1 12.8 8.7C14.1 9.5 15.0 9.9 16.6 9.8L20.3 9.4C20.8 7.6 22.3 7.1 25.0 7.1C26.7 7.1 27.9 7.7 28.7 8.4L26.9 4.5C26.7 4.0 27.2 3.8 27.6 4.1L30.6 6.2L31.1 5.7C31.7 5.6 32.3 6.2 32.4 7.1L35.4 10.5C35.8 11.1 35.6 11.7 34.8 11.9L30.5 12.3L29.1 13.6C27.6 14.5 26.8 16.0 26.7 18.0L26.7 20.3C26.7 20.9 26.1 21.1 25.2 21.0L15.7 19.7L15.8 17.0C15.7 14.5 14.8 12.4 12.6 11.5L9.1 10.6L8.7 9.9L5.4 9.1C4.7 8.7 4.5 7.9 4.7 7.1Z"
                  />
                </svg>
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};
