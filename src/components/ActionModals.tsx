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
  Plus,
} from "lucide-react";
import {
  GarageVehicle,
  OfferRecord,
  UsedVehicle,
  VehicleCategory,
} from "../types/adro";
import {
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

/* 3. COMPARE MODAL (CARS & BIKES) */
export const CompareModal: React.FC<{
  open: boolean;
  onClose: () => void;
  initialLeftId?: string;
  initialRightId?: string;
}> = ({ open, onClose, initialLeftId, initialRightId }) => {
  const [cat, setCat] = useState<VehicleCategory>("car");
  const [leftId, setLeftId] = useState(initialLeftId || "new-car-baleno");
  const [rightId, setRightId] = useState(initialRightId || "new-car-fronx");

  React.useEffect(() => {
    if (initialLeftId) {
      const found = NEW_VEHICLES.find((v) => v.id === initialLeftId);
      if (found) {
        setCat(found.category);
        setLeftId(found.id);
        const alt = NEW_VEHICLES.find(
          (v) => v.category === found.category && v.id !== found.id
        );
        if (initialRightId) setRightId(initialRightId);
        else if (alt) setRightId(alt.id);
      }
    }
  }, [initialLeftId, initialRightId]);

  if (!open) return null;

  const pool = NEW_VEHICLES.filter((v) => v.category === cat);
  const left = pool.find((v) => v.id === leftId) || pool[0];
  const right = pool.find((v) => v.id === rightId) || pool[1] || pool[0];

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-3xl max-h-[90vh] rounded-t-3xl sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GitCompare className="w-5 h-5 text-[#E84A24]" />
            <h3 className="text-lg font-bold text-slate-900">Compare Vehicles</h3>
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
          <div className="flex gap-2 p-1 bg-slate-100 rounded-xl w-fit">
            {(["car", "bike"] as VehicleCategory[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCat(c);
                  const nextPool = NEW_VEHICLES.filter((v) => v.category === c);
                  if (nextPool[0]) setLeftId(nextPool[0].id);
                  if (nextPool[1]) setRightId(nextPool[1].id);
                }}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold ${
                  cat === c ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"
                }`}
              >
                Compare {c === "car" ? "Cars" : "Bikes"}
              </button>
            ))}
          </div>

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
            {[
              { label: "Body Type", a: left.bodyType, b: right.bodyType },
              { label: "Fuel", a: left.fuelTypes.join(" / "), b: right.fuelTypes.join(" / ") },
              { label: "Mileage / Range", a: left.mileageOrRange, b: right.mileageOrRange },
              { label: "Engine / Battery", a: left.engineOrBattery, b: right.engineOrBattery },
              { label: "Peak Power", a: left.power, b: right.power },
              { label: "Safety", a: left.safetyRating, b: right.safetyRating },
            ].map((row) => (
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

/* 4. EMI CALCULATOR MODAL */
export const EmiCalculatorModal: React.FC<{
  open: boolean;
  onClose: () => void;
  initialPrice?: number;
}> = ({ open, onClose, initialPrice = 900000 }) => {
  const [price, setPrice] = useState(initialPrice);
  const [downPayment, setDownPayment] = useState(Math.round(initialPrice * 0.2));
  const [rate, setRate] = useState(9.2);
  const [months, setMonths] = useState(48);

  React.useEffect(() => {
    setPrice(initialPrice);
    setDownPayment(Math.round(initialPrice * 0.2));
  }, [initialPrice]);

  if (!open) return null;

  const loanAmount = Math.max(price - downPayment, 10000);
  const monthlyEmi = calculateMonthlyEmi(price, downPayment / Math.max(price, 1), months, rate);
  const totalPayable = monthlyEmi * months;
  const totalInterest = Math.max(0, totalPayable - loanAmount);

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl p-5 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-[#E84A24]" />
            <h3 className="text-lg font-bold text-slate-900">ADRO EMI Calculator</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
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
              min={80000}
              max={3500000}
              step={10000}
              value={price}
              onChange={(e) => {
                const v = Number(e.target.value);
                setPrice(v);
                setDownPayment(Math.round(v * 0.2));
              }}
              className="w-full accent-[#E84A24]"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span>Down Payment</span>
              <span className="tabular-nums">{formatIndianPrice(downPayment)}</span>
            </div>
            <input
              type="range"
              min={10000}
              max={Math.round(price * 0.8)}
              step={5000}
              value={downPayment}
              onChange={(e) => setDownPayment(Number(e.target.value))}
              className="w-full accent-[#E84A24]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Interest Rate (% p.a.)
              </label>
              <input
                type="number"
                step="0.1"
                min={6}
                max={20}
                value={rate}
                onChange={(e) => setRate(Number(e.target.value) || 9.2)}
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
                {[12, 24, 36, 48, 60, 72].map((m) => (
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

/* 7. MY GARAGE / LOGIN MODAL */
export const GarageAuthModal: React.FC<{
  open: boolean;
  onClose: () => void;
  userLoggedIn: boolean;
  userName: string;
  onLogin: (name: string, phone: string) => void;
  onLogout: () => void;
  garageVehicles: GarageVehicle[];
  onAddGarageVehicle: (v: GarageVehicle) => void;
  offers: OfferRecord[];
  myPostedAds: UsedVehicle[];
}> = ({
  open,
  onClose,
  userLoggedIn,
  userName,
  onLogin,
  onLogout,
  garageVehicles,
  onAddGarageVehicle,
  offers,
  myPostedAds,
}) => {
  const [nameInput, setNameInput] = useState("Prashanth Reddy");
  const [phoneInput, setPhoneInput] = useState("+91 98480 44120");
  const [regInput, setRegInput] = useState("");
  const [modelInput, setModelInput] = useState("");
  const [catInput, setCatInput] = useState<VehicleCategory>("car");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg max-h-[88vh] rounded-t-3xl sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">My Garage &amp; Account</h3>
            <p className="text-xs text-slate-500">
              Manage your cars, bikes, offers, and posted ads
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

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {!userLoggedIn ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onLogin(nameInput, phoneInput);
              }}
              className="space-y-3.5"
            >
              <p className="text-sm text-slate-600">
                Sign in to sync your saved vehicles, FASTag garage, and direct seller offers.
              </p>
              <input
                type="text"
                required
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Your Name"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="tel"
                required
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="Mobile Number"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-sm"
              />
              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-[#E84A24] text-white text-sm font-bold"
              >
                Continue to My Garage
              </button>
            </form>
          ) : (
            <>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-slate-900">{userName}</p>
                  <p className="text-xs text-slate-500">ADRO Verified Member</p>
                </div>
                <button
                  type="button"
                  onClick={onLogout}
                  className="text-xs font-semibold text-rose-600 hover:underline"
                >
                  Sign Out
                </button>
              </div>

              {/* Owned Vehicles */}
              <div className="space-y-2.5">
                <h4 className="text-sm font-bold text-slate-900">Your Vehicles</h4>
                {garageVehicles.map((gv) => (
                  <div
                    key={gv.id}
                    className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">{gv.model}</p>
                      <p className="text-xs font-mono-num text-slate-500">
                        {gv.regNo} · {gv.fuel} · {gv.year}
                      </p>
                    </div>
                    <div className="text-right text-[11px] text-slate-600">
                      <p>Ins: {gv.insuranceDue}</p>
                      <p>PUC: {gv.pucDue}</p>
                    </div>
                  </div>
                ))}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!regInput || !modelInput) return;
                    onAddGarageVehicle({
                      id: `gv-${Date.now()}`,
                      category: catInput,
                      regNo: regInput.toUpperCase(),
                      model: modelInput,
                      year: 2023,
                      fuel: "Petrol",
                      insuranceDue: "Nov 2027",
                      pucDue: "May 2027",
                    });
                    setRegInput("");
                    setModelInput("");
                  }}
                  className="grid grid-cols-[1fr_1fr_auto] gap-2 pt-1"
                >
                  <input
                    type="text"
                    placeholder="Reg No (TS15...)"
                    value={regInput}
                    onChange={(e) => setRegInput(e.target.value.toUpperCase())}
                    className="h-10 px-3 rounded-xl border border-slate-300 text-xs font-mono-num uppercase"
                  />
                  <input
                    type="text"
                    placeholder="Vehicle Model"
                    value={modelInput}
                    onChange={(e) => setModelInput(e.target.value)}
                    className="h-10 px-3 rounded-xl border border-slate-300 text-xs"
                  />
                  <button
                    type="submit"
                    onClick={() => setCatInput("car")}
                    aria-label="Add vehicle"
                    className="h-10 px-3 rounded-xl bg-slate-900 text-white flex items-center justify-center"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </form>
              </div>

              {/* Offers Sent */}
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-slate-900">
                  Active Offers ({offers.length})
                </h4>
                {offers.length === 0 ? (
                  <p className="text-xs text-slate-500">No offers made yet.</p>
                ) : (
                  offers.map((o) => (
                    <div
                      key={o.id}
                      className="p-3 rounded-xl border border-slate-200 flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-900">{o.vehicleTitle}</p>
                        <p className="text-slate-500">{o.createdAt}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-[#E84A24] tabular-nums">
                          {formatIndianPrice(o.offerAmount)}
                        </p>
                        <p className="text-emerald-700 font-medium">{o.status}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Posted Ads */}
              {myPostedAds.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-bold text-slate-900">
                    Your Posted Ads ({myPostedAds.length})
                  </h4>
                  {myPostedAds.map((ad) => (
                    <div
                      key={ad.id}
                      className="p-3 rounded-xl border border-slate-200 flex items-center justify-between text-xs"
                    >
                      <span className="font-bold text-slate-900">{ad.title}</span>
                      <span className="font-bold text-[#E84A24] tabular-nums">
                        {ad.priceLabel}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/* 8. ADRO PARTNER / ADMIN LOGIN (ADARSH MOTORS SHOWROOM PORTAL) */
export const PartnerAdminModal: React.FC<{
  open: boolean;
  onClose: () => void;
  listings: UsedVehicle[];
  onToggleAssured: (id: string) => void;
  onOpenSellModal: () => void;
}> = ({ open, onClose, listings, onToggleAssured, onOpenSellModal }) => {
  const [partnerCode, setPartnerCode] = useState("ADARSH-TS15");
  const [authenticated, setAuthenticated] = useState(false);

  if (!open) return null;

  const assuredStock = listings.filter((l) => l.sellerType === "ADRO Assured");

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-xl max-h-[88vh] rounded-t-3xl sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl">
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
                Sign in with your ADRO Certified Dealer ID (e.g. Adarsh Motors) to manage pinned
                ADRO Assured showroom stock independently.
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
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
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
                  className="px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold"
                >
                  + Add Stock
                </button>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Manage ADRO Assured Certification
                </h4>
                {listings.slice(0, 8).map((item) => {
                  const isAssured = item.sellerType === "ADRO Assured";
                  return (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 truncate">{item.title}</p>
                        <p className="text-slate-500">
                          {item.priceLabel} · {item.city}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleAssured(item.id)}
                        className={`px-3 py-1.5 rounded-lg font-semibold shrink-0 ${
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
          )}
        </div>
      </div>
    </div>
  );
};

/* 9. OFFERS & CASHBACKS MODAL */
export const OffersModal: React.FC<{
  open: boolean;
  onClose: () => void;
  selectedCity: string;
}> = ({ open, onClose, selectedCity }) => {
  const [claimedId, setClaimedId] = useState<string | null>(null);
  if (!open) return null;

  const offers = [
    {
      id: "off-1",
      title: "Tata Nexon & Curvv December Cashback",
      benefit: "Up to ₹45,000 Exchange + Corporate Bonus",
    },
    {
      id: "off-2",
      title: "Adarsh Motors Zero-Downpayment Fest",
      benefit: "Free 1-Year Comprehensive Insurance on ADRO Assured Stock",
    },
    {
      id: "off-3",
      title: "Royal Enfield & Bajaj Festive Helmet + RSA",
      benefit: "Free 3-Year Roadside Assistance on New 350cc+ Bikes",
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gift className="w-5 h-5 text-[#E84A24]" />
            <h3 className="text-lg font-bold text-slate-900">
              Offers &amp; Cashbacks in {selectedCity}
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
