import React, { useState } from "react";
import {
  X,
  ChevronDown,
  ChevronUp,
  Share2,
  MessageSquare,
  Star,
  ShieldAlert,
  Calculator,
  GitCompare,
  PlusCircle,
  Newspaper,
  Building2,
  CarFront,
  KeyRound,
  User,
  ChevronRight,
  TrendingUp,
} from "lucide-react";
import { AdroLogo } from "./BrandMark";
import { AppTab, LanguageCode, VehicleCategory } from "../types/adro";
import { TRANSLATIONS } from "../data/i18n";

interface SlideDrawerProps {
  open: boolean;
  onClose: () => void;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  userLoggedIn: boolean;
  userInitial: string;
  onOpenGarage: () => void;
  onNavigateTab: (tab: AppTab, category?: VehicleCategory) => void;
  onOpenSellModal: () => void;
  onOpenCompare: () => void;
  onOpenEmi: () => void;
  onOpenRsa: () => void;
  onOpenPartnerLogin: () => void;
  onOpenFeedback: (mode: "share" | "feedback" | "rate") => void;
}

export const SlideDrawer: React.FC<SlideDrawerProps> = ({
  open,
  onClose,
  language,
  onLanguageChange,
  userLoggedIn,
  userInitial,
  onOpenGarage,
  onNavigateTab,
  onOpenSellModal,
  onOpenCompare,
  onOpenEmi,
  onOpenRsa,
  onOpenPartnerLogin,
  onOpenFeedback,
}) => {
  const [newOpen, setNewOpen] = useState(false);
  const [usedOpen, setUsedOpen] = useState(false);
  const t = TRANSLATIONS[language];

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-[86%] max-w-[360px] bg-white h-full flex flex-col shadow-2xl overflow-hidden">
        {/* Top Brand + Language + Profile Header */}
        <div className="px-4 py-4 border-b border-slate-200 flex items-center justify-between gap-2 bg-white">
          <div className="min-w-0">
            <AdroLogo compact />
            <p className="text-[11px] text-slate-500 mt-1 truncate">{t.tagline}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenGarage();
              }}
              aria-label="Open My Garage"
              className="w-9 h-9 rounded-full bg-slate-200 text-slate-800 font-bold text-sm flex items-center justify-center hover:bg-slate-300 transition"
            >
              {userLoggedIn ? userInitial : "G"}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Language Toggle Row */}
        <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500">Language</span>
          <div className="inline-flex rounded-full border border-slate-200 bg-white p-0.5">
            {(
              [
                { code: "en", label: "English" },
                { code: "te", label: "తెలుగు" },
                { code: "hi", label: "हिन्दी" },
              ] as { code: LanguageCode; label: string }[]
            ).map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => onLanguageChange(lang.code)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-full transition ${
                  language === lang.code
                    ? "bg-[#E84A24] text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Menu List */}
        <nav className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {/* My Garage Section */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenGarage();
            }}
            className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left bg-slate-50/70 hover:bg-slate-100/80 transition"
          >
            <span className="flex items-center gap-3 min-w-0">
              <span className="w-8 h-8 rounded-full bg-[#E84A24] text-white text-xs font-bold flex items-center justify-center shrink-0">
                {userLoggedIn ? userInitial : <User className="w-4 h-4" />}
              </span>
              <span className="min-w-0">
                <span className="block text-[15px] font-bold text-slate-900 truncate">
                  {t.myGarage}
                </span>
                <span className="block text-[11px] text-slate-500 truncate">
                  {userLoggedIn
                    ? "Digital RC, Insurance & Document Locker"
                    : "Login · Digital RC, Challan & Docs"}
                </span>
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          {/* New Vehicles Expandable */}
          <div>
            <button
              type="button"
              onClick={() => setNewOpen((v) => !v)}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-slate-50 transition"
            >
              <span className="flex items-center gap-3 text-[15px] font-semibold text-slate-900">
                <CarFront className="w-4 h-4 text-slate-500" />
                {t.navNew} Vehicles
              </span>
              {newOpen ? (
                <ChevronUp className="w-4 h-4 text-slate-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500" />
              )}
            </button>
            {newOpen && (
              <div className="bg-slate-50/70 px-12 pb-3 space-y-2 text-sm">
                <button
                  type="button"
                  onClick={() => {
                    onNavigateTab("new", "car");
                    onClose();
                  }}
                  className="block w-full text-left py-1 text-slate-700 hover:text-[#E84A24]"
                >
                  New Cars & EVs
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigateTab("new", "bike");
                    onClose();
                  }}
                  className="block w-full text-left py-1 text-slate-700 hover:text-[#E84A24]"
                >
                  New Bikes & Scooters
                </button>
              </div>
            )}
          </div>

          {/* Used Vehicles Expandable */}
          <div>
            <button
              type="button"
              onClick={() => setUsedOpen((v) => !v)}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-slate-50 transition"
            >
              <span className="flex items-center gap-3 text-[15px] font-semibold text-slate-900">
                <KeyRound className="w-4 h-4 text-slate-500" />
                {t.navUsed} Vehicles
              </span>
              {usedOpen ? (
                <ChevronUp className="w-4 h-4 text-slate-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500" />
              )}
            </button>
            {usedOpen && (
              <div className="bg-slate-50/70 px-12 pb-3 space-y-2 text-sm">
                <button
                  type="button"
                  onClick={() => {
                    onNavigateTab("used", "car");
                    onClose();
                  }}
                  className="block w-full text-left py-1 text-slate-700 hover:text-[#E84A24]"
                >
                  Used Cars Marketplace
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigateTab("used", "bike");
                    onClose();
                  }}
                  className="block w-full text-left py-1 text-slate-700 hover:text-[#E84A24]"
                >
                  Used Bikes & Scooters
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSellModal();
            }}
            className="w-full px-5 py-3.5 flex items-center gap-3 text-left text-[15px] font-semibold text-[#E84A24] hover:bg-orange-50/60 transition"
          >
            <PlusCircle className="w-4 h-4" />
            {t.sellVehicle}
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenCompare();
            }}
            className="w-full px-5 py-3.5 flex items-center gap-3 text-left text-[15px] font-semibold text-slate-900 hover:bg-slate-50 transition"
          >
            <GitCompare className="w-4 h-4 text-slate-500" />
            {t.compareVehicles}
          </button>

          <button
            type="button"
            onClick={() => {
              onNavigateTab("amv");
              onClose();
            }}
            className="w-full px-5 py-3.5 flex items-center gap-3 text-left text-[15px] font-semibold text-slate-900 hover:bg-slate-50 transition"
          >
            <TrendingUp className="w-4 h-4 text-[#E84A24]" />
            <span>AMV Valuation (Price Check)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onNavigateTab("utilities");
              onClose();
            }}
            className="w-full px-5 py-3.5 flex items-center gap-3 text-left text-[15px] font-semibold text-slate-900 hover:bg-slate-50 transition"
          >
            <Newspaper className="w-4 h-4 text-slate-500" />
            {t.newsAndReviews}
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenEmi();
            }}
            className="w-full px-5 py-3.5 flex items-center gap-3 text-left text-[15px] font-semibold text-slate-900 hover:bg-slate-50 transition"
          >
            <Calculator className="w-4 h-4 text-slate-500" />
            {t.emiCalculator}
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenRsa();
            }}
            className="w-full px-5 py-3.5 flex items-center gap-3 text-left text-[15px] font-semibold text-slate-900 hover:bg-slate-50 transition"
          >
            <ShieldAlert className="w-4 h-4 text-[#E84A24]" />
            {t.emergencyRsa}
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenPartnerLogin();
            }}
            className="w-full px-5 py-3.5 flex items-center gap-3 text-left text-[15px] font-semibold text-slate-900 hover:bg-slate-50 transition"
          >
            <Building2 className="w-4 h-4 text-slate-500" />
            {t.partnerLogin}
          </button>
        </nav>

        {/* Bottom Share / Feedback / Rate Us */}
        <div className="border-t border-slate-200 px-6 py-4 grid grid-cols-3 gap-2 bg-white">
          <button
            type="button"
            onClick={() => onOpenFeedback("share")}
            className="flex flex-col items-center gap-1.5 text-slate-600 hover:text-slate-900"
          >
            <span className="w-11 h-11 rounded-full bg-slate-700 text-white flex items-center justify-center">
              <Share2 className="w-5 h-5" />
            </span>
            <span className="text-[11px] font-semibold tracking-wide">SHARE</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenFeedback("feedback")}
            className="flex flex-col items-center gap-1.5 text-slate-600 hover:text-slate-900"
          >
            <span className="w-11 h-11 rounded-full bg-slate-700 text-white flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </span>
            <span className="text-[11px] font-semibold tracking-wide">FEEDBACK</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenFeedback("rate")}
            className="flex flex-col items-center gap-1.5 text-slate-600 hover:text-slate-900"
          >
            <span className="w-11 h-11 rounded-full bg-slate-700 text-white flex items-center justify-center">
              <Star className="w-5 h-5" />
            </span>
            <span className="text-[11px] font-semibold tracking-wide">RATE US</span>
          </button>
        </div>
      </aside>
    </div>
  );
};
