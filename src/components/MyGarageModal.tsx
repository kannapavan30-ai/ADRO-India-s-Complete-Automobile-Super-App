import React, { useRef, useState } from "react";
import {
  ArrowLeft,
  Plus,
  Search,
  AlertTriangle,
  CarFront,
  ShieldCheck,
  Cloud,
  FileText,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Upload,
  Eye,
  Trash2,
  CheckCircle2,
  X,
  Scale,
  Fuel,
  Wind,
  Car,
  Bike,
  Warehouse,
  QrCode,
  Share2,
  Download,
  Droplets,
} from "lucide-react";
import {
  ChallanRecord,
  GarageDocType,
  GarageDocument,
  GarageVehicle,
  VehicleCategory,
} from "../types/adro";
import {
  DEFAULT_VIRTUAL_DL,
  IMG_BIKE_CRUISER,
  IMG_CAR_HATCH,
  IMG_CAR_SUV,
} from "../data/mockCatalog";
import { formatPlateDisplay, normalizeRegNo } from "../data/vahanMock";
import { VehicleImage } from "./BrandMark";

type WalletTab = "alerts" | "rc" | "insurance" | "pucc" | "documents";

const VirtualQrCode: React.FC<{ value: string; size?: number }> = ({
  value,
  size = 86,
}) => {
  const grid = 21;
  const cells: boolean[] = [];

  let seed = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    seed ^= value.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }

  const isFinder = (r: number, c: number, top: number, left: number) => {
    const dr = r - top;
    const dc = c - left;
    if (dr < 0 || dr > 6 || dc < 0 || dc > 6) return null;
    if (dr === 0 || dr === 6 || dc === 0 || dc === 6) return true;
    if (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) return true;
    return false;
  };

  for (let r = 0; r < grid; r += 1) {
    for (let c = 0; c < grid; c += 1) {
      const f1 = isFinder(r, c, 0, 0);
      const f2 = isFinder(r, c, 0, grid - 7);
      const f3 = isFinder(r, c, grid - 7, 0);
      if (f1 !== null) {
        cells.push(f1);
        continue;
      }
      if (f2 !== null) {
        cells.push(f2);
        continue;
      }
      if (f3 !== null) {
        cells.push(f3);
        continue;
      }
      if ((r === 7 && (c < 8 || c > grid - 9)) || (c === 7 && (r < 8 || r > grid - 9))) {
        cells.push(false);
        continue;
      }
      if (r === 6 || c === 6) {
        cells.push((r + c) % 2 === 0);
        continue;
      }
      seed ^= (r + 1) * 37 + (c + 1) * 101;
      seed = Math.imul(seed, 16777619);
      cells.push(((seed >>> 3) & 1) === 1);
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${grid} ${grid}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`mParivahan QR Code for ${value}`}
      className="block"
    >
      <rect width={grid} height={grid} fill="#FFFFFF" />
      {cells.map((filled, idx) => {
        if (!filled) return null;
        const r = Math.floor(idx / grid);
        const c = idx % grid;
        return <rect key={idx} x={c} y={r} width={1} height={1} fill="#0F172A" />;
      })}
    </svg>
  );
};

interface MyGarageModalProps {
  open: boolean;
  onClose: () => void;
  garageVehicles: GarageVehicle[];
  activeVehicleId: string | null;
  onSelectVehicleId: (id: string | null) => void;
  onAddVehicleByReg: (regNo: string) => void;
  onRemoveVehicle: (id: string) => void;
  onVerifyOwnership: (id: string) => void;
  onUpdatePolicy: (
    id: string,
    patch: {
      insuranceIssuer: string;
      insuranceType: string;
      insuranceExpiry: string;
      policyNumber: string;
    }
  ) => void;
  onUpdatePucc: (
    id: string,
    patch: {
      puccNumber: string;
      puccValidTill: string;
    }
  ) => void;
  onAddDocument: (vehicleId: string, doc: GarageDocument) => void;
  onRemoveDocument: (vehicleId: string, docId: string) => void;
  recentSearches: { regNo: string; title: string; category: VehicleCategory }[];
  challans: ChallanRecord[];
  onOpenChallanForReg: (regNo: string) => void;
  onOpenInsuranceHub: (category: VehicleCategory, regNo: string) => void;
  userLoggedIn: boolean;
  userName: string;
  onLogin: (name: string, phone: string) => void;
  onLogout: () => void;
}

