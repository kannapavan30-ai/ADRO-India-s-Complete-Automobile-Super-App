import React, { useState } from "react";
import { CarFront, Bike, Zap, GitCompare, Check } from "lucide-react";
import { NewVehicle, VehicleCategory } from "../types/adro";
import { BRANDS, NEW_VEHICLES } from "../data/mockCatalog";
import { BrandEmblem, VehicleImage } from "./BrandMark";

interface NewVehiclesViewProps {
  category: VehicleCategory;
  onChangeCategory: (cat: VehicleCategory) => void;
  selectedCity: string;
  searchQuery: string;
  initialBrandFilter?: string | null;
  initialMaxLakhs?: number | null;
  onClearExternalFilters: () => void;
  onOpenVehicle: (vehicle: NewVehicle) => void;
  onOpenCompare: (leftId?: string, rightId?: string) => void;
}

export const NewVehiclesView: React.FC<NewVehiclesViewProps> = ({
  category,
  onChangeCategory,
  selectedCity,
  searchQuery,
  initialBrandFilter,
  initialMaxLakhs,
  onClearExternalFilters,
  onOpenVehicle,
  onOpenCompare,
}) => {
  const [selectedBudget, setSelectedBudget] = useState<string>("all");
  const [selectedBodyType, setSelectedBodyType] = useState<string>("all");
  const [selectedBrand, setSelectedBrand] = useState<string | null>(
    initialBrandFilter || null
  );
  const [evOnly, setEvOnly] = useState(false);

  const activeBrand = initialBrandFilter ?? selectedBrand;

  const budgetOptions =
    category === "car"
      ? [
          { id: "all", label: "All Budgets", max: 100 },
          { id: "under8", label: "Under ₹8 Lakh", max: 8 },
          { id: "8to15", label: "₹8 - 15 Lakh", min: 8, max: 15 },
          { id: "15plus", label: "₹15+ Lakh", min: 15, max: 100 },
        ]
      : [
          { id: "all", label: "All Budgets", max: 100 },
          { id: "under1_5", label: "Under ₹1.5 Lakh", max: 1.5 },
          { id: "1_5to2_5", label: "₹1.5 - 2.5 Lakh", min: 1.5, max: 2.5 },
          { id: "2_5plus", label: "₹2.5+ Lakh", min: 2.5, max: 100 },
        ];

  const bodyTypes =
    category === "car"
      ? ["all", "SUV", "Hatchback", "MUV"]
      : ["all", "Streetfighter", "Cruiser", "Scooter"];

  const filteredVehicles = NEW_VEHICLES.filter((v) => {
    if (v.category !== category) return false;
    if (evOnly && !v.isElectric) return false;
    if (activeBrand && v.brand.toLowerCase() !== activeBrand.toLowerCase()) {
      return false;
    }
    if (selectedBodyType !== "all" && v.bodyType !== selectedBodyType) {
      return false;
    }
    if (initialMaxLakhs && v.minPriceLakhs > initialMaxLakhs) return false;
    const b = budgetOptions.find((o) => o.id === selectedBudget);
    if (b && b.id !== "all") {
      if (b.min !== undefined && v.minPriceLakhs < b.min) return false;
      if (v.minPriceLakhs > b.max) return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (
        !`${v.brand} ${v.model} ${v.bodyType} ${v.fuelTypes.join(" ")}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  const brandsForCategory = BRANDS.filter((b) => b.category === category);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-6 pb-24 lg:pb-12">
      {/* Top Switcher & Heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Explore New {category === "car" ? "Cars" : "Bikes & Scooters"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Ex-showroom &amp; on-road estimates in {selectedCity}
          </p>
        </div>

        <div className="inline-flex p-1 bg-slate-200/70 rounded-xl">
          <button
            type="button"
            onClick={() => {
              onChangeCategory("car");
              setSelectedBrand(null);
              setSelectedBodyType("all");
              setSelectedBudget("all");
              onClearExternalFilters();
            }}
            className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition ${
              category === "car"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <CarFront className="w-4 h-4 text-[#E84A24]" />
            New Cars
          </button>
          <button
            type="button"
            onClick={() => {
              onChangeCategory("bike");
              setSelectedBrand(null);
              setSelectedBodyType("all");
              setSelectedBudget("all");
              onClearExternalFilters();
            }}
            className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition ${
              category === "bike"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Bike className="w-4 h-4 text-[#E84A24]" />
            New Bikes
          </button>
        </div>
      </div>

      {/* Filter Strip: Budget + Body Type + Electric */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {budgetOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setSelectedBudget(opt.id);
                onClearExternalFilters();
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                selectedBudget === opt.id
                  ? "border-[#E84A24] bg-orange-50 text-[#E84A24]"
                  : "border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              {opt.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setEvOnly((v) => !v)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition ${
              evOnly
                ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                : "border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            Electric Only
          </button>

          {(activeBrand || initialMaxLakhs) && (
            <button
              type="button"
              onClick={() => {
                setSelectedBrand(null);
                onClearExternalFilters();
              }}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white"
            >
              Clear Filters
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
          <span className="text-xs font-medium text-slate-500 mr-1">Body Type:</span>
          {bodyTypes.map((bt) => (
            <button
              key={bt}
              type="button"
              onClick={() => setSelectedBodyType(bt)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                selectedBodyType === bt
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {bt === "all" ? "All Types" : bt}
            </button>
          ))}
        </div>
      </div>

      {/* Brands Row */}
      <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
        {brandsForCategory.map((b) => {
          const isSelected = activeBrand?.toLowerCase() === b.name.toLowerCase();
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                onClearExternalFilters();
                setSelectedBrand(isSelected ? null : b.name);
              }}
              className={`shrink-0 px-3.5 py-2.5 rounded-xl border flex items-center gap-2.5 transition ${
                isSelected
                  ? "border-[#E84A24] bg-orange-50/70"
                  : "border-slate-200 bg-white hover:bg-slate-50"
              }`}
            >
              <BrandEmblem name={b.name} />
              <div className="text-left">
                <p className="text-xs font-bold text-slate-900 flex items-center gap-1">
                  {b.name}
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#E84A24]" />}
                </p>
                <p className="text-[11px] text-slate-500">{b.activeModels} models</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Results Grid */}
      {filteredVehicles.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
          <p className="text-base font-bold text-slate-900">
            No matching new {category === "car" ? "cars" : "bikes"} found
          </p>
          <p className="text-sm text-slate-500">
            Try clearing your budget or brand filter to explore all models.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedBrand(null);
              setSelectedBodyType("all");
              setSelectedBudget("all");
              setEvOnly(false);
              onClearExternalFilters();
            }}
            className="mt-2 px-5 py-2.5 rounded-xl bg-[#E84A24] text-white text-sm font-semibold"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredVehicles.map((v) => (
            <article
              key={v.id}
              className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden hover:shadow-md transition flex flex-col"
            >
              <button
                type="button"
                onClick={() => onOpenVehicle(v)}
                className="relative aspect-[4/3] bg-slate-100 overflow-hidden text-left"
              >
                <VehicleImage src={v.image} alt={`${v.brand} ${v.model}`} category={v.category} />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-slate-950/80 text-white text-[11px] font-bold tracking-wide">
                  {v.launchTag}
                </span>
              </button>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <p className="text-xs text-slate-500 font-medium">
                    {v.brand} · {v.bodyType} · {v.fuelTypes.join(" / ")}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenVehicle(v)}
                    className="text-base font-bold text-slate-900 hover:text-[#E84A24] text-left mt-0.5"
                  >
                    {v.brand} {v.model}
                  </button>
                  <p className="text-lg font-extrabold text-slate-900 tabular-nums mt-1">
                    {v.priceRange}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {v.mileageOrRange} · {v.power} · {v.safetyRating}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenVehicle(v)}
                    className="flex-1 py-2.5 rounded-xl bg-[#E84A24] hover:bg-[#d13e1b] text-white text-xs sm:text-sm font-semibold transition"
                  >
                    Get On-Road Price
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenCompare(v.id)}
                    aria-label={`Compare ${v.model}`}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <GitCompare className="w-4 h-4" />
                    Compare
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
