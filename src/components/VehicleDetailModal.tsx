import React, { useState } from "react";
import {
  ArrowLeft,
  Heart,
  Share2,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  MapPin,
  Calculator,
  GitCompare,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { NewVehicle, UsedVehicle } from "../types/adro";
import { VehicleImage } from "./BrandMark";
import { formatIndianPrice } from "../data/mockCatalog";

interface UsedVehicleDetailModalProps {
  vehicle: UsedVehicle | null;
  onClose: () => void;
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onMakeOffer: (vehicle: UsedVehicle) => void;
  onViewSeller: (vehicle: UsedVehicle) => void;
  similarVehicles: UsedVehicle[];
  onSelectSimilar: (vehicle: UsedVehicle) => void;
}

interface AiVerdict {
  headline: string;
  verdict: string;
  inspectionTip: string;
  priceRating: string;
}

export const UsedVehicleDetailModal: React.FC<UsedVehicleDetailModalProps> = ({
  vehicle,
  onClose,
  wishlistIds,
  onToggleWishlist,
  onMakeOffer,
  onViewSeller,
  similarVehicles,
  onSelectSimilar,
}) => {
  const [photoRequested, setPhotoRequested] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiVerdict, setAiVerdict] = useState<AiVerdict | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  if (!vehicle) return null;

  const isSaved = wishlistIds.includes(vehicle.id);
  const span = Math.max(vehicle.marketMax - vehicle.marketMin, 1);
  const rawPct = ((vehicle.price - vehicle.marketMin) / span) * 100;
  const sliderPct = Math.min(92, Math.max(8, rawPct));
  const priceTag =
    vehicle.price <= vehicle.marketMin + span * 0.35
      ? "GREAT PRICE"
      : vehicle.price <= vehicle.marketMax
      ? "FAIR PRICE"
      : "ABOVE MARKET";

  const handleFetchAiInsights = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch("/api/ai/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: vehicle.title,
          variant: vehicle.variant,
          category: vehicle.category,
          year: vehicle.year,
          priceLabel: vehicle.priceLabel,
          kms: vehicle.kms,
          fuel: vehicle.fuel,
          transmission: vehicle.transmission,
          ownership: vehicle.ownership,
          city: vehicle.city,
          marketMinLabel: formatIndianPrice(vehicle.marketMin),
          marketMaxLabel: formatIndianPrice(vehicle.marketMax),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data.message || "AI service unavailable.");
      } else {
        setAiVerdict(data.insight);
      }
    } catch {
      setAiError("Network error while reaching AI inspection service.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center">
      <div className="bg-[#F7F8FA] w-full sm:max-w-3xl h-[94vh] sm:h-[88vh] sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        {/* Top Nav Bar */}
        <div className="bg-white px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-2 text-sm font-semibold text-slate-800 hover:text-slate-950"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Used {vehicle.category === "car" ? "Cars" : "Bikes"}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share listing"
              className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-700"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onToggleWishlist(vehicle.id)}
              aria-label="Save listing"
              className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-700"
            >
              <Heart
                className={`w-4 h-4 ${isSaved ? "fill-[#E84A24] text-[#E84A24]" : ""}`}
              />
            </button>
          </div>
        </div>

        {copiedShare && (
          <div className="bg-slate-900 text-white text-xs text-center py-1.5 font-medium">
            Listing link copied to clipboard
          </div>
        )}

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto space-y-4 pb-6">
          {/* Photo Showcase */}
          <div className="relative bg-slate-900 aspect-[16/10] sm:aspect-[16/9]">
            <VehicleImage
              src={vehicle.images[0]}
              alt={vehicle.title}
              category={vehicle.category}
            />
            <button
              type="button"
              onClick={() => setPhotoRequested(true)}
              className="absolute bottom-3 right-3 px-3.5 py-2 rounded-xl bg-white/90 backdrop-blur-xs text-xs font-semibold text-slate-900 shadow-sm hover:bg-white"
            >
              {photoRequested ? "Photo Request Sent" : "Request More Photos"}
            </button>
          </div>

          {/* Primary Summary Card */}
          <div className="bg-white mx-3 sm:mx-5 rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">{vehicle.title}</h2>
                <p className="text-sm text-slate-500">{vehicle.variant}</p>
              </div>
              {vehicle.sellerType === "ADRO Assured" && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                  ADRO Assured
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {priceTag}
                </span>
                <p className="text-2xl font-extrabold text-slate-900 tabular-nums">
                  {vehicle.priceLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onMakeOffer(vehicle)}
                className="px-4 py-2 rounded-xl border border-sky-200 bg-sky-50/70 text-sky-700 text-xs sm:text-sm font-bold hover:bg-sky-100 transition"
              >
                Make Offer
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 font-medium tabular-nums">
              {vehicle.kms.toLocaleString("en-IN")} km · {vehicle.fuel} ·{" "}
              {vehicle.transmission} · {vehicle.ownership} · RTO {vehicle.rto}
            </p>

            <p className="text-xs text-slate-500 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              {vehicle.locality}, {vehicle.city}
            </p>
          </div>

          {/* QUICK INSIGHTS + AI FAIR MARKET PRICE SLIDER (matching screenshot 9.18.34_PM_6190f324.jpeg) */}
          <div className="bg-white mx-3 sm:mx-5 rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                Quick Insights
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                  <Sparkles className="w-3 h-3" />
                  AI
                </span>
              </h3>
              <button
                type="button"
                onClick={handleFetchAiInsights}
                disabled={aiLoading}
                className="text-xs font-semibold text-[#E84A24] hover:underline flex items-center gap-1 disabled:opacity-60"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  "Run Live AI Inspector"
                )}
              </button>
            </div>

            <div className="rounded-xl border border-slate-200/90 p-4 space-y-4 bg-slate-50/40">
              <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                Why This Is A Good Buy
              </p>
              <p className="text-sm text-slate-700 leading-relaxed">{vehicle.aiSummary}</p>

              {/* Market Range Slider Visual */}
              <div className="space-y-2 pt-1">
                <p className="text-xs font-semibold text-slate-800">
                  Market range - {vehicle.city}
                </p>

                <div className="relative pt-8 pb-1">
                  {/* Floating price marker */}
                  <div
                    className="absolute top-0 -translate-x-1/2 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-bold whitespace-nowrap shadow-sm tabular-nums"
                    style={{ left: `${sliderPct}%` }}
                  >
                    This {vehicle.category} {vehicle.priceLabel}
                  </div>

                  {/* Range Track */}
                  <div className="h-2.5 rounded-full bg-slate-200 relative overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full"
                      style={{ width: `${sliderPct}%` }}
                    />
                  </div>

                  {/* Thumb indicator */}
                  <div
                    className="absolute top-[27px] -translate-x-1/2 w-4 h-4 rounded-full bg-white border-[3px] border-emerald-600 shadow"
                    style={{ left: `${sliderPct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs font-bold tabular-nums">
                  <span className="text-emerald-700">
                    {formatIndianPrice(vehicle.marketMin)}
                  </span>
                  <span className="text-slate-600">
                    {formatIndianPrice(vehicle.marketMax)}
                  </span>
                </div>
              </div>

              {/* Live Gemini Inspector Output */}
              {aiVerdict && (
                <div className="rounded-xl bg-white border border-emerald-200 p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900">{aiVerdict.headline}</p>
                    <span className="text-[11px] font-bold text-emerald-700">
                      {aiVerdict.priceRating}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">{aiVerdict.verdict}</p>
                  <p className="text-[11px] text-slate-500">
                    Inspection focus: {aiVerdict.inspectionTip}
                  </p>
                </div>
              )}

              {aiError && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 flex items-start gap-2 text-xs text-amber-900">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                  <span>{aiError}</span>
                </div>
              )}

              {/* Think it's priced high box */}
              <div className="rounded-xl bg-sky-50/70 border border-sky-200/80 p-3.5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    Think it&apos;s priced high?
                  </p>
                  <p className="text-[11px] text-slate-600">
                    Offer your price — the seller will review it directly.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onMakeOffer(vehicle)}
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shrink-0 transition"
                >
                  Make Offer
                </button>
              </div>
            </div>
          </div>

          {/* More Similar Options */}
          {similarVehicles.length > 0 && (
            <div className="mx-3 sm:mx-5 space-y-2.5">
              <h3 className="text-base font-bold text-slate-900">
                More {vehicle.brand} &amp; Similar Options
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {similarVehicles.slice(0, 2).map((sim) => (
                  <button
                    key={sim.id}
                    type="button"
                    onClick={() => onSelectSimilar(sim)}
                    className="bg-white rounded-xl border border-slate-200 p-3 flex items-center gap-3 text-left hover:border-slate-300 transition"
                  >
                    <div className="w-24 h-18 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                      <VehicleImage src={sim.images[0]} alt={sim.title} category={sim.category} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{sim.title}</p>
                      <p className="text-xs text-slate-500 truncate">{sim.variant}</p>
                      <p className="text-sm font-extrabold text-[#E84A24] tabular-nums mt-0.5">
                        {sim.priceLabel}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Bottom CTA */}
        <div className="bg-white border-t border-slate-200 px-4 py-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => onViewSeller(vehicle)}
            className="flex-1 h-12 rounded-xl bg-[#E84A24] hover:bg-[#d13e1b] text-white text-sm font-bold transition"
          >
            View Seller Details
          </button>
        </div>
      </div>
    </div>
  );
};

interface NewVehicleDetailModalProps {
  vehicle: NewVehicle | null;
  onClose: () => void;
  selectedCity: string;
  onOpenEmi: (priceInr: number) => void;
  onOpenCompare: (leftId: string) => void;
}

export const NewVehicleDetailModal: React.FC<NewVehicleDetailModalProps> = ({
  vehicle,
  onClose,
  selectedCity,
  onOpenEmi,
  onOpenCompare,
}) => {
  const [callbackSent, setCallbackSent] = useState(false);

  if (!vehicle) return null;

  const estimatedOnRoad = Math.round(vehicle.minPriceLakhs * 1.14 * 100000);

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center">
      <div className="bg-white w-full sm:max-w-2xl max-h-[92vh] sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-2 text-sm font-semibold text-slate-800"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </button>
          <span className="text-xs font-bold text-[#E84A24]">{vehicle.launchTag}</span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-slate-100">
            <VehicleImage
              src={vehicle.image}
              alt={`${vehicle.brand} ${vehicle.model}`}
              category={vehicle.category}
            />
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500">
              {vehicle.brand} · {vehicle.bodyType} · {vehicle.fuelTypes.join(" / ")}
            </p>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-0.5">
              {vehicle.brand} {vehicle.model}
            </h2>
            <p className="text-xl font-extrabold text-[#E84A24] tabular-nums mt-1">
              {vehicle.priceRange}{" "}
              <span className="text-xs font-medium text-slate-500">
                (Est. On-Road {selectedCity}: {formatIndianPrice(estimatedOnRoad)})
              </span>
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[11px] text-slate-500">Mileage / Range</p>
              <p className="text-sm font-bold text-slate-900 mt-0.5">{vehicle.mileageOrRange}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[11px] text-slate-500">Engine / Battery</p>
              <p className="text-sm font-bold text-slate-900 mt-0.5">{vehicle.engineOrBattery}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[11px] text-slate-500">Power</p>
              <p className="text-sm font-bold text-slate-900 mt-0.5">{vehicle.power}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[11px] text-slate-500">Safety</p>
              <p className="text-sm font-bold text-slate-900 mt-0.5">{vehicle.safetyRating}</p>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">Key Highlights</h3>
            <ul className="space-y-1.5">
              {vehicle.highlights.map((h) => (
                <li key={h} className="text-sm text-slate-700 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  {h}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenEmi(estimatedOnRoad);
              }}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 flex items-center gap-2"
            >
              <Calculator className="w-4 h-4 text-[#E84A24]" />
              Calculate EMI
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCompare(vehicle.id);
              }}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 flex items-center gap-2"
            >
              <GitCompare className="w-4 h-4 text-[#E84A24]" />
              Compare Model
            </button>
          </div>
        </div>

        <div className="px-4 py-3 border-t border-slate-200 bg-white">
          <button
            type="button"
            onClick={() => setCallbackSent(true)}
            className={`w-full h-12 rounded-xl text-sm font-bold transition ${
              callbackSent
                ? "bg-emerald-600 text-white"
                : "bg-[#E84A24] hover:bg-[#d13e1b] text-white"
            }`}
          >
            {callbackSent
              ? `December Deal Quote Requested for ${selectedCity}`
              : `${vehicle.offerText} in ${selectedCity}`}
          </button>
        </div>
      </div>
    </div>
  );
};
