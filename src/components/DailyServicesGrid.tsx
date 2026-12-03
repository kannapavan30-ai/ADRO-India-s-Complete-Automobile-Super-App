import React, { useEffect, useState } from "react";
import {
  Zap,
  ReceiptText,
  FileSearch,
  ShieldCheck,
  TrendingUp,
  Fuel,
  X,
  CheckCircle2,
  MapPin,
  BatteryCharging,
  ArrowRight,
  Pencil,
  BookmarkPlus,
  CarFront,
  Bike,
  Check,
  XCircle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Shield,
  BadgeCheck,
  Coins,
  Sparkles,
  Gift,
  FileCheck2,
  Lock,
} from "lucide-react";
import {
  ChallanRecord,
  CityInfo,
  LanguageCode,
  RcReport,
  RewardCoupon,
  RewardRulesConfig,
  UtilityServiceId,
  VehicleCategory,
} from "../types/adro";
import { TRANSLATIONS } from "../data/i18n";
import { AMV_BRAND_MODELS, CITIES, formatIndianPrice } from "../data/mockCatalog";
import {
  formatPlateDisplay,
  lookupRcReport,
  normalizeRegNo,
} from "../data/vahanMock";

interface DailyServicesGridProps {
  language: LanguageCode;
  vehicleCategory?: VehicleCategory;
  onSelectService: (service: UtilityServiceId) => void;
}

