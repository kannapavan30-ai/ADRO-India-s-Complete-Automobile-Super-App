import React, { useState } from "react";
import {
  X,
  Phone,
  ShieldCheck,
  MapPin,
  CheckCircle2,
  GitCompare,
  Calculator,
  ShieldAlert,
  Heart,
  Building2,
  Gift,
  Star,
  Pin,
  Pencil,
  Trash2,
  Newspaper,
  Coins,
  RotateCcw,
  Lock,
} from "lucide-react";
import {
  NewsArticle,
  OfferRecord,
  RewardCoupon,
  RewardRulesConfig,
  UsedVehicle,
  VehicleCategory,
} from "../types/adro";
import {
  DEFAULT_REWARD_RULES,
  EMI_PRESETS,
  NEW_VEHICLES,
  calculateMonthlyEmi,
  formatIndianPrice,
} from "../data/mockCatalog";
import { VehicleImage } from "./BrandMark";

/* 1. MAKE OFFER MODAL */
export const MakeOfferModal: React.FC<{
  vehicle: UsedVehicle | null;
  onClose: () => void;
  onSubmitOffer: (offer: OfferRecord) => void;
}> = ({ vehicle, onClose, onSubmitOffer }) => {
  const [amount, setAmount] = useState(
    vehicle ? Math.round(vehicle.price * 0.94) : 0
  );
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [submitted, setSubmitted] = useState(false);

  React.useEffect(() => {
    if (vehicle) {
      setAmount(Math.round(vehicle.price * 0.94));
      setSubmitted(false);
    }
  }, [vehicle]);

  if (!vehicle) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitOffer({
      id: `off-${Date.now()}`,
      vehicleId: vehicle.id,
      vehicleTitle: vehicle.title,
      offerAmount: amount,
      buyerName: name || "ADRO Buyer",
      buyerPhone: phone || "+91 98000 00000",
      createdAt: "Just now",
      status: "Sent to Seller",
    });
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Make an Offer</h3>
            <p className="text-xs text-slate-500">
              {vehicle.title} · Asking {vehicle.priceLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-6 text-center space-y-2.5">
            <CheckCircle2 className="w-11 h-11 text-emerald-600 mx-auto" />
            <p className="text-base font-bold text-slate-900">
              Offer of {formatIndianPrice(amount)} Sent!
            </p>
            <p className="text-xs text-slate-600">
              {vehicle.sellerName} has received your offer. Track status in My Garage.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-6 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Your Offer Price (₹)
              </label>
              <input
                type="number"
                required
                min={10000}
                step={5000}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value) || 0)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-300 font-bold text-base tabular-nums"
              />
              <div className="flex gap-2 mt-2">
                {[0.9, 0.94, 0.97].map((ratio) => {
                  const val = Math.round(vehicle.price * ratio);
                  return (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => setAmount(val)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 tabular-nums"
                    >
                      {formatIndianPrice(val)}
                    </button>
                  );
                })}
              </div>
            </div>

            <input
              type="text"
              required
              placeholder="Your Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-sm"
            />
            <input
              type="tel"
              required
              placeholder="Mobile Number (+91)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-sm"
            />
            <button
              type="submit"
              className="w-full h-12 rounded-xl bg-[#E84A24] hover:bg-[#d13e1b] text-white text-sm font-bold transition"
            >
              Send Offer ({formatIndianPrice(amount)})
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

/* 2. SELLER DETAILS MODAL */
export const SellerDetailsModal: React.FC<{
  vehicle: UsedVehicle | null;
  onClose: () => void;
}> = ({ vehicle, onClose }) => {
  const [testDriveBooked, setTestDriveBooked] = useState(false);

  React.useEffect(() => {
    setTestDriveBooked(false);
  }, [vehicle]);

  if (!vehicle) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">Seller Details</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-base font-extrabold text-slate-900">{vehicle.sellerName}</p>
            {vehicle.sellerType === "ADRO Assured" && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                <ShieldCheck className="w-3.5 h-3.5" /> Certified
              </span>
            )}
          </div>
          <p className="text-xs text-slate-600 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            {vehicle.locality}, {vehicle.city}
          </p>
          <p className="text-sm font-mono-num font-bold text-slate-900 flex items-center gap-2 pt-1">
            <Phone className="w-4 h-4 text-[#E84A24]" />
            {vehicle.sellerPhone}
          </p>
        </div>

        <div className="text-xs text-slate-600 space-y-1">
          <p className="font-semibold text-slate-800">
            Vehicle: {vehicle.title} ({vehicle.variant})
          </p>
          <p>
            Asking Price: <strong className="text-slate-900">{vehicle.priceLabel}</strong> · RTO{" "}
            {vehicle.rto}
          </p>
        </div>

        {testDriveBooked ? (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Inspection &amp; Test Ride callback requested. Seller will call shortly.
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setTestDriveBooked(true)}
            className="w-full h-12 rounded-xl bg-[#E84A24] hover:bg-[#d13e1b] text-white text-sm font-bold transition"
          >
            Request Inspection &amp; Test Drive
          </button>
        )}
      </div>
    </div>
  );
};

