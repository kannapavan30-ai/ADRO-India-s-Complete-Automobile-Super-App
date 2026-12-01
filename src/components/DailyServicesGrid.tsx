import React, { useState } from "react";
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
} from "lucide-react";
import { CityInfo, LanguageCode, UtilityServiceId, VehicleCategory } from "../types/adro";
import { TRANSLATIONS } from "../data/i18n";
import { CITIES, formatIndianPrice } from "../data/mockCatalog";

interface DailyServicesGridProps {
  language: LanguageCode;
  onSelectService: (service: UtilityServiceId) => void;
}

export const DailyServicesGrid: React.FC<DailyServicesGridProps> = ({
  language,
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
      subtitle: "Bike & Car renewal",
      icon: <ShieldCheck className="w-5 h-5" />,
      accentBg: "bg-emerald-50",
      accentText: "text-emerald-600",
    },
    {
      id: "amv",
      title: "AMV Valuation",
      subtitle: "Adarsh Market Value",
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
    <section aria-label={t.dailyServices} className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3.5">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">{t.dailyServices}</h2>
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
  onClose: () => void;
  selectedCity: string;
  onListWithValuation: (data: {
    category: VehicleCategory;
    brand: string;
    model: string;
    year: number;
    kms: number;
    suggestedPrice: number;
  }) => void;
}

export const UtilityServiceModal: React.FC<UtilityServiceModalProps> = ({
  activeService,
  onClose,
  selectedCity,
  onListWithValuation,
}) => {
  // FASTag state
  const [fastagBank, setFastagBank] = useState("ICICI FASTag");
  const [fastagReg, setFastagReg] = useState("TS15EX4499");
  const [fastagAmount, setFastagAmount] = useState(500);
  const [fastagDone, setFastagDone] = useState(false);

  // E-Challan state
  const [challanReg, setChallanReg] = useState("TS15AB2022");
  const [challanChecked, setChallanChecked] = useState(false);
  const [paidChallanIds, setPaidChallanIds] = useState<string[]>([]);

  // RC Check state
  const [rcInput, setRcInput] = useState("TS09FE7721");
  const [rcFetched, setRcFetched] = useState(false);

  // Insurance state
  const [insCategory, setInsCategory] = useState<VehicleCategory>("car");
  const [insReg, setInsReg] = useState("TS15CD8812");
  const [insSelectedPlan, setInsSelectedPlan] = useState<string | null>(null);

  // AMV Valuation state
  const [amvCategory, setAmvCategory] = useState<VehicleCategory>("car");
  const [amvBrand, setAmvBrand] = useState("Tata");
  const [amvModel, setAmvModel] = useState("Nexon XZ Plus");
  const [amvYear, setAmvYear] = useState(2022);
  const [amvKms, setAmvKms] = useState(32000);
  const [amvCalculated, setAmvCalculated] = useState(false);

  if (!activeService) return null;

  const cityInfo: CityInfo =
    CITIES.find((c) => c.name === selectedCity) || CITIES[0];

  const basePrice = amvCategory === "car" ? 1150000 : 210000;
  const agePenalty = Math.max(0, 2026 - amvYear) * 0.095;
  const kmPenalty = Math.min(0.25, (amvKms / 100000) * 0.16);
  const amvMid = Math.round(basePrice * Math.max(0.32, 1 - agePenalty - kmPenalty));
  const amvLow = Math.round(amvMid * 0.93);
  const amvHigh = Math.round(amvMid * 1.07);

  const challanList = [
    {
      id: "ch-1",
      offence: "Signal Jump — Cyber Towers Junction",
      date: "14 Nov 2026",
      fine: 1000,
    },
    {
      id: "ch-2",
      offence: "Over Speeding (82 km/h in 60 zone) — ORR Patancheru",
      date: "02 Nov 2026",
      fine: 1035,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-xl max-h-[90vh] rounded-t-3xl sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              {activeService === "fastag" && "FASTag Instant Recharge"}
              {activeService === "challan" && "Check & Pay E-Challan"}
              {activeService === "rc_check" && "Vahan RC & Owner Verification"}
              {activeService === "insurance" && "Motor Insurance Renewal"}
              {activeService === "amv" && "AMV — Adarsh Market Value"}
              {activeService === "fuel_ev" && `Live Fuel & EV Chargers — ${cityInfo.name}`}
            </h3>
            <p className="text-xs text-slate-500">
              ADRO Daily Vehicle Services · {cityInfo.name}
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
          {activeService === "fastag" && (
            <>
              {fastagDone ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-center space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h4 className="text-base font-bold text-slate-900">
                    ₹{fastagAmount} FASTag Top-Up Successful
                  </h4>
                  <p className="text-sm text-slate-600">
                    Vehicle <span className="font-mono-num font-semibold">{fastagReg.toUpperCase()}</span> ({fastagBank}) credited instantly via UPI.
                  </p>
                  <button
                    type="button"
                    onClick={() => setFastagDone(false)}
                    className="mt-2 px-4 py-2 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-800 hover:bg-slate-50"
                  >
                    Recharge Another Tag
                  </button>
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
                  <button
                    type="button"
                    onClick={() => setFastagDone(true)}
                    className="w-full h-12 rounded-xl bg-[#E84A24] hover:bg-[#d13e1b] text-white font-semibold text-sm transition"
                  >
                    Proceed to Pay ₹{fastagAmount} via UPI
                  </button>
                </div>
              )}
            </>
          )}

          {activeService === "challan" && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={challanReg}
                  onChange={(e) => setChallanReg(e.target.value.toUpperCase())}
                  placeholder="Enter RC No (e.g. TS15AB2022)"
                  className="flex-1 h-11 px-3.5 rounded-xl border border-slate-300 font-mono-num text-sm uppercase focus:border-[#E84A24] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setChallanChecked(true)}
                  className="px-5 h-11 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition shrink-0"
                >
                  Check Fines
                </button>
              </div>

              {challanChecked ? (
                <div className="space-y-3">
                  <p className="text-xs font-medium text-slate-500">
                    Showing e-Challan records for{" "}
                    <span className="font-mono-num font-semibold text-slate-900">
                      {challanReg || "TS15AB2022"}
                    </span>
                  </p>
                  {challanList.map((ch) => {
                    const isPaid = paidChallanIds.includes(ch.id);
                    return (
                      <div
                        key={ch.id}
                        className="p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{ch.offence}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{ch.date} · Traffic Police e-Court</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-bold text-slate-900 tabular-nums">
                            ₹{ch.fine.toLocaleString("en-IN")}
                          </p>
                          {isPaid ? (
                            <span className="text-xs font-semibold text-emerald-600">Paid</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setPaidChallanIds((prev) => [...prev, ch.id])}
                              className="mt-1 px-3 py-1 rounded-lg bg-[#E84A24] text-white text-xs font-semibold hover:bg-[#d13e1b]"
                            >
                              Pay Now
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-slate-500 bg-slate-50 p-4 rounded-xl">
                  Enter your Car or Bike registration number to inspect pending Parivahan / state traffic e-Challans.
                </p>
              )}
            </div>
          )}

          {activeService === "rc_check" && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={rcInput}
                  onChange={(e) => setRcInput(e.target.value.toUpperCase())}
                  placeholder="Enter RC Number (e.g. TS09FE7721)"
                  className="flex-1 h-11 px-3.5 rounded-xl border border-slate-300 font-mono-num text-sm uppercase focus:border-[#E84A24] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setRcFetched(true)}
                  className="px-5 h-11 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition shrink-0"
                >
                  Verify RC
                </button>
              </div>

              {rcFetched && (
                <div className="rounded-2xl border border-slate-200 divide-y divide-slate-100 text-sm">
                  <div className="p-4 flex justify-between">
                    <span className="text-slate-500">Registration No</span>
                    <span className="font-mono-num font-bold text-slate-900">{rcInput}</span>
                  </div>
                  <div className="p-4 flex justify-between">
                    <span className="text-slate-500">Owner Name (Masked)</span>
                    <span className="font-semibold text-slate-900">R***SH K***R</span>
                  </div>
                  <div className="p-4 flex justify-between">
                    <span className="text-slate-500">RTO Office</span>
                    <span className="font-semibold text-slate-900">RTA {cityInfo.name}</span>
                  </div>
                  <div className="p-4 flex justify-between">
                    <span className="text-slate-500">Fuel & Emission</span>
                    <span className="font-semibold text-slate-900">PETROL · BS-VI</span>
                  </div>
                  <div className="p-4 flex justify-between">
                    <span className="text-slate-500">Hypothecation (Loan)</span>
                    <span className="font-semibold text-emerald-700">Cleared (No Active Loan)</span>
                  </div>
                  <div className="p-4 flex justify-between">
                    <span className="text-slate-500">Fitness & PUC Valid Till</span>
                    <span className="font-semibold text-slate-900">14 Oct 2037 · PUC Active</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeService === "insurance" && (
            <div className="space-y-4">
              <div className="flex gap-2 p-1 bg-slate-100 rounded-xl w-fit">
                {(["car", "bike"] as VehicleCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setInsCategory(cat)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                      insCategory === cat ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                    }`}
                  >
                    {cat === "car" ? "Car Insurance" : "Bike / Scooter"}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={insReg}
                onChange={(e) => setInsReg(e.target.value.toUpperCase())}
                placeholder="Vehicle Registration No."
                className="w-full h-11 px-3.5 rounded-xl border border-slate-300 font-mono-num text-sm uppercase focus:border-[#E84A24] focus:outline-none"
              />
              <div className="space-y-2.5">
                {[
                  {
                    id: "acko",
                    insurer: "ACKO Zero Depreciation",
                    idv: insCategory === "car" ? "₹6,85,000 IDV" : "₹1,12,000 IDV",
                    premium: insCategory === "car" ? "₹6,490 / yr" : "₹1,399 / yr",
                  },
                  {
                    id: "hdfc",
                    insurer: "HDFC ERGO Comprehensive + RSA",
                    idv: insCategory === "car" ? "₹7,10,000 IDV" : "₹1,18,000 IDV",
                    premium: insCategory === "car" ? "₹7,820 / yr" : "₹1,640 / yr",
                  },
                  {
                    id: "icici",
                    insurer: "ICICI Lombard Third-Party Shield",
                    idv: "Mandatory Liability",
                    premium: insCategory === "car" ? "₹2,094 / yr" : "₹714 / yr",
                  },
                ].map((plan) => (
                  <div
                    key={plan.id}
                    className={`p-4 rounded-xl border flex items-center justify-between gap-3 ${
                      insSelectedPlan === plan.id
                        ? "border-emerald-500 bg-emerald-50/50"
                        : "border-slate-200"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">{plan.insurer}</p>
                      <p className="text-xs text-slate-500">{plan.idv} · Cashless Garages</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setInsSelectedPlan(plan.id)}
                      className="px-3.5 py-2 rounded-xl bg-[#E84A24] text-white text-xs font-semibold hover:bg-[#d13e1b] shrink-0 tabular-nums"
                    >
                      {insSelectedPlan === plan.id ? "Quote Saved" : plan.premium}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeService === "amv" && (
            <div className="space-y-4">
              <div className="flex gap-2 p-1 bg-slate-100 rounded-xl w-fit">
                {(["car", "bike"] as VehicleCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setAmvCategory(cat);
                      setAmvBrand(cat === "car" ? "Tata" : "Royal Enfield");
                      setAmvModel(cat === "car" ? "Nexon XZ Plus" : "Classic 350");
                      setAmvCalculated(false);
                    }}
                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                      amvCategory === cat ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                    }`}
                  >
                    {cat === "car" ? "Car Valuation" : "Bike Valuation"}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Brand</label>
                  <input
                    type="text"
                    value={amvBrand}
                    onChange={(e) => setAmvBrand(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Model & Trim</label>
                  <input
                    type="text"
                    value={amvModel}
                    onChange={(e) => setAmvModel(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Reg Year</label>
                  <input
                    type="number"
                    min={2005}
                    max={2026}
                    value={amvYear}
                    onChange={(e) => setAmvYear(Number(e.target.value) || 2022)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kms Driven</label>
                  <input
                    type="number"
                    min={500}
                    step={1000}
                    value={amvKms}
                    onChange={(e) => setAmvKms(Number(e.target.value) || 20000)}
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
                    <span className="text-xs font-semibold text-emerald-700">High Demand</span>
                  </div>
                  <p className="text-2xl font-extrabold text-slate-900 tabular-nums">
                    {formatIndianPrice(amvLow)} – {formatIndianPrice(amvHigh)}
                  </p>
                  <p className="text-xs text-slate-600">
                    Direct Owner Target: <strong className="text-slate-900">{formatIndianPrice(amvMid)}</strong> · Instant Dealer Trade-in: {formatIndianPrice(Math.round(amvMid * 0.89))}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onListWithValuation({
                        category: amvCategory,
                        brand: amvBrand,
                        model: amvModel,
                        year: amvYear,
                        kms: amvKms,
                        suggestedPrice: amvMid,
                      });
                    }}
                    className="w-full h-11 rounded-xl bg-[#E84A24] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#d13e1b]"
                  >
                    Post Free Ad at {formatIndianPrice(amvMid)} <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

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
                        <p className="text-sm font-semibold text-slate-900 truncate">{st.name}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {st.connector} · <MapPin className="w-3 h-3 inline" /> {st.distanceKm} km away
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
