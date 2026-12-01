import React, { useMemo, useState } from "react";
import {
  SlidersHorizontal,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  ShieldCheck,
  MapPin,
  PlusCircle,
  ArrowLeft,
  X,
  Check,
  Sparkles,
  CarFront,
  Bike,
} from "lucide-react";
import {
  FilterState,
  LanguageCode,
  SortOption,
  UsedVehicle,
  VehicleCategory,
} from "../types/adro";
import { TRANSLATIONS } from "../data/i18n";
import { VehicleImage } from "./BrandMark";

interface UsedMarketplaceViewProps {
  category: VehicleCategory;
  onChangeCategory: (cat: VehicleCategory) => void;
  listings: UsedVehicle[];
  selectedCity: string;
  searchQuery: string;
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onSelectVehicle: (vehicle: UsedVehicle) => void;
  onMakeOffer: (vehicle: UsedVehicle) => void;
  onViewSeller: (vehicle: UsedVehicle) => void;
  onOpenSellModal: () => void;
  language: LanguageCode;
}

const EMPTY_FILTERS: FilterState = {
  budget: null,
  brands: [],
  minYear: null,
  fuelTypes: [],
  transmissions: [],
  maxKms: null,
  ownership: null,
  bodyTypes: [],
  rto: null,
  colors: [],
  recommended: null,
};