/* 3. COMPARE MODAL (STRICT CAR MODE vs BIKE MODE) */
export const CompareModal: React.FC<{
  open: boolean;
  onClose: () => void;
  defaultCategory?: VehicleCategory;
  initialLeftId?: string;
  initialRightId?: string;
}> = ({
  open,
  onClose,
  defaultCategory = "car",
  initialLeftId,
  initialRightId,
}) => {
  const cat: VehicleCategory = defaultCategory;
  const pool = NEW_VEHICLES.filter((v) => v.category === cat);
  const [leftId, setLeftId] = useState(pool[0]?.id || "");
  const [rightId, setRightId] = useState(pool[1]?.id || pool[0]?.id || "");

  React.useEffect(() => {
    if (!open) return;
    const modePool = NEW_VEHICLES.filter((v) => v.category === cat);
    const validLeft =
      initialLeftId && modePool.some((v) => v.id === initialLeftId)
        ? initialLeftId
        : modePool[0]?.id || "";
    const validRight =
      initialRightId && modePool.some((v) => v.id === initialRightId)
        ? initialRightId
        : modePool.find((v) => v.id !== validLeft)?.id || modePool[0]?.id || "";
    setLeftId(validLeft);
    setRightId(validRight);
  }, [open, cat, initialLeftId, initialRightId]);

  if (!open || pool.length === 0) return null;

  const left = pool.find((v) => v.id === leftId) || pool[0];
  const right = pool.find((v) => v.id === rightId) || pool[1] || pool[0];

  const getOnRoadLabel = (v: typeof left) => {
    const minOnRoad = Math.round(v.minPriceLakhs * 1.14 * 100000);
    const maxOnRoad = Math.round(v.maxPriceLakhs * 1.14 * 100000);
    return `${formatIndianPrice(minOnRoad)} – ${formatIndianPrice(maxOnRoad)}`;
  };

  const specRows =
    cat === "bike"
      ? [
          { label: "Engine CC", a: left.engineOrBattery, b: right.engineOrBattery },
          { label: "Power (BHP)", a: left.power, b: right.power },
          { label: "Torque (Nm)", a: left.torque || "27 Nm", b: right.torque || "27 Nm" },
          { label: "Kerb Weight", a: left.kerbWeight || "178 kg", b: right.kerbWeight || "178 kg" },
          { label: "Seat Height", a: left.seatHeight || "800 mm", b: right.seatHeight || "800 mm" },
          { label: "Mileage / Range", a: left.mileageOrRange, b: right.mileageOrRange },
          { label: "Est. On-Road Price", a: getOnRoadLabel(left), b: getOnRoadLabel(right) },
        ]
      : [
          { label: "Engine / Battery", a: left.engineOrBattery, b: right.engineOrBattery },
          { label: "Transmission", a: left.transmission || "Manual / AT", b: right.transmission || "Manual / AT" },
          { label: "Boot Space", a: left.bootSpace || "350 Litres", b: right.bootSpace || "350 Litres" },
          { label: "Ground Clearance", a: left.groundClearance || "180 mm", b: right.groundClearance || "180 mm" },
          { label: "Safety Rating", a: left.safetyRating, b: right.safetyRating },
          { label: "Mileage / Range", a: left.mileageOrRange, b: right.mileageOrRange },
          { label: "Est. On-Road Price", a: getOnRoadLabel(left), b: getOnRoadLabel(right) },
        ];

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-3xl max-h-[90vh] rounded-t-3xl sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <GitCompare className="w-5 h-5 text-[#E84A24]" />
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Compare {cat === "bike" ? "Bikes & Scooters" : "Cars & SUVs"}
              </h3>
              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                <Lock className="w-3 h-3 text-[#E84A24]" />
                Synced with global {cat === "bike" ? "Bike Mode" : "Car Mode"} · Flip top switch to change
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          <div className="grid grid-cols-2 gap-4">
            {[
              { value: left.id, onChange: setLeftId, item: left },
              { value: right.id, onChange: setRightId, item: right },
            ].map((col, idx) => (
              <div key={idx} className="space-y-2.5">
                <select
                  value={col.value}
                  onChange={(e) => col.onChange(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold bg-white"
                >
                  {pool.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.brand} {p.model}
                    </option>
                  ))}
                </select>
                <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-100">
                  <VehicleImage src={col.item.image} alt={col.item.model} category={cat} />
                </div>
                <p className="text-sm font-extrabold text-slate-900">
                  {col.item.brand} {col.item.model}
                </p>
                <p className="text-sm font-bold text-[#E84A24] tabular-nums">
                  {col.item.priceRange}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 divide-y divide-slate-100 text-xs sm:text-sm">
            {specRows.map((row) => (
              <div key={row.label} className="grid grid-cols-3 p-3.5 gap-2">
                <span className="font-semibold text-slate-500">{row.label}</span>
                <span className="font-bold text-slate-900">{row.a}</span>
                <span className="font-bold text-slate-900">{row.b}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* 4. EMI CALCULATOR MODAL (DYNAMIC CAR vs BIKE PRESETS) */
export const EmiCalculatorModal: React.FC<{
  open: boolean;
  onClose: () => void;
  vehicleCategory: VehicleCategory;
  initialPrice?: number;
}> = ({ open, onClose, vehicleCategory, initialPrice }) => {
  const isBike = vehicleCategory === "bike";
  const minPrice = isBike ? 60000 : 400000;
  const maxPrice = isBike ? 3500000 : 8000000;
  const stepPrice = isBike ? 5000 : 25000;
  const tenureOptions = isBike ? [12, 24, 36, 48, 60] : [12, 24, 36, 48, 60, 72, 84];
  const presets = isBike ? EMI_PRESETS.bike : EMI_PRESETS.car;

  const defaultModePrice = isBike ? 225000 : 1150000;
  const defaultModeRate = isBike ? 10.5 : 8.9;
  const defaultModeMonths = isBike ? 36 : 60;

  const [price, setPrice] = useState(initialPrice || defaultModePrice);
  const [downPayment, setDownPayment] = useState(
    Math.round((initialPrice || defaultModePrice) * 0.2)
  );
  const [rate, setRate] = useState(defaultModeRate);
  const [months, setMonths] = useState(defaultModeMonths);

  React.useEffect(() => {
    if (!open) return;
    const rawTarget = initialPrice ?? defaultModePrice;
    const clamped = Math.min(maxPrice, Math.max(minPrice, rawTarget));
    setPrice(clamped);
    setDownPayment(Math.round(clamped * 0.2));
    setRate(defaultModeRate);
    setMonths(defaultModeMonths);
  }, [open, vehicleCategory, initialPrice, minPrice, maxPrice, defaultModePrice, defaultModeRate, defaultModeMonths]);

  if (!open) return null;

  const loanAmount = Math.max(price - downPayment, 10000);
  const monthlyEmi = calculateMonthlyEmi(price, downPayment / Math.max(price, 1), months, rate);
  const totalPayable = monthlyEmi * months;
  const totalInterest = Math.max(0, totalPayable - loanAmount);

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg max-h-[92vh] rounded-t-3xl sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <Calculator className="w-5 h-5 text-[#E84A24]" />
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {isBike ? "Bike & Superbike EMI Calculator" : "Car & SUV EMI Calculator"}
              </h3>
              <p className="text-[11px] text-slate-500">
                {isBike
                  ? "Two-wheeler presets · ₹60K–₹35L · 12–60 months"
                  : "Four-wheeler presets · ₹4L–₹80L · 12–84 months"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {/* Popular Vehicle Presets */}
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Popular {isBike ? "Two-Wheeler" : "Car & SUV"} Presets
            </p>
            <div className="flex flex-wrap gap-1.5">
              {presets.map((preset) => {
                const active = price === preset.price;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setPrice(preset.price);
                      setDownPayment(Math.round(preset.price * 0.2));
                      setRate(preset.rate);
                    }}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition tabular-nums ${
                      active
                        ? "border-[#E84A24] bg-orange-50 text-[#E84A24]"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {preset.label} · {formatIndianPrice(preset.price)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900 text-white p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-300">Estimated Monthly EMI</p>
              <p className="text-3xl font-extrabold tabular-nums mt-0.5">
                ₹{monthlyEmi.toLocaleString("en-IN")}
                <span className="text-sm font-normal text-slate-300">/mo</span>
              </p>
            </div>
            <div className="text-right text-xs space-y-1 tabular-nums">
              <p className="text-slate-300">
                Loan: <strong className="text-white">{formatIndianPrice(loanAmount)}</strong>
              </p>
              <p className="text-slate-300">
                Interest: <strong className="text-amber-300">{formatIndianPrice(totalInterest)}</strong>
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>Vehicle On-Road Price</span>
                <span className="tabular-nums">{formatIndianPrice(price)}</span>
              </div>
              <input
                type="range"
                min={minPrice}
                max={maxPrice}
                step={stepPrice}
                value={price}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setPrice(v);
                  setDownPayment(Math.round(v * 0.2));
                }}
                className="w-full accent-[#E84A24]"
              />
              <div className="flex justify-between text-[10px] text-slate-400 tabular-nums mt-0.5">
                <span>{formatIndianPrice(minPrice)}</span>
                <span>{formatIndianPrice(maxPrice)}</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>Down Payment</span>
                <span className="tabular-nums">{formatIndianPrice(downPayment)}</span>
              </div>
              <input
                type="range"
                min={isBike ? 5000 : 40000}
                max={Math.round(price * 0.8)}
                step={isBike ? 2000 : 10000}
                value={downPayment}
                onChange={(e) => setDownPayment(Number(e.target.value))}
                className="w-full accent-[#E84A24]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {isBike ? "Two-Wheeler Rate (% p.a.)" : "Car Loan Rate (% p.a.)"}
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={6}
                  max={22}
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value) || defaultModeRate)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tenure (Months)
                </label>
                <select
                  value={months}
                  onChange={(e) => setMonths(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm bg-white tabular-nums"
                >
                  {tenureOptions.map((m) => (
                    <option key={m} value={m}>
                      {m} Months ({m / 12} yr)
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 5. 24x7 EMERGENCY RSA MODAL */
export const RsaModal: React.FC<{
  open: boolean;
  onClose: () => void;
  selectedCity: string;
}> = ({ open, onClose, selectedCity }) => {
  const [issue, setIssue] = useState("Flatbed Towing");
  const [regNo, setRegNo] = useState("TS15EX4499");
  const [dispatched, setDispatched] = useState(false);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-[#E84A24]" />
            <h3 className="text-lg font-bold text-slate-900">24x7 Emergency RSA</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {dispatched ? (
          <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h4 className="text-base font-bold text-slate-900">
              ADRO Rescue Van Dispatched
            </h4>
            <p className="text-xs text-slate-700">
              {issue} crew assigned for <strong>{regNo}</strong> near {selectedCity}. Estimated arrival: <strong>18 mins</strong>.
            </p>
            <button
              type="button"
              onClick={() => setDispatched(false)}
              className="mt-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold"
            >
              Back
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-slate-600">
              Immediate roadside breakdown support for Cars &amp; Bikes across {selectedCity} &amp; National Highways.
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                "Flatbed Towing",
                "Battery Jumpstart",
                "Tyre Puncture",
                "Emergency Fuel",
                "Key Lockout",
                "EV Mobile Charge",
              ].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setIssue(item)}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-semibold text-left ${
                    issue === item
                      ? "border-[#E84A24] bg-orange-50 text-[#E84A24]"
                      : "border-slate-200 text-slate-800"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={regNo}
              onChange={(e) => setRegNo(e.target.value.toUpperCase())}
              placeholder="Vehicle Reg No"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-300 font-mono-num text-sm uppercase"
            />
            <button
              type="button"
              onClick={() => setDispatched(true)}
              className="w-full h-12 rounded-xl bg-[#E84A24] hover:bg-[#d13e1b] text-white text-sm font-bold"
            >
              Request Immediate Dispatch
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* 6. WISHLIST MODAL */
export const WishlistModal: React.FC<{
  open: boolean;
  onClose: () => void;
  wishlistItems: UsedVehicle[];
  onToggleWishlist: (id: string) => void;
  onSelectVehicle: (v: UsedVehicle) => void;
}> = ({ open, onClose, wishlistItems, onToggleWishlist, onSelectVehicle }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg max-h-[85vh] rounded-t-3xl sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#E84A24] fill-[#E84A24]" />
            <h3 className="text-lg font-bold text-slate-900">
              Saved Vehicles ({wishlistItems.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {wishlistItems.length === 0 ? (
            <div className="py-10 text-center space-y-1">
              <p className="text-sm font-bold text-slate-800">No saved vehicles yet</p>
              <p className="text-xs text-slate-500">
                Tap the heart icon on any car or bike to shortlist it here.
              </p>
            </div>
          ) : (
            wishlistItems.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-xl border border-slate-200 flex items-center gap-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectVehicle(item);
                  }}
                  className="w-20 h-16 rounded-lg overflow-hidden bg-slate-100 shrink-0"
                >
                  <VehicleImage src={item.images[0]} alt={item.title} category={item.category} />
                </button>
                <div className="flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectVehicle(item);
                    }}
                    className="text-sm font-bold text-slate-900 truncate block text-left"
                  >
                    {item.title}
                  </button>
                  <p className="text-xs text-slate-500 truncate">{item.variant}</p>
                  <p className="text-sm font-extrabold text-[#E84A24] tabular-nums">
                    {item.priceLabel}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleWishlist(item.id)}
                  className="text-xs font-semibold text-slate-500 hover:text-rose-600 px-2 py-1"
                >
                  Remove
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

/* 8. ADRO PARTNER / ADMIN LOGIN (ADARSH MOTORS + PINNED NEWS + REWARDS RULES) */
export const PartnerAdminModal: React.FC<{
  open: boolean;
  onClose: () => void;
  vehicleCategory: VehicleCategory;
  listings: UsedVehicle[];
  onToggleAssured: (id: string) => void;
  onOpenSellModal: () => void;
  newsArticles: NewsArticle[];
  onAddNewsArticle: (article: NewsArticle) => void;
  onUpdateNewsArticle: (article: NewsArticle) => void;
  onTogglePinNews: (id: string) => void;
  onDeleteNewsArticle: (id: string) => void;
  rewardRules: RewardRulesConfig;
  onUpdateRewardRules: (rules: RewardRulesConfig) => void;
  coupons: RewardCoupon[];
  onToggleCouponActive: (id: string) => void;
}> = ({
  open,
  onClose,
  vehicleCategory,
  listings,
  onToggleAssured,
  onOpenSellModal,
  newsArticles,
  onAddNewsArticle,
  onUpdateNewsArticle,
  onTogglePinNews,
  onDeleteNewsArticle,
  rewardRules,
  onUpdateRewardRules,
  coupons,
  onToggleCouponActive,
}) => {
  const [partnerCode, setPartnerCode] = useState("ADARSH-TS15");
  const [authenticated, setAuthenticated] = useState(false);
  const [adminTab, setAdminTab] = useState<"stock" | "news" | "rewards">("news");

  // Rewards rules draft state
  const [draftRules, setDraftRules] = useState<RewardRulesConfig>(rewardRules);
  const [rulesSaved, setRulesSaved] = useState(false);

  React.useEffect(() => {
    setDraftRules(rewardRules);
  }, [rewardRules, open]);

  // Add / Edit News & Highlighted Vehicle form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newsCategory, setNewsCategory] = useState<VehicleCategory>(vehicleCategory);
  const [highlightType, setHighlightType] = useState<"news" | "launch" | "featured_vehicle">(
    "featured_vehicle"
  );
  const [newsSource, setNewsSource] = useState("ADRO Editorial");
  const [newsTitle, setNewsTitle] = useState("");
  const [newsSummary, setNewsSummary] = useState("");
  const [newsTag, setNewsTag] = useState("Featured Spotlight");
  const [newsVehicleId, setNewsVehicleId] = useState("");
  const [newsPinned, setNewsPinned] = useState(true);

  React.useEffect(() => {
    if (!editingId) {
      setNewsCategory(vehicleCategory);
    }
  }, [vehicleCategory, editingId]);

  if (!open) return null;

  const assuredStock = listings.filter((l) => l.sellerType === "ADRO Assured");
  const pinnedCount = newsArticles.filter((n) => n.is_pinned).length;
  const selectableVehicles = [
    ...listings
      .filter((l) => l.category === newsCategory)
      .map((l) => ({ id: l.id, label: `Used · ${l.title} (${l.priceLabel})`, image: l.images[0] })),
    ...NEW_VEHICLES.filter((n) => n.category === newsCategory).map((n) => ({
      id: n.id,
      label: `New · ${n.brand} ${n.model} (${n.priceRange})`,
      image: n.image,
    })),
  ];

  const resetNewsForm = () => {
    setEditingId(null);
    setNewsCategory(vehicleCategory);
    setHighlightType("featured_vehicle");
    setNewsSource("ADRO Editorial");
    setNewsTitle("");
    setNewsSummary("");
    setNewsTag("Featured Spotlight");
    setNewsVehicleId("");
    setNewsPinned(true);
  };

  const handleLoadEdit = (art: NewsArticle) => {
    setEditingId(art.id);
    setNewsCategory(art.category);
    setHighlightType(art.highlightType || "news");
    setNewsSource(art.source_name);
    setNewsTitle(art.title);
    setNewsSummary(art.summary);
    setNewsTag(art.tag);
    setNewsVehicleId(art.vehicleId || "");
    setNewsPinned(art.is_pinned);
  };

  const handleSaveNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsTitle.trim()) return;
    const matchedVeh = selectableVehicles.find((v) => v.id === newsVehicleId);
    const fallbackImg =
      newsCategory === "bike"
        ? "/assets/aistudio/hero_bike_banner.png"
        : "/assets/aistudio/hero_car_banner.png";
    const existing = editingId ? newsArticles.find((a) => a.id === editingId) : undefined;

    const payload: NewsArticle = {
      id: editingId || `admin-news-${Date.now()}`,
      category: newsCategory,
      type: existing?.type || "News",
      highlightType,
      title: newsTitle.trim(),
      summary:
        newsSummary.trim() ||
        "Published directly from ADRO Partner & Editorial Desk with verified pricing and RTO details.",
      author: "ADRO Admin Desk",
      source_name: newsSource.trim() || "ADRO Editorial",
      published_at: new Date().toISOString(),
      date: "Dec 02, 2026",
      readTime: "2 min read",
      image: matchedVeh?.image || existing?.image || fallbackImg,
      tag: newsTag.trim() || "Spotlight",
      is_pinned: newsPinned,
      vehicleId: newsVehicleId || undefined,
    };

    if (editingId) {
      onUpdateNewsArticle(payload);
    } else {
      onAddNewsArticle(payload);
    }
    resetNewsForm();
  };

  const previewTitle =
    newsTitle.trim() ||
    (newsCategory === "bike"
      ? "Adarsh Motors Superbike Spotlight: Priority Delivery & 3-Yr RSA"
      : "Adarsh Motors Year-End Highlight: Zero Processing Fee Showroom Stock");

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-2xl max-h-[90vh] rounded-t-3xl sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-emerald-700" />
            <h3 className="text-lg font-bold text-slate-900">
              ADRO Partner / Admin Portal
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {!authenticated ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setAuthenticated(true);
              }}
              className="space-y-3.5"
            >
              <p className="text-sm text-slate-600">
                Sign in with your ADRO Certified Partner ID (e.g. Adarsh Motors) to manage pinned
                ADRO Assured stock, spotlight announcements, and highlighted vehicles.
              </p>
              <input
                type="text"
                required
                value={partnerCode}
                onChange={(e) => setPartnerCode(e.target.value)}
                placeholder="Dealer Partner ID"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-300 font-mono-num text-sm"
              />
              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold"
              >
                Access Partner Console
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              {/* Three-Tab Admin Switcher */}
              <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setAdminTab("news")}
                  className={`min-h-[40px] px-2 py-2 rounded-lg text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 transition whitespace-nowrap ${
                    adminTab === "news"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Newspaper className="w-3.5 h-3.5 text-[#E84A24] shrink-0" />
                  Pinned News ({pinnedCount})
                </button>
                <button
                  type="button"
                  onClick={() => setAdminTab("stock")}
                  className={`min-h-[40px] px-2 py-2 rounded-lg text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 transition whitespace-nowrap ${
                    adminTab === "stock"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  Assured Stock ({assuredStock.length})
                </button>
                <button
                  type="button"
                  onClick={() => setAdminTab("rewards")}
                  className={`min-h-[40px] px-2 py-2 rounded-lg text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 transition whitespace-nowrap ${
                    adminTab === "rewards"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Coins className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  Rewards &amp; Rules
                </button>
              </div>

              {adminTab === "rewards" ? (
                <div className="space-y-4">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      onUpdateRewardRules(draftRules);
                      setRulesSaved(true);
                      setTimeout(() => setRulesSaved(false), 2000);
                    }}
                    className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-extrabold text-slate-900">
                          Rewards &amp; Coupon Rules
                        </h4>
                        <p className="text-[11px] text-slate-600">
                          Configure closed-loop ADRO Coins earn rates, caps &amp; redemption limits
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setDraftRules(DEFAULT_REWARD_RULES);
                          onUpdateRewardRules(DEFAULT_REWARD_RULES);
                          setRulesSaved(true);
                          setTimeout(() => setRulesSaved(false), 1800);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Reset
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          FASTag &amp; E-Challan Earn %
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={30}
                          value={draftRules.utilityEarnPercent}
                          onChange={(e) =>
                            setDraftRules((prev) => ({
                              ...prev,
                              utilityEarnPercent: Math.max(1, Math.min(30, Number(e.target.value) || 10)),
                            }))
                          }
                          className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-sm font-bold tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Max Coins Cap / Transaction
                        </label>
                        <input
                          type="number"
                          min={25}
                          max={1000}
                          step={25}
                          value={draftRules.utilityEarnCap}
                          onChange={(e) =>
                            setDraftRules((prev) => ({
                              ...prev,
                              utilityEarnCap: Math.max(25, Math.min(1000, Number(e.target.value) || 250)),
                            }))
                          }
                          className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-sm font-bold tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Max Coin Discount % (Parts, RC/PDI, Ads)
                        </label>
                        <input
                          type="number"
                          min={5}
                          max={30}
                          value={draftRules.maxRedeemDiscountPercent}
                          onChange={(e) =>
                            setDraftRules((prev) => ({
                              ...prev,
                              maxRedeemDiscountPercent: Math.max(5, Math.min(30, Number(e.target.value) || 15)),
                            }))
                          }
                          className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-sm font-bold tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Post-Policy Service Voucher Value (₹)
                        </label>
                        <input
                          type="number"
                          min={100}
                          max={2000}
                          step={50}
                          value={draftRules.insuranceVoucherValueInr}
                          onChange={(e) =>
                            setDraftRules((prev) => ({
                              ...prev,
                              insuranceVoucherValueInr: Math.max(100, Number(e.target.value) || 500),
                            }))
                          }
                          className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-sm font-bold tabular-nums"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      {rulesSaved ? (
                        <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" />
                          Rules applied live across app!
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-500">
                          Changes apply instantly to FASTag, E-Challan &amp; Redemptions.
                        </span>
                      )}
                      <button
                        type="submit"
                        className="px-4 h-10 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shrink-0"
                      >
                        Save Rules
                      </button>
                    </div>
                  </form>

                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Active Wallet Coupons ({coupons.filter((c) => c.active).length}/{coupons.length})
                    </h4>
                    {coupons.map((cpn) => (
                      <div
                        key={cpn.id}
                        className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 truncate">
                            <span className="font-mono-num text-[#E84A24] mr-1.5">{cpn.code}</span>
                            {cpn.title}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">{cpn.description}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleCouponActive(cpn.id)}
                          className={`px-3 py-1.5 rounded-lg font-bold shrink-0 ${
                            cpn.active
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {cpn.active ? "Enabled" : "Paused"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : adminTab === "stock" ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        Adarsh Motors ({partnerCode})
                      </p>
                      <p className="text-xs text-emerald-800">
                        {assuredStock.length} Active ADRO Assured Vehicles Pinned in Row 1
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenSellModal();
                      }}
                      className="px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold whitespace-nowrap"
                    >
                      + Add Stock
                    </button>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Manage ADRO Assured Certification
                    </h4>
                    {listings.slice(0, 10).map((item) => {
                      const isAssured = item.sellerType === "ADRO Assured";
                      return (
                        <div
                          key={item.id}
                          className="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 truncate">{item.title}</p>
                            <p className="text-slate-500">
                              {item.priceLabel} · {item.city} · {item.category.toUpperCase()}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onToggleAssured(item.id)}
                            className={`px-3 py-1.5 rounded-lg font-semibold shrink-0 whitespace-nowrap ${
                              isAssured
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                            }`}
                          >
                            {isAssured ? "ADRO Assured" : "Mark Assured"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Add / Edit Form */}
                  <form
                    onSubmit={handleSaveNews}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-extrabold text-slate-900">
                        {editingId
                          ? "Edit Spotlight / Announcement"
                          : "Publish Highlighted News or Featured Vehicle"}
                      </h4>
                      {editingId && (
                        <button
                          type="button"
                          onClick={resetNewsForm}
                          className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Feed Mode
                        </label>
                        <select
                          value={newsCategory}
                          onChange={(e) => {
                            setNewsCategory(e.target.value as VehicleCategory);
                            setNewsVehicleId("");
                          }}
                          className="w-full h-10 px-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold"
                        >
                          <option value="car">Car Spotlight</option>
                          <option value="bike">Bike / Superbike</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Highlight Type
                        </label>
                        <select
                          value={highlightType}
                          onChange={(e) =>
                            setHighlightType(
                              e.target.value as "news" | "launch" | "featured_vehicle"
                            )
                          }
                          className="w-full h-10 px-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold"
                        >
                          <option value="featured_vehicle">Featured Vehicle</option>
                          <option value="launch">Launch Alert</option>
                          <option value="news">Editorial News</option>
                        </select>
                      </div>

                      <div className="col-span-2 sm:col-span-1">
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Source / Desk
                        </label>
                        <input
                          type="text"
                          value={newsSource}
                          onChange={(e) => setNewsSource(e.target.value)}
                          placeholder="ADRO Editorial"
                          className="w-full h-10 px-2.5 rounded-xl border border-slate-300 bg-white text-xs"
                        />
                      </div>
                    </div>

                    <input
                      type="text"
                      required
                      value={newsTitle}
                      onChange={(e) => setNewsTitle(e.target.value)}
                      placeholder="Headline (e.g. Adarsh Motors Superbike Fest: Ninja 650 Ready)"
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold"
                    />

                    <textarea
                      rows={2}
                      value={newsSummary}
                      onChange={(e) => setNewsSummary(e.target.value)}
                      placeholder="Short summary shown under spotlight card..."
                      className="w-full p-3 rounded-xl border border-slate-300 bg-white text-xs"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <select
                        value={newsVehicleId}
                        onChange={(e) => setNewsVehicleId(e.target.value)}
                        className="w-full h-10 px-2.5 rounded-xl border border-slate-300 bg-white text-xs"
                      >
                        <option value="">Attach Featured Vehicle (Optional)</option>
                        {selectableVehicles.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.label}
                          </option>
                        ))}
                      </select>

                      <input
                        type="text"
                        value={newsTag}
                        onChange={(e) => setNewsTag(e.target.value)}
                        placeholder="Tag (e.g. Featured Spotlight)"
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-xs"
                      />
                    </div>

                    {/* Pin to Top Toggle + Submit */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-800">
                        <input
                          type="checkbox"
                          checked={newsPinned}
                          onChange={(e) => setNewsPinned(e.target.checked)}
                          className="w-4 h-4 accent-[#E84A24]"
                        />
                        <Pin className="w-3.5 h-3.5 text-[#E84A24]" />
                        Pin to Top (Locked at #1 until unpinned)
                      </label>

                      <button
                        type="submit"
                        className="px-4 h-10 rounded-xl bg-[#E84A24] hover:bg-[#d13e1b] text-white text-xs font-bold whitespace-nowrap"
                      >
                        {editingId ? "Update Spotlight" : "Publish Spotlight"}
                      </button>
                    </div>
                  </form>

                  {/* Live Preview Strip */}
                  <div className="rounded-xl border border-orange-200 bg-orange-50/50 p-3 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-[#E84A24]">
                        Live Spotlight Preview ({newsCategory === "bike" ? "Bike Mode" : "Car Mode"})
                      </span>
                      {newsPinned && (
                        <span className="px-2 py-0.5 rounded bg-[#E84A24] text-white font-bold">
                          ADRO Spotlight · Pinned
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-bold text-slate-900 line-clamp-1">{previewTitle}</p>
                    <p className="text-[11px] text-slate-600 line-clamp-1">
                      {newsSource || "ADRO Editorial"} · {newsTag || "Spotlight"}
                    </p>
                  </div>

                  {/* All News & Pinned Feed Manager */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Active Feed Articles &amp; Spotlights ({newsArticles.length})
                    </h4>
                    {[...newsArticles]
                      .sort((a, b) => Number(b.is_pinned) - Number(a.is_pinned))
                      .map((art) => (
                        <div
                          key={art.id}
                          className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs ${
                            art.is_pinned
                              ? "border-orange-200 bg-orange-50/40"
                              : "border-slate-200 bg-white"
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                              <span className="font-bold text-slate-500 uppercase text-[10px]">
                                {art.category}
                              </span>
                              <span className="text-slate-300">·</span>
                              <span className="text-[10px] font-semibold text-slate-500">
                                {art.source_name}
                              </span>
                              {art.is_pinned && (
                                <span className="px-1.5 py-0.5 rounded bg-[#E84A24] text-white text-[10px] font-bold">
                                  Pinned #1
                                </span>
                              )}
                            </div>
                            <p className="font-bold text-slate-900 truncate">{art.title}</p>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => onTogglePinNews(art.id)}
                              title={art.is_pinned ? "Unpin" : "Pin to Top"}
                              className={`px-2.5 py-1.5 rounded-lg font-bold whitespace-nowrap transition ${
                                art.is_pinned
                                  ? "bg-[#E84A24] text-white"
                                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                              }`}
                            >
                              {art.is_pinned ? "Unpin" : "Pin #1"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleLoadEdit(art)}
                              aria-label="Edit article"
                              className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteNewsArticle(art.id)}
                              aria-label="Delete article"
                              className="w-8 h-8 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* 9. OFFERS & CASHBACKS MODAL (STRICT CAR vs BIKE MODE) */
export const OffersModal: React.FC<{
  open: boolean;
  onClose: () => void;
  selectedCity: string;
  vehicleCategory: VehicleCategory;
}> = ({ open, onClose, selectedCity, vehicleCategory }) => {
  const [claimedId, setClaimedId] = useState<string | null>(null);
  if (!open) return null;

  const offers =
    vehicleCategory === "bike"
      ? [
          {
            id: "off-bike-1",
            title: "Royal Enfield & Bajaj Festive Helmet + RSA",
            benefit: "Free 3-Year Roadside Assistance on New 350cc+ Bikes",
          },
          {
            id: "off-bike-2",
            title: "Kawasaki Ninja Z900 & KTM Superbike Zero Fee",
            benefit: "0% Processing Fee + Complimentary Paddock Stand",
          },
          {
            id: "off-bike-3",
            title: "Ather & Ola S1 Pro PM E-DRIVE Cashback",
            benefit: "Up to ₹12,000 Year-End EV Exchange & Pro Pack Offer",
          },
        ]
      : [
          {
            id: "off-car-1",
            title: "Tata Nexon & Curvv December Cashback",
            benefit: "Up to ₹45,000 Exchange + Corporate Bonus",
          },
          {
            id: "off-car-2",
            title: "Adarsh Motors Zero-Downpayment Car Fest",
            benefit: "Free 1-Year Comprehensive Insurance on ADRO Assured Cars",
          },
          {
            id: "off-car-3",
            title: "Hyundai Creta & Maruti Swift Upgrade Deal",
            benefit: "₹25,000 Exchange Bonus + 8.75% Special Car Loan",
          },
        ];

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gift className="w-5 h-5 text-[#E84A24]" />
            <h3 className="text-lg font-bold text-slate-900">
              {vehicleCategory === "bike" ? "Bike" : "Car"} Offers &amp; Cashbacks in {selectedCity}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          {offers.map((o) => (
            <div
              key={o.id}
              className="p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-sm font-bold text-slate-900">{o.title}</p>
                <p className="text-xs text-slate-600 mt-0.5">{o.benefit}</p>
              </div>
              <button
                type="button"
                onClick={() => setClaimedId(o.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 ${
                  claimedId === o.id
                    ? "bg-emerald-600 text-white"
                    : "bg-[#E84A24] text-white hover:bg-[#d13e1b]"
                }`}
              >
                {claimedId === o.id ? "Voucher Claimed" : "Claim"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* 10. SHARE / FEEDBACK / RATE US MODAL */
export const FeedbackModal: React.FC<{
  mode: "share" | "feedback" | "rate" | null;
  onClose: () => void;
}> = ({ mode, onClose }) => {
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [done, setDone] = useState(false);

  React.useEffect(() => {
    setDone(false);
  }, [mode]);

  if (!mode) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 capitalize">
            {mode === "share"
              ? "Share ADRO Super-App"
              : mode === "rate"
              ? "Rate Your Experience"
              : "Send Feedback"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {done ? (
          <div className="py-5 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <p className="text-sm font-bold text-slate-900">Thank you for helping improve ADRO!</p>
          </div>
        ) : mode === "share" ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">
              Invite friends to buy, sell, or pay FASTag &amp; E-Challan on ADRO.
            </p>
            <button
              type="button"
              onClick={() => {
                if (navigator.clipboard) {
                  navigator.clipboard.writeText(window.location.href).catch(() => {});
                }
                setDone(true);
              }}
              className="w-full h-11 rounded-xl bg-[#E84A24] text-white text-sm font-bold"
            >
              Copy ADRO App Link
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setDone(true);
            }}
            className="space-y-3.5"
          >
            {mode === "rate" && (
              <div className="flex items-center justify-center gap-2 py-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    className="p-1"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        n <= rating
                          ? "text-amber-400 fill-amber-400"
                          : "text-slate-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
            )}
            <textarea
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Tell us what you love or what we can add next..."
              className="w-full p-3 rounded-xl border border-slate-300 text-sm"
            />
            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-slate-900 text-white text-sm font-bold"
            >
              Submit
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
