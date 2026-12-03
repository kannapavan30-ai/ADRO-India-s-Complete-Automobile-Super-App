import React, { useState } from "react";
import {
  Play,
  Calculator,
  ShieldAlert,
  X,
  Pin,
  RefreshCw,
  Wrench,
  CheckCircle2,
  ArrowUpRight,
  Rss,
  Coins,
} from "lucide-react";
import {
  LanguageCode,
  NewsArticle,
  RewardCoupon,
  RewardRulesConfig,
  UtilityServiceId,
  VehicleCategory,
} from "../types/adro";
import { SPARE_PARTS } from "../data/mockCatalog";
import { useBodyScrollLock } from "../hooks/useBodyScrollLock";
import { DailyServicesGrid } from "./DailyServicesGrid";
import { VehicleImage } from "./BrandMark";

interface UtilitiesNewsViewProps {
  language: LanguageCode;
  vehicleCategory: VehicleCategory;
  newsArticles: NewsArticle[];
  onSyncRss: () => void;
  rssSynced: boolean;
  onOpenFeaturedVehicleId?: (vehicleId: string) => void;
  onSelectService: (service: UtilityServiceId) => void;
  onOpenEmi: () => void;
  onOpenRsa: () => void;
  searchQuery: string;
  coinBalance: number;
  rewardRules: RewardRulesConfig;
  coupons: RewardCoupon[];
  onRedeemCoins: (amount: number, title: string, subtitle: string) => boolean;
  onOpenRewards: () => void;
}