export const UsedMarketplaceView: React.FC<UsedMarketplaceViewProps> = ({
  category,
  onChangeCategory,
  listings,
  selectedCity,
  searchQuery,
  wishlistIds,
  onToggleWishlist,
  onSelectVehicle,
  onMakeOffer,
  onViewSeller,
  onOpenSellModal,
  language,
}) => {
  const t = TRANSLATIONS[language];
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [sortBy, setSortBy] = useState<SortOption>("relevance");
  const [nearMeOnly, setNearMeOnly] = useState(false);

  const [filtersModalOpen, setFiltersModalOpen] = useState(false);
  const [activeFilterPane, setActiveFilterPane] = useState<string>("Recommended Filters");
  const [sortModalOpen, setSortModalOpen] = useState(false);

  // Per-card image index for carousel arrows
  const [cardImageIdx, setCardImageIdx] = useState<Record<string, number>>({});

  const applyFilters = (items: UsedVehicle[], f: FilterState) => {
    return items.filter((item) => {
      if (item.category !== category) return false;
      if (nearMeOnly && item.city !== selectedCity) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${item.title} ${item.brand} ${item.model} ${item.variant} ${item.rto} ${item.locality} ${item.city}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (f.recommended === "under5") {
        if (category === "car" && item.price > 500000) return false;
        if (category === "bike" && item.price > 125000) return false;
      }
      if (f.recommended === "excellent") {
        if (item.year < 2023 || item.kms > 25000) return false;
      }

      if (f.budget) {
        if (f.budget === "under3" && item.price > 300000) return false;
        if (f.budget === "3to6" && (item.price < 300000 || item.price > 600000)) return false;
        if (f.budget === "6to10" && (item.price < 600000 || item.price > 1000000)) return false;
        if (f.budget === "10plus" && item.price < 1000000) return false;
        if (f.budget === "bike_under1" && item.price > 100000) return false;
        if (f.budget === "bike_1to2" && (item.price < 100000 || item.price > 200000)) return false;
        if (f.budget === "bike_2plus" && item.price < 200000) return false;
      }

      if (f.brands.length > 0 && !f.brands.includes(item.brand)) return false;
      if (f.minYear && item.year < f.minYear) return false;
      if (f.fuelTypes.length > 0 && !f.fuelTypes.includes(item.fuel)) return false;
      if (f.transmissions.length > 0 && !f.transmissions.includes(item.transmission)) return false;
      if (f.maxKms && item.kms > f.maxKms) return false;
      if (f.ownership && item.ownership !== f.ownership) return false;
      if (f.bodyTypes.length > 0 && !f.bodyTypes.includes(item.bodyType)) return false;
      if (f.rto && item.rto !== f.rto) return false;

      return true;
    });
  };

  const filteredAndSorted = useMemo(() => {
    const base = applyFilters(listings, filters);
    const copy = [...base];
    switch (sortBy) {
      case "distance":
        copy.sort((a, b) => a.distanceKm - b.distanceKm);
        break;
      case "added_date":
        copy.sort((a, b) => a.addedDaysAgo - b.addedDaysAgo);
        break;
      case "price_asc":
        copy.sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        copy.sort((a, b) => b.price - a.price);
        break;
      case "kms_asc":
        copy.sort((a, b) => a.kms - b.kms);
        break;
      case "year_desc":
        copy.sort((a, b) => b.year - a.year);
        break;
      default:
        copy.sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)));
    }
    return copy;
  }, [listings, filters, sortBy, category, nearMeOnly, selectedCity, searchQuery]);

  // Row 1: ADRO Assured • Certified Showroom Stock (Adarsh Motors pinned first)
  const assuredListings = filteredAndSorted.filter(
    (v) => v.sellerType === "ADRO Assured"
  );
  // Row 2: Direct Owner & Verified Dealer Listings
  const openMarketListings = filteredAndSorted.filter(
    (v) => v.sellerType !== "ADRO Assured"
  );

  const activeFilterCount =
    (filters.budget ? 1 : 0) +
    filters.brands.length +
    (filters.minYear ? 1 : 0) +
    filters.fuelTypes.length +
    filters.transmissions.length +
    (filters.maxKms ? 1 : 0) +
    (filters.ownership ? 1 : 0) +
    filters.bodyTypes.length +
    (filters.rto ? 1 : 0) +
    (filters.recommended ? 1 : 0);

  const openPane = (paneName: string) => {
    setActiveFilterPane(paneName);
    setFiltersModalOpen(true);
  };

  const renderListingCard = (item: UsedVehicle, isAssuredRow: boolean) => {
    const isSaved = wishlistIds.includes(item.id);
    const imgIdx = cardImageIdx[item.id] || 0;
    const currentImg = item.images[imgIdx % item.images.length] || item.images[0];

    return (
      <article
        key={item.id}
        className={`bg-white rounded-2xl overflow-hidden transition flex flex-col ${
          isAssuredRow
            ? "border border-emerald-300/90 shadow-xs"
            : "border border-slate-200/90 shadow-xs"
        }`}
      >
        {/* Image Frame with Tag, Carousel Arrows & Wishlist Heart */}
        <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
          <button
            type="button"
            onClick={() => onSelectVehicle(item)}
            className="w-full h-full block text-left"
          >
            <VehicleImage src={currentImg} alt={`${item.title} ${item.variant}`} category={item.category} />
          </button>

          {/* Top-Left Seller Tag matching reference */}
          <div className="absolute top-3 left-3">
            {item.sellerType === "ADRO Assured" ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-900/90 backdrop-blur-xs text-white text-[11px] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                ADRO Assured • Certified Dealer
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-medium">
                {item.sellerType}
                {item.isFeatured ? " | Featured" : ""}
              </span>
            )}
          </div>

          {/* Wishlist Heart Top-Right */}
          <button
            type="button"
            onClick={() => onToggleWishlist(item.id)}
            aria-label={isSaved ? "Remove from wishlist" : "Save to wishlist"}
            className="absolute top-2.5 right-2.5 w-9 h-9 rounded-full bg-white/85 backdrop-blur-xs flex items-center justify-center text-slate-700 hover:bg-white transition"
          >
            <Heart
              className={`w-4 h-4 ${isSaved ? "fill-[#E84A24] text-[#E84A24]" : ""}`}
            />
          </button>

          {/* Carousel Prev / Next Arrows */}
          {item.images.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() =>
                  setCardImageIdx((prev) => ({
                    ...prev,
                    [item.id]:
                      ((prev[item.id] || 0) - 1 + item.images.length) %
                      item.images.length,
                  }))
                }
                className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/45 text-white flex items-center justify-center hover:bg-black/70"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={() =>
                  setCardImageIdx((prev) => ({
                    ...prev,
                    [item.id]: ((prev[item.id] || 0) + 1) % item.images.length,
                  }))
                }
                className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/45 text-white flex items-center justify-center hover:bg-black/70"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {/* Card Body matching CarDekho Reference Card */}
        <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-start justify-between gap-2">
              <button
                type="button"
                onClick={() => onSelectVehicle(item)}
                className="text-left group"
              >
                <h3 className="text-base font-bold text-slate-900 group-hover:text-[#E84A24] transition leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{item.variant}</p>
              </button>

              <div className="text-right shrink-0">
                <p className="text-base font-extrabold text-slate-900 tabular-nums">
                  {item.priceLabel}
                </p>
                <p className="text-[11px] text-slate-500 tabular-nums">
                  EMI ₹{item.emiMonthly.toLocaleString("en-IN")}/m
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <p className="text-xs text-slate-700 font-medium tabular-nums truncate">
                {item.kms.toLocaleString("en-IN")}kms · {item.fuel} · {item.transmission} · {item.rto}
              </p>
              <button
                type="button"
                onClick={() => onMakeOffer(item)}
                className="text-xs font-semibold text-sky-700 underline decoration-dashed underline-offset-4 hover:text-sky-900 shrink-0"
              >
                {t.makeOffer}
              </button>
            </div>

            {item.insuredTill && (
              <div className="pt-1">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-rose-200/80 bg-rose-50/40 text-[11px] font-medium text-slate-700">
                  <ShieldCheck className="w-3.5 h-3.5 text-slate-600" />
                  Insured till {item.insuredTill}
                </span>
              </div>
            )}

            {item.dealerName && (
              <p className="text-[11px] font-semibold text-emerald-700 pt-0.5">
                {item.dealerName} · 200-Point Inspected
              </p>
            )}
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => onViewSeller(item)}
              className="w-full h-11 rounded-xl bg-[#E84A24] hover:bg-[#d13e1b] text-white text-sm font-bold transition active:scale-[0.99]"
            >
              {t.viewSellerDetails}
            </button>
            <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
              <MapPin className="w-3 h-3 text-slate-400" />
              {item.locality}, {item.city}
            </p>
          </div>
        </div>
      </article>
    );
  };

  const filterPaneCategories = [
    "Recommended Filters",
    "Budget",
    "Brand + Model",
    "Model Year",
    "Fuel Type",
    "Transmission",
    "Kilometer Driven",
    "Ownership",
    "Body Type",
    "RTO",
    "Sorting",
  ];

  const availableBrands = Array.from(
    new Set(listings.filter((l) => l.category === category).map((l) => l.brand))
  );

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5 pb-24 lg:pb-12">
      {/* Top Switcher + Post Free Ad CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 bg-slate-200/70 rounded-xl">
          <button
            type="button"
            onClick={() => {
              onChangeCategory("bike");
              setFilters(EMPTY_FILTERS);
            }}
            className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition ${
              category === "bike"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Bike className="w-4 h-4 text-[#E84A24]" />
            {t.usedBikes}
          </button>
          <button
            type="button"
            onClick={() => {
              onChangeCategory("car");
              setFilters(EMPTY_FILTERS);
            }}
            className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition ${
              category === "car"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <CarFront className="w-4 h-4 text-[#E84A24]" />
            {t.usedCars}
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenSellModal}
          className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold flex items-center gap-2 transition"
        >
          <PlusCircle className="w-4 h-4 text-[#E84A24]" />
          {t.postFreeAd}
        </button>
      </div>

      {/* Horizontal Filter Chips Bar matching CarDekho */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => openPane("Recommended Filters")}
          className={`shrink-0 h-9 px-3.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition ${
            activeFilterCount > 0
              ? "border-[#E84A24] bg-orange-50 text-[#E84A24]"
              : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
        </button>

        <button
          type="button"
          onClick={() => openPane("Budget")}
          className="shrink-0 h-9 px-3.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 flex items-center gap-1 hover:bg-slate-50"
        >
          Budget <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
        </button>

        <button
          type="button"
          onClick={() => openPane("Brand + Model")}
          className="shrink-0 h-9 px-3.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 flex items-center gap-1 hover:bg-slate-50"
        >
          Brand + Model <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
        </button>

        <button
          type="button"
          onClick={() => openPane("Model Year")}
          className="shrink-0 h-9 px-3.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 flex items-center gap-1 hover:bg-slate-50"
        >
          Model Year <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
        </button>

        <button
          type="button"
          onClick={() => openPane("Fuel Type")}
          className="shrink-0 h-9 px-3.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 flex items-center gap-1 hover:bg-slate-50"
        >
          Fuel Type <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
        </button>

        <button
          type="button"
          onClick={() => setNearMeOnly((v) => !v)}
          className={`shrink-0 h-9 px-3.5 rounded-xl border text-xs font-semibold transition ${
            nearMeOnly
              ? "border-[#E84A24] bg-orange-50 text-[#E84A24]"
              : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
          }`}
        >
          In {selectedCity}
        </button>

        <button
          type="button"
          onClick={() => setSortModalOpen(true)}
          className="shrink-0 h-9 px-3.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 flex items-center gap-1 hover:bg-slate-50"
        >
          Sort <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
        </button>
      </div>

      {/* Results Count Header matching screenshot */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 tabular-nums">
            {filteredAndSorted.length} Used {category === "car" ? "Cars" : "Bikes"} in{" "}
            {nearMeOnly ? selectedCity : "India"}
          </h1>
          <p className="text-xs text-slate-500">
            Updated 1 Dec 2026 · Verified Adarsh Motors &amp; Direct Owner stock
          </p>
        </div>

        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={() => setFilters(EMPTY_FILTERS)}
            className="text-xs font-semibold text-[#E84A24] hover:underline"
          >
            Clear all filters
          </button>
        )}
      </div>

      {/* ROW 1: ADRO ASSURED • CERTIFIED SHOWROOM STOCK (Adarsh Motors pinned first) */}
      {assuredListings.length > 0 && (
        <section className="rounded-2xl bg-emerald-50/60 border border-emerald-200/80 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
                {t.adroAssuredHeading}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                {t.adroAssuredSub} · Independent dealership stock verified on ADRO
              </p>
            </div>
            <span className="text-xs font-semibold text-emerald-800">
              {assuredListings.length} Certified{" "}
              {category === "car" ? "Cars" : "Bikes"}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {assuredListings.map((item) => renderListingCard(item, true))}
          </div>
        </section>
      )}

      {/* Non-Intrusive Marketplace Sponsor Slot */}
      <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-orange-50 text-[#E84A24] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </span>
          <div>
            <p className="text-[11px] font-medium text-slate-400">
              {t.sponsored} · ADRO Direct Seller
            </p>
            <p className="text-sm font-bold text-slate-900">
              Want to sell your {category === "car" ? "car" : "bike"} in {selectedCity}? Reach 50,000+ buyers free.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenSellModal}
          className="px-4 py-2 rounded-xl bg-[#E84A24] text-white text-xs font-bold hover:bg-[#d13e1b] transition whitespace-nowrap shrink-0"
        >
          {t.postFreeAd}
        </button>
      </div>

      {/* ROW 2: DIRECT OWNER & VERIFIED DEALER LISTINGS */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
            {t.directOwnerHeading}
          </h2>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            {openMarketListings.length} listings
          </span>
        </div>

        {openMarketListings.length === 0 && assuredListings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
            <p className="text-base font-bold text-slate-900">No vehicles match your filters</p>
            <p className="text-sm text-slate-500">
              Reset filters or expand beyond {selectedCity} to view all listings.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilters(EMPTY_FILTERS);
                setNearMeOnly(false);
              }}
              className="mt-2 px-5 py-2.5 rounded-xl bg-[#E84A24] text-white text-sm font-semibold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {openMarketListings.map((item) => renderListingCard(item, false))}
          </div>
        )}
      </section>

      {/* TWO-PANE FILTERS MODAL (matching reference screenshot 9.18.31_PM__2__) */}
      {filtersModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center">
          <div className="bg-white w-full sm:max-w-2xl h-[88vh] sm:h-[80vh] sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl">
            <div className="px-4 py-3.5 border-b border-slate-200 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setFiltersModalOpen(false)}
                aria-label="Close filters"
                className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-700"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h3 className="text-base font-bold text-slate-900">Filters</h3>
            </div>

            <div className="flex-1 grid grid-cols-[135px_1fr] sm:grid-cols-[180px_1fr] overflow-hidden">
              {/* Left Pane */}
              <div className="bg-slate-50 border-r border-slate-200 overflow-y-auto divide-y divide-slate-100">
                {filterPaneCategories.map((pane) => (
                  <button
                    key={pane}
                    type="button"
                    onClick={() => setActiveFilterPane(pane)}
                    className={`w-full px-3.5 py-3.5 text-left text-xs sm:text-sm font-medium transition ${
                      activeFilterPane === pane
                        ? "bg-white text-slate-900 font-bold border-r-2 border-[#E84A24]"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {pane}
                  </button>
                ))}
              </div>

              {/* Right Pane */}
              <div className="p-4 sm:p-5 overflow-y-auto space-y-3">
                <h4 className="text-sm font-bold text-slate-900">{activeFilterPane}</h4>

                {activeFilterPane === "Recommended Filters" && (
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setFilters((prev) => ({
                          ...prev,
                          recommended: prev.recommended === "under5" ? null : "under5",
                        }))
                      }
                      className={`w-full p-3.5 rounded-xl border text-left transition ${
                        filters.recommended === "under5"
                          ? "border-[#E84A24] bg-orange-50/70"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <p className="text-sm font-bold text-slate-900">
                        {category === "car" ? "Under ₹5 Lakh" : "Under ₹1.25 Lakh"}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Affordable picks under budget
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setFilters((prev) => ({
                          ...prev,
                          recommended: prev.recommended === "excellent" ? null : "excellent",
                        }))
                      }
                      className={`w-full p-3.5 rounded-xl border text-left transition ${
                        filters.recommended === "excellent"
                          ? "border-[#E84A24] bg-orange-50/70"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <p className="text-sm font-bold text-slate-900">Excellent Condition</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        2023+ models, below 25,000 km
                      </p>
                    </button>
                  </div>
                )}

                {activeFilterPane === "Budget" && (
                  <div className="space-y-2">
                    {(category === "car"
                      ? [
                          { id: "under3", label: "Under ₹3 Lakh" },
                          { id: "3to6", label: "₹3 - ₹6 Lakh" },
                          { id: "6to10", label: "₹6 - ₹10 Lakh" },
                          { id: "10plus", label: "Above ₹10 Lakh" },
                        ]
                      : [
                          { id: "bike_under1", label: "Under ₹1 Lakh" },
                          { id: "bike_1to2", label: "₹1 - ₹2 Lakh" },
                          { id: "bike_2plus", label: "Above ₹2 Lakh" },
                        ]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setFilters((prev) => ({
                            ...prev,
                            budget: prev.budget === opt.id ? null : opt.id,
                          }))
                        }
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium flex items-center justify-between ${
                          filters.budget === opt.id
                            ? "border-[#E84A24] bg-orange-50 text-[#E84A24]"
                            : "border-slate-200 text-slate-800"
                        }`}
                      >
                        {opt.label}
                        {filters.budget === opt.id && <Check className="w-4 h-4" />}
                      </button>
                    ))}
                  </div>
                )}

                {activeFilterPane === "Brand + Model" && (
                  <div className="space-y-2">
                    {availableBrands.map((brand) => {
                      const active = filters.brands.includes(brand);
                      return (
                        <button
                          key={brand}
                          type="button"
                          onClick={() =>
                            setFilters((prev) => ({
                              ...prev,
                              brands: active
                                ? prev.brands.filter((b) => b !== brand)
                                : [...prev.brands, brand],
                            }))
                          }
                          className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium flex items-center justify-between ${
                            active
                              ? "border-[#E84A24] bg-orange-50 text-[#E84A24]"
                              : "border-slate-200 text-slate-800"
                          }`}
                        >
                          {brand}
                          {active && <Check className="w-4 h-4" />}
                        </button>
                      );
                    })}
                  </div>
                )}

                {activeFilterPane === "Model Year" && (
                  <div className="space-y-2">
                    {[2023, 2022, 2020, 2018].map((yr) => (
                      <button
                        key={yr}
                        type="button"
                        onClick={() =>
                          setFilters((prev) => ({
                            ...prev,
                            minYear: prev.minYear === yr ? null : yr,
                          }))
                        }
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium flex items-center justify-between ${
                          filters.minYear === yr
                            ? "border-[#E84A24] bg-orange-50 text-[#E84A24]"
                            : "border-slate-200 text-slate-800"
                        }`}
                      >
                        {yr} &amp; newer
                        {filters.minYear === yr && <Check className="w-4 h-4" />}
                      </button>
                    ))}
                  </div>
                )}

                {activeFilterPane === "Fuel Type" && (
                  <div className="space-y-2">
                    {["Petrol", "Diesel", "Electric", "CNG"].map((fuel) => {
                      const active = filters.fuelTypes.includes(fuel);
                      return (
                        <button
                          key={fuel}
                          type="button"
                          onClick={() =>
                            setFilters((prev) => ({
                              ...prev,
                              fuelTypes: active
                                ? prev.fuelTypes.filter((f) => f !== fuel)
                                : [...prev.fuelTypes, fuel],
                            }))
                          }
                          className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium flex items-center justify-between ${
                            active
                              ? "border-[#E84A24] bg-orange-50 text-[#E84A24]"
                              : "border-slate-200 text-slate-800"
                          }`}
                        >
                          {fuel}
                          {active && <Check className="w-4 h-4" />}
                        </button>
                      );
                    })}
                  </div>
                )}

                {activeFilterPane === "Transmission" && (
                  <div className="space-y-2">
                    {["Manual", "Automatic"].map((tr) => {
                      const active = filters.transmissions.includes(tr);
                      return (
                        <button
                          key={tr}
                          type="button"
                          onClick={() =>
                            setFilters((prev) => ({
                              ...prev,
                              transmissions: active
                                ? prev.transmissions.filter((x) => x !== tr)
                                : [...prev.transmissions, tr],
                            }))
                          }
                          className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium flex items-center justify-between ${
                            active
                              ? "border-[#E84A24] bg-orange-50 text-[#E84A24]"
                              : "border-slate-200 text-slate-800"
                          }`}
                        >
                          {tr}
                          {active && <Check className="w-4 h-4" />}
                        </button>
                      );
                    })}
                  </div>
                )}

                {activeFilterPane === "Kilometer Driven" && (
                  <div className="space-y-2">
                    {[15000, 35000, 60000].map((km) => (
                      <button
                        key={km}
                        type="button"
                        onClick={() =>
                          setFilters((prev) => ({
                            ...prev,
                            maxKms: prev.maxKms === km ? null : km,
                          }))
                        }
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium flex items-center justify-between tabular-nums ${
                          filters.maxKms === km
                            ? "border-[#E84A24] bg-orange-50 text-[#E84A24]"
                            : "border-slate-200 text-slate-800"
                        }`}
                      >
                        Under {km.toLocaleString("en-IN")} km
                        {filters.maxKms === km && <Check className="w-4 h-4" />}
                      </button>
                    ))}
                  </div>
                )}

                {activeFilterPane === "Ownership" && (
                  <div className="space-y-2">
                    {["1st Owner", "2nd Owner"].map((own) => (
                      <button
                        key={own}
                        type="button"
                        onClick={() =>
                          setFilters((prev) => ({
                            ...prev,
                            ownership: prev.ownership === own ? null : own,
                          }))
                        }
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium flex items-center justify-between ${
                          filters.ownership === own
                            ? "border-[#E84A24] bg-orange-50 text-[#E84A24]"
                            : "border-slate-200 text-slate-800"
                        }`}
                      >
                        {own}
                        {filters.ownership === own && <Check className="w-4 h-4" />}
                      </button>
                    ))}
                  </div>
                )}

                {activeFilterPane === "Body Type" && (
                  <div className="space-y-2">
                    {(category === "car"
                      ? ["SUV", "Hatchback", "Sedan"]
                      : ["Cruiser", "Streetfighter", "Scooter"]
                    ).map((bt) => {
                      const active = filters.bodyTypes.includes(bt);
                      return (
                        <button
                          key={bt}
                          type="button"
                          onClick={() =>
                            setFilters((prev) => ({
                              ...prev,
                              bodyTypes: active
                                ? prev.bodyTypes.filter((x) => x !== bt)
                                : [...prev.bodyTypes, bt],
                            }))
                          }
                          className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium flex items-center justify-between ${
                            active
                              ? "border-[#E84A24] bg-orange-50 text-[#E84A24]"
                              : "border-slate-200 text-slate-800"
                          }`}
                        >
                          {bt}
                          {active && <Check className="w-4 h-4" />}
                        </button>
                      );
                    })}
                  </div>
                )}

                {activeFilterPane === "RTO" && (
                  <div className="space-y-2">
                    {["TS15", "TS09", "TS08", "TS07", "KA03"].map((rto) => (
                      <button
                        key={rto}
                        type="button"
                        onClick={() =>
                          setFilters((prev) => ({
                            ...prev,
                            rto: prev.rto === rto ? null : rto,
                          }))
                        }
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium flex items-center justify-between ${
                          filters.rto === rto
                            ? "border-[#E84A24] bg-orange-50 text-[#E84A24]"
                            : "border-slate-200 text-slate-800"
                        }`}
                      >
                        {rto}
                        {filters.rto === rto && <Check className="w-4 h-4" />}
                      </button>
                    ))}
                  </div>
                )}

                {activeFilterPane === "Sorting" && (
                  <div className="space-y-2">
                    {(
                      [
                        { id: "relevance", label: "Relevance" },
                        { id: "distance", label: "Distance" },
                        { id: "added_date", label: "Added Date" },
                        { id: "price_asc", label: "Price - Low to High" },
                        { id: "price_desc", label: "Price - High to Low" },
                        { id: "kms_asc", label: "Kms - Low to High" },
                        { id: "year_desc", label: "Model - Newest to Oldest" },
                      ] as { id: SortOption; label: string }[]
                    ).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSortBy(s.id)}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium flex items-center justify-between ${
                          sortBy === s.id
                            ? "border-[#E84A24] bg-orange-50 text-[#E84A24]"
                            : "border-slate-200 text-slate-800"
                        }`}
                      >
                        {s.label}
                        {sortBy === s.id && <Check className="w-4 h-4" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 flex items-center justify-between gap-4 bg-white">
              <button
                type="button"
                onClick={() => setFilters(EMPTY_FILTERS)}
                className="text-sm font-semibold text-slate-700 underline underline-offset-4"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={() => setFiltersModalOpen(false)}
                className="flex-1 max-w-[240px] h-11 rounded-xl bg-[#E84A24] hover:bg-[#d13e1b] text-white text-sm font-bold transition tabular-nums"
              >
                Show {filteredAndSorted.length} {category === "car" ? "Cars" : "Bikes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SORT BY SHEET (matching reference screenshot 9.18.31_PM__1__) */}
      {sortModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center">
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between pb-1">
              <h3 className="text-lg font-bold text-slate-900">Sort By</h3>
              <button
                type="button"
                onClick={() => setSortModalOpen(false)}
                aria-label="Close sort"
                className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1">
              {(
                [
                  { id: "relevance", label: "Relevance" },
                  { id: "distance", label: "Distance" },
                  { id: "added_date", label: "Added Date" },
                  { id: "price_asc", label: "Price - Low to High" },
                  { id: "price_desc", label: "Price - High to Low" },
                  { id: "kms_asc", label: "Kms - Low to High" },
                  { id: "year_desc", label: "Model - Newest to Oldest" },
                ] as { id: SortOption; label: string }[]
              ).map((opt) => {
                const selected = sortBy === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setSortBy(opt.id);
                      setSortModalOpen(false);
                    }}
                    className="w-full py-3 px-2 flex items-center gap-3 text-left hover:bg-slate-50 rounded-xl"
                  >
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        selected ? "border-[#E84A24]" : "border-slate-300"
                      }`}
                    >
                      {selected && (
                        <span className="w-2.5 h-2.5 rounded-full bg-[#E84A24]" />
                      )}
                    </span>
                    <span className="text-sm font-medium text-slate-900">
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
