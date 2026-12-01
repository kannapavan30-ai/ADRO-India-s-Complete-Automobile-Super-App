import React from "react";
import { Menu, MapPin, Heart, User, Search, Mic, X } from "lucide-react";
import { AdroLogo } from "./BrandMark";
import { AppTab, LanguageCode } from "../types/adro";
import { TRANSLATIONS } from "../data/i18n";

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenDrawer: () => void;
  selectedCity: string;
  onOpenCityModal: () => void;
  wishlistCount: number;
  onOpenWishlist: () => void;
  userLoggedIn: boolean;
  userInitial: string;
  onOpenGarage: () => void;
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
  onOpenDrawer,
  selectedCity,
  onOpenCityModal,
  wishlistCount,
  onOpenWishlist,
  userLoggedIn,
  userInitial,
  onOpenGarage,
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
    { id: "utilities", label: t.navUtilities },
  ];

  return (
    <>
      {/* Sticky Top Bar (compact 52px-56px height, respects mobile 15% sticky cap) */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-13 sm:h-15 flex items-center justify-between gap-2 sm:gap-6">
          {/* Left: Hamburger + ADRO Logo + City Selector */}
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={onOpenDrawer}
              aria-label="Open menu"
              className="min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] flex items-center justify-center rounded-xl text-slate-800 hover:bg-slate-100 active:scale-95 transition"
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
              className="flex items-center gap-1 px-2 py-1.5 min-h-[40px] rounded-lg hover:bg-slate-100 text-left transition min-w-0"
              title="Change city"
            >
              <MapPin className="w-4 h-4 text-[#E84A24] shrink-0" />
              <span className="text-xs sm:text-sm font-medium text-slate-800 underline decoration-slate-400 underline-offset-4 truncate max-w-[105px] sm:max-w-[160px]">
                {selectedCity}
              </span>
            </button>
          </div>

          {/* Center (Desktop): Clean Single-Line Nav Links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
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

          {/* Right: Wishlist + My Garage / Login */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label={`Wishlist (${wishlistCount} saved)`}
              className="relative min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-700 transition"
            >
              <Heart className={`w-5 h-5 ${wishlistCount > 0 ? "text-[#E84A24] fill-[#E84A24]" : ""}`} />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#E84A24] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenGarage}
              className="min-h-[40px] px-3 sm:px-4 rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-900 text-xs sm:text-sm font-semibold flex items-center gap-2 transition whitespace-nowrap shrink-0"
            >
              {userLoggedIn ? (
                <>
                  <span className="w-6 h-6 rounded-full bg-[#E84A24] text-white text-xs font-bold flex items-center justify-center">
                    {userInitial}
                  </span>
                  <span className="hidden sm:inline">{t.myGarage}</span>
                </>
              ) : (
                <>
                  <User className="w-4 h-4 text-slate-700" />
                  <span className="hidden sm:inline">{t.myGarage}</span>
                  <span className="sm:hidden">{t.login}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Global Search Bar (Scrollable top band matching CarDekho layout) */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSearchSubmit(searchQuery);
            }}
            className="relative flex items-center max-w-3xl mx-auto lg:max-w-full"
          >
            <Search className="w-4 h-4 sm:w-5 sm:h-5 text-slate-500 absolute left-4 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label="Search ADRO"
              className="w-full h-11 sm:h-12 pl-11 pr-20 rounded-full bg-[#F1F3F6] text-sm text-slate-900 placeholder:text-slate-500 border border-transparent focus:border-slate-300 focus:bg-white focus:outline-none transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="absolute right-12 w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onVoiceSearch}
              aria-label="Voice search"
              title="Voice search"
              className={`absolute right-2 w-9 h-9 rounded-full flex items-center justify-center transition ${
                isListening
                  ? "bg-[#E84A24] text-white"
                  : "text-slate-600 hover:bg-slate-200/70"
              }`}
            >
              <Mic className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </form>
        </div>
      </div>
    </>
  );
};
