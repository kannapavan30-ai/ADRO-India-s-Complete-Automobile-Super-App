import React, { useEffect, useState } from "react";
import { X, CheckCircle2, CarFront, Bike, Sparkles, Coins } from "lucide-react";
import {
  RewardCoupon,
  RewardRulesConfig,
  UsedVehicle,
  VehicleCategory,
} from "../types/adro";
import {
  IMG_BIKE_CRUISER,
  IMG_BIKE_SCOOTER,
  IMG_CAR_HATCH,
  IMG_CAR_SUV,
  calculateMonthlyEmi,
  formatIndianPrice,
} from "../data/mockCatalog";

interface SellVehicleModalProps {
  open: boolean;
  onClose: () => void;
  defaultCity: string;
  defaultCategory: VehicleCategory;
  prefill?: {
    category: VehicleCategory;
    brand: string;
    model: string;
    year: number;
    kms: number;
    suggestedPrice: number;
  } | null;
  onPublishListing: (newListing: UsedVehicle) => void;
  coinBalance: number;
  rewardRules: RewardRulesConfig;
  coupons: RewardCoupon[];
  onRedeemCoins: (amount: number, title: string, subtitle: string) => boolean;
}

export const SellVehicleModal: React.FC<SellVehicleModalProps> = ({
  open,
  onClose,
  defaultCity,
  defaultCategory,
  prefill,
  onPublishListing,
  coinBalance,
  rewardRules,
  coupons,
  onRedeemCoins,
}) => {
  const [category, setCategory] = useState<VehicleCategory>(defaultCategory);
  const [brand, setBrand] = useState("Maruti Suzuki");
  const [model, setModel] = useState("Swift VXi");
  const [variant, setVariant] = useState("BSVI");
  const [year, setYear] = useState(2021);
  const [price, setPrice] = useState(580000);
  const [kms, setKms] = useState(28000);
  const [fuel, setFuel] = useState<"Petrol" | "Diesel" | "CNG" | "Electric">("Petrol");
  const [transmission, setTransmission] = useState<"Manual" | "Automatic">("Manual");
  const [rto, setRto] = useState("TS15");
  const [city, setCity] = useState(defaultCity);
  const [locality, setLocality] = useState("Ameenpur");
  const [sellerType, setSellerType] = useState<"Direct Owner" | "Verified Dealer">("Direct Owner");
  const [sellerName, setSellerName] = useState("");
  const [sellerPhone, setSellerPhone] = useState("");
  const [boostFeatured, setBoostFeatured] = useState(false);
  const [useCoinsForBoost, setUseCoinsForBoost] = useState(true);
  const [published, setPublished] = useState(false);

  useEffect(() => {
    if (prefill) {
      setCategory(prefill.category);
      setBrand(prefill.brand);
      setModel(prefill.model);
      setYear(prefill.year);
      setKms(prefill.kms);
      setPrice(prefill.suggestedPrice);
    } else if (open) {
      setCategory(defaultCategory);
      if (defaultCategory === "bike") {
        setBrand("Royal Enfield");
        setModel("Classic 350");
        setPrice(165000);
      } else {
        setBrand("Maruti Suzuki");
        setModel("Swift VXi");
        setPrice(580000);
      }
    }
  }, [prefill, defaultCategory, open]);

  if (!open) return null;

  const spotlightFee = category === "car" ? 499 : 249;
  const featuredCouponActive =
    coupons.find((c) => c.scope === "featured_ad")?.active ?? true;
  const maxBoostDiscount = featuredCouponActive
    ? Math.min(
        coinBalance,
        Math.round((spotlightFee * rewardRules.maxRedeemDiscountPercent) / 100)
      )
    : 0;
  const coinsUsedForBoost = boostFeatured && useCoinsForBoost ? maxBoostDiscount : 0;
  const finalBoostFee = boostFeatured ? spotlightFee - coinsUsedForBoost : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (boostFeatured && coinsUsedForBoost > 0) {
      onRedeemCoins(
        coinsUsedForBoost,
        `Featured Spotlight Ad · ${year} ${brand} ${model}`,
        `Saved ₹${coinsUsedForBoost} (${rewardRules.maxRedeemDiscountPercent}% cap) on 7-day Featured boost`
      );
    }

    const defaultImg =
      category === "car"
        ? fuel === "Electric" || model.toLowerCase().includes("nexon")
          ? IMG_CAR_SUV
          : IMG_CAR_HATCH
        : fuel === "Electric"
        ? IMG_BIKE_SCOOTER
        : IMG_BIKE_CRUISER;

    const listing: UsedVehicle = {
      id: `user-ad-${Date.now()}`,
      category,
      title: `${year} ${brand} ${model}`.trim(),
      brand,
      model,
      variant: variant || "Standard",
      year,
      price,
      priceLabel: formatIndianPrice(price),
      emiMonthly: calculateMonthlyEmi(price),
      kms,
      fuel,
      transmission,
      rto: rto.toUpperCase() || "TS15",
      ownership: "1st Owner",
      bodyType: category === "car" ? "Hatchback" : fuel === "Electric" ? "Scooter" : "Commuter",
      color: "Metallic",
      insuredTill: "Dec 2027",
      city,
      locality: locality || city,
      sellerType,
      isFeatured: boostFeatured,
      addedDaysAgo: 0,
      distanceKm: 1.5,
      images: [defaultImg],
      marketMin: Math.round(price * 0.92),
      marketMax: Math.round(price * 1.09),
      aiSummary: `Freshly listed ${sellerType.toLowerCase()} ${year} ${brand} ${model} in ${city}. Verified RC code ${rto.toUpperCase()}.`,
      sellerName: sellerName.trim() || "ADRO Verified Seller",
      sellerPhone: sellerPhone.trim() || "+91 98480 11223",
    };

    onPublishListing(listing);
    setPublished(true);
    setTimeout(() => {
      setPublished(false);
      setBoostFeatured(false);
      onClose();
    }, 1100);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-xl max-h-[92vh] rounded-t-3xl sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">
              Post Free Ad (Sell Bike / Car)
            </h3>
            <p className="text-xs text-slate-500">
              Zero listing fee for individual owners &amp; outside dealers across India
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sell form"
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {published ? (
          <div className="p-10 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h4 className="text-lg font-bold text-slate-900">Your Ad is Live on ADRO!</h4>
            <p className="text-sm text-slate-600">
              Buyers in {city} can now view your {year} {brand} {model} and make direct offers.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setCategory("car");
                  setBrand("Maruti Suzuki");
                  setModel("Swift VXi");
                  setPrice(580000);
                }}
                className={`py-2.5 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 ${
                  category === "car"
                    ? "border-[#E84A24] bg-orange-50 text-[#E84A24]"
                    : "border-slate-200 text-slate-700"
                }`}
              >
                <CarFront className="w-4 h-4" /> Car
              </button>
              <button
                type="button"
                onClick={() => {
                  setCategory("bike");
                  setBrand("Royal Enfield");
                  setModel("Classic 350");
                  setPrice(165000);
                }}
                className={`py-2.5 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 ${
                  category === "bike"
                    ? "border-[#E84A24] bg-orange-50 text-[#E84A24]"
                    : "border-slate-200 text-slate-700"
                }`}
              >
                <Bike className="w-4 h-4" /> Bike / Scooter
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Brand</label>
                <input
                  required
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Model</label>
                <input
                  required
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Variant</label>
                <input
                  type="text"
                  value={variant}
                  onChange={(e) => setVariant(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Model Year</label>
                <input
                  required
                  type="number"
                  min={2000}
                  max={2026}
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value) || 2021)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Expected Price (₹)
                </label>
                <input
                  required
                  type="number"
                  min={15000}
                  step={5000}
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value) || 100000)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kilometers Driven
                </label>
                <input
                  required
                  type="number"
                  min={100}
                  step={500}
                  value={kms}
                  onChange={(e) => setKms(Number(e.target.value) || 15000)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Fuel</label>
                <select
                  value={fuel}
                  onChange={(e) =>
                    setFuel(e.target.value as "Petrol" | "Diesel" | "CNG" | "Electric")
                  }
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="Petrol">Petrol</option>
                  <option value="Diesel">Diesel</option>
                  <option value="CNG">CNG</option>
                  <option value="Electric">Electric</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Transmission
                </label>
                <select
                  value={transmission}
                  onChange={(e) => setTransmission(e.target.value as "Manual" | "Automatic")}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="Manual">Manual</option>
                  <option value="Automatic">Automatic</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">RTO Code</label>
                <input
                  type="text"
                  value={rto}
                  onChange={(e) => setRto(e.target.value.toUpperCase())}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm font-mono-num uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Seller Type</label>
                <select
                  value={sellerType}
                  onChange={(e) =>
                    setSellerType(e.target.value as "Direct Owner" | "Verified Dealer")
                  }
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="Direct Owner">Direct Owner</option>
                  <option value="Verified Dealer">Outside / Independent Dealer</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Locality</label>
                <input
                  type="text"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Your Name</label>
                <input
                  required
                  type="text"
                  placeholder="Full name"
                  value={sellerName}
                  onChange={(e) => setSellerName(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile Number
                </label>
                <input
                  required
                  type="tel"
                  placeholder="+91 98..."
                  value={sellerPhone}
                  onChange={(e) => setSellerPhone(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            {/* Optional Featured Seller Spotlight Ad Upgrade with ADRO Coins */}
            <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-3.5 space-y-2.5">
              <label className="flex items-start justify-between gap-3 cursor-pointer">
                <div className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={boostFeatured}
                    onChange={(e) => setBoostFeatured(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#E84A24]"
                  />
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#E84A24] shrink-0" />
                      Upgrade to Featured Seller Spotlight Ad (Optional)
                    </p>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Pin your listing in top relevance results for 7 days · Free ad remains ₹0
                    </p>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-slate-900 tabular-nums shrink-0">
                  ₹{spotlightFee}
                </span>
              </label>

              {boostFeatured && featuredCouponActive && (
                <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-amber-200 cursor-pointer text-xs">
                  <span className="flex items-center gap-2 font-semibold text-slate-800">
                    <input
                      type="checkbox"
                      checked={useCoinsForBoost && maxBoostDiscount > 0}
                      disabled={maxBoostDiscount <= 0}
                      onChange={(e) => setUseCoinsForBoost(e.target.checked)}
                      className="w-4 h-4 accent-[#E84A24]"
                    />
                    <Coins className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    Redeem ADRO Coins (Up to {rewardRules.maxRedeemDiscountPercent}% off)
                  </span>
                  <span className="font-bold text-emerald-700 tabular-nums shrink-0">
                    {maxBoostDiscount > 0
                      ? `-₹${maxBoostDiscount} (${maxBoostDiscount} Coins)`
                      : "0 Coins"}
                  </span>
                </label>
              )}
            </div>

            <button
              type="submit"
              className="w-full h-12 rounded-xl bg-[#E84A24] hover:bg-[#d13e1b] text-white text-sm font-bold transition tabular-nums"
            >
              {boostFeatured
                ? `Publish Featured Spotlight Ad · ₹${finalBoostFee}`
                : `Publish Free Listing (${formatIndianPrice(price)} · ₹0 Fee)`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
