import React from "react";
import { Sparkles, CarFront, KeyRound, TrendingUp, Newspaper } from "lucide-react";
import { AppTab, LanguageCode } from "../types/adro";
import { TRANSLATIONS } from "../data/i18n";

interface BottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  language: LanguageCode;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  language,
}) => {
  const t = TRANSLATIONS[language];

  const tabs: { id: AppTab; label: string; icon: React.ReactNode }[] = [
    { id: "home", label: t.navHome, icon: <Sparkles className="w-5 h-5" /> },
    { id: "new", label: t.navNew, icon: <CarFront className="w-5 h-5" /> },
    { id: "used", label: t.navUsed, icon: <KeyRound className="w-5 h-5" /> },
    { id: "amv", label: t.navAmv, icon: <TrendingUp className="w-5 h-5" /> },
    { id: "utilities", label: t.navUtilities, icon: <Newspaper className="w-5 h-5" /> },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200"
    >
      <div className="grid grid-cols-5 h-14">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                active ? "text-[#E84A24]" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {tab.icon}
              <span className="text-[11px] font-semibold tracking-tight leading-none truncate max-w-[84px]">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