export const MyGarageModal: React.FC<MyGarageModalProps> = ({
  open,
  onClose,
  garageVehicles,
  activeVehicleId,
  onSelectVehicleId,
  onAddVehicleByReg,
  onRemoveVehicle,
  onVerifyOwnership,
  onUpdatePolicy,
  onUpdatePucc,
  onAddDocument,
  onRemoveDocument,
  recentSearches,
  challans,
  onOpenChallanForReg,
  onOpenInsuranceHub,
  userLoggedIn,
  userName,
  onLogin,
  onLogout,
}) => {
  const [showAddScreen, setShowAddScreen] = useState(false);
  const [regInput, setRegInput] = useState("");
  const [walletTab, setWalletTab] = useState<WalletTab>("alerts");

  // RC Accordions
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({
    ownership: true,
    vehicle: false,
    hood: false,
    dates: false,
  });

  // Ownership Verification inline modal
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [chassisLast4, setChassisLast4] = useState("");

  // Policy Update editor
  const [editingPolicy, setEditingPolicy] = useState(false);
  const [issuerInput, setIssuerInput] = useState("");
  const [typeInput, setTypeInput] = useState("Comprehensive");
  const [expiryInput, setExpiryInput] = useState("");
  const [policyNoInput, setPolicyNoInput] = useState("");

  // PUCC editor
  const [editingPucc, setEditingPucc] = useState(false);
  const [puccNoInput, setPuccNoInput] = useState("");
  const [puccValidInput, setPuccValidInput] = useState("");

  // Document preview
  const [previewDoc, setPreviewDoc] = useState<GarageDocument | null>(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // Quick account sign-in toggle
  const [showProfileBar, setShowProfileBar] = useState(false);
  const [loginName, setLoginName] = useState(userName || "Prashanth Reddy");
  const [loginPhone, setLoginPhone] = useState("+91 98480 44120");

  // NextGen mParivahan Virtual RC & Virtual DL state
  const [virtualCardView, setVirtualCardView] = useState<"rc" | "dl">("rc");
  const [dlBloodGroup, setDlBloodGroup] = useState(DEFAULT_VIRTUAL_DL.bloodGroup);
  const [qrZoomPayload, setQrZoomPayload] = useState<{
    title: string;
    subtitle: string;
    value: string;
  } | null>(null);
  const [digitalShareNotice, setDigitalShareNotice] = useState<string | null>(null);

  if (!open) return null;

  const activeVehicle =
    garageVehicles.find((v) => v.id === activeVehicleId) || garageVehicles[0] || null;

  const isAddingMode = showAddScreen || !activeVehicle;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = normalizeRegNo(regInput);
    if (cleaned.length < 4) return;
    onAddVehicleByReg(cleaned);
    setRegInput("");
    setShowAddScreen(false);
    setWalletTab("alerts");
  };

  const toggleAccordion = (key: string) => {
    setOpenAccordions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleFileUpload = (
    vehicleId: string,
    docType: GarageDocType,
    label: string,
    file?: File | null
  ) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      onAddDocument(vehicleId, {
        id: `doc-${docType}-${Date.now()}`,
        type: docType,
        label,
        fileName: file.name,
        fileType: file.type || "application/octet-stream",
        previewUrl: result,
        uploadedAt: new Date().toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
      });
    };
    reader.readAsDataURL(file);
  };

  const getVehiclePhoto = (v: GarageVehicle) => {
    if (v.category === "bike") return IMG_BIKE_CRUISER;
    if (v.model.toLowerCase().includes("nexon") || v.model.toLowerCase().includes("xuv")) {
      return IMG_CAR_SUV;
    }
    return IMG_CAR_HATCH;
  };

  const vehiclePendingChallans = activeVehicle
    ? challans.filter(
        (c) => normalizeRegNo(c.regNo) === normalizeRegNo(activeVehicle.regNo) && c.status === "pending"
      )
    : [];

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center">
      <div className="bg-[#F5F7F9] w-full sm:max-w-xl h-[94vh] sm:h-[88vh] sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl relative">
        {/* SCREEN A: ADD YOUR VEHICLE (EMPTY GARAGE OR + ADD VEHICLE) */}
        {isAddingMode ? (
          <div className="flex-1 flex flex-col bg-white overflow-y-auto">
            <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (activeVehicle && showAddScreen) {
                      setShowAddScreen(false);
                    } else {
                      onClose();
                    }
                  }}
                  aria-label="Back"
                  className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-800"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <h2 className="text-base font-bold text-slate-900">Add your vehicle</h2>
              </div>
              {activeVehicle && (
                <button
                  type="button"
                  onClick={() => setShowAddScreen(false)}
                  className="text-xs font-semibold text-[#143E47] hover:underline"
                >
                  Back to Wallet
                </button>
              )}
            </div>

            <div className="p-5 sm:p-6 space-y-6 flex-1">
              <div className="text-center space-y-2 pt-2">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-700">
                  <Warehouse className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {garageVehicles.length === 0
                    ? "Your garage is empty"
                    : "Add vehicle to My Garage"}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
                  Add your vehicle for reminders on Insurance, Challan, PUC and renewals
                </p>
              </div>

              {/* IND Number Plate Input */}
              <form
                onSubmit={handleAddSubmit}
                className="flex items-stretch rounded-xl border border-slate-300 overflow-hidden bg-white shadow-xs focus-within:border-[#143E47]"
              >
                <div className="bg-[#113138] text-white px-3 flex flex-col items-center justify-center shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full border border-sky-300 mb-0.5 flex items-center justify-center">
                    <span className="w-1 h-1 rounded-full bg-sky-300" />
                  </span>
                  <span className="text-[10px] font-bold tracking-wider">IND</span>
                </div>
                <input
                  type="text"
                  value={regInput}
                  onChange={(e) => setRegInput(e.target.value.toUpperCase())}
                  placeholder="(e.g. TS13EH4248)"
                  className="flex-1 h-12 px-3.5 text-sm sm:text-base font-mono-num uppercase text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Search and add vehicle"
                  className="px-4 border-l border-slate-200 hover:bg-slate-50 text-slate-800 flex items-center justify-center"
                >
                  <Search className="w-5 h-5" />
                </button>
              </form>

              {/* Add from Recent Searches */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-slate-900">Add from recent searches</h4>
                <div className="space-y-2.5">
                  {recentSearches.map((item) => {
                    const alreadyAdded = garageVehicles.some(
                      (g) => normalizeRegNo(g.regNo) === normalizeRegNo(item.regNo)
                    );
                    return (
                      <div
                        key={item.regNo}
                        className="p-3.5 rounded-2xl border border-slate-200 bg-white flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-12 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 shrink-0">
                            {item.category === "bike" ? (
                              <Bike className="w-5 h-5" />
                            ) : (
                              <Car className="w-5 h-5" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">
                              {item.title}
                            </p>
                            <p className="text-xs font-mono-num text-slate-500">
                              {item.regNo}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onAddVehicleByReg(item.regNo);
                            setShowAddScreen(false);
                            setWalletTab("alerts");
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 shrink-0 transition ${
                            alreadyAdded
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "border border-slate-200 text-slate-900 hover:bg-slate-50"
                          }`}
                        >
                          {alreadyAdded ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" /> Open
                            </>
                          ) : (
                            <>
                              Add <Plus className="w-3.5 h-3.5" />
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* SCREEN B: 5-TAB DIGITAL VEHICLE & DOCUMENT WALLET */
          <>
            {/* Dark Teal Showcase Header matching CarInfo Reference Screenshots */}
            <div className="bg-gradient-to-b from-[#174852] to-[#0E2F36] text-white shrink-0">
              <div className="px-4 py-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close My Garage"
                    className="w-9 h-9 rounded-full hover:bg-white/10 flex items-center justify-center"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowProfileBar((v) => !v)}
                    className="text-left"
                  >
                    <span className="text-base font-bold block leading-tight">My garage</span>
                    <span className="text-[11px] text-teal-200/90">
                      {userLoggedIn ? userName : "Tap to sign in / sync"}
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddScreen(true)}
                  className="px-3 py-1.5 rounded-full border border-white/35 bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add vehicle
                </button>
              </div>

              {/* Optional Sign-In Sync Drawer Bar */}
              {showProfileBar && (
                <div className="mx-4 mb-3 p-3 rounded-xl bg-white/10 border border-white/15 text-xs space-y-2">
                  {userLoggedIn ? (
                    <div className="flex items-center justify-between">
                      <span>Signed in as <strong>{userName}</strong></span>
                      <button
                        type="button"
                        onClick={onLogout}
                        className="text-amber-300 font-semibold underline"
                      >
                        Sign out
                      </button>
                    </div>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        onLogin(loginName, loginPhone);
                        setShowProfileBar(false);
                      }}
                      className="flex flex-wrap gap-2"
                    >
                      <input
                        type="text"
                        value={loginName}
                        onChange={(e) => setLoginName(e.target.value)}
                        placeholder="Your Name"
                        className="flex-1 min-w-[120px] h-8 px-2.5 rounded-lg bg-white text-slate-900 text-xs"
                      />
                      <input
                        type="tel"
                        value={loginPhone}
                        onChange={(e) => setLoginPhone(e.target.value)}
                        placeholder="Phone"
                        className="flex-1 min-w-[120px] h-8 px-2.5 rounded-lg bg-white text-slate-900 text-xs"
                      />
                      <button
                        type="submit"
                        className="px-3 h-8 rounded-lg bg-[#E84A24] text-white font-bold"
                      >
                        Sync
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* Saved Vehicles Switcher Strip */}
              {garageVehicles.length > 1 && (
                <div className="px-4 pb-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
                  {garageVehicles.map((gv) => {
                    const isSel = gv.id === activeVehicle.id;
                    return (
                      <button
                        key={gv.id}
                        type="button"
                        onClick={() => onSelectVehicleId(gv.id)}
                        className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-mono-num font-bold transition ${
                          isSel
                            ? "bg-white text-[#0E2F36]"
                            : "bg-white/15 text-white/85 hover:bg-white/25"
                        }`}
                      >
                        {gv.regNo} · {gv.model}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Centered Vehicle Title & Showcase Image */}
              <div className="px-4 pt-1 pb-3 text-center space-y-2.5">
                <p className="text-xs sm:text-sm font-bold tracking-wide text-teal-100 uppercase truncate">
                  ✦ {activeVehicle.rcReport.fullModelName} ✦
                </p>
                <div className="w-44 h-24 mx-auto rounded-xl overflow-hidden bg-white shadow-md border border-white/20">
                  <VehicleImage
                    src={getVehiclePhoto(activeVehicle)}
                    alt={activeVehicle.rcReport.fullModelName}
                    category={activeVehicle.category}
                  />
                </div>
              </div>

              {/* 5-Tab Icon Switcher: Alerts | RC Details | Insurance | PUCC | Documents */}
              <div className="grid grid-cols-5 border-t border-white/10">
                {(
                  [
                    {
                      id: "alerts",
                      label: "Alerts",
                      icon: <AlertTriangle className="w-4 h-4 text-amber-400" />,
                    },
                    {
                      id: "rc",
                      label: "RC Details",
                      icon: <CarFront className="w-4 h-4 text-slate-100" />,
                    },
                    {
                      id: "insurance",
                      label: "Insurance",
                      icon: <ShieldCheck className="w-4 h-4 text-sky-300" />,
                    },
                    {
                      id: "pucc",
                      label: "PUCC",
                      icon: <Cloud className="w-4 h-4 text-slate-100" />,
                    },
                    {
                      id: "documents",
                      label: "Documents",
                      icon: <FileText className="w-4 h-4 text-amber-200" />,
                    },
                  ] as { id: WalletTab; label: string; icon: React.ReactNode }[]
                ).map((tab) => {
                  const active = walletTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setWalletTab(tab.id)}
                      className={`py-2.5 flex flex-col items-center gap-1 border-b-2 transition ${
                        active
                          ? "border-white text-white bg-white/10"
                          : "border-transparent text-teal-100/75 hover:text-white"
                      }`}
                    >
                      <span
                        className={`w-9 h-9 rounded-full flex items-center justify-center ${
                          active ? "bg-white/20" : "bg-white/10"
                        }`}
                      >
                        {tab.icon}
                      </span>
                      <span className="text-[11px] font-semibold whitespace-nowrap">
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scrollable Tab Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {/* TAB 1: ALERTS */}
              {walletTab === "alerts" && (
                <>
                  <h3 className="text-base font-bold text-slate-900">Alerts</h3>
                  <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
                    <div className="p-4 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-slate-900">Challan</p>
                        <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                          {vehiclePendingChallans.length > 0
                            ? `${vehiclePendingChallans.length} pending challan(s) · ₹${vehiclePendingChallans
                                .reduce((s, c) => s + c.fine, 0)
                                .toLocaleString("en-IN")}`
                            : "No pending fines detected"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenChallanForReg(activeVehicle.regNo);
                        }}
                        className="text-xs sm:text-sm font-bold text-[#143E47] hover:underline shrink-0"
                      >
                        Check →
                      </button>
                    </div>

                    <div className="p-4 flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-slate-900">Insurance</p>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                              activeVehicle.rcReport.insuranceStatus === "Active"
                                ? "bg-emerald-600 text-white"
                                : "bg-amber-500 text-white"
                            }`}
                          >
                            {activeVehicle.rcReport.insuranceStatus}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Expires on {activeVehicle.rcReport.insuranceExpiry}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setWalletTab("insurance")}
                        className="text-xs sm:text-sm font-bold text-[#143E47] hover:underline shrink-0"
                      >
                        View →
                      </button>
                    </div>

                    <div className="p-4 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-slate-900">PUCC</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {activeVehicle.rcReport.puccStatus === "Active"
                            ? `Valid till ${activeVehicle.rcReport.puccValidTill}`
                            : "Document not found"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setWalletTab("documents")}
                        className="text-xs sm:text-sm font-bold text-[#143E47] hover:underline shrink-0"
                      >
                        Upload PUCC →
                      </button>
                    </div>
                  </div>

                  {/* Verify Vehicle Ownership Card */}
                  <button
                    type="button"
                    onClick={() => setVerifyModalOpen(true)}
                    className="w-full bg-white rounded-2xl border border-slate-200 p-3.5 flex items-center justify-between gap-3 text-left hover:border-slate-300 transition"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-12 h-12 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-6 h-6" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {activeVehicle.ownershipVerified
                            ? "Vehicle Ownership Verified"
                            : "Verify vehicle ownership"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {activeVehicle.ownershipVerified
                            ? "RC & Chassis match confirmed in ADRO Garage"
                            : "Confirm a few details to continue"}
                        </p>
                      </div>
                    </div>
                    {activeVehicle.ownershipVerified ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
                    )}
                  </button>
                </>
              )}

              {/* TAB 2: RC DETAILS (4 COLLAPSIBLE ACCORDIONS) */}
              {walletTab === "rc" && (
                <div className="space-y-3">
                  {/* 1. Ownership details */}
                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => toggleAccordion("ownership")}
                      className="w-full px-4 py-3.5 flex items-center justify-between text-left"
                    >
                      <span className="text-sm font-bold text-slate-900">Ownership details</span>
                      {openAccordions.ownership ? (
                        <ChevronUp className="w-4 h-4 text-slate-600" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-600" />
                      )}
                    </button>
                    {openAccordions.ownership && (
                      <div className="border-t border-slate-100 divide-y divide-slate-100 px-4 text-sm">
                        <div className="py-3">
                          <p className="text-xs text-slate-500">Owner&apos;s name</p>
                          <p className="font-semibold text-slate-900 mt-0.5">
                            {activeVehicle.rcReport.ownerNameMasked}
                          </p>
                        </div>
                        <div className="py-3">
                          <p className="text-xs text-slate-500">Ownership</p>
                          <p className="font-semibold text-slate-900 mt-0.5">
                            {activeVehicle.rcReport.ownershipSerial}
                          </p>
                        </div>
                        <div className="py-3">
                          <p className="text-xs text-slate-500">RC number</p>
                          <p className="font-mono-num font-bold text-slate-900 mt-0.5">
                            {activeVehicle.rcReport.regNo}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 2. Vehicle details */}
                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => toggleAccordion("vehicle")}
                      className="w-full px-4 py-3.5 flex items-center justify-between text-left"
                    >
                      <span className="text-sm font-bold text-slate-900">Vehicle details</span>
                      {openAccordions.vehicle ? (
                        <ChevronUp className="w-4 h-4 text-slate-600" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-600" />
                      )}
                    </button>
                    {openAccordions.vehicle && (
                      <div className="border-t border-slate-100 divide-y divide-slate-100 px-4 text-sm">
                        <div className="py-3">
                          <p className="text-xs text-slate-500">Maker / Model</p>
                          <p className="font-semibold text-slate-900 mt-0.5">
                            {activeVehicle.rcReport.brand} {activeVehicle.rcReport.model}
                          </p>
                        </div>
                        <div className="py-3">
                          <p className="text-xs text-slate-500">Fuel &amp; Class</p>
                          <p className="font-semibold text-slate-900 mt-0.5">
                            {activeVehicle.rcReport.fuel} · {activeVehicle.rcReport.vehicleClass}
                          </p>
                        </div>
                        <div className="py-3">
                          <p className="text-xs text-slate-500">Color &amp; RTO</p>
                          <p className="font-semibold text-slate-900 mt-0.5">
                            {activeVehicle.rcReport.color} · {activeVehicle.rcReport.rtoOffice}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 3. Under the hood */}
                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => toggleAccordion("hood")}
                      className="w-full px-4 py-3.5 flex items-center justify-between text-left"
                    >
                      <span className="text-sm font-bold text-slate-900">Under the hood</span>
                      {openAccordions.hood ? (
                        <ChevronUp className="w-4 h-4 text-slate-600" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-600" />
                      )}
                    </button>
                    {openAccordions.hood && (
                      <div className="border-t border-slate-100 divide-y divide-slate-100 px-4 text-sm">
                        <div className="py-3">
                          <p className="text-xs text-slate-500">Engine number</p>
                          <p className="font-mono-num font-semibold text-slate-900 mt-0.5">
                            {activeVehicle.rcReport.engineNoMasked}
                          </p>
                        </div>
                        <div className="py-3">
                          <p className="text-xs text-slate-500">Chassis number</p>
                          <p className="font-mono-num font-semibold text-slate-900 mt-0.5">
                            {activeVehicle.rcReport.chassisNoMasked}
                          </p>
                        </div>
                        <div className="py-3">
                          <p className="text-xs text-slate-500">Cubic Capacity &amp; Emission</p>
                          <p className="font-semibold text-slate-900 mt-0.5">
                            {activeVehicle.rcReport.cubicCapacity} ·{" "}
                            {activeVehicle.rcReport.emissionNorm}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 4. Important dates */}
                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => toggleAccordion("dates")}
                      className="w-full px-4 py-3.5 flex items-center justify-between text-left"
                    >
                      <span className="text-sm font-bold text-slate-900">Important dates</span>
                      {openAccordions.dates ? (
                        <ChevronUp className="w-4 h-4 text-slate-600" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-600" />
                      )}
                    </button>
                    {openAccordions.dates && (
                      <div className="border-t border-slate-100 divide-y divide-slate-100 px-4 text-sm">
                        <div className="py-3">
                          <p className="text-xs text-slate-500">Registration Date</p>
                          <p className="font-semibold text-slate-900 mt-0.5">
                            {activeVehicle.rcReport.registrationDate}
                          </p>
                        </div>
                        <div className="py-3">
                          <p className="text-xs text-slate-500">Fitness Valid Upto</p>
                          <p className="font-semibold text-slate-900 mt-0.5">
                            {activeVehicle.rcReport.fitnessValidUpto}
                          </p>
                        </div>
                        <div className="py-3">
                          <p className="text-xs text-slate-500">Financer / Hypothecation</p>
                          <p className="font-semibold text-slate-900 mt-0.5">
                            {activeVehicle.rcReport.financerStatus}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Remove Vehicle */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-slate-900">Remove this vehicle</p>
                      <p className="text-xs text-slate-500">
                        It will no longer show in your garage
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveVehicle(activeVehicle.id)}
                      className="text-xs font-bold text-rose-600 hover:underline px-2 py-1"
                    >
                      Delete
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setVerifyModalOpen(true)}
                    className="w-full h-12 rounded-xl bg-[#143E47] hover:bg-[#0E2F36] text-white text-sm font-bold transition"
                  >
                    {activeVehicle.ownershipVerified
                      ? "Ownership Verified"
                      : "Verify ownership"}
                  </button>
                </div>
              )}

              {/* TAB 3: INSURANCE */}
              {walletTab === "insurance" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900">Policy details</h3>
                    <button
                      type="button"
                      onClick={() => {
                        setIssuerInput(activeVehicle.rcReport.insuranceIssuer);
                        setTypeInput(activeVehicle.rcReport.insuranceType);
                        setExpiryInput(activeVehicle.rcReport.insuranceExpiry);
                        setPolicyNoInput(activeVehicle.rcReport.policyNumber);
                        setEditingPolicy((v) => !v);
                      }}
                      className="text-xs font-bold text-[#143E47] hover:underline"
                    >
                      {editingPolicy ? "Cancel" : "Update"}
                    </button>
                  </div>

                  {editingPolicy ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        onUpdatePolicy(activeVehicle.id, {
                          insuranceIssuer: issuerInput,
                          insuranceType: typeInput,
                          insuranceExpiry: expiryInput,
                          policyNumber: policyNoInput,
                        });
                        setEditingPolicy(false);
                      }}
                      className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3"
                    >
                      <input
                        type="text"
                        value={issuerInput}
                        onChange={(e) => setIssuerInput(e.target.value)}
                        placeholder="Insurer (e.g. HDFC ERGO)"
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                      />
                      <select
                        value={typeInput}
                        onChange={(e) => setTypeInput(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm bg-white"
                      >
                        <option value="Comprehensive">Comprehensive</option>
                        <option value="Zero Depreciation">Zero Depreciation</option>
                        <option value="Third Party">Third Party</option>
                        <option value="Own Damage">Own Damage</option>
                      </select>
                      <input
                        type="text"
                        value={expiryInput}
                        onChange={(e) => setExpiryInput(e.target.value)}
                        placeholder="Expiry Date (e.g. 22 June 2032)"
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                      />
                      <input
                        type="text"
                        value={policyNoInput}
                        onChange={(e) => setPolicyNoInput(e.target.value)}
                        placeholder="Policy Number"
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm font-mono-num"
                      />
                      <button
                        type="submit"
                        className="w-full h-10 rounded-xl bg-[#143E47] text-white text-xs font-bold"
                      >
                        Save Policy Details
                      </button>
                    </form>
                  ) : (
                    <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 px-4 text-sm">
                      <div className="py-3">
                        <p className="text-xs text-slate-500">Issuer</p>
                        <p className="font-semibold text-slate-900 mt-0.5">
                          {activeVehicle.rcReport.insuranceIssuer || "--"}
                        </p>
                      </div>
                      <div className="py-3">
                        <p className="text-xs text-slate-500">Type</p>
                        <p className="font-semibold text-slate-900 mt-0.5">
                          {activeVehicle.rcReport.insuranceType || "--"}
                        </p>
                      </div>
                      <div className="py-3">
                        <p className="text-xs text-slate-500">Status</p>
                        <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[11px] font-bold">
                          {activeVehicle.rcReport.insuranceStatus}
                        </span>
                      </div>
                      <div className="py-3">
                        <p className="text-xs text-slate-500">Policy expiry date</p>
                        <p className="font-semibold text-slate-900 mt-0.5">
                          {activeVehicle.rcReport.insuranceExpiry}
                        </p>
                      </div>
                      <div className="py-3">
                        <p className="text-xs text-slate-500">Policy number</p>
                        <p className="font-mono-num font-semibold text-slate-900 mt-0.5">
                          {activeVehicle.rcReport.policyNumber || "--"}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2.5">
                    <h4 className="text-sm font-bold text-slate-900">Types of insurance</h4>
                    {[
                      {
                        title: "Comprehensive",
                        desc: "Covers both third-party liabilities & damages to your own vehicle.",
                      },
                      {
                        title: "Third party",
                        desc: "Mandatory cover for damages & losses caused to a third party.",
                      },
                      {
                        title: "Own damage",
                        desc: "Covers loss and damage to your own vehicle in accidents.",
                      },
                    ].map((plan) => (
                      <div
                        key={plan.title}
                        className="bg-white rounded-xl border border-slate-200 p-3.5"
                      >
                        <p className="text-sm font-bold text-slate-900">{plan.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{plan.desc}</p>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenInsuranceHub(activeVehicle.category, activeVehicle.regNo);
                    }}
                    className="w-full h-12 rounded-xl bg-[#143E47] hover:bg-[#0E2F36] text-white text-sm font-bold transition"
                  >
                    View Quotes / Renew Policy
                  </button>
                </div>
              )}

              {/* TAB 4: PUCC */}
              {walletTab === "pucc" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900">Pollution check</h3>
                    <button
                      type="button"
                      onClick={() => {
                        setPuccNoInput(
                          activeVehicle.rcReport.puccNumber === "-"
                            ? "TS0130089412"
                            : activeVehicle.rcReport.puccNumber
                        );
                        setPuccValidInput(
                          activeVehicle.rcReport.puccValidTill === "-- -- ----"
                            ? "18 Aug 2027"
                            : activeVehicle.rcReport.puccValidTill
                        );
                        setEditingPucc((v) => !v);
                      }}
                      className="text-xs font-bold text-[#143E47] hover:underline"
                    >
                      {editingPucc ? "Cancel" : "Update PUCC"}
                    </button>
                  </div>

                  {editingPucc ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        onUpdatePucc(activeVehicle.id, {
                          puccNumber: puccNoInput,
                          puccValidTill: puccValidInput,
                        });
                        setEditingPucc(false);
                      }}
                      className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3"
                    >
                      <input
                        type="text"
                        required
                        value={puccNoInput}
                        onChange={(e) => setPuccNoInput(e.target.value.toUpperCase())}
                        placeholder="PUCC Certificate Number"
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 font-mono-num text-sm"
                      />
                      <input
                        type="text"
                        required
                        value={puccValidInput}
                        onChange={(e) => setPuccValidInput(e.target.value)}
                        placeholder="Valid Till (e.g. 18 Aug 2027)"
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                      />
                      <button
                        type="submit"
                        className="w-full h-10 rounded-xl bg-[#143E47] text-white text-xs font-bold"
                      >
                        Save PUCC Certificate
                      </button>
                    </form>
                  ) : (
                    <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 px-4 text-sm">
                      <div className="py-3">
                        <p className="text-xs text-slate-500">Certificate number</p>
                        <p className="font-mono-num font-semibold text-slate-900 mt-0.5">
                          {activeVehicle.rcReport.puccNumber}
                        </p>
                      </div>
                      <div className="py-3">
                        <p className="text-xs text-slate-500">Emission norm</p>
                        <p className="font-semibold text-slate-900 mt-0.5">
                          {activeVehicle.rcReport.emissionNorm}
                        </p>
                      </div>
                      <div className="py-3">
                        <p className="text-xs text-slate-500">Status</p>
                        <p
                          className={`font-semibold mt-0.5 ${
                            activeVehicle.rcReport.puccStatus === "Active"
                              ? "text-emerald-700"
                              : "text-slate-900"
                          }`}
                        >
                          {activeVehicle.rcReport.puccStatus}
                        </p>
                      </div>
                      <div className="py-3">
                        <p className="text-xs text-slate-500">Valid till</p>
                        <p className="font-semibold text-slate-900 mt-0.5">
                          {activeVehicle.rcReport.puccValidTill}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2.5">
                    <h4 className="text-sm font-bold text-slate-900">Why pollution check matter</h4>
                    {[
                      {
                        title: "Avoid fine and penalties",
                        desc: "Keep your vehicle legally compliant under Motor Vehicles Act.",
                        icon: <Scale className="w-5 h-5 text-amber-700" />,
                      },
                      {
                        title: "Improves fuel efficiency",
                        desc: "A well-tuned engine uses less fuel on city commutes.",
                        icon: <Fuel className="w-5 h-5 text-emerald-700" />,
                      },
                      {
                        title: "Reduces harmful emissions",
                        desc: "Limit the release of harmful CO and HC exhaust gases.",
                        icon: <Wind className="w-5 h-5 text-sky-700" />,
                      },
                    ].map((benefit) => (
                      <div
                        key={benefit.title}
                        className="bg-white rounded-xl border border-slate-200 p-3.5 flex items-center gap-3.5"
                      >
                        <span className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center shrink-0">
                          {benefit.icon}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{benefit.title}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{benefit.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: DOCUMENTS (NextGen mParivahan Virtual RC & DL + Digital Locker) */}
              {walletTab === "documents" && (
                <div className="space-y-4">
                  {/* NextGen mParivahan Virtual RC / Virtual DL Switcher */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                        <QrCode className="w-4 h-4 text-[#143E47]" />
                        NextGen mParivahan Virtual Cards
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Legally valid digital RC &amp; Driving Licence under IT Act / MV Rules
                      </p>
                    </div>
                    <div className="inline-flex rounded-xl bg-white border border-slate-200 p-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setVirtualCardView("rc");
                          setDigitalShareNotice(null);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                          virtualCardView === "rc"
                            ? "bg-[#143E47] text-white"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        Virtual RC
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setVirtualCardView("dl");
                          setDigitalShareNotice(null);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                          virtualCardView === "dl"
                            ? "bg-[#143E47] text-white"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        Virtual DL
                      </button>
                    </div>
                  </div>

                  {/* VIRTUAL RC CARD */}
                  {virtualCardView === "rc" && (
                    <div className="rounded-2xl overflow-hidden shadow-md border border-[#143E47]/40 bg-gradient-to-br from-[#0F2E36] via-[#143E47] to-[#0A1F25] text-white">
                      <div className="px-4 py-2.5 bg-white/10 border-b border-white/10 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="px-1.5 py-0.5 rounded bg-[#E84A24] text-[10px] font-extrabold tracking-wider">
                            GOI
                          </span>
                          <span className="text-[11px] font-extrabold tracking-wider uppercase truncate">
                            NextGen mParivahan · Virtual RC
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-extrabold shrink-0">
                          <CheckCircle2 className="w-3 h-3" />
                          Valid / Active
                        </span>
                      </div>

                      <div className="p-4 flex items-start justify-between gap-3">
                        <div className="space-y-2 min-w-0 flex-1">
                          <div>
                            <p className="text-[10px] uppercase tracking-wider text-teal-200/80 font-semibold">
                              Registration Number
                            </p>
                            <p className="text-lg font-extrabold font-mono-num tracking-wider text-white">
                              {formatPlateDisplay(activeVehicle.regNo)}
                            </p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                            <div>
                              <span className="block text-[10px] text-teal-200/80">Owner Name</span>
                              <span className="font-bold text-white">
                                {userLoggedIn
                                  ? userName.toUpperCase()
                                  : activeVehicle.rcReport.ownerNameMasked}
                              </span>
                            </div>
                            <div>
                              <span className="block text-[10px] text-teal-200/80">
                                Maker / Model
                              </span>
                              <span className="font-bold text-white truncate block">
                                {activeVehicle.rcReport.brand} {activeVehicle.rcReport.model}
                              </span>
                            </div>
                            <div>
                              <span className="block text-[10px] text-teal-200/80">
                                Reg Date / Valid Upto
                              </span>
                              <span className="font-semibold text-teal-50">
                                {activeVehicle.rcReport.registrationDate} ·{" "}
                                {activeVehicle.rcReport.fitnessValidUpto}
                              </span>
                            </div>
                            <div>
                              <span className="block text-[10px] text-teal-200/80">
                                Fuel / RTO Office
                              </span>
                              <span className="font-semibold text-teal-50 truncate block">
                                {activeVehicle.rcReport.fuel} · {activeVehicle.rcReport.rtoOffice}
                              </span>
                            </div>
                          </div>

                          <div className="pt-1 text-[11px] text-teal-100/90 flex flex-wrap gap-x-3 gap-y-0.5">
                            <span>
                              Insurance: <strong>{activeVehicle.rcReport.insuranceStatus}</strong> (
                              {activeVehicle.rcReport.insuranceExpiry})
                            </span>
                            <span>
                              PUCC: <strong>{activeVehicle.rcReport.puccStatus}</strong>
                            </span>
                          </div>
                        </div>

                        {/* Scannable QR Code */}
                        <button
                          type="button"
                          onClick={() =>
                            setQrZoomPayload({
                              title: `Virtual RC · ${formatPlateDisplay(activeVehicle.regNo)}`,
                              subtitle: `${activeVehicle.rcReport.brand} ${activeVehicle.rcReport.model} · Valid upto ${activeVehicle.rcReport.fitnessValidUpto}`,
                              value: `MPARIVAHAN|RC|${activeVehicle.regNo}|${activeVehicle.rcReport.chassisNoMasked}|VALID:${activeVehicle.rcReport.fitnessValidUpto}`,
                            })
                          }
                          className="shrink-0 bg-white p-2 rounded-xl shadow-md hover:scale-[1.02] transition text-center"
                          title="Tap to enlarge mParivahan QR Code"
                        >
                          <VirtualQrCode
                            value={`MPARIVAHAN|RC|${activeVehicle.regNo}|${activeVehicle.rcReport.chassisNoMasked}|VALID:${activeVehicle.rcReport.fitnessValidUpto}`}
                            size={82}
                          />
                          <span className="block text-[9px] font-bold text-slate-700 mt-1">
                            Tap QR
                          </span>
                        </button>
                      </div>

                      <div className="px-4 py-2.5 bg-black/20 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-mono-num text-teal-200">
                          Chassis: {activeVehicle.rcReport.chassisNoMasked}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const ownerDisplay = userLoggedIn
                              ? userName.toUpperCase()
                              : activeVehicle.rcReport.ownerNameMasked;
                            const html = `<!doctype html><html><head><meta charset="utf-8"><title>Virtual RC - ${activeVehicle.regNo}</title><style>body{font-family:Arial,sans-serif;padding:24px;background:#f1f5f9}.card{max-width:560px;margin:0 auto;background:#0F2E36;color:#fff;border-radius:16px;padding:24px}.row{display:flex;justify-content:space-between;margin:8px 0;font-size:13px;border-bottom:1px solid rgba(255,255,255,.12);padding-bottom:6px}</style></head><body><div class="card"><h2>NextGen mParivahan · Virtual RC</h2><div class="row"><span>Reg No</span><strong>${formatPlateDisplay(activeVehicle.regNo)}</strong></div><div class="row"><span>Status</span><strong>Valid / Active</strong></div><div class="row"><span>Owner</span><strong>${ownerDisplay}</strong></div><div class="row"><span>Vehicle</span><strong>${activeVehicle.rcReport.brand} ${activeVehicle.rcReport.model}</strong></div><div class="row"><span>Fitness Valid Upto</span><strong>${activeVehicle.rcReport.fitnessValidUpto}</strong></div><div class="row"><span>Insurance</span><strong>${activeVehicle.rcReport.insuranceStatus} (${activeVehicle.rcReport.insuranceExpiry})</strong></div></div></body></html>`;
                            const blob = new Blob([html], { type: "text/html;charset=utf-8" });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url;
                            a.download = `ADRO_Virtual_RC_${activeVehicle.regNo}.html`;
                            document.body.appendChild(a);
                            a.click();
                            document.body.removeChild(a);
                            URL.revokeObjectURL(url);
                            if (navigator.clipboard?.writeText) {
                              navigator.clipboard
                                .writeText(
                                  `mParivahan Virtual RC | ${activeVehicle.regNo} | Owner: ${ownerDisplay} | Valid Upto: ${activeVehicle.rcReport.fitnessValidUpto} | Status: Valid/Active`
                                )
                                .catch(() => {});
                            }
                            setDigitalShareNotice(
                              `Digital RC (${formatPlateDisplay(activeVehicle.regNo)}) downloaded & copied to share!`
                            );
                          }}
                          className="px-3.5 py-1.5 rounded-lg bg-[#E84A24] hover:bg-[#d13e1b] text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          Share / Download Digital RC
                        </button>
                      </div>
                    </div>
                  )}

                  {/* VIRTUAL DRIVING LICENCE (DL) CARD */}
                  {virtualCardView === "dl" && (
                    <div className="rounded-2xl overflow-hidden shadow-md border border-slate-700 bg-gradient-to-br from-slate-900 via-[#1E293B] to-[#0F172A] text-white">
                      <div className="px-4 py-2.5 bg-white/10 border-b border-white/10 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[10px] font-extrabold tracking-wider">
                            DL
                          </span>
                          <span className="text-[11px] font-extrabold tracking-wider uppercase truncate">
                            NextGen mParivahan · Virtual Driving Licence
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-extrabold shrink-0">
                          <CheckCircle2 className="w-3 h-3" />
                          {DEFAULT_VIRTUAL_DL.status}
                        </span>
                      </div>

                      <div className="p-4 flex items-start justify-between gap-3">
                        <div className="space-y-2 min-w-0 flex-1">
                          <div>
                            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                              Driving Licence Number
                            </p>
                            <p className="text-base sm:text-lg font-extrabold font-mono-num tracking-wider text-amber-300">
                              {DEFAULT_VIRTUAL_DL.dlNumber}
                            </p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                            <div>
                              <span className="block text-[10px] text-slate-400">
                                Licence Holder
                              </span>
                              <span className="font-bold text-white">
                                {userLoggedIn
                                  ? userName.toUpperCase()
                                  : DEFAULT_VIRTUAL_DL.holderName}
                              </span>
                            </div>
                            <div>
                              <span className="block text-[10px] text-slate-400">Blood Group</span>
                              <div className="inline-flex items-center gap-1.5 mt-0.5">
                                <Droplets className="w-3.5 h-3.5 text-rose-400" />
                                <select
                                  aria-label="Blood Group"
                                  value={dlBloodGroup}
                                  onChange={(e) => setDlBloodGroup(e.target.value)}
                                  className="bg-slate-800 border border-slate-600 rounded px-1.5 py-0.5 text-xs font-bold text-white focus:outline-none"
                                >
                                  {["O+", "A+", "B+", "AB+", "O-", "A-", "B-", "AB-"].map((bg) => (
                                    <option key={bg} value={bg}>
                                      {bg}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>
                            <div>
                              <span className="block text-[10px] text-slate-400">
                                Issue &amp; Validity Dates
                              </span>
                              <span className="font-semibold text-slate-100">
                                {DEFAULT_VIRTUAL_DL.issueDate} →{" "}
                                <strong className="text-emerald-300">
                                  {DEFAULT_VIRTUAL_DL.validTill}
                                </strong>
                              </span>
                            </div>
                            <div>
                              <span className="block text-[10px] text-slate-400">
                                Class of Vehicle (COV)
                              </span>
                              <span className="font-semibold text-slate-100">
                                {DEFAULT_VIRTUAL_DL.covClasses}
                              </span>
                            </div>
                          </div>

                          <p className="text-[11px] text-slate-300 pt-0.5">
                            DOB: {DEFAULT_VIRTUAL_DL.dob} · Authority:{" "}
                            {DEFAULT_VIRTUAL_DL.rtoAuthority}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setQrZoomPayload({
                              title: `Virtual DL · ${DEFAULT_VIRTUAL_DL.dlNumber}`,
                              subtitle: `${userLoggedIn ? userName.toUpperCase() : DEFAULT_VIRTUAL_DL.holderName} · Blood Group ${dlBloodGroup} · Valid Till ${DEFAULT_VIRTUAL_DL.validTill}`,
                              value: `SARATHI|DL|${DEFAULT_VIRTUAL_DL.dlNumber}|BLOOD:${dlBloodGroup}|VALID:${DEFAULT_VIRTUAL_DL.validTill}`,
                            })
                          }
                          className="shrink-0 bg-white p-2 rounded-xl shadow-md hover:scale-[1.02] transition text-center"
                          title="Tap to enlarge mParivahan DL QR Code"
                        >
                          <VirtualQrCode
                            value={`SARATHI|DL|${DEFAULT_VIRTUAL_DL.dlNumber}|BLOOD:${dlBloodGroup}|VALID:${DEFAULT_VIRTUAL_DL.validTill}`}
                            size={82}
                          />
                          <span className="block text-[9px] font-bold text-slate-700 mt-1">
                            Tap QR
                          </span>
                        </button>
                      </div>

                      <div className="px-4 py-2.5 bg-black/25 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-300">
                          Sarathi Parivahan Verified
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const holderDisplay = userLoggedIn
                              ? userName.toUpperCase()
                              : DEFAULT_VIRTUAL_DL.holderName;
                            const html = `<!doctype html><html><head><meta charset="utf-8"><title>Virtual DL - ${DEFAULT_VIRTUAL_DL.dlNumber}</title><style>body{font-family:Arial,sans-serif;padding:24px;background:#f1f5f9}.card{max-width:560px;margin:0 auto;background:#0F172A;color:#fff;border-radius:16px;padding:24px}.row{display:flex;justify-content:space-between;margin:8px 0;font-size:13px;border-bottom:1px solid rgba(255,255,255,.12);padding-bottom:6px}</style></head><body><div class="card"><h2>NextGen mParivahan · Virtual Driving Licence</h2><div class="row"><span>DL Number</span><strong>${DEFAULT_VIRTUAL_DL.dlNumber}</strong></div><div class="row"><span>Status</span><strong>${DEFAULT_VIRTUAL_DL.status}</strong></div><div class="row"><span>Holder</span><strong>${holderDisplay}</strong></div><div class="row"><span>Blood Group</span><strong>${dlBloodGroup}</strong></div><div class="row"><span>Validity</span><strong>${DEFAULT_VIRTUAL_DL.issueDate} to ${DEFAULT_VIRTUAL_DL.validTill}</strong></div><div class="row"><span>COV Classes</span><strong>${DEFAULT_VIRTUAL_DL.covClasses}</strong></div></div></body></html>`;
                            const blob = new Blob([html], { type: "text/html;charset=utf-8" });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url;
                            a.download = `ADRO_Virtual_DL_${DEFAULT_VIRTUAL_DL.dlNumber.replace(/\s+/g, "_")}.html`;
                            document.body.appendChild(a);
                            a.click();
                            document.body.removeChild(a);
                            URL.revokeObjectURL(url);
                            if (navigator.clipboard?.writeText) {
                              navigator.clipboard
                                .writeText(
                                  `mParivahan Virtual DL | ${DEFAULT_VIRTUAL_DL.dlNumber} | Holder: ${holderDisplay} | Blood Group: ${dlBloodGroup} | Valid Till: ${DEFAULT_VIRTUAL_DL.validTill}`
                                )
                                .catch(() => {});
                            }
                            setDigitalShareNotice(
                              `Digital DL (${DEFAULT_VIRTUAL_DL.dlNumber}) downloaded & copied to share!`
                            );
                          }}
                          className="px-3.5 py-1.5 rounded-lg bg-[#E84A24] hover:bg-[#d13e1b] text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Share / Download Digital DL
                        </button>
                      </div>
                    </div>
                  )}

                  {digitalShareNotice && (
                    <div className="px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{digitalShareNotice}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2">
                    <h3 className="text-base font-bold text-slate-900">Upload documents</h3>
                    <span className="text-xs font-medium text-slate-500">
                      mParivahan Digital Locker
                    </span>
                  </div>

                  {(
                    [
                      {
                        type: "rc",
                        title: "RC Copy",
                        desc: "Official government registration certificate for your vehicle",
                      },
                      {
                        type: "insurance",
                        title: "Insurance policy",
                        desc: "Official motor insurance policy schedule & certificate",
                      },
                      {
                        type: "dl",
                        title: "Driving licence",
                        desc: "Verified driving licence issued by state transport authority",
                      },
                      {
                        type: "puc",
                        title: "PUC Certificate",
                        desc: "Authorized emission test certificate valid across India",
                      },
                    ] as { type: GarageDocType; title: string; desc: string }[]
                  ).map((slot) => {
                    const uploaded = activeVehicle.documents.find((d) => d.type === slot.type);
                    const inputKey = `${activeVehicle.id}-${slot.type}`;
                    return (
                      <div
                        key={slot.type}
                        className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="text-sm font-bold text-slate-900">{slot.title}</p>
                          <p className="text-xs text-slate-500 leading-snug">{slot.desc}</p>

                          {uploaded ? (
                            <div className="pt-1.5 flex flex-wrap items-center gap-2">
                              <span className="text-xs font-semibold text-emerald-700 truncate max-w-[190px]">
                                {uploaded.fileName} · {uploaded.uploadedAt}
                              </span>
                              <button
                                type="button"
                                onClick={() => setPreviewDoc(uploaded)}
                                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 inline-flex items-center gap-1"
                              >
                                <Eye className="w-3.5 h-3.5" /> Preview
                              </button>
                              <button
                                type="button"
                                onClick={() => onRemoveDocument(activeVehicle.id, uploaded.id)}
                                aria-label={`Remove ${slot.title}`}
                                className="p-1 text-rose-600 hover:bg-rose-50 rounded-lg"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => fileInputRefs.current[inputKey]?.click()}
                              className="text-xs font-bold text-[#143E47] hover:underline pt-1 inline-block"
                            >
                              Upload
                            </button>
                          )}
                        </div>

                        <input
                          ref={(el) => {
                            fileInputRefs.current[inputKey] = el;
                          }}
                          type="file"
                          accept="image/*,.pdf"
                          className="hidden"
                          onChange={(e) => {
                            handleFileUpload(
                              activeVehicle.id,
                              slot.type,
                              slot.title,
                              e.target.files?.[0]
                            );
                            e.target.value = "";
                          }}
                        />

                        <button
                          type="button"
                          onClick={() =>
                            uploaded
                              ? setPreviewDoc(uploaded)
                              : fileInputRefs.current[inputKey]?.click()
                          }
                          className={`w-20 h-20 rounded-xl border border-dashed flex flex-col items-center justify-center gap-1 shrink-0 transition ${
                            uploaded
                              ? "border-emerald-400 bg-emerald-50/70 text-emerald-800"
                              : "border-teal-500/60 bg-teal-50/50 text-[#143E47] hover:bg-teal-50"
                          }`}
                        >
                          {uploaded ? (
                            <>
                              <Eye className="w-5 h-5" />
                              <span className="text-[11px] font-bold">View</span>
                            </>
                          ) : (
                            <>
                              <Upload className="w-5 h-5" />
                              <span className="text-[11px] font-bold">Upload</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {/* Ownership Verification Dialog */}
        {verifyModalOpen && activeVehicle && (
          <div className="absolute inset-0 z-20 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-sm p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <h4 className="text-base font-bold text-slate-900">
                  Verify Vehicle Ownership
                </h4>
                <button
                  type="button"
                  onClick={() => setVerifyModalOpen(false)}
                  className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-600">
                Enter the last 4 digits of your Chassis number for{" "}
                <strong className="font-mono-num">{activeVehicle.regNo}</strong> (masked:{" "}
                <span className="font-mono-num">{activeVehicle.rcReport.chassisNoMasked}</span>) to
                unlock full owner badge.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onVerifyOwnership(activeVehicle.id);
                  setChassisLast4("");
                  setVerifyModalOpen(false);
                }}
                className="space-y-3"
              >
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={chassisLast4}
                  onChange={(e) => setChassisLast4(e.target.value.toUpperCase())}
                  placeholder="Last 4 digits (e.g. 4248)"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-300 font-mono-num text-sm uppercase"
                />
                <button
                  type="submit"
                  className="w-full h-11 rounded-xl bg-[#143E47] text-white text-sm font-bold"
                >
                  Confirm &amp; Verify Ownership
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Document Preview Dialog */}
        {previewDoc && (
          <div className="absolute inset-0 z-20 bg-black/65 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-md max-h-[80vh] flex flex-col overflow-hidden shadow-2xl">
              <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-slate-900">{previewDoc.label}</p>
                  <p className="text-[11px] text-slate-500">{previewDoc.fileName}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-auto p-4 bg-slate-50 flex items-center justify-center">
                {previewDoc.fileType.startsWith("image/") ? (
                  <img
                    src={previewDoc.previewUrl}
                    alt={previewDoc.label}
                    className="max-w-full max-h-[55vh] rounded-xl object-contain"
                  />
                ) : (
                  <div className="text-center space-y-2 p-6">
                    <FileText className="w-12 h-12 text-[#143E47] mx-auto" />
                    <p className="text-sm font-bold text-slate-900">{previewDoc.fileName}</p>
                    <p className="text-xs text-slate-500">
                      Stored securely in ADRO mParivahan Digital Locker
                    </p>
                    <a
                      href={previewDoc.previewUrl}
                      download={previewDoc.fileName}
                      className="inline-block mt-2 px-4 py-2 rounded-xl bg-[#143E47] text-white text-xs font-bold"
                    >
                      Download Document
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Scannable QR Zoom Dialog */}
        {qrZoomPayload && (
          <div className="absolute inset-0 z-30 bg-black/65 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-xs p-5 text-center space-y-3 shadow-2xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#143E47]">
                  mParivahan Official QR
                </span>
                <button
                  type="button"
                  onClick={() => setQrZoomPayload(null)}
                  className="w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="inline-block p-3 rounded-2xl border-2 border-slate-200 bg-white">
                <VirtualQrCode value={qrZoomPayload.value} size={180} />
              </div>
              <div>
                <p className="text-sm font-extrabold text-slate-900">{qrZoomPayload.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">{qrZoomPayload.subtitle}</p>
              </div>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Valid / Active · Scan Ready
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
