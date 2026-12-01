import React, { useState } from "react";
import {
  ChevronRight,
  Gift,
  Play,
  GitCompare,
  Newspaper,
  CarFront,
  Bike,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import {
  AppTab,
  LanguageCode,
  NewVehicle,
  UtilityServiceId,
  VehicleCategory,
} from "../types/adro";
import { TRANSLATIONS } from "../data/i18n";
import {
  BRANDS,
  COMPARISON_PAIRS,
  IMG_HERO_BIKE,
  IMG_HERO_SUV,
  NEW_VEHICLES,
} from "../data/mockCatalog";
import { BrandEmblem, VehicleImage } from "./BrandMark";
import { DailyServicesGrid } from "./DailyServicesGrid";

interface HomeViewProps {
  language: LanguageCode;
  selectedCity: string;
  homeCategory: VehicleCategory;
  onChangeHomeCategory: (cat: VehicleCategory) => void;
  onSelectService: (service: UtilityServiceId) => void;
  onNavigateTab: (tab: AppTab, category?: VehicleCategory) => void;
  onOpenNewVehicle: (vehicle: NewVehicle) => void;
  onOpenOffers: () => void;
  onOpenCompare: (leftId?: string, rightId?: string) => void;
  onOpenBrandFilter: (brand: string, category: VehicleCategory) => void;
  onOpenBudgetFilter: (maxLakhs: number, category: VehicleCategory) => void;
  onOpenSellModal: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  language,
  selectedCity,
  homeCategory,
  onChangeHomeCategory,
  onSelectService,
  onNavigateTab,
  onOpenNewVehicle,
  onOpenOffers,
  onOpenCompare,
  onOpenBrandFilter,
  onOpenBudgetFilter,
  onOpenSellModal,
}) => {
  const [heroIndex, setHeroIndex] = useState(0);
  const t = TRANSLATIONS[language];

  const heroSlides = [
    {
      id: "hero-suv",
      tag: "LAUNCHED",
      title: "Toyota Innova Hycross Facelift",
      subtitle: "Strong Hybrid · 23.24 kmpl · ADAS Level 2",
      image: IMG_HERO_SUV,
      vehicleId: "new-car-hycross",
    },
    {
      id: "hero-bike",
      tag: "NEW ARRIVAL",
      title: "Bajaj Pulsar NS400Z",
      subtitle: "373 cc Liquid-Cooled · 4 Ride Modes · ₹1.85 Lakh",
      image: IMG_HERO_BIKE,
      vehicleId: "new-bike-ns400z",
    },
  ];

  const activeSlide = heroSlides[heroIndex];
  const heroVehicle =
    NEW_VEHICLES.find((v) => v.id === activeSlide.vehicleId) || NEW_VEHICLES[0];

  const filteredLaunches = NEW_VEHICLES.filter(
    (v) => v.category === homeCategory
  ).slice(0, 4);

  const filteredBrands = BRANDS.filter((b) => b.category === homeCategory);

  const filteredComparisons = COMPARISON_PAIRS.filter(
    (c) => c.category === homeCategory
  );

  const budgetRanges =
    homeCategory === "car"
      ? [
          { label: "Under ₹8 Lakh", maxLakhs: 8 },
          { label: "₹8 - 15 Lakh", maxLakhs: 15 },
          { label: "₹15 - 25 Lakh", maxLakhs: 25 },
          { label: "Above ₹25 Lakh", maxLakhs: 60 },
        ]
      : [
          { label: "Under ₹1.5 Lakh", maxLakhs: 1.5 },
          { label: "₹1.5 - 2.2 Lakh", maxLakhs: 2.2 },
          { label: "₹2.2 - 3.5 Lakh", maxLakhs: 3.5 },
          { label: "Electric Two-Wheelers", maxLakhs: 2.0 },
        ];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-6 pb-24 lg:pb-12">
      {/* 1. Hero Banner Carousel (CarDekho high-impact rounded dark showcase) */}
      <section aria-label="Featured vehicle launch">
        <div className="relative rounded-2xl overflow-hidden bg-slate-950 h-[210px] sm:h-[300px] lg:h-[340px]">
          <VehicleImage
            src={activeSlide.image}
            alt={activeSlide.title}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent" />

          <div className="absolute inset-0 p-5 sm:p-8 lg:p-10 flex flex-col justify-between max-w-xl">
            <div className="space-y-2">
              <span className="inline-block px-2.5 py-1 rounded-md bg-[#E84A24] text-white text-[11px] font-bold tracking-wider">
                {activeSlide.tag}
              </span>
              <h1 className="text-xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight text-balance leading-tight">
                {activeSlide.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-200 font-medium line-clamp-1">
                {activeSlide.subtitle}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenNewVehicle(heroVehicle)}
                className="px-5 py-2.5 rounded-xl bg-white text-slate-950 text-xs sm:text-sm font-bold hover:bg-slate-100 active:scale-[0.98] transition"
              >
                {t.knowMore}
              </button>
              <button
                type="button"
                onClick={() =>
                  onNavigateTab("used", activeSlide.id === "hero-bike" ? "bike" : "car")
                }
                className="px-4 py-2.5 rounded-xl bg-white/15 backdrop-blur-sm text-white text-xs sm:text-sm font-semibold hover:bg-white/25 transition"
              >
                Browse Used in {selectedCity}
              </button>
            </div>
          </div>
        </div>

        {/* Carousel dots */}
        <div className="flex items-center justify-center gap-2 mt-3">
          {heroSlides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setHeroIndex(idx)}
              aria-label={`View slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                heroIndex === idx ? "w-6 bg-[#E84A24]" : "w-2 bg-slate-300"
              }`}
            />
          ))}
        </div>
      </section>

      {/* 2. Daily Vehicle Services 6-Icon Grid (Top of Home Page for Daily Repeat Users) */}
      <DailyServicesGrid language={language} onSelectService={onSelectService} />

      {/* 3. CarDekho 2x2 Colorful Discovery Cards */}
      <section aria-label={t.findRightVehicle}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            {t.findRightVehicle}
          </h2>
          <button
            type="button"
            onClick={onOpenSellModal}
            className="text-xs sm:text-sm font-semibold text-[#E84A24] hover:underline flex items-center gap-1"
          >
            {t.postFreeAd} <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={onOpenOffers}
            className="text-left rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-[#FFE0CC] via-[#FFE9D9] to-[#FFD4B8] hover:shadow-md transition flex flex-col justify-between min-h-[138px]"
          >
            <div>
              <p className="text-base font-bold text-slate-900">Offers &amp; Cashbacks</p>
              <p className="text-xs text-slate-700 mt-0.5">December showroom discounts</p>
            </div>
            <div className="mt-4 flex items-end justify-between">
              <span className="text-xs font-semibold text-[#C83D1B]">Explore deals</span>
              <span className="w-10 h-10 rounded-xl bg-white/80 text-[#E84A24] flex items-center justify-center shadow-xs">
                <Gift className="w-5 h-5" />
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab("utilities")}
            className="text-left rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-[#EFE3FF] via-[#F4ECFF] to-[#E2D0FF] hover:shadow-md transition flex flex-col justify-between min-h-[138px]"
          >
            <div>
              <p className="text-base font-bold text-slate-900">Video Reviews</p>
              <p className="text-xs text-slate-700 mt-0.5">Real road tests &amp; walkarounds</p>
            </div>
            <div className="mt-4 flex items-end justify-between">
              <span className="text-xs font-semibold text-violet-700">Watch now</span>
              <span className="w-10 h-10 rounded-xl bg-[#EF1D1D] text-white flex items-center justify-center shadow-xs">
                <Play className="w-5 h-5 fill-white" />
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenCompare()}
            className="text-left rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-[#FFF1BF] via-[#FFF6D6] to-[#FFE89E] hover:shadow-md transition flex flex-col justify-between min-h-[138px]"
          >
            <div>
              <p className="text-base font-bold text-slate-900">Compare Vehicles</p>
              <p className="text-xs text-slate-700 mt-0.5">Specs, mileage &amp; on-road price</p>
            </div>
            <div className="mt-4 flex items-end justify-between">
              <span className="text-xs font-semibold text-amber-800">Compare specs</span>
              <span className="w-10 h-10 rounded-xl bg-white/85 text-amber-700 flex items-center justify-center shadow-xs">
                <GitCompare className="w-5 h-5" />
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab("utilities")}
            className="text-left rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-[#DCE8FF] via-[#E8F0FF] to-[#CBDFFF] hover:shadow-md transition flex flex-col justify-between min-h-[138px]"
          >
            <div>
              <p className="text-base font-bold text-slate-900">Auto News</p>
              <p className="text-xs text-slate-700 mt-0.5">Launches, EV updates &amp; RTO</p>
            </div>
            <div className="mt-4 flex items-end justify-between">
              <span className="text-xs font-semibold text-blue-700">Read briefings</span>
              <span className="w-10 h-10 rounded-xl bg-white/85 text-blue-700 flex items-center justify-center shadow-xs">
                <Newspaper className="w-5 h-5" />
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* 4. Non-Intrusive Sponsor / Ad Slot (Ready for AdMob / AdSense / Direct Brand Sponsors) */}
      <section
        aria-label="Sponsor Banner"
        className="rounded-2xl border border-slate-200 bg-white px-4 py-3.5 sm:px-6 sm:py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <div className="flex items-center gap-2 text-[11px] text-slate-400 font-medium">
              <span>{t.sponsored}</span>
              <span aria-hidden="true">·</span>
              <span>HDFC Auto &amp; Two-Wheeler Finance</span>
            </div>
            <p className="text-sm font-bold text-slate-900">
              Instant Pre-Approved Car &amp; Bike Loans starting 8.75% p.a. in {selectedCity}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onSelectService("insurance")}
          className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-900 transition whitespace-nowrap shrink-0"
        >
          Check Eligibility
        </button>
      </section>

      {/* 5. Cars | Bikes Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="inline-flex p-1 bg-slate-200/70 rounded-xl">
          <button
            type="button"
            onClick={() => onChangeHomeCategory("car")}
            className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition ${
              homeCategory === "car"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <CarFront className="w-4 h-4 text-[#E84A24]" />
            {t.cars}
          </button>
          <button
            type="button"
            onClick={() => onChangeHomeCategory("bike")}
            className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition ${
              homeCategory === "bike"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Bike className="w-4 h-4 text-[#E84A24]" />
            {t.bikes}
          </button>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab("used", homeCategory)}
          className="text-sm font-semibold text-[#E84A24] hover:underline flex items-center gap-1"
        >
          Explore Used {homeCategory === "car" ? "Cars" : "Bikes"} in {selectedCity}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* 6. New Launches Grid */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">{t.newLaunches}</h2>
          <button
            type="button"
            onClick={() => onNavigateTab("new", homeCategory)}
            className="text-xs sm:text-sm font-semibold text-[#E84A24] flex items-center gap-1 hover:underline"
          >
            View All <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredLaunches.map((v) => (
            <div
              key={v.id}
              className="rounded-xl border border-slate-200/80 overflow-hidden bg-white hover:shadow-md transition flex flex-col"
            >
              <button
                type="button"
                onClick={() => onOpenNewVehicle(v)}
                className="relative aspect-[4/3] bg-slate-100 overflow-hidden text-left"
              >
                <VehicleImage src={v.image} alt={`${v.brand} ${v.model}`} category={v.category} />
              </button>
              <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2.5">
                <div>
                  <p className="text-xs text-slate-500 font-medium">
                    {v.brand} · {v.bodyType}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenNewVehicle(v)}
                    className="text-sm font-bold text-slate-900 hover:text-[#E84A24] text-left mt-0.5 line-clamp-1"
                  >
                    {v.brand} {v.model}
                  </button>
                  <p className="text-sm font-extrabold text-slate-900 tabular-nums mt-1">
                    {v.priceRange}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenNewVehicle(v)}
                  className="text-xs font-semibold text-[#E84A24] hover:underline text-left"
                >
                  {v.offerText}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Explore by Budget & Explore by Brand */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Explore by Budget */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-3.5">
          <h2 className="text-lg font-bold text-slate-900">{t.exploreByBudget}</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {budgetRanges.map((b) => (
              <button
                key={b.label}
                type="button"
                onClick={() => onOpenBudgetFilter(b.maxLakhs, homeCategory)}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-orange-50/60 hover:border-[#E84A24]/40 text-left transition"
              >
                <p className="text-sm font-bold text-slate-900">{b.label}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Explore {homeCategory === "car" ? "cars" : "bikes"}
                </p>
              </button>
            ))}
          </div>
        </section>

        {/* Explore by Brand */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">{t.exploreByBrand}</h2>
            <button
              type="button"
              onClick={() => onNavigateTab("new", homeCategory)}
              className="text-xs sm:text-sm font-semibold text-[#E84A24] hover:underline"
            >
              All Brands
            </button>
          </div>
          <div className="grid grid-cols-4 gap-2.5">
            {filteredBrands.map((brand) => (
              <button
                key={brand.id}
                type="button"
                onClick={() => onOpenBrandFilter(brand.name, homeCategory)}
                className="p-2.5 sm:p-3 rounded-xl border border-slate-200/80 hover:border-slate-300 hover:shadow-xs bg-white flex flex-col items-center text-center gap-1.5 transition"
              >
                <BrandEmblem name={brand.name} />
                <span className="text-xs font-semibold text-slate-900 line-clamp-1">
                  {brand.name}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* 8. Popular Comparisons */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">{t.popularComparisons}</h2>
          <button
            type="button"
            onClick={() => onOpenCompare()}
            className="text-xs sm:text-sm font-semibold text-[#E84A24] hover:underline"
          >
            Custom Compare
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredComparisons.map((pair) => {
            const left = NEW_VEHICLES.find((v) => v.id === pair.leftId);
            const right = NEW_VEHICLES.find((v) => v.id === pair.rightId);
            if (!left || !right) return null;
            return (
              <div
                key={pair.id}
                className="rounded-xl border border-slate-200 p-4 space-y-3 hover:shadow-sm transition"
              >
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                  <div>
                    <div className="aspect-[4/3] rounded-lg overflow-hidden bg-slate-100 mb-2">
                      <VehicleImage src={left.image} alt={left.model} category={left.category} />
                    </div>
                    <p className="text-xs font-semibold text-slate-500">{left.brand}</p>
                    <p className="text-sm font-bold text-slate-900 line-clamp-1">{left.model}</p>
                    <p className="text-xs font-bold text-slate-700 tabular-nums">{left.priceRange}</p>
                  </div>

                  <span className="w-8 h-8 rounded-full bg-slate-900 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                    VS
                  </span>

                  <div>
                    <div className="aspect-[4/3] rounded-lg overflow-hidden bg-slate-100 mb-2">
                      <VehicleImage src={right.image} alt={right.model} category={right.category} />
                    </div>
                    <p className="text-xs font-semibold text-slate-500">{right.brand}</p>
                    <p className="text-sm font-bold text-slate-900 line-clamp-1">{right.model}</p>
                    <p className="text-xs font-bold text-slate-700 tabular-nums">{right.priceRange}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenCompare(left.id, right.id)}
                  className="w-full py-2.5 rounded-xl border border-[#E84A24] text-[#E84A24] text-xs sm:text-sm font-semibold hover:bg-orange-50 transition"
                >
                  {left.model} vs {right.model}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