export const DailyServicesGrid: React.FC<DailyServicesGridProps> = ({
  language,
  vehicleCategory,
  onSelectService,
}) => {
  const t = TRANSLATIONS[language];

  const services: {
    id: UtilityServiceId;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    accentBg: string;
    accentText: string;
  }[] = [
    {
      id: "fastag",
      title: "FASTag Recharge",
      subtitle: "NHAI & Bank Top-up",
      icon: <Zap className="w-5 h-5" />,
      accentBg: "bg-orange-50",
      accentText: "text-[#E84A24]",
    },
    {
      id: "challan",
      title: "Pay E-Challan",
      subtitle: "Check traffic fines",
      icon: <ReceiptText className="w-5 h-5" />,
      accentBg: "bg-rose-50",
      accentText: "text-rose-600",
    },
    {
      id: "rc_check",
      title: "RC & Owner Check",
      subtitle: "Vahan & Hypothecation",
      icon: <FileSearch className="w-5 h-5" />,
      accentBg: "bg-sky-50",
      accentText: "text-sky-600",
    },
    {
      id: "insurance",
      title: "Motor Insurance",
      subtitle:
        vehicleCategory === "bike"
          ? "Two-wheeler renewal"
          : vehicleCategory === "car"
          ? "Car & SUV renewal"
          : "Bike & Car renewal",
      icon: <ShieldCheck className="w-5 h-5" />,
      accentBg: "bg-emerald-50",
      accentText: "text-emerald-600",
    },
    {
      id: "amv",
      title: "AMV Valuation",
      subtitle:
        vehicleCategory === "bike"
          ? "Bike Resale Value"
          : vehicleCategory === "car"
          ? "Car Resale Value"
          : "Adarsh Market Value",
      icon: <TrendingUp className="w-5 h-5" />,
      accentBg: "bg-amber-50",
      accentText: "text-amber-600",
    },
    {
      id: "fuel_ev",
      title: "Live Fuel & EV",
      subtitle: "Petrol, CNG & Chargers",
      icon: <Fuel className="w-5 h-5" />,
      accentBg: "bg-violet-50",
      accentText: "text-violet-600",
    },
  ];

  return (
    <section
      aria-label={t.dailyServices}
      className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3.5">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            {t.dailyServices}
          </h2>
          <p className="text-xs text-slate-500">{t.dailyServicesSub}</p>
        </div>
        <span className="text-xs font-medium text-[#E84A24]">6 Instant Tools</span>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 sm:gap-3">
        {services.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectService(item.id)}
            className="group min-h-[44px] flex flex-col items-center text-center p-2.5 sm:p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-slate-200 hover:shadow-sm transition active:scale-[0.98]"
          >
            <span
              className={`w-10 h-10 rounded-xl ${item.accentBg} ${item.accentText} flex items-center justify-center mb-2 group-hover:scale-105 transition-transform`}
            >
              {item.icon}
            </span>
            <span className="text-xs font-semibold text-slate-900 leading-tight line-clamp-2">
              {item.title}
            </span>
            <span className="hidden sm:block text-[11px] text-slate-500 mt-0.5 line-clamp-1">
              {item.subtitle}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
};

interface UtilityServiceModalProps {
  activeService: UtilityServiceId | null;
  onSelectService: (service: UtilityServiceId) => void;
  onClose: () => void;
  selectedCity: string;
  vehicleCategory: VehicleCategory;
  initialRegNo?: string;
  initialInsCategory?: VehicleCategory;
  challans: ChallanRecord[];
  onPayChallans: (challanIds: string[]) => void;
  onSaveRcToGarage: (regNo: string) => void;
  onRecordRcSearch: (report: RcReport) => void;
  garageRegNos: string[];
  onListWithValuation: (data: {
    category: VehicleCategory;
    brand: string;
    model: string;
    year: number;
    kms: number;
    suggestedPrice: number;
  }) => void;
  rewardRules: RewardRulesConfig;
  coinBalance: number;
  coupons: RewardCoupon[];
  onEarnCoins: (amount: number, title: string, subtitle: string) => void;
  onRedeemCoins: (amount: number, title: string, subtitle: string) => boolean;
  onClaimInsuranceVoucher: (coinCost: number, regNo: string, policyRef: string) => void;
  onOpenRewards: () => void;
  onSwitchVehicleCategory?: (cat: VehicleCategory) => void;
  onOpenAmvWithPrefill?: (prefill: {
    category: VehicleCategory;
    brand: string;
    model: string;
    year: number;
    kms: number;
  }) => void;
}

export const UtilityServiceModal: React.FC<UtilityServiceModalProps> = ({
  activeService,
  onSelectService,
  onClose,
  selectedCity,
  vehicleCategory,
  initialRegNo,
  initialInsCategory,
  challans,
  onPayChallans,
  onSaveRcToGarage,
  onRecordRcSearch,
  garageRegNos,
  onListWithValuation,
  rewardRules,
  coinBalance,
  coupons,
  onEarnCoins,
  onRedeemCoins,
  onClaimInsuranceVoucher,
  onOpenRewards,
  onSwitchVehicleCategory,
  onOpenAmvWithPrefill,
}) => {
  const defaultPlate = vehicleCategory === "bike" ? "TS08HC9901" : "TS15EX4499";
  const defaultRcPlate = vehicleCategory === "bike" ? "TS13EH4248" : "TS15EX4499";

  // FASTag state
  const [fastagBank, setFastagBank] = useState("ICICI FASTag");
  const [fastagReg, setFastagReg] = useState("TS15EX4499");
  const [fastagAmount, setFastagAmount] = useState(500);
  const [fastagDone, setFastagDone] = useState(false);
  const [fastagCoinsEarned, setFastagCoinsEarned] = useState(0);

  // E-Challan Desk state
  const [challanReg, setChallanReg] = useState(initialRegNo || defaultPlate);
  const [editingChallanReg, setEditingChallanReg] = useState(false);
  const [challanDraftReg, setChallanDraftReg] = useState(initialRegNo || defaultPlate);
  const [challanTab, setChallanTab] = useState<"pending" | "paid">("pending");
  const [selectedChallanIds, setSelectedChallanIds] = useState<string[]>([]);
  const [bbpsReceiptRef, setBbpsReceiptRef] = useState<string | null>(null);
  const [challanCoinsEarned, setChallanCoinsEarned] = useState(0);

  // RC & Owner Check (API Sathi ready) state
  const [rcInput, setRcInput] = useState(initialRegNo || defaultRcPlate);
  const [rcReport, setRcReport] = useState<RcReport | null>(null);
  const [rcSavedToast, setRcSavedToast] = useState(false);
  const [rcUseCoins, setRcUseCoins] = useState(true);
  const [rcUnlockedPlates, setRcUnlockedPlates] = useState<string[]>([]);

  // Motor Insurance POSP Hub state (strictly locked to global vehicleCategory)
  const insCategory: VehicleCategory = vehicleCategory;
  const [insReg, setInsReg] = useState(initialRegNo || defaultPlate);
  const [insPlanType, setInsPlanType] = useState<
    "Comprehensive" | "Third-Party" | "Own Damage" | "Zero Depreciation"
  >("Comprehensive");
  const [insSelectedInsurer, setInsSelectedInsurer] = useState<string>("acko");
  const [insCheckoutRef, setInsCheckoutRef] = useState<string | null>(null);
  const [claimInsVoucher, setClaimInsVoucher] = useState(false);
  const [insVoucherClaimedRef, setInsVoucherClaimedRef] = useState<string | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // AMV Valuation state (strictly locked to global vehicleCategory)
  const amvBrandMap = AMV_BRAND_MODELS[vehicleCategory];
  const amvBrands = Object.keys(amvBrandMap);
  const [amvBrand, setAmvBrand] = useState<string>(amvBrands[0]);
  const [amvModel, setAmvModel] = useState<string>(amvBrandMap[amvBrands[0]].models[0]);
  const [amvYear, setAmvYear] = useState(2022);
  const [amvKms, setAmvKms] = useState(vehicleCategory === "bike" ? 14000 : 32000);
  const [amvCalculated, setAmvCalculated] = useState(false);

  useEffect(() => {
    const nextDefault = vehicleCategory === "bike" ? "TS08HC9901" : "TS15EX4499";
    const nextRcDefault = vehicleCategory === "bike" ? "TS13EH4248" : "TS15EX4499";

    if (initialRegNo) {
      const clean = normalizeRegNo(initialRegNo);
      setChallanReg(clean);
      setChallanDraftReg(clean);
      setRcInput(clean);
      setInsReg(clean);
      setBbpsReceiptRef(null);
      setChallanCoinsEarned(0);
      if (activeService === "rc_check") {
        setRcReport(lookupRcReport(clean));
        setRcSavedToast(false);
      }
    } else {
      setChallanReg(nextDefault);
      setChallanDraftReg(nextDefault);
      setRcInput(nextRcDefault);
      setInsReg(nextDefault);
      setBbpsReceiptRef(null);
      setChallanCoinsEarned(0);
      setSelectedChallanIds([]);
      if (activeService === "rc_check") {
        setRcReport(lookupRcReport(nextRcDefault));
        setRcSavedToast(false);
      }
    }
  }, [initialRegNo, activeService, vehicleCategory]);

  useEffect(() => {
    const nextBrands = Object.keys(AMV_BRAND_MODELS[vehicleCategory]);
    const firstBrand = nextBrands[0];
    setInsCheckoutRef(null);
    setInsVoucherClaimedRef(null);
    setClaimInsVoucher(false);
    setAmvBrand(firstBrand);
    setAmvModel(AMV_BRAND_MODELS[vehicleCategory][firstBrand].models[0]);
    setAmvKms(vehicleCategory === "bike" ? 14000 : 32000);
    setAmvCalculated(false);
  }, [initialInsCategory, vehicleCategory]);

  if (!activeService) return null;

  const cityInfo: CityInfo =
    CITIES.find((c) => c.name === selectedCity) || CITIES[0];

  const selectedBrandEntry = amvBrandMap[amvBrand] || amvBrandMap[amvBrands[0]];
  const basePrice = selectedBrandEntry?.basePrice || (vehicleCategory === "car" ? 1150000 : 210000);
  const agePenalty = Math.max(0, 2026 - amvYear) * 0.095;
  const kmPenalty = Math.min(0.25, (amvKms / 100000) * 0.16);
  const amvMid = Math.round(basePrice * Math.max(0.32, 1 - agePenalty - kmPenalty));
  const amvLow = Math.round(amvMid * 0.93);
  const amvHigh = Math.round(amvMid * 1.07);

  // Challan filtering for active plate
  const activePlateNorm = normalizeRegNo(challanReg) || defaultPlate;
  const pendingForPlate = challans.filter(
    (c) => normalizeRegNo(c.regNo) === activePlateNorm && c.status === "pending"
  );
  const paidForPlate = challans.filter(
    (c) => normalizeRegNo(c.regNo) === activePlateNorm && c.status === "paid"
  );

  const effectiveSelectedChallans =
    selectedChallanIds.length > 0
      ? pendingForPlate.filter((c) => selectedChallanIds.includes(c.id))
      : pendingForPlate;
  const totalSelectedFine = effectiveSelectedChallans.reduce((s, c) => s + c.fine, 0);

  const handleRunRcCheck = (plateRaw?: string) => {
    const clean = normalizeRegNo(plateRaw || rcInput) || defaultRcPlate;
    setRcInput(clean);
    const report = lookupRcReport(clean);
    setRcReport(report);
    setRcSavedToast(false);
    onRecordRcSearch(report);
  };

  // POSP Insurance Quotes by Plan Type & Vehicle Category
  const insurancePlans: {
    id: "Comprehensive" | "Third-Party" | "Own Damage" | "Zero Depreciation";
    desc: string;
    multiplier: number;
  }[] = [
    {
      id: "Comprehensive",
      desc: "Covers third-party liabilities & damages to your own vehicle.",
      multiplier: 1,
    },
    {
      id: "Zero Depreciation",
      desc: "Full claim payout without deducting depreciation on replaced parts.",
      multiplier: 1.18,
    },
    {
      id: "Own Damage",
      desc: "Covers loss and damage to your own vehicle in accidents.",
      multiplier: 0.72,
    },
    {
      id: "Third-Party",
      desc: "Mandatory cover for damages & losses caused to a third party.",
      multiplier: 0.32,
    },
  ];

  const baseInsPremium = insCategory === "car" ? 6800 : 1450;
  const activePlanMult =
    insurancePlans.find((p) => p.id === insPlanType)?.multiplier || 1;

  const insurerQuotes = [
    {
      id: "acko",
      partner: "ACKO General Insurance",
      idv: insCategory === "car" ? "₹7,10,000 IDV" : "₹1,14,000 IDV",
      ncb: "20% NCB Applied",
      price: Math.round(baseInsPremium * activePlanMult),
      tag: "Instant Policy",
    },
    {
      id: "hdfc",
      partner: "HDFC ERGO · POSP Partner",
      idv: insCategory === "car" ? "₹7,35,000 IDV" : "₹1,18,000 IDV",
      ncb: "20% NCB + Free RSA",
      price: Math.round(baseInsPremium * 1.12 * activePlanMult),
      tag: "5,200+ Cashless Garages",
    },
    {
      id: "icici",
      partner: "ICICI Lombard · Policybazaar Hub",
      idv: insCategory === "car" ? "₹6,95,000 IDV" : "₹1,10,000 IDV",
      ncb: "25% NCB Protection",
      price: Math.round(baseInsPremium * 1.06 * activePlanMult),
      tag: "98.4% Claim Settlement",
    },
  ];

  const insuranceFaqs = [
    {
      q: `What is ${insCategory} insurance and why is it essential?`,
      a: "Motor insurance protects you financially against accidents, theft, natural calamities, and mandatory third-party legal liabilities under the Motor Vehicles Act.",
    },
    {
      q: `How can I renew my ${insCategory} insurance policy online?`,
      a: "Enter your vehicle registration number, compare Zero-Dep or Comprehensive quotes above, and click Insure / Renew Now for instant paperless policy issuance.",
    },
    {
      q: `Why should I opt for third-party ${insCategory} insurance?`,
      a: "Third-party cover is legally compulsory on Indian roads and saves you from ₹2,000+ traffic challans while covering third-party injury or property liability.",
    },
    {
      q: `What documents are required to buy ${insCategory} insurance?`,
      a: "Only your vehicle RC number and previous policy expiry date (if renewing) are required—zero physical paperwork needed on ADRO.",
    },
  ];

  const isRcSavedInGarage = rcReport
    ? garageRegNos.some((r) => normalizeRegNo(r) === normalizeRegNo(rcReport.regNo))
    : false;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-2xl max-h-[92vh] rounded-t-3xl sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-white shrink-0">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              {activeService === "fastag" && "FASTag Instant Recharge"}
              {activeService === "challan" && "Pay E-Challan Desk"}
              {activeService === "rc_check" && "RC & Owner Verification"}
              {activeService === "insurance" && "Motor Insurance Hub"}
              {activeService === "amv" && "AMV — Adarsh Market Value"}
              {activeService === "fuel_ev" && `Live Fuel & EV Chargers — ${cityInfo.name}`}
            </h3>
            <p className="text-xs text-slate-500">
              {activeService === "rc_check" && "Vahan Registry · API Sathi Ready"}
              {activeService === "challan" && "Parivahan e-Court · Bharat Connect (BBPS) Ready"}
              {activeService === "insurance" &&
                `POSP Commission-Ready · Locked to ${
                  vehicleCategory === "bike" ? "Bike & Two-Wheeler" : "Car & SUV"
                } Mode`}
              {(activeService === "fastag" ||
                activeService === "amv" ||
                activeService === "fuel_ev") &&
                `ADRO Daily Vehicle Services · ${cityInfo.name}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close service"
            className="w-10 h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* 1. FASTAG RECHARGE + AUTO-EARN ADRO COINS */}
          {activeService === "fastag" && (
            <>
              {fastagDone ? (
                <div className="space-y-3">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-center space-y-2">
                    <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                    <h4 className="text-base font-bold text-slate-900">
                      ₹{fastagAmount} FASTag Top-Up Successful
                    </h4>
                    <p className="text-sm text-slate-600">
                      Vehicle{" "}
                      <span className="font-mono-num font-semibold">
                        {fastagReg.toUpperCase()}
                      </span>{" "}
                      ({fastagBank}) credited instantly via UPI.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setFastagDone(false);
                        setFastagCoinsEarned(0);
                      }}
                      className="mt-2 px-4 py-2 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-800 hover:bg-slate-50"
                    >
                      Recharge Another Tag
                    </button>
                  </div>

                  {fastagCoinsEarned > 0 && (
                    <div className="rounded-2xl bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 border border-amber-300 p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          <span className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                            <Sparkles className="w-5 h-5" />
                          </span>
                          <div>
                            <p className="text-sm font-extrabold text-slate-900">
                              +{fastagCoinsEarned} ADRO Coins Credited!
                            </p>
                            <p className="text-xs text-slate-700 mt-0.5 leading-relaxed">
                              Spend your coins for up to {rewardRules.maxRedeemDiscountPercent}% off
                              Genuine Spare Parts, Paid RC/PDI Reports, Featured Seller Ads, or
                              Post-Policy Insurance Service Vouchers.
                            </p>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenRewards();
                        }}
                        className="w-full h-10 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                      >
                        <Coins className="w-4 h-4" />
                        Open ADRO Rewards Wallet ({coinBalance} Coins)
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Issuing Bank / Provider
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        "ICICI FASTag",
                        "HDFC Bank",
                        "SBI FASTag",
                        "Airtel Payments",
                        "Axis Bank",
                        "IDFC First",
                      ].map((bank) => (
                        <button
                          key={bank}
                          type="button"
                          onClick={() => setFastagBank(bank)}
                          className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition ${
                            fastagBank === bank
                              ? "border-[#E84A24] bg-orange-50 text-[#E84A24]"
                              : "border-slate-200 text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          {bank}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Vehicle Registration Number
                    </label>
                    <input
                      type="text"
                      value={fastagReg}
                      onChange={(e) => setFastagReg(e.target.value.toUpperCase())}
                      placeholder="e.g. TS15EX4499"
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-300 font-mono-num text-sm uppercase focus:border-[#E84A24] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Top-Up Amount
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {[300, 500, 1000, 2000].map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setFastagAmount(amt)}
                          className={`py-2.5 rounded-xl text-sm font-bold tabular-nums border transition ${
                            fastagAmount === amt
                              ? "border-[#E84A24] bg-[#E84A24] text-white"
                              : "border-slate-200 text-slate-800 hover:bg-slate-50"
                          }`}
                        >
                          ₹{amt}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-amber-900 flex items-center gap-1.5">
                      <Coins className="w-4 h-4 text-amber-600 shrink-0" />
                      Earn {rewardRules.utilityEarnPercent}% back in ADRO Coins (up to{" "}
                      {rewardRules.utilityEarnCap} coins)
                    </span>
                    <span className="font-bold text-amber-800 tabular-nums shrink-0">
                      +
                      {Math.min(
                        rewardRules.utilityEarnCap,
                        Math.round((fastagAmount * rewardRules.utilityEarnPercent) / 100)
                      )}{" "}
                      Coins
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const earned = Math.min(
                        rewardRules.utilityEarnCap,
                        Math.round((fastagAmount * rewardRules.utilityEarnPercent) / 100)
                      );
                      if (earned > 0) {
                        onEarnCoins(
                          earned,
                          `FASTag Recharge · ${fastagReg.toUpperCase()}`,
                          `${rewardRules.utilityEarnPercent}% ADRO Coins reward on ₹${fastagAmount} top-up`
                        );
                      }
                      setFastagCoinsEarned(earned);
                      setFastagDone(true);
                    }}
                    className="w-full h-12 rounded-xl bg-[#E84A24] hover:bg-[#d13e1b] text-white font-semibold text-sm transition"
                  >
                    Proceed to Pay ₹{fastagAmount} via UPI
                  </button>
                </div>
              )}
            </>
          )}

          {/* 2. UPGRADED PAY E-CHALLAN DESK (BBPS READY) */}
          {activeService === "challan" && (
            <div className="space-y-4">
              {/* Editable Vehicle Plate Header (TS 13 EH 4248 ✎) */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                {editingChallanReg ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const clean = normalizeRegNo(challanDraftReg);
                      if (clean.length >= 4) {
                        setChallanReg(clean);
                        setSelectedChallanIds([]);
                        setBbpsReceiptRef(null);
                      }
                      setEditingChallanReg(false);
                    }}
                    className="flex items-center gap-2 flex-1"
                  >
                    <input
                      type="text"
                      autoFocus
                      value={challanDraftReg}
                      onChange={(e) => setChallanDraftReg(e.target.value.toUpperCase())}
                      placeholder="Enter Plate (e.g. TS15EX4499)"
                      className="flex-1 h-10 px-3 rounded-xl border border-slate-300 font-mono-num text-sm uppercase"
                    />
                    <button
                      type="submit"
                      className="px-4 h-10 rounded-xl bg-[#143E47] text-white text-xs font-bold"
                    >
                      Fetch
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setChallanDraftReg(challanReg);
                      setEditingChallanReg(true);
                    }}
                    className="flex items-center gap-2 text-left group"
                  >
                    <span className="text-lg font-extrabold font-mono-num text-slate-900 tracking-wide">
                      {formatPlateDisplay(activePlateNorm)}
                    </span>
                    <Pencil className="w-4 h-4 text-slate-500 group-hover:text-[#E84A24]" />
                  </button>
                )}

                {/* Quick sample plate switchers */}
                <div className="flex items-center gap-1.5 text-[11px] flex-wrap">
                  <span className="text-slate-400">
                    Quick check ({vehicleCategory === "bike" ? "Bikes" : "Cars"}):
                  </span>
                  {(vehicleCategory === "bike"
                    ? ["TS08HC9901", "TS13EH4248"]
                    : ["TS15EX4499", "TS07JC3304", "TS09FE7721"]
                  ).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => {
                        setChallanReg(p);
                        setChallanDraftReg(p);
                        setEditingChallanReg(false);
                        setSelectedChallanIds([]);
                        setBbpsReceiptRef(null);
                      }}
                      className={`px-2 py-1 rounded-lg font-mono-num font-semibold border transition ${
                        activePlateNorm === p
                          ? "border-[#143E47] bg-teal-50 text-[#143E47]"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Pending | Paid Tabs */}
              <div className="grid grid-cols-2 border-b border-slate-200">
                <button
                  type="button"
                  onClick={() => setChallanTab("pending")}
                  className={`py-2.5 text-sm font-bold border-b-2 transition tabular-nums ${
                    challanTab === "pending"
                      ? "border-[#143E47] text-slate-900"
                      : "border-transparent text-slate-400 hover:text-slate-700"
                  }`}
                >
                  Pending ({pendingForPlate.length})
                </button>
                <button
                  type="button"
                  onClick={() => setChallanTab("paid")}
                  className={`py-2.5 text-sm font-bold border-b-2 transition tabular-nums ${
                    challanTab === "paid"
                      ? "border-[#143E47] text-slate-900"
                      : "border-transparent text-slate-400 hover:text-slate-700"
                  }`}
                >
                  Paid ({paidForPlate.length})
                </button>
              </div>

              {bbpsReceiptRef && (
                <div className="space-y-2.5">
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 text-emerald-900 font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>
                        Bharat Connect (BBPS) payment successful · Ref{" "}
                        <span className="font-mono-num">{bbpsReceiptRef}</span>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setChallanTab("paid")}
                      className="font-bold text-emerald-800 underline shrink-0"
                    >
                      View Paid
                    </button>
                  </div>

                  {challanCoinsEarned > 0 && (
                    <div className="rounded-xl bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 border border-amber-300 p-3.5 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        <span className="w-8 h-8 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                          <Sparkles className="w-4 h-4" />
                        </span>
                        <div>
                          <p className="text-xs sm:text-sm font-extrabold text-slate-900">
                            +{challanCoinsEarned} ADRO Coins Earned!
                          </p>
                          <p className="text-[11px] text-slate-700 mt-0.5">
                            Redeem for up to {rewardRules.maxRedeemDiscountPercent}% off Spare Parts,
                            Paid RC/PDI Reports, Featured Ads, or Insurance Service Vouchers.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenRewards();
                        }}
                        className="px-3 py-2 rounded-lg bg-slate-900 text-amber-300 text-[11px] font-bold flex items-center gap-1 shrink-0"
                      >
                        <Coins className="w-3.5 h-3.5" />
                        Rewards Wallet
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* PENDING TAB */}
              {challanTab === "pending" && (
                <>
                  {pendingForPlate.length === 0 ? (
                    <div className="py-6 text-center space-y-3">
                      {/* Illustrated Clean No Pending Challans SVG */}
                      <div className="mx-auto w-60 h-36 rounded-2xl bg-gradient-to-b from-cyan-100 to-teal-50 border border-teal-200/70 flex items-center justify-center relative overflow-hidden">
                        <svg viewBox="0 0 240 130" className="w-full h-full" aria-hidden="true">
                          <rect x="0" y="96" width="240" height="34" fill="#99F6E4" />
                          <circle cx="195" cy="36" r="15" fill="white" stroke="#0F766E" strokeWidth="3" />
                          <text
                            x="195"
                            y="41"
                            textAnchor="middle"
                            fontSize="12"
                            fontWeight="700"
                            fill="#0F766E"
                          >
                            40
                          </text>
                          <rect x="115" y="54" width="68" height="32" rx="8" fill="#115E59" />
                          <rect x="125" y="42" width="44" height="16" rx="5" fill="#14B8A6" />
                          <circle cx="131" cy="88" r="8" fill="#0F172A" />
                          <circle cx="168" cy="88" r="8" fill="#0F172A" />
                          <path
                            d="M46 42 C54 42 58 48 58 56 L62 84 L40 84 Z"
                            fill="#E2E8F0"
                            stroke="#0F766E"
                            strokeWidth="2"
                          />
                          <circle cx="51" cy="34" r="7" fill="#FDE68A" stroke="#0F766E" strokeWidth="1.5" />
                          <path d="M43 29 L59 29 L56 24 L46 24 Z" fill="#0F766E" />
                        </svg>
                      </div>
                      <h4 className="text-base font-extrabold text-slate-900">
                        No pending challans found
                      </h4>
                      <p className="text-xs text-slate-500 max-w-xs mx-auto">
                        This vehicle has no outstanding fines right now. We&apos;ll notify you if
                        anything comes up.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setChallanDraftReg("");
                          setEditingChallanReg(true);
                        }}
                        className="px-5 py-2.5 rounded-xl bg-[#143E47] hover:bg-[#0E2F36] text-white text-xs sm:text-sm font-bold transition"
                      >
                        Check another vehicle
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {pendingForPlate.map((ch) => {
                        const checked =
                          selectedChallanIds.length === 0 ||
                          selectedChallanIds.includes(ch.id);
                        return (
                          <div
                            key={ch.id}
                            className="p-4 rounded-xl border border-slate-200 flex items-start justify-between gap-3"
                          >
                            <label className="flex items-start gap-3 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => {
                                  setSelectedChallanIds((prev) => {
                                    const base =
                                      prev.length === 0
                                        ? pendingForPlate.map((x) => x.id)
                                        : prev;
                                    return base.includes(ch.id)
                                      ? base.filter((id) => id !== ch.id)
                                      : [...base, ch.id];
                                  });
                                }}
                                className="mt-1 w-4 h-4 accent-[#E84A24]"
                              />
                              <div>
                                <p className="text-sm font-bold text-slate-900">
                                  {ch.offence}
                                </p>
                                <p className="text-xs text-slate-500 mt-0.5">
                                  {ch.dateTime} · {ch.location}
                                </p>
                                <p className="text-[11px] font-mono-num text-slate-400 mt-0.5">
                                  Challan #{ch.challanNo}
                                </p>
                              </div>
                            </label>
                            <span className="text-sm font-extrabold text-slate-900 tabular-nums shrink-0">
                              ₹{ch.fine.toLocaleString("en-IN")}
                            </span>
                          </div>
                        );
                      })}

                      {totalSelectedFine > 0 && (
                        <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2 flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-amber-900 flex items-center gap-1.5">
                            <Coins className="w-4 h-4 text-amber-600 shrink-0" />
                            Auto-Earn {rewardRules.utilityEarnPercent}% back in ADRO Coins (cap{" "}
                            {rewardRules.utilityEarnCap})
                          </span>
                          <span className="font-bold text-amber-800 tabular-nums">
                            +
                            {Math.min(
                              rewardRules.utilityEarnCap,
                              Math.round((totalSelectedFine * rewardRules.utilityEarnPercent) / 100)
                            )}{" "}
                            Coins
                          </span>
                        </div>
                      )}

                      <button
                        type="button"
                        disabled={effectiveSelectedChallans.length === 0}
                        onClick={() => {
                          const ids = effectiveSelectedChallans.map((c) => c.id);
                          const earned = Math.min(
                            rewardRules.utilityEarnCap,
                            Math.round((totalSelectedFine * rewardRules.utilityEarnPercent) / 100)
                          );
                          onPayChallans(ids);
                          if (earned > 0) {
                            onEarnCoins(
                              earned,
                              `E-Challan Paid · ${activePlateNorm}`,
                              `${rewardRules.utilityEarnPercent}% ADRO Coins reward on ₹${totalSelectedFine.toLocaleString(
                                "en-IN"
                              )} fine clearance`
                            );
                          }
                          setChallanCoinsEarned(earned);
                          setSelectedChallanIds([]);
                          setBbpsReceiptRef(
                            `BBPS-${Math.floor(10000000 + Math.random() * 90000000)}`
                          );
                        }}
                        className="w-full h-12 rounded-xl bg-[#E84A24] hover:bg-[#d13e1b] disabled:opacity-50 text-white text-sm font-bold transition tabular-nums"
                      >
                        Pay Challan Online · ₹{totalSelectedFine.toLocaleString("en-IN")} (BBPS)
                      </button>
                    </div>
                  )}
                </>
              )}

              {/* PAID TAB */}
              {challanTab === "paid" && (
                <>
                  {paidForPlate.length === 0 ? (
                    <div className="py-8 text-center space-y-3">
                      <div className="w-20 h-20 mx-auto rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500">
                        <ReceiptText className="w-10 h-10" strokeWidth={1.5} />
                      </div>
                      <h4 className="text-base font-extrabold text-slate-900">
                        No paid challans
                      </h4>
                      <p className="text-xs text-slate-500 max-w-xs mx-auto">
                        No paid challans yet for {formatPlateDisplay(activePlateNorm)}. Once you
                        pay a challan through ADRO, it&apos;ll show up here for your records.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setChallanDraftReg("");
                          setEditingChallanReg(true);
                        }}
                        className="px-5 py-2.5 rounded-xl bg-[#143E47] hover:bg-[#0E2F36] text-white text-xs sm:text-sm font-bold transition"
                      >
                        Check another vehicle
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {paidForPlate.map((ch) => (
                        <div
                          key={ch.id}
                          className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 flex items-center justify-between gap-3"
                        >
                          <div>
                            <p className="text-sm font-bold text-slate-900">{ch.offence}</p>
                            <p className="text-xs text-slate-600 mt-0.5">
                              Paid on {ch.paidAt || "Today"} · Ref{" "}
                              <span className="font-mono-num">{ch.bbpsRef}</span>
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-sm font-bold text-slate-900 tabular-nums">
                              ₹{ch.fine.toLocaleString("en-IN")}
                            </p>
                            <span className="text-[11px] font-bold text-emerald-700">
                              Cleared
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* 3. UPGRADED RC & OWNER CHECK (API SATHI READY) */}
          {activeService === "rc_check" && (
            <div className="space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleRunRcCheck();
                }}
                className="flex gap-2"
              >
                <div className="flex-1 flex items-stretch rounded-xl border border-slate-300 overflow-hidden bg-white">
                  <span className="bg-[#113138] text-white px-2.5 flex items-center text-[10px] font-bold tracking-wider">
                    IND
                  </span>
                  <input
                    type="text"
                    value={rcInput}
                    onChange={(e) => setRcInput(e.target.value.toUpperCase())}
                    placeholder="Enter RC No (e.g. TS13EH4248)"
                    className="flex-1 h-11 px-3 font-mono-num text-sm uppercase focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 h-11 rounded-xl bg-[#143E47] text-white text-sm font-bold hover:bg-[#0E2F36] transition shrink-0"
                >
                  Verify RC
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-slate-400">
                  Sample Plates ({vehicleCategory === "bike" ? "Two-Wheelers" : "Cars"}):
                </span>
                {(vehicleCategory === "bike"
                  ? ["TS13EH4248", "TS08HC9901"]
                  : ["TS15EX4499", "TS07JC3304", "KA03MN8821"]
                ).map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => handleRunRcCheck(sample)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-mono-num font-semibold text-slate-700"
                  >
                    {sample}
                  </button>
                ))}
              </div>

              {rcReport && (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-slate-900 text-white p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-mono-num text-teal-300">
                        {rcReport.regNo} · {rcReport.rtoOffice}
                      </p>
                      <h4 className="text-base font-extrabold mt-0.5">
                        {rcReport.fullModelName}
                      </h4>
                      <p className="text-xs text-slate-300 mt-0.5">
                        {rcReport.ownershipSerial} · {rcReport.fuel} · {rcReport.emissionNorm}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onSaveRcToGarage(rcReport.regNo);
                          setRcSavedToast(true);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-white text-slate-950 text-xs font-bold flex items-center gap-1.5 hover:bg-slate-100 transition"
                      >
                        {isRcSavedInGarage || rcSavedToast ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            Saved in Garage
                          </>
                        ) : (
                          <>
                            <BookmarkPlus className="w-4 h-4 text-[#E84A24]" />
                            + Save to My Garage
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200 divide-y divide-slate-100 text-sm">
                    <div className="p-3.5 flex justify-between gap-3">
                      <span className="text-slate-500">Owner Name (Masked)</span>
                      <span className="font-semibold text-slate-900">
                        {rcReport.ownerNameMasked}
                      </span>
                    </div>
                    <div className="p-3.5 flex justify-between gap-3">
                      <span className="text-slate-500">Vehicle Class &amp; Color</span>
                      <span className="font-semibold text-slate-900">
                        {rcReport.vehicleClass} · {rcReport.color}
                      </span>
                    </div>
                    <div className="p-3.5 flex justify-between gap-3">
                      <span className="text-slate-500">Engine / Chassis (Masked)</span>
                      <span className="font-mono-num text-xs font-semibold text-slate-900">
                        {rcReport.engineNoMasked} / {rcReport.chassisNoMasked}
                      </span>
                    </div>
                    <div className="p-3.5 flex justify-between gap-3">
                      <span className="text-slate-500">Reg Date &amp; Fitness Upto</span>
                      <span className="font-semibold text-slate-900">
                        {rcReport.registrationDate} · Upto {rcReport.fitnessValidUpto}
                      </span>
                    </div>
                    <div className="p-3.5 flex justify-between gap-3">
                      <span className="text-slate-500">Hypothecation / Financer</span>
                      <span className="font-semibold text-emerald-700">
                        {rcReport.financerStatus}
                      </span>
                    </div>
                    <div className="p-3.5 flex justify-between gap-3">
                      <span className="text-slate-500">Insurance &amp; PUCC</span>
                      <span className="font-semibold text-slate-900 text-right">
                        {rcReport.insuranceStatus} ({rcReport.insuranceExpiry}) · PUCC{" "}
                        {rcReport.puccStatus}
                      </span>
                    </div>
                  </div>

                  {/* Paid Full RC History & 200-Point PDI Report with ADRO Coins Redemption */}
                  {(() => {
                    const reportPrice = rcReport.category === "bike" ? 199 : 299;
                    const rcCouponActive =
                      coupons.find((c) => c.scope === "rc_pdi")?.active ?? true;
                    const maxDiscount = rcCouponActive
                      ? Math.min(
                          coinBalance,
                          Math.round((reportPrice * rewardRules.maxRedeemDiscountPercent) / 100)
                        )
                      : 0;
                    const coinsApplied = rcUseCoins ? maxDiscount : 0;
                    const finalPrice = reportPrice - coinsApplied;
                    const isUnlocked = rcUnlockedPlates.includes(rcReport.regNo);

                    return isUnlocked ? (
                      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-emerald-900 flex items-center gap-1.5">
                            <FileCheck2 className="w-4 h-4 text-emerald-600" />
                            Full RC History &amp; 200-Point PDI Report Unlocked
                          </span>
                          <span className="text-[11px] font-mono-num font-bold text-emerald-800">
                            {rcReport.regNo}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                          <div className="bg-white rounded-xl p-2.5 border border-emerald-100">
                            <p className="text-slate-500">Accident / Flood History</p>
                            <p className="font-bold text-emerald-700 mt-0.5">Clean · Zero Claims</p>
                          </div>
                          <div className="bg-white rounded-xl p-2.5 border border-emerald-100">
                            <p className="text-slate-500">Odometer &amp; Blacklist</p>
                            <p className="font-bold text-emerald-700 mt-0.5">Verified Genuine</p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                              <FileCheck2 className="w-4 h-4 text-[#E84A24]" />
                              Unlock Full RC History &amp; 200-Point PDI Report
                            </p>
                            <p className="text-xs text-slate-600 mt-0.5">
                              Includes service history, accident/flood check &amp; blacklist audit.
                            </p>
                          </div>
                          <div className="text-right shrink-0 tabular-nums">
                            {coinsApplied > 0 && (
                              <p className="text-[11px] text-slate-400 line-through">
                                ₹{reportPrice}
                              </p>
                            )}
                            <p className="text-base font-extrabold text-slate-900">
                              ₹{finalPrice}
                            </p>
                          </div>
                        </div>

                        {rcCouponActive && (
                          <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-amber-200 cursor-pointer text-xs">
                            <span className="flex items-center gap-2 font-semibold text-slate-800">
                              <input
                                type="checkbox"
                                checked={rcUseCoins && maxDiscount > 0}
                                disabled={maxDiscount <= 0}
                                onChange={(e) => setRcUseCoins(e.target.checked)}
                                className="w-4 h-4 accent-[#E84A24]"
                              />
                              <Coins className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                              Redeem ADRO Coins (Up to {rewardRules.maxRedeemDiscountPercent}% off)
                            </span>
                            <span className="font-bold text-emerald-700 tabular-nums shrink-0">
                              {maxDiscount > 0
                                ? `-₹${maxDiscount} (${maxDiscount} Coins)`
                                : "0 Coins"}
                            </span>
                          </label>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            if (coinsApplied > 0) {
                              onRedeemCoins(
                                coinsApplied,
                                `Paid RC & PDI Report · ${rcReport.regNo}`,
                                `Saved ₹${coinsApplied} (${rewardRules.maxRedeemDiscountPercent}% cap) with ADRO Coins`
                              );
                            }
                            setRcUnlockedPlates((prev) => [...prev, rcReport.regNo]);
                          }}
                          className="w-full h-10 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition tabular-nums"
                        >
                          Unlock Full RC &amp; PDI Report · ₹{finalPrice}
                        </button>
                      </div>
                    );
                  })()}

                  <button
                    type="button"
                    onClick={() => {
                      if (onOpenAmvWithPrefill) {
                        onClose();
                        onOpenAmvWithPrefill({
                          category: rcReport.category,
                          brand: rcReport.brand,
                          model: rcReport.model,
                          year: rcReport.year,
                          kms: rcReport.category === "bike" ? 14000 : 32000,
                        });
                        return;
                      }
                      if (rcReport.category !== vehicleCategory) {
                        onSwitchVehicleCategory?.(rcReport.category);
                      }
                      const brandEntry = AMV_BRAND_MODELS[rcReport.category];
                      const matchedBrand =
                        Object.keys(brandEntry).find((b) =>
                          b.toLowerCase().includes(rcReport.brand.toLowerCase())
                        ) || Object.keys(brandEntry)[0];
                      setAmvBrand(matchedBrand);
                      setAmvModel(
                        brandEntry[matchedBrand].models.find((m) =>
                          m.toLowerCase().includes(rcReport.model.toLowerCase())
                        ) || brandEntry[matchedBrand].models[0]
                      );
                      setAmvYear(rcReport.year);
                      setAmvKms(rcReport.category === "bike" ? 14000 : 32000);
                      setAmvCalculated(true);
                      onSelectService("amv");
                    }}
                    className="w-full h-11 rounded-xl border border-[#E84A24] text-[#E84A24] hover:bg-orange-50 text-sm font-bold flex items-center justify-center gap-2 transition"
                  >
                    <TrendingUp className="w-4 h-4" />
                    Check Resale Value (AMV) for {rcReport.brand} {rcReport.model}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 4. UPGRADED MOTOR INSURANCE POSP COMMISSION-READY HUB (LOCKED TO GLOBAL MODE) */}
          {activeService === "insurance" && (
            <div className="space-y-5">
              {/* Strictly Locked Mode Banner */}
              <div className="p-3.5 rounded-2xl border border-[#143E47]/30 bg-teal-50/70 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-[#143E47] text-white flex items-center justify-center shrink-0">
                    {insCategory === "bike" ? (
                      <Bike className="w-5 h-5" />
                    ) : (
                      <CarFront className="w-5 h-5" />
                    )}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {insCategory === "bike"
                        ? "Bike & Two-Wheeler Insurance"
                        : "Car & SUV Motor Insurance"}
                    </p>
                    <p className="text-[11px] text-slate-600">
                      {insCategory === "bike"
                        ? "Zero-Dep, Third-Party & EV Scooter Renewal"
                        : "Zero-Dep, Own Damage & 5,200+ Cashless Garages"}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-700 shrink-0">
                  <Lock className="w-3 h-3 text-[#E84A24]" />
                  {insCategory === "bike" ? "Bike Mode" : "Car Mode"}
                </span>
              </div>

              {/* Reg No Input */}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={insReg}
                  onChange={(e) => setInsReg(e.target.value.toUpperCase())}
                  placeholder="Vehicle Reg No (e.g. TS15EX4499)"
                  className="flex-1 h-11 px-3.5 rounded-xl border border-slate-300 font-mono-num text-sm uppercase focus:border-[#143E47] focus:outline-none"
                />
                <span className="px-3 py-2 rounded-xl bg-slate-100 text-[11px] font-semibold text-slate-600 shrink-0">
                  POSP Ready
                </span>
              </div>

              {/* 4 Plan Type Tabs: Comprehensive | Zero Depreciation | Own Damage | Third-Party */}
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-slate-900">Select Insurance Plan Type</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {insurancePlans.map((plan) => (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => {
                        setInsPlanType(plan.id);
                        setInsCheckoutRef(null);
                      }}
                      className={`p-2.5 rounded-xl border text-left transition ${
                        insPlanType === plan.id
                          ? "border-[#E84A24] bg-orange-50/70"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <p className="text-xs font-bold text-slate-900">{plan.id}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-2">
                        {plan.desc}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Instant Quote Comparison */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-900">
                    {insPlanType} Quotes for {insReg || "Your Vehicle"}
                  </h4>
                  <span className="text-xs text-emerald-700 font-semibold">
                    Up to 85% Off OD
                  </span>
                </div>

                {insurerQuotes.map((q) => {
                  const selected = insSelectedInsurer === q.id;
                  return (
                    <div
                      key={q.id}
                      onClick={() => setInsSelectedInsurer(q.id)}
                      className={`p-4 rounded-xl border cursor-pointer flex items-center justify-between gap-3 transition ${
                        selected
                          ? "border-[#143E47] bg-teal-50/40"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-900">{q.partner}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {q.idv} · {q.ncb} · {q.tag}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-base font-extrabold text-slate-900 tabular-nums">
                          ₹{q.price.toLocaleString("en-IN")}
                        </p>
                        <p className="text-[10px] text-slate-400">excl. GST / yr</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Coverage Comparison Table (matching Reference Screenshot) */}
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-slate-900">
                  Coverage Comparison (Comprehensive vs Third-Party)
                </h4>
                <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white text-xs sm:text-sm">
                  <div className="grid grid-cols-[1.5fr_1fr_1fr] bg-slate-50 border-b border-slate-200 px-3.5 py-2.5 font-bold text-slate-700">
                    <span>Coverage</span>
                    <span className="text-center text-sky-700">Comprehensive</span>
                    <span className="text-center">Third party</span>
                  </div>
                  {[
                    {
                      feature: `Damage to your ${insCategory}`,
                      comp: true,
                      tp: false,
                    },
                    {
                      feature: `Loss of ${insCategory} key`,
                      comp: true,
                      tp: false,
                    },
                    {
                      feature: "Third-party property damage",
                      comp: true,
                      tp: true,
                    },
                    {
                      feature: "No Claim Bonus protection",
                      comp: true,
                      tp: false,
                    },
                  ].map((row) => (
                    <div
                      key={row.feature}
                      className="grid grid-cols-[1.5fr_1fr_1fr] items-center px-3.5 py-3 border-b last:border-b-0 border-slate-100"
                    >
                      <span className="text-slate-800 font-medium">{row.feature}</span>
                      <span className="flex justify-center">
                        {row.comp ? (
                          <Check className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <XCircle className="w-5 h-5 text-rose-500" />
                        )}
                      </span>
                      <span className="flex justify-center">
                        {row.tp ? (
                          <Check className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <XCircle className="w-5 h-5 text-rose-500" />
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Compliant Post-Policy ADRO Coins Gift Option + Insure / Renew Now CTA */}
              {insCheckoutRef ? (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2 text-center">
                  <BadgeCheck className="w-8 h-8 text-emerald-600 mx-auto" />
                  <p className="text-sm font-bold text-slate-900">
                    POSP Partner Proposal Generated!
                  </p>
                  <p className="text-xs text-slate-600">
                    Quote Ref <strong className="font-mono-num">{insCheckoutRef}</strong> for{" "}
                    <strong className="font-mono-num">{insReg}</strong> ({insPlanType}) is ready
                    for full official insurer premium payment &amp; instant policy issuance.
                  </p>
                  {insVoucherClaimedRef && (
                    <div className="mt-2 p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950 font-semibold">
                      🎁 Post-Policy ₹{rewardRules.insuranceVoucherValueInr} Cashback / Free Service
                      Voucher queued! (Issued automatically after full policy payment · Ref{" "}
                      <span className="font-mono-num">{insVoucherClaimedRef}</span>)
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {(coupons.find((c) => c.scope === "insurance_voucher")?.active ?? true) && (
                    <label className="block rounded-2xl border border-amber-300 bg-amber-50/70 p-3.5 cursor-pointer space-y-1.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          <input
                            type="checkbox"
                            checked={
                              claimInsVoucher &&
                              coinBalance >= rewardRules.insuranceVoucherCoinCost
                            }
                            disabled={coinBalance < rewardRules.insuranceVoucherCoinCost}
                            onChange={(e) => setClaimInsVoucher(e.target.checked)}
                            className="mt-0.5 w-4 h-4 accent-[#E84A24]"
                          />
                          <div>
                            <p className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1.5">
                              <Gift className="w-4 h-4 text-[#E84A24] shrink-0" />
                              Claim Post-Policy Cashback / Free Service Voucher with ADRO Coins
                            </p>
                            <p className="text-[11px] text-slate-600 mt-0.5">
                              Promotional gift (₹{rewardRules.insuranceVoucherValueInr} value) issued
                              after paying the 100% full official insurer premium. Does not alter
                              official IRDAI tariff.
                            </p>
                          </div>
                        </div>
                        <span className="px-2 py-1 rounded-lg bg-white border border-amber-200 text-[11px] font-bold text-amber-900 tabular-nums shrink-0">
                          {rewardRules.insuranceVoucherCoinCost} Coins
                        </span>
                      </div>
                      {coinBalance < rewardRules.insuranceVoucherCoinCost && (
                        <p className="text-[11px] text-rose-700 font-medium pl-6">
                          You have {coinBalance} Coins · Need{" "}
                          {rewardRules.insuranceVoucherCoinCost} Coins (Earn via FASTag or E-Challan).
                        </p>
                      )}
                    </label>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      const ref = `ADRO-POSP-${Math.floor(100000 + Math.random() * 900000)}`;
                      setInsCheckoutRef(ref);
                      if (
                        claimInsVoucher &&
                        coinBalance >= rewardRules.insuranceVoucherCoinCost
                      ) {
                        onClaimInsuranceVoucher(
                          rewardRules.insuranceVoucherCoinCost,
                          insReg,
                          ref
                        );
                        setInsVoucherClaimedRef(`SERV-${Math.floor(1000 + Math.random() * 9000)}`);
                      }
                    }}
                    className="w-full h-12 rounded-xl bg-[#E84A24] hover:bg-[#d13e1b] text-white text-sm font-bold flex items-center justify-center gap-2 transition"
                  >
                    <Shield className="w-4 h-4" />
                    Insure / Renew Now · ₹
                    {(
                      insurerQuotes.find((q) => q.id === insSelectedInsurer)?.price ||
                      baseInsPremium
                    ).toLocaleString("en-IN")}
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Expandable Insurance FAQs Accordion */}
              <div className="space-y-2 pt-1">
                <h4 className="text-sm font-bold text-slate-900">
                  Frequently asked questions
                </h4>
                <div className="rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
                  {insuranceFaqs.map((faq, idx) => {
                    const isOpen = openFaqIdx === idx;
                    return (
                      <div key={faq.q} className="bg-white">
                        <button
                          type="button"
                          onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                          className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left"
                        >
                          <span className="text-xs sm:text-sm font-semibold text-slate-900">
                            {faq.q}
                          </span>
                          {isOpen ? (
                            <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                          )}
                        </button>
                        {isOpen && (
                          <p className="px-4 pb-3.5 text-xs text-slate-600 leading-relaxed">
                            {faq.a}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 5. AMV VALUATION (STRICTLY LOCKED TO GLOBAL CAR | BIKE MODE) */}
          {activeService === "amv" && (
            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {vehicleCategory === "bike" ? (
                    <Bike className="w-4 h-4 text-[#E84A24]" />
                  ) : (
                    <CarFront className="w-4 h-4 text-[#E84A24]" />
                  )}
                  <span className="text-xs font-bold text-slate-900">
                    Vehicle Type:{" "}
                    {vehicleCategory === "bike"
                      ? "Bikes, Scooters & Superbikes"
                      : "Cars & SUVs"}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                  <Lock className="w-3 h-3" />
                  Synced to top switch
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {vehicleCategory === "bike" ? "Two-Wheeler Brand" : "Car Brand"}
                  </label>
                  <select
                    value={amvBrand}
                    onChange={(e) => {
                      const nextBrand = e.target.value;
                      setAmvBrand(nextBrand);
                      setAmvModel(amvBrandMap[nextBrand]?.models[0] || "");
                      setAmvCalculated(false);
                    }}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {amvBrands.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Model &amp; Trim
                  </label>
                  <select
                    value={amvModel}
                    onChange={(e) => {
                      setAmvModel(e.target.value);
                      setAmvCalculated(false);
                    }}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {(selectedBrandEntry?.models || []).map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Reg Year
                  </label>
                  <input
                    type="number"
                    min={2005}
                    max={2026}
                    value={amvYear}
                    onChange={(e) => {
                      setAmvYear(Number(e.target.value) || 2022);
                      setAmvCalculated(false);
                    }}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kms Driven
                  </label>
                  <input
                    type="number"
                    min={500}
                    step={1000}
                    value={amvKms}
                    onChange={(e) => {
                      setAmvKms(Number(e.target.value) || 20000);
                      setAmvCalculated(false);
                    }}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm tabular-nums"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setAmvCalculated(true)}
                className="w-full h-11 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition"
              >
                Calculate Adarsh Market Value
              </button>

              {amvCalculated && (
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">
                      Estimated Fair Value in {cityInfo.name}
                    </span>
                    <span className="text-xs font-semibold text-emerald-700">
                      High Demand
                    </span>
                  </div>
                  <p className="text-2xl font-extrabold text-slate-900 tabular-nums">
                    {formatIndianPrice(amvLow)} – {formatIndianPrice(amvHigh)}
                  </p>
                  <p className="text-xs text-slate-600">
                    Direct Owner Target:{" "}
                    <strong className="text-slate-900">
                      {formatIndianPrice(amvMid)}
                    </strong>{" "}
                    · Instant Dealer Trade-in:{" "}
                    {formatIndianPrice(Math.round(amvMid * 0.89))}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onListWithValuation({
                        category: vehicleCategory,
                        brand: amvBrand,
                        model: amvModel,
                        year: amvYear,
                        kms: amvKms,
                        suggestedPrice: amvMid,
                      });
                    }}
                    className="w-full h-11 rounded-xl bg-[#E84A24] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#d13e1b]"
                  >
                    Post Free Ad at {formatIndianPrice(amvMid)}{" "}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 6. LIVE FUEL & EV */}
          {activeService === "fuel_ev" && (
            <div className="space-y-5">
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-xs text-slate-500 font-medium">Petrol</p>
                  <p className="text-lg font-extrabold text-slate-900 tabular-nums mt-0.5">
                    ₹{cityInfo.petrolPrice.toFixed(2)}
                  </p>
                  <p className="text-[11px] text-slate-500">per litre</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-xs text-slate-500 font-medium">Diesel</p>
                  <p className="text-lg font-extrabold text-slate-900 tabular-nums mt-0.5">
                    ₹{cityInfo.dieselPrice.toFixed(2)}
                  </p>
                  <p className="text-[11px] text-slate-500">per litre</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-xs text-slate-500 font-medium">CNG</p>
                  <p className="text-lg font-extrabold text-slate-900 tabular-nums mt-0.5">
                    ₹{cityInfo.cngPrice.toFixed(2)}
                  </p>
                  <p className="text-[11px] text-slate-500">per kg</p>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2.5 flex items-center gap-2">
                  <BatteryCharging className="w-4 h-4 text-emerald-600" />
                  Nearby EV Fast Chargers ({cityInfo.name})
                </h4>
                <div className="space-y-2.5">
                  {cityInfo.evStations.map((st) => (
                    <div
                      key={st.name}
                      className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {st.name}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {st.connector} · <MapPin className="w-3 h-3 inline" />{" "}
                          {st.distanceKm} km away
                        </p>
                      </div>
                      <span
                        className={`text-xs font-semibold shrink-0 ${
                          st.status === "Available" ? "text-emerald-600" : "text-amber-600"
                        }`}
                      >
                        {st.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