export const UtilitiesNewsView: React.FC<UtilitiesNewsViewProps> = ({
  language,
  vehicleCategory,
  newsArticles,
  onSyncRss,
  rssSynced,
  onOpenFeaturedVehicleId,
  onSelectService,
  onOpenEmi,
  onOpenRsa,
  searchQuery,
  coinBalance,
  rewardRules,
  coupons,
  onRedeemCoins,
  onOpenRewards,
}) => {
  const [mediaFilter, setMediaFilter] = useState<"all" | "video">("all");
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [requestedPartIds, setRequestedPartIds] = useState<Record<string, number>>({});
  const [applyCoinsToParts, setApplyCoinsToParts] = useState(true);

  useBodyScrollLock(selectedArticle !== null);

  const articles = newsArticles
    .filter((a) => {
      if (a.category !== vehicleCategory) return false;
      if (mediaFilter === "video" && a.type !== "Video Review") return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!`${a.title} ${a.summary} ${a.tag} ${a.source_name}`.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    })
    .sort((a, b) => {
      if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
      return new Date(b.published_at).getTime() - new Date(a.published_at).getTime();
    });

  const spareParts = SPARE_PARTS.filter((part) => {
    if (part.category !== vehicleCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (
        !q.includes("spare") &&
        !q.includes("part") &&
        !`${part.name} ${part.brand} ${part.fitment} ${part.partNo}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  const isBike = vehicleCategory === "bike";

  const partsCouponActive =
    coupons.find((c) => c.scope === "spare_parts")?.active ?? true;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-6 pb-24 lg:pb-12">
      <DailyServicesGrid
        language={language}
        vehicleCategory={vehicleCategory}
        onSelectService={onSelectService}
      />

      {/* Ownership Tools Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={onOpenEmi}
          className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between text-left hover:shadow-sm transition"
        >
          <div className="flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {isBike ? "Bike & Superbike EMI Calculator" : "Car & SUV EMI Calculator"}
              </h3>
              <p className="text-xs text-slate-500">
                Adjust down payment, tenure &amp; interest rate
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-[#E84A24] whitespace-nowrap">Open</span>
        </button>

        <button
          type="button"
          onClick={onOpenRsa}
          className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between text-left hover:shadow-sm transition"
        >
          <div className="flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900">24x7 Emergency RSA</h3>
              <p className="text-xs text-slate-500">
                {isBike
                  ? "Two-wheeler flatbed towing, puncture & battery jumpstart"
                  : "Car towing, puncture, jumpstart & emergency fuel support"}
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-[#E84A24] whitespace-nowrap">SOS</span>
        </button>
      </div>

      {/* Auto News & Video Reviews Feed (Admin Pinned Locked #1 + Auto-Sync RSS) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
              {isBike ? "Bike News & Superbike Reviews" : "Car News & Video Reviews"}
            </h2>
            <p className="text-xs text-slate-500">
              Admin Spotlight pinned at #1 · {isBike ? "BikeWale & Autocar" : "CarWale & Autocar"}{" "}
              RSS auto-sync feed
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onSyncRss}
              className={`min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition whitespace-nowrap ${
                rssSynced
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {rssSynced ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  RSS Synced
                </>
              ) : (
                <>
                  <RefreshCw className="w-3.5 h-3.5" />
                  Sync Live RSS
                </>
              )}
            </button>

            <div className="flex items-center gap-1 bg-slate-200/70 p-1 rounded-xl">
              {(
                [
                  { id: "all", label: isBike ? "All Bikes" : "All Cars" },
                  { id: "video", label: "Videos" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMediaFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                    mediaFilter === tab.id ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {articles.map((art) => (
            <article
              key={art.id}
              onClick={() => setSelectedArticle(art)}
              className={`bg-white rounded-2xl border overflow-hidden hover:shadow-md transition cursor-pointer flex flex-col ${
                art.is_pinned ? "border-[#E84A24]/50 shadow-xs" : "border-slate-200/80"
              }`}
            >
              <div className="relative aspect-[16/10] bg-slate-900">
                <VehicleImage src={art.image} alt={art.title} category={art.category} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                {art.is_pinned && (
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#E84A24] text-white text-[11px] font-bold inline-flex items-center gap-1">
                    <Pin className="w-3 h-3" />
                    ADRO Spotlight · Pinned
                  </span>
                )}
                {art.type === "Video Review" && (
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-[#EF1D1D] text-white text-[11px] font-bold flex items-center gap-1 tabular-nums">
                    <Play className="w-3 h-3 fill-white" />
                    {art.duration}
                  </span>
                )}
                <p className="absolute bottom-3 left-3.5 right-3.5 text-sm font-bold text-white line-clamp-2">
                  {art.tag} · {art.source_name}
                </p>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between space-y-2.5">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 leading-snug">{art.title}</h3>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">{art.summary}</p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <p className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                    <Rss className="w-3 h-3 text-slate-400 shrink-0" />
                    {art.source_name} · {art.date}
                  </p>
                  {art.vehicleId && onOpenFeaturedVehicleId && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenFeaturedVehicleId(art.vehicleId!);
                      }}
                      className="text-[11px] font-bold text-[#E84A24] hover:underline inline-flex items-center gap-0.5 shrink-0"
                    >
                      View Vehicle
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Genuine Spare Parts & Fitment Desk (Filtered strictly by global Car | Bike mode) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Wrench className="w-5 h-5 text-[#E84A24]" />
              {isBike ? "Bike & Superbike Spare Parts & Fitment" : "Genuine Car Spare Parts & Fitment"}
            </h2>
            <p className="text-xs text-slate-500">
              {isBike
                ? "OEM & performance consumables fitted for superbikes, cruisers & commuters"
                : "OEM filters, brake pads, synthetic oils & wipers matched for Indian cars"}
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500 tabular-nums">
            {spareParts.length} OEM Parts Ready
          </span>
        </div>

        {/* ADRO Coins Direct Redemption Bar on Spare Parts */}
        {partsCouponActive && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2.5 cursor-pointer text-xs sm:text-sm font-semibold text-slate-900">
              <input
                type="checkbox"
                checked={applyCoinsToParts && coinBalance > 0}
                disabled={coinBalance <= 0}
                onChange={(e) => setApplyCoinsToParts(e.target.checked)}
                className="w-4 h-4 accent-[#E84A24]"
              />
              <Coins className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                Apply ADRO Coins (Up to {rewardRules.maxRedeemDiscountPercent}% off OEM Spare Parts &amp; Service Kits)
              </span>
            </label>
            <button
              type="button"
              onClick={onOpenRewards}
              className="text-xs font-bold text-amber-900 bg-white border border-amber-200 px-3 py-1.5 rounded-lg hover:bg-amber-100/50 transition tabular-nums"
            >
              🪙 Balance: {coinBalance} Coins
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {spareParts.map((part) => {
            const bookedCoinsUsed = requestedPartIds[part.id];
            const requested = bookedCoinsUsed !== undefined;
            const maxPartDiscount = partsCouponActive
              ? Math.min(
                  coinBalance,
                  Math.round((part.price * rewardRules.maxRedeemDiscountPercent) / 100)
                )
              : 0;
            const coinsToUse = applyCoinsToParts ? maxPartDiscount : 0;
            const finalPrice = part.price - (requested ? bookedCoinsUsed : coinsToUse);

            return (
              <div
                key={part.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-slate-500 uppercase tracking-wide">
                      {part.brand}
                    </span>
                    <span className="font-mono-num text-slate-400">{part.partNo}</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 leading-snug">
                    {part.name}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2">{part.fitment}</p>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-slate-100">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-1.5 tabular-nums">
                      <span className="text-base font-extrabold text-slate-900">
                        ₹{finalPrice.toLocaleString("en-IN")}
                      </span>
                      <span className="text-xs text-slate-400 line-through">
                        ₹{(coinsToUse > 0 || (requested && bookedCoinsUsed > 0) ? part.price : part.mrp).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-emerald-700">
                      {part.deliveryEta}
                    </span>
                  </div>

                  {!requested && coinsToUse > 0 && (
                    <p className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200/80 rounded-lg px-2 py-1 tabular-nums">
                      🪙 Using {coinsToUse} ADRO Coins (-₹{coinsToUse})
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      if (!requested) {
                        let applied = 0;
                        if (coinsToUse > 0) {
                          const ok = onRedeemCoins(
                            coinsToUse,
                            `Spare Part · ${part.name}`,
                            `Saved ₹${coinsToUse} (${rewardRules.maxRedeemDiscountPercent}% cap) on OEM ${part.brand}`
                          );
                          if (ok) applied = coinsToUse;
                        }
                        setRequestedPartIds((prev) => ({ ...prev, [part.id]: applied }));
                      }
                    }}
                    className={`w-full min-h-[40px] rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 whitespace-nowrap ${
                      requested
                        ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                        : "bg-slate-900 hover:bg-slate-800 text-white"
                    }`}
                  >
                    {requested ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {bookedCoinsUsed > 0
                          ? `Booked · Saved ₹${bookedCoinsUsed} Coins`
                          : "Fitment & Order Queued"}
                      </>
                    ) : (
                      `Order · ₹${finalPrice.toLocaleString("en-IN")}`
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Article / Video Reader Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-xl max-h-[88vh] rounded-t-3xl sm:rounded-2xl overflow-hidden flex flex-col shadow-2xl">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {selectedArticle.is_pinned && (
                  <span className="px-2 py-0.5 rounded bg-[#E84A24] text-white text-[10px] font-bold shrink-0">
                    PINNED SPOTLIGHT
                  </span>
                )}
                <span className="text-xs font-bold text-slate-700 truncate">
                  {selectedArticle.type} · {selectedArticle.source_name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto p-5 space-y-4">
              <div className="aspect-[16/9] rounded-xl overflow-hidden bg-slate-100">
                <VehicleImage
                  src={selectedArticle.image}
                  alt={selectedArticle.title}
                  category={selectedArticle.category}
                />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900 leading-snug">
                {selectedArticle.title}
              </h3>
              <p className="text-xs text-slate-500">
                {selectedArticle.source_name} · By {selectedArticle.author} · {selectedArticle.date}{" "}
                · {selectedArticle.readTime}
              </p>
              <p className="text-sm text-slate-700 leading-relaxed">{selectedArticle.summary}</p>
              <p className="text-sm text-slate-700 leading-relaxed">
                ADRO testers evaluated real-world fuel efficiency, suspension composure on Indian
                highways, spare-part pricing, and resale demand across Hyderabad, Medak, Bangalore,
                and Mumbai before publishing this briefing.
              </p>
              {selectedArticle.vehicleId && onOpenFeaturedVehicleId && (
                <button
                  type="button"
                  onClick={() => {
                    const targetId = selectedArticle.vehicleId!;
                    setSelectedArticle(null);
                    onOpenFeaturedVehicleId(targetId);
                  }}
                  className="w-full h-11 rounded-xl bg-[#E84A24] hover:bg-[#d13e1b] text-white text-sm font-bold flex items-center justify-center gap-2 transition"
                >
                  Open Highlighted Vehicle Details
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

