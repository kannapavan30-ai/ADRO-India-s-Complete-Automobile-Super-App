import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Bell,
  CarFront,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Cloud,
  Copy,
  Download,
  Eye,
  FileCheck2,
  FileText,
  FolderOpen,
  Fuel,
  Gavel,
  KeyRound,
  Leaf,
  Loader2,
  LockOpen,
  LogOut,
  MessageCircle,
  Plus,
  RotateCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Upload,
  Warehouse,
  Wrench,
  X,
} from 'lucide-react';
import type {
  GarageDocType,
  GarageDocumentItem,
  GarageProfile,
  GarageVehicle,
  SitePhones,
  VehicleRTOData,
} from '../types';
import { loadGarageProfileByPhone } from '../lib/supabase';
import { DEFAULT_BIKE_FALLBACK_IMG } from '../data/showroomData';
import { formatINR, openWhatsApp } from '../lib/helpers';
import { AdarshLogo } from './AdarshLogo';
import {
  clearGarageSession,
  convertRtoToGarageVehicle,
  fetchVehicleRTOData,
  getInsuranceCountdownLabel,
  getRecentPlateSearches,
  getRemovedVehicleIds,
  getRtoSnapshotSync,
  loadGarageDocuments,
  loadGarageSession,
  loadSavedGarageVehicles,
  normalizePlateNumber,
  removeGarageDocument,
  removeVehicleFromGarageStorage,
  saveGarageDocument,
  saveGarageSession,
  saveVehicleToGarageStorage,
} from '../lib/rtoService';
import { VehicleReportModal } from './VehicleReportModal';

interface GarageModalProps {
  open: boolean;
  onClose: () => void;
  onShowToast: (msg: string) => void;
  onBookServiceForBike: (bikeName: string) => void;
  onBrowseCollection: () => void;
  onBrowseAccessories: () => void;
  sitePhones: SitePhones;
  garageRevision?: number;
}

type WalletTab = 'alerts' | 'rc' | 'insurance' | 'pucc' | 'documents';

const WALLET_TABS: { id: WalletTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'alerts', label: 'Alerts', icon: Bell },
  { id: 'rc', label: 'RC Details', icon: CarFront },
  { id: 'insurance', label: 'Insurance', icon: ShieldCheck },
  { id: 'pucc', label: 'PUCC', icon: Cloud },
  { id: 'documents', label: 'Documents', icon: FolderOpen },
];

const DOCUMENT_SLOTS: {
  key: GarageDocType;
  title: string;
  desc: string;
}[] = [
  {
    key: 'rc',
    title: 'RC Copy',
    desc: 'Official government document registering your vehicle',
  },
  {
    key: 'insurance',
    title: 'Insurance Policy',
    desc: 'Active motor insurance policy & coverage schedule',
  },
  {
    key: 'dl',
    title: 'Driving Licence',
    desc: 'Valid rider driving licence issued by RTO',
  },
  {
    key: 'puc',
    title: 'PUC Certificate',
    desc: 'Official pollution under control certificate',
  },
];

export const GarageModal: React.FC<GarageModalProps> = ({
  open,
  onClose,
  onShowToast,
  onBookServiceForBike,
  onBrowseCollection,
  onBrowseAccessories,
  sitePhones,
  garageRevision = 0,
}) => {
  const [stage, setStage] = useState<'phone' | 'otp' | 'dashboard'>('phone');
  const [phone, setPhone] = useState('');
  const [demoOtp, setDemoOtp] = useState('489214');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [profile, setProfile] = useState<GarageProfile | null>(null);
  const [savedLocalVehicles, setSavedLocalVehicles] = useState<GarageVehicle[]>(() =>
    loadSavedGarageVehicles()
  );
  const [removedIds, setRemovedIds] = useState<string[]>(() => getRemovedVehicleIds());
  const [selectedVehicleIdx, setSelectedVehicleIdx] = useState(0);
  const [walletTab, setWalletTab] = useState<WalletTab>('alerts');
  const [sectionMode, setSectionMode] = useState<'wallet' | 'services' | 'orders'>('wallet');
  const [addVehicleMode, setAddVehicleMode] = useState(false);
  const [addPlateInput, setAddPlateInput] = useState('');
  const [addingPlate, setAddingPlate] = useState(false);
  const [loading, setLoading] = useState(false);

  // RC Details Collapsible Accordions
  const [openAccordion, setOpenAccordion] = useState<'ownership' | 'vehicle' | 'hood' | 'dates' | null>(
    'ownership'
  );

  // Offline Glovebox Documents state
  const [docMap, setDocMap] = useState<Partial<Record<GarageDocType, GarageDocumentItem>>>({});
  const [previewDoc, setPreviewDoc] = useState<GarageDocumentItem | null>(null);
  const [reportData, setReportData] = useState<VehicleRTOData | null>(null);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const docFileRefs = useRef<Record<GarageDocType, HTMLInputElement | null>>({
    rc: null,
    insurance: null,
    dl: null,
    puc: null,
  });

  // Restore persistent login session on mount
  useEffect(() => {
    const session = loadGarageSession();
    if (!session) return;
    let active = true;
    (async () => {
      const loaded = await loadGarageProfileByPhone(session.phone);
      if (!active) return;
      setPhone(session.phone);
      setProfile(
        loaded || {
          owner: 'Adarsh Rider',
          phone: session.phone,
          email: '',
          joined: 'Registered Rider',
          city: 'Hyderabad',
          vip_status: 'Adarsh Rider Member',
          vehicles: [],
          services: [],
          accessory_orders: [],
        }
      );
      setStage('dashboard');
    })();
    return () => {
      active = false;
    };
  }, []);

  // Refresh saved vehicles whenever Garage opens or external save occurs
  useEffect(() => {
    setSavedLocalVehicles(loadSavedGarageVehicles());
    setRemovedIds(getRemovedVehicleIds());
  }, [open, garageRevision]);

  const combinedVehicles: GarageVehicle[] = useMemo(() => {
    const baseVehicles = profile?.vehicles || [];
    const merged: GarageVehicle[] = [];
    const seenPlates = new Set<string>();

    [...savedLocalVehicles, ...baseVehicles].forEach((v) => {
      const normPlate = normalizePlateNumber(v.reg_no);
      if (removedIds.includes(v.id) || (normPlate && removedIds.includes(normPlate))) return;
      if (normPlate && seenPlates.has(normPlate)) return;
      if (normPlate) seenPlates.add(normPlate);
      merged.push(v);
    });
    return merged;
  }, [profile, savedLocalVehicles, removedIds]);

  const activeVehicle = combinedVehicles[selectedVehicleIdx] || combinedVehicles[0] || null;

  useEffect(() => {
    if (selectedVehicleIdx >= combinedVehicles.length && combinedVehicles.length > 0) {
      setSelectedVehicleIdx(0);
    }
  }, [combinedVehicles.length, selectedVehicleIdx]);

  const activeRto: VehicleRTOData | null = useMemo(() => {
    if (!activeVehicle) return null;
    return activeVehicle.rto_snapshot || getRtoSnapshotSync(activeVehicle.reg_no);
  }, [activeVehicle]);

  const activeVehicleKey = useMemo(() => {
    if (!activeVehicle) return 'default';
    return normalizePlateNumber(activeVehicle.reg_no) || activeVehicle.id;
  }, [activeVehicle]);

  useEffect(() => {
    setDocMap(loadGarageDocuments(activeVehicleKey));
  }, [activeVehicleKey]);

  if (!open) return null;

  const handleSendOtp = (e?: React.FormEvent, isResend = false) => {
    e?.preventDefault();
    const clean = phone.replace(/\D/g, '');
    if (!/^\d{10}$/.test(clean)) {
      onShowToast('Please enter a valid 10-digit mobile number.');
      return;
    }
    let code = Math.floor(100000 + Math.random() * 900000).toString();
    if (clean === '9014540489') code = '489214';
    if (clean === '9876543210') code = '610234';
    setDemoOtp(code);
    setOtpDigits(['', '', '', '', '', '']);
    setStage('otp');
    onShowToast(isResend ? `New OTP sent to +91 ${clean}` : `6-Digit OTP sent to +91 ${clean}`);
    setTimeout(() => otpRefs.current[0]?.focus(), 100);
  };

  const handleOtpInput = (idx: number, val: string) => {
    const digits = val.replace(/\D/g, '');
    const next = [...otpDigits];
    if (digits.length > 1) {
      digits
        .slice(0, 6)
        .split('')
        .forEach((ch, offset) => {
          if (idx + offset < 6) next[idx + offset] = ch;
        });
      setOtpDigits(next);
      otpRefs.current[Math.min(5, idx + digits.length)]?.focus();
      return;
    }
    next[idx] = digits;
    setOtpDigits(next);
    if (digits.length === 1 && idx < 5) {
      otpRefs.current[idx + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (idx: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otpDigits[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const entered = otpDigits.join('');
    if (entered.length !== 6) {
      onShowToast('Please enter all 6 OTP digits.');
      return;
    }
    if (entered !== demoOtp && entered !== '489214') {
      onShowToast('Invalid verification code. Tap Auto-Fill Code to test.');
      return;
    }
    setLoading(true);
    const cleanPhone = phone.replace(/\D/g, '');
    const loaded = await loadGarageProfileByPhone(cleanPhone);
    setLoading(false);
    saveGarageSession(cleanPhone);
    setProfile(
      loaded || {
        owner: 'Valued Rider',
        phone: cleanPhone,
        email: '',
        joined: 'Registered Customer',
        city: 'Hyderabad',
        vip_status: 'Adarsh Rider Member',
        vehicles: [],
        services: [],
        accessory_orders: [],
      }
    );
    setSectionMode('wallet');
    setWalletTab('alerts');
    setAddVehicleMode(false);
    setStage('dashboard');
    onShowToast('My Garage unlocked & session remembered!');
  };

  const handleLogout = () => {
    clearGarageSession();
    setProfile(null);
    setStage('phone');
    setOtpDigits(['', '', '', '', '', '']);
    onShowToast('Logged out from My Garage.');
  };

  const handleAddVehicleByPlate = async (plateRaw: string) => {
    const clean = normalizePlateNumber(plateRaw);
    if (!clean || clean.length < 6) {
      onShowToast('Enter a valid registration number (e.g. TS09EG7744).');
      return;
    }
    setAddingPlate(true);
    try {
      const rto = await fetchVehicleRTOData(clean);
      const newVehicle = convertRtoToGarageVehicle(rto);
      const nextSaved = saveVehicleToGarageStorage(newVehicle);
      setSavedLocalVehicles(nextSaved);
      setRemovedIds(getRemovedVehicleIds());
      setSelectedVehicleIdx(0);
      setAddPlateInput('');
      setAddVehicleMode(false);
      setSectionMode('wallet');
      setWalletTab('rc');
      onShowToast(`${rto.formattedPlate} added to your Garage!`);
    } catch (err: any) {
      onShowToast(err?.message || 'Unable to look up plate number.');
    } finally {
      setAddingPlate(false);
    }
  };

  const handleDeleteVehicle = (v: GarageVehicle) => {
    removeVehicleFromGarageStorage(v.id, v.reg_no);
    setSavedLocalVehicles(loadSavedGarageVehicles());
    setRemovedIds(getRemovedVehicleIds());
    setSelectedVehicleIdx(0);
    onShowToast(`${v.reg_no} removed from My Garage.`);
  };

  const handleDocumentUpload = (docType: GarageDocType, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      onShowToast('File size exceeds 2.5 MB limit for offline device wallet.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const sizeKb = Math.max(1, Math.round(file.size / 1024));
        const sizeLabel = sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
        const item: GarageDocumentItem = {
          id: `${docType}-${Date.now()}`,
          docType,
          fileName: file.name,
          mimeType: file.type || 'application/octet-stream',
          fileSizeLabel: sizeLabel,
          dataUrl: String(reader.result || ''),
          uploadedAt: new Date().toLocaleDateString('en-IN'),
        };
        const updated = saveGarageDocument(activeVehicleKey, item);
        setDocMap(updated);
        onShowToast(`${file.name} saved securely in your offline Glovebox Wallet!`);
      } catch (err: any) {
        onShowToast(err?.message || 'Unable to store document locally.');
      }
    };
    reader.readAsDataURL(file);
  };

  const copyValue = (val: string, msg: string) => {
    navigator.clipboard?.writeText(val).then(
      () => onShowToast(msg),
      () => onShowToast(val)
    );
  };

  const recentPlates = getRecentPlateSearches();

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center sm:p-4 overflow-hidden overscroll-contain"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${
          stage === 'dashboard' ? 'max-w-4xl' : 'max-w-xl'
        } bg-[#F8FAFC] sm:rounded-3xl overflow-hidden shadow-2xl h-[100dvh] sm:h-auto sm:max-h-[94dvh] flex flex-col`}
      >
        {/* Top Navigation Header */}
        <div className="px-4 sm:px-6 h-14 border-b border-slate-200 flex items-center justify-between gap-2 bg-white shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (addVehicleMode) setAddVehicleMode(false);
                else onClose();
              }}
              aria-label="Back"
              className="w-8 h-8 rounded-full hover:bg-slate-100 text-[#0F172A] flex items-center justify-center cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#991B1B] truncate">
                {stage === 'dashboard' && profile
                  ? `${profile.owner} · +91 ${profile.phone}`
                  : '5-Tab Vehicle Wallet'}
              </div>
              <h3 className="text-sm sm:text-base font-extrabold text-[#0F172A] truncate">
                {addVehicleMode ? 'Add Your Vehicle' : 'My Garage'}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {stage === 'dashboard' && !addVehicleMode && (
              <button
                type="button"
                onClick={() => setAddVehicleMode(true)}
                className="h-8 px-3 rounded-full bg-[#0F172A] hover:bg-[#DC2626] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add vehicle</span>
              </button>
            )}
            {stage === 'dashboard' && (
              <button
                type="button"
                onClick={handleLogout}
                title="Logout"
                className="h-8 px-2.5 rounded-full bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-[#DC2626] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close My Garage"
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-[#DC2626] text-slate-600 hover:text-white flex items-center justify-center cursor-pointer transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Scrollable Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {stage === 'phone' && (
            <div className="p-5 sm:p-7 max-w-lg mx-auto space-y-5">
              <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                <div className="pb-2 border-b border-slate-100 flex items-center justify-between gap-2">
                  <AdarshLogo variant="light" size="drawer" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Vehicle Wallet
                  </span>
                </div>
                <div>
                  Unlock your <strong className="text-[#0F172A]">5-Tab Vehicle Wallet</strong>: live
                  Challan alerts, masked Vahan RC details, Insurance &amp; PUCC expiry tracker, RC
                  transfer progress, and offline Document Glovebox.
                </div>
              </div>

              <form onSubmit={(e) => handleSendOtp(e, false)} className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <label className="font-bold text-[#0F172A]">Registered Mobile Number *</label>
                    <span className="font-mono text-slate-500">{phone.length}/10 digits</span>
                  </div>
                  <div className="flex items-center bg-white border border-slate-200 focus-within:border-[#DC2626] rounded-xl overflow-hidden">
                    <span className="px-3.5 h-12 flex items-center font-mono font-bold text-slate-600 bg-slate-50 border-r border-slate-200">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="Enter 10-digit number"
                      className="w-full h-12 px-3.5 bg-transparent font-mono font-bold text-base tracking-wider text-[#0F172A] focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-12 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition"
                >
                  <span>Send Verification OTP</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setPhone('9014540489')}
                  className="w-full h-11 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-mono text-slate-700 cursor-pointer transition"
                >
                  Tap to fill Demo Number: <strong className="text-[#0F172A]">9014540489</strong>
                </button>
              </form>

              <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-slate-200 text-center">
                <div className="p-3 rounded-xl bg-white border border-slate-200">
                  <FileCheck2 className="w-5 h-5 text-[#DC2626] mx-auto mb-1" />
                  <span className="text-xs font-semibold text-[#0F172A]">RC &amp; Wallet</span>
                </div>
                <div className="p-3 rounded-xl bg-white border border-slate-200">
                  <Bell className="w-5 h-5 text-amber-600 mx-auto mb-1" />
                  <span className="text-xs font-semibold text-[#0F172A]">Live Alerts</span>
                </div>
                <div className="p-3 rounded-xl bg-white border border-slate-200">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
                  <span className="text-xs font-semibold text-[#0F172A]">Insurance &amp; PUC</span>
                </div>
              </div>
            </div>
          )}

          {stage === 'otp' && (
            <div className="p-5 sm:p-7 max-w-lg mx-auto space-y-5">
              <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-500 block">Verification code sent to</span>
                    <strong className="text-base font-mono text-[#0F172A]">+91 {phone}</strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStage('phone')}
                    className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-bold text-[#DC2626] cursor-pointer"
                  >
                    Change
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-mono font-bold text-[#DC2626]">
                  <span className="inline-flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Demo Code: {demoOtp}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setOtpDigits(demoOtp.split(''))}
                    className="px-3 py-1 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white font-sans font-bold text-xs cursor-pointer"
                  >
                    Auto-Fill Code
                  </button>
                </div>
              </div>

              <form onSubmit={handleVerifyOtp} className="space-y-5">
                <div className="grid grid-cols-6 gap-2 sm:gap-3">
                  {otpDigits.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => {
                        otpRefs.current[i] = el;
                      }}
                      type="text"
                      maxLength={6}
                      inputMode="numeric"
                      value={digit}
                      onChange={(e) => handleOtpInput(i, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(i, e)}
                      aria-label={`OTP digit ${i + 1}`}
                      className="w-full h-12 sm:h-14 text-center text-lg sm:text-xl font-mono font-black rounded-xl bg-white border border-slate-200 focus:border-[#DC2626] focus:outline-none"
                    />
                  ))}
                </div>

                <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSendOtp(undefined, true)}
                    className="py-2.5 px-4 rounded-xl hover:bg-slate-100 text-xs font-semibold text-slate-600 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Resend OTP</span>
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="h-12 px-6 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition"
                  >
                    <LockOpen className="w-4 h-4" />
                    <span>{loading ? 'Unlocking Garage...' : 'Verify & Open Garage'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {stage === 'dashboard' && profile && (
            <>
              {/* Add Vehicle Screen (CarInfo Empty / Add Plate View) */}
              {addVehicleMode || combinedVehicles.length === 0 ? (
                <div className="p-5 sm:p-7 max-w-lg mx-auto space-y-6">
                  <div className="text-center space-y-2 pt-2">
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-red-50 border border-red-200 text-[#DC2626] flex items-center justify-center">
                      <Warehouse className="w-8 h-8" />
                    </div>
                    <h4 className="text-lg font-extrabold text-[#0F172A]">
                      {combinedVehicles.length === 0
                        ? 'Your garage is empty'
                        : 'Add another bike or vehicle'}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-500">
                      Add your vehicle by registration number for Insurance, Challan, PUCC alerts,
                      and offline Document Wallet.
                    </p>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleAddVehicleByPlate(addPlateInput);
                    }}
                    className="flex items-stretch border-2 border-slate-200 focus-within:border-[#DC2626] rounded-xl overflow-hidden bg-white shadow-2xs"
                  >
                    <div className="px-3 bg-[#0F172A] text-white flex items-center justify-center text-[10px] font-extrabold tracking-widest">
                      IND
                    </div>
                    <input
                      type="text"
                      value={addPlateInput}
                      onChange={(e) => setAddPlateInput(e.target.value.toUpperCase())}
                      placeholder="(e.g. TS09EG7744)"
                      className="flex-1 px-3 h-12 text-sm font-extrabold uppercase tracking-wider text-[#0F172A] placeholder:text-slate-400 placeholder:normal-case placeholder:tracking-normal focus:outline-none min-w-0"
                    />
                    <button
                      type="submit"
                      disabled={addingPlate}
                      className="px-4 bg-[#DC2626] hover:bg-[#B91C1C] text-white flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer shrink-0"
                    >
                      {addingPlate ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <Search className="w-4 h-4" />
                          <span>Add</span>
                        </>
                      )}
                    </button>
                  </form>

                  <div className="space-y-2.5">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      Add from recent searches
                    </div>
                    <div className="space-y-2">
                      {Array.from(new Set(['TS09EG7744', 'TS13EH4248', ...recentPlates]))
                        .slice(0, 4)
                        .map((plate) => {
                          const snap = getRtoSnapshotSync(plate);
                          return (
                            <div
                              key={plate}
                              className="bg-white border border-slate-200 rounded-2xl p-3 flex items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <img
                                  src={snap.imageUrl || DEFAULT_BIKE_FALLBACK_IMG}
                                  alt={snap.model}
                                  className="w-12 h-9 rounded-lg object-cover border border-slate-200 shrink-0"
                                />
                                <div className="min-w-0">
                                  <div className="text-xs font-extrabold text-[#0F172A] truncate">
                                    {snap.make} {snap.model}
                                  </div>
                                  <div className="text-[11px] font-mono text-slate-500">
                                    {snap.regNo}
                                  </div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleAddVehicleByPlate(plate)}
                                className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-[#DC2626] text-[#DC2626] hover:text-white border border-red-200 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer shrink-0 transition"
                              >
                                <span>Add</span>
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          );
                        })}
                    </div>
                  </div>

                  {combinedVehicles.length === 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onBrowseCollection();
                      }}
                      className="w-full h-11 rounded-xl bg-[#0F172A] text-white text-xs font-extrabold cursor-pointer"
                    >
                      Browse Adarsh Superbike Collection
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {/* Dark Garage Vehicle Hero + Multi-Vehicle Switcher */}
                  {activeVehicle && activeRto && (
                    <div className="bg-gradient-to-b from-[#0F172A] to-[#1E293B] text-white">
                      {/* Multi-vehicle pills if > 1 */}
                      {combinedVehicles.length > 1 && (
                        <div className="px-4 pt-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
                          {combinedVehicles.map((v, idx) => (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() => {
                                setSelectedVehicleIdx(idx);
                                setSectionMode('wallet');
                              }}
                              className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap cursor-pointer transition shrink-0 ${
                                idx === selectedVehicleIdx
                                  ? 'bg-[#DC2626] text-white shadow-xs'
                                  : 'bg-white/10 hover:bg-white/20 text-slate-200'
                              }`}
                            >
                              {v.reg_no} · {v.name.split('(')[0].trim()}
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Active Vehicle Stage Banner */}
                      <div className="px-4 pt-4 pb-3 text-center space-y-2.5">
                        <div className="text-[11px] sm:text-xs font-extrabold tracking-widest uppercase text-slate-200 flex items-center justify-center gap-2">
                          <span className="h-px w-8 bg-slate-500" />
                          <span>+ {activeVehicle.name} +</span>
                          <span className="h-px w-8 bg-slate-500" />
                        </div>

                        <div className="w-36 h-24 mx-auto rounded-2xl bg-white p-1.5 shadow-lg overflow-hidden">
                          <img
                            src={activeVehicle.image_url || activeRto.imageUrl || DEFAULT_BIKE_FALLBACK_IMG}
                            alt={activeVehicle.name}
                            onError={(e) => {
                              const el = e.currentTarget as HTMLImageElement;
                              el.onerror = null;
                              el.src = DEFAULT_BIKE_FALLBACK_IMG;
                            }}
                            className="w-full h-full object-cover rounded-xl"
                          />
                        </div>

                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-mono font-bold">
                          <span>IND · {activeVehicle.reg_no}</span>
                          <span className="text-emerald-400">· {activeRto.ownership}</span>
                        </div>
                      </div>

                      {/* 5 Circular Icon Tabs (Alerts, RC Details, Insurance, PUCC, Documents) */}
                      <div className="grid grid-cols-5 border-t border-white/10 pt-2">
                        {WALLET_TABS.map((tabItem) => {
                          const Icon = tabItem.icon;
                          const isActive = sectionMode === 'wallet' && walletTab === tabItem.id;
                          return (
                            <button
                              key={tabItem.id}
                              type="button"
                              onClick={() => {
                                setSectionMode('wallet');
                                setWalletTab(tabItem.id);
                              }}
                              className={`pb-2.5 pt-1 flex flex-col items-center gap-1 cursor-pointer transition border-b-2 ${
                                isActive
                                  ? 'border-[#DC2626] text-white'
                                  : 'border-transparent text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              <div
                                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition ${
                                  isActive
                                    ? 'bg-white text-[#DC2626] shadow-md'
                                    : 'bg-white/10 text-slate-200'
                                }`}
                              >
                                <Icon className="w-4 h-4" />
                              </div>
                              <span className="text-[10px] sm:text-[11px] font-bold tracking-tight">
                                {tabItem.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Showroom Extras Bar (Service History / Gear Orders) */}
                  <div className="px-4 py-2 bg-white border-b border-slate-200 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSectionMode('wallet')}
                        className={`px-3 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer whitespace-nowrap ${
                          sectionMode === 'wallet'
                            ? 'bg-[#DC2626] text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        Vehicle Wallet
                      </button>
                      <button
                        type="button"
                        onClick={() => setSectionMode('services')}
                        className={`px-3 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer whitespace-nowrap ${
                          sectionMode === 'services'
                            ? 'bg-[#DC2626] text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        Service Logs ({profile.services.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setSectionMode('orders')}
                        className={`px-3 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer whitespace-nowrap ${
                          sectionMode === 'orders'
                            ? 'bg-[#DC2626] text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        Gear Orders ({profile.accessory_orders.length})
                      </button>
                    </div>
                    {activeRto && (
                      <button
                        type="button"
                        onClick={() => setReportData(activeRto)}
                        className="text-[11px] font-extrabold text-[#DC2626] hover:underline whitespace-nowrap cursor-pointer shrink-0"
                      >
                        PDF Report &rarr;
                      </button>
                    )}
                  </div>

                  {/* Active Panel Body */}
                  <div className="p-4 sm:p-6 space-y-4">
                    {sectionMode === 'wallet' && activeVehicle && activeRto && (
                      <>
                        {/* TAB 1: ALERTS */}
                        {walletTab === 'alerts' && (
                          <div className="space-y-3">
                            <h4 className="text-sm sm:text-base font-extrabold text-[#0F172A]">
                              Alerts
                            </h4>

                            <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100 shadow-2xs">
                              {/* Challan Alert */}
                              <div className="p-4 flex items-center justify-between gap-3">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm font-extrabold text-[#0F172A]">
                                      Challan
                                    </span>
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                        activeRto.pendingChallans.length === 0
                                          ? 'bg-emerald-50 text-emerald-700'
                                          : 'bg-red-50 text-[#DC2626]'
                                      }`}
                                    >
                                      {activeRto.pendingChallans.length === 0
                                        ? 'Clear'
                                        : `${activeRto.pendingChallans.length} Pending`}
                                    </span>
                                  </div>
                                  <div className="text-xs text-slate-500 mt-0.5">
                                    {activeRto.pendingChallans.length === 0
                                      ? 'No pending traffic fines found'
                                      : `${formatINR(
                                          activeRto.pendingChallans.reduce((s, c) => s + c.amount, 0)
                                        )} total due`}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    openWhatsApp(
                                      `Hello Adarsh Motors RTO Desk, please verify traffic challan clearance for ${activeVehicle.reg_no} (${activeVehicle.name}).`,
                                      sitePhones,
                                      'general' as any
                                    )
                                  }
                                  className="text-xs font-extrabold text-[#0F172A] hover:text-[#DC2626] inline-flex items-center gap-1 cursor-pointer shrink-0"
                                >
                                  <span>Ask RTO Desk</span>
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              {/* Insurance Alert */}
                              <div className="p-4 flex items-center justify-between gap-3">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm font-extrabold text-[#0F172A]">
                                      Insurance
                                    </span>
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                        activeRto.insuranceStatus === 'Active'
                                          ? 'bg-emerald-500 text-white'
                                          : 'bg-[#DC2626] text-white'
                                      }`}
                                    >
                                      {activeRto.insuranceStatus}
                                    </span>
                                  </div>
                                  <div className="text-xs text-slate-500 mt-0.5">
                                    {getInsuranceCountdownLabel(activeRto.insuranceExpiry)}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setWalletTab('insurance')}
                                  className="text-xs font-extrabold text-[#0F172A] hover:text-[#DC2626] inline-flex items-center gap-1 cursor-pointer shrink-0"
                                >
                                  <span>View</span>
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              {/* PUCC Alert */}
                              <div className="p-4 flex items-center justify-between gap-3">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm font-extrabold text-[#0F172A]">
                                      PUCC
                                    </span>
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                        docMap.puc || activeRto.pucStatus === 'Active'
                                          ? 'bg-emerald-50 text-emerald-700'
                                          : 'bg-amber-50 text-amber-700'
                                      }`}
                                    >
                                      {docMap.puc ? 'Uploaded' : activeRto.pucStatus}
                                    </span>
                                  </div>
                                  <div className="text-xs text-slate-500 mt-0.5">
                                    {docMap.puc
                                      ? `Saved: ${docMap.puc.fileName}`
                                      : activeRto.pucStatus === 'Active'
                                      ? `Valid till ${activeRto.pucValidTill}`
                                      : 'Document not found'}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setWalletTab('documents')}
                                  className="text-xs font-extrabold text-[#DC2626] inline-flex items-center gap-1 cursor-pointer shrink-0"
                                >
                                  <span>{docMap.puc ? 'View PUCC' : 'Upload PUCC'}</span>
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Showroom RC Transfer Tracker (Preserved from Adarsh Garage) */}
                            {activeVehicle.transfer && (
                              <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#0F172A]">
                                    Adarsh Showroom RC Transfer Tracker
                                  </span>
                                  <span className="text-xs font-mono font-bold text-[#DC2626]">
                                    {activeVehicle.transfer.status} · {activeVehicle.transfer.step_idx}/4
                                  </span>
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                  {activeVehicle.transfer.steps.map((st, sIdx) => (
                                    <div
                                      key={sIdx}
                                      className={`p-2.5 rounded-xl border text-xs ${
                                        st.done
                                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                          : 'bg-[#F8FAFC] border-slate-200 text-slate-600'
                                      }`}
                                    >
                                      <div className="flex items-center gap-1 font-bold mb-0.5">
                                        <CheckCircle2
                                          className={`w-3.5 h-3.5 shrink-0 ${
                                            st.done ? 'text-emerald-600' : 'text-slate-400'
                                          }`}
                                        />
                                        <span>Step {sIdx + 1}</span>
                                      </div>
                                      <div className="font-semibold text-[11px] leading-snug">
                                        {st.title}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Verify Ownership Prompt */}
                            <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-red-50 text-[#DC2626] flex items-center justify-center shrink-0">
                                  <BadgeCheck className="w-5 h-5" />
                                </div>
                                <div>
                                  <div className="text-xs sm:text-sm font-extrabold text-[#0F172A]">
                                    Verify vehicle ownership
                                  </div>
                                  <div className="text-[11px] text-slate-500">
                                    Upload RC &amp; Driving Licence in Documents to unlock Verified badge
                                  </div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => setWalletTab('documents')}
                                className="p-2 rounded-lg hover:bg-slate-100 text-[#0F172A] cursor-pointer"
                                aria-label="Go to Documents"
                              >
                                <ChevronRight className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        )}

                        {/* TAB 2: RC DETAILS (4 Collapsible Accordions) */}
                        {walletTab === 'rc' && (
                          <div className="space-y-3">
                            {/* Accordion 1: Ownership details */}
                            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenAccordion(openAccordion === 'ownership' ? null : 'ownership')
                                }
                                className="w-full px-4 py-3.5 flex items-center justify-between text-sm font-extrabold text-[#0F172A] cursor-pointer"
                              >
                                <span>Ownership details</span>
                                <ChevronDown
                                  className={`w-4 h-4 transition ${
                                    openAccordion === 'ownership' ? 'rotate-180 text-[#DC2626]' : ''
                                  }`}
                                />
                              </button>
                              {openAccordion === 'ownership' && (
                                <div className="px-4 pb-4 divide-y divide-slate-100 text-xs border-t border-slate-100">
                                  <div className="py-2.5">
                                    <div className="text-slate-500">Owner&apos;s name</div>
                                    <div className="font-mono font-extrabold text-sm text-[#0F172A] mt-0.5">
                                      {activeRto.maskedOwner}
                                    </div>
                                  </div>
                                  <div className="py-2.5">
                                    <div className="text-slate-500">Ownership</div>
                                    <div className="font-extrabold text-sm text-[#0F172A] mt-0.5">
                                      {activeRto.ownership}
                                    </div>
                                  </div>
                                  <div className="py-2.5">
                                    <div className="text-slate-500">RC number</div>
                                    <div className="font-mono font-extrabold text-sm text-[#0F172A] mt-0.5">
                                      {activeRto.regNo}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Accordion 2: Vehicle details */}
                            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenAccordion(openAccordion === 'vehicle' ? null : 'vehicle')
                                }
                                className="w-full px-4 py-3.5 flex items-center justify-between text-sm font-extrabold text-[#0F172A] cursor-pointer"
                              >
                                <span>Vehicle details</span>
                                <ChevronDown
                                  className={`w-4 h-4 transition ${
                                    openAccordion === 'vehicle' ? 'rotate-180 text-[#DC2626]' : ''
                                  }`}
                                />
                              </button>
                              {openAccordion === 'vehicle' && (
                                <div className="px-4 pb-4 divide-y divide-slate-100 text-xs border-t border-slate-100">
                                  <div className="py-2.5">
                                    <div className="text-slate-500">Make &amp; Model</div>
                                    <div className="font-extrabold text-sm text-[#0F172A] mt-0.5">
                                      {activeRto.make} {activeRto.model}
                                    </div>
                                  </div>
                                  <div className="py-2.5">
                                    <div className="text-slate-500">Vehicle class</div>
                                    <div className="font-bold text-[#0F172A] mt-0.5">
                                      {activeRto.vehicleClass}
                                    </div>
                                  </div>
                                  <div className="py-2.5">
                                    <div className="text-slate-500">Color</div>
                                    <div className="font-bold text-[#0F172A] mt-0.5">
                                      {activeRto.color}
                                    </div>
                                  </div>
                                  <div className="py-2.5">
                                    <div className="text-slate-500">Registered RTO</div>
                                    <div className="font-bold text-[#0F172A] mt-0.5">
                                      {activeRto.rtoOffice}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Accordion 3: Under the hood */}
                            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenAccordion(openAccordion === 'hood' ? null : 'hood')
                                }
                                className="w-full px-4 py-3.5 flex items-center justify-between text-sm font-extrabold text-[#0F172A] cursor-pointer"
                              >
                                <span>Under the hood</span>
                                <ChevronDown
                                  className={`w-4 h-4 transition ${
                                    openAccordion === 'hood' ? 'rotate-180 text-[#DC2626]' : ''
                                  }`}
                                />
                              </button>
                              {openAccordion === 'hood' && (
                                <div className="px-4 pb-4 divide-y divide-slate-100 text-xs border-t border-slate-100">
                                  <div className="py-2.5 flex items-center justify-between">
                                    <div>
                                      <div className="text-slate-500">Chassis / VIN</div>
                                      <div className="font-mono font-bold text-[#0F172A] mt-0.5">
                                        {activeVehicle.vin || activeRto.chassisMasked}
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        copyValue(
                                          activeVehicle.vin || activeRto.chassisMasked,
                                          'Chassis / VIN copied'
                                        )
                                      }
                                      className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer"
                                    >
                                      <Copy className="w-3.5 h-3.5 text-[#DC2626]" />
                                    </button>
                                  </div>
                                  <div className="py-2.5">
                                    <div className="text-slate-500">Engine No.</div>
                                    <div className="font-mono font-bold text-[#0F172A] mt-0.5">
                                      {activeRto.engineMasked}
                                    </div>
                                  </div>
                                  <div className="py-2.5 grid grid-cols-2 gap-3">
                                    <div>
                                      <div className="text-slate-500">Cubic Capacity</div>
                                      <div className="font-bold text-[#0F172A] mt-0.5">
                                        {activeRto.cc}
                                      </div>
                                    </div>
                                    <div>
                                      <div className="text-slate-500">Fuel &amp; Norm</div>
                                      <div className="font-bold text-[#0F172A] mt-0.5">
                                        {activeRto.fuel} · {activeRto.emissionNorm}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Accordion 4: Important dates */}
                            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenAccordion(openAccordion === 'dates' ? null : 'dates')
                                }
                                className="w-full px-4 py-3.5 flex items-center justify-between text-sm font-extrabold text-[#0F172A] cursor-pointer"
                              >
                                <span>Important dates</span>
                                <ChevronDown
                                  className={`w-4 h-4 transition ${
                                    openAccordion === 'dates' ? 'rotate-180 text-[#DC2626]' : ''
                                  }`}
                                />
                              </button>
                              {openAccordion === 'dates' && (
                                <div className="px-4 pb-4 divide-y divide-slate-100 text-xs border-t border-slate-100">
                                  <div className="py-2.5">
                                    <div className="text-slate-500">Registration Date</div>
                                    <div className="font-bold text-[#0F172A] mt-0.5">
                                      {activeRto.regDate}
                                    </div>
                                  </div>
                                  <div className="py-2.5">
                                    <div className="text-slate-500">Fitness / RC Valid Upto</div>
                                    <div className="font-bold text-[#0F172A] mt-0.5">
                                      {activeRto.fitnessValidUpto}
                                    </div>
                                  </div>
                                  <div className="py-2.5">
                                    <div className="text-slate-500">Tax Valid Upto</div>
                                    <div className="font-bold text-[#0F172A] mt-0.5">
                                      {activeRto.taxValidUpto}
                                    </div>
                                  </div>
                                  <div className="py-2.5">
                                    <div className="text-slate-500">Financer / Hypothecation</div>
                                    <div className="font-bold text-[#0F172A] mt-0.5">
                                      {activeRto.financer}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Remove Vehicle Row */}
                            <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-3">
                              <div>
                                <div className="text-xs sm:text-sm font-extrabold text-[#0F172A]">
                                  Remove this vehicle
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  It will no longer show in your garage
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleDeleteVehicle(activeVehicle)}
                                className="px-3.5 py-1.5 rounded-xl bg-red-50 hover:bg-[#DC2626] text-[#DC2626] hover:text-white border border-red-200 text-xs font-extrabold cursor-pointer transition"
                              >
                                Delete
                              </button>
                            </div>

                            <div className="flex flex-wrap gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onBookServiceForBike(activeVehicle.name);
                                }}
                                className="flex-1 h-11 rounded-xl bg-[#0F172A] hover:bg-[#DC2626] text-white text-xs font-extrabold cursor-pointer transition"
                              >
                                Book Dyno &amp; Service
                              </button>
                              <button
                                type="button"
                                onClick={() => setReportData(activeRto)}
                                className="flex-1 h-11 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-extrabold cursor-pointer transition"
                              >
                                Download Verified Report (PDF)
                              </button>
                            </div>
                          </div>
                        )}

                        {/* TAB 3: INSURANCE */}
                        {walletTab === 'insurance' && (
                          <div className="space-y-4">
                            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 text-xs">
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-extrabold text-[#0F172A]">
                                  Policy details
                                </span>
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                                    activeRto.insuranceStatus === 'Active'
                                      ? 'bg-emerald-500 text-white'
                                      : 'bg-[#DC2626] text-white'
                                  }`}
                                >
                                  {activeRto.insuranceStatus}
                                </span>
                              </div>
                              <div className="divide-y divide-slate-100">
                                <div className="py-2 flex justify-between gap-2">
                                  <span className="text-slate-500">Issuer</span>
                                  <span className="font-bold text-[#0F172A] text-right">
                                    {activeRto.insuranceCompany}
                                  </span>
                                </div>
                                <div className="py-2 flex justify-between gap-2">
                                  <span className="text-slate-500">Policy Type</span>
                                  <span className="font-bold text-[#0F172A]">
                                    {activeRto.insuranceType}
                                  </span>
                                </div>
                                <div className="py-2 flex justify-between gap-2">
                                  <span className="text-slate-500">Policy Expiry Date</span>
                                  <span className="font-extrabold text-[#0F172A]">
                                    {activeRto.insuranceExpiry}
                                  </span>
                                </div>
                                <div className="py-2 flex justify-between gap-2">
                                  <span className="text-slate-500">Policy Number</span>
                                  <span className="font-mono font-bold text-[#0F172A]">
                                    {activeRto.insurancePolicyNo}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Comprehensive vs Third-Party Table */}
                            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                                <span className="text-sm font-extrabold text-[#0F172A]">
                                  Types of insurance plans
                                </span>
                                <span className="px-2 py-0.5 rounded-full bg-red-50 text-[#DC2626] text-[10px] font-extrabold">
                                  Comprehensive Recommended
                                </span>
                              </div>
                              <table className="w-full text-xs">
                                <thead>
                                  <tr className="bg-[#F8FAFC] border-b border-slate-200 text-left">
                                    <th className="py-2.5 px-3.5 font-bold text-slate-600">
                                      Coverage
                                    </th>
                                    <th className="py-2.5 px-3 font-extrabold text-[#0F172A] text-center">
                                      Comprehensive
                                    </th>
                                    <th className="py-2.5 px-3 font-bold text-slate-600 text-center">
                                      Third party
                                    </th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {[
                                    { label: 'Damage to your bike', comp: true, tp: false },
                                    { label: 'Loss of bike / theft cover', comp: true, tp: false },
                                    { label: 'Third party property damage', comp: true, tp: true },
                                    { label: 'No claim discount protection', comp: true, tp: false },
                                  ].map((row) => (
                                    <tr key={row.label}>
                                      <td className="py-2.5 px-3.5 font-medium text-[#0F172A]">
                                        {row.label}
                                      </td>
                                      <td className="py-2.5 px-3 text-center">
                                        {row.comp ? (
                                          <Check className="w-4 h-4 text-emerald-600 mx-auto" />
                                        ) : (
                                          <X className="w-4 h-4 text-[#DC2626] mx-auto" />
                                        )}
                                      </td>
                                      <td className="py-2.5 px-3 text-center">
                                        {row.tp ? (
                                          <Check className="w-4 h-4 text-emerald-600 mx-auto" />
                                        ) : (
                                          <X className="w-4 h-4 text-[#DC2626] mx-auto" />
                                        )}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                openWhatsApp(
                                  `Hello Adarsh Motors Insurance Desk, please share best Comprehensive / Zero-Dep insurance renewal quotes for ${activeVehicle.name} (${activeVehicle.reg_no}).`,
                                  sitePhones,
                                  'finance'
                                )
                              }
                              className="w-full h-12 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition"
                            >
                              <MessageCircle className="w-4 h-4" />
                              <span>Renew via Adarsh Desk on WhatsApp</span>
                            </button>
                          </div>
                        )}

                        {/* TAB 4: PUCC */}
                        {walletTab === 'pucc' && (
                          <div className="space-y-4">
                            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2 text-xs">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-sm font-extrabold text-[#0F172A]">
                                  Pollution check
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                    activeRto.pucStatus === 'Active'
                                      ? 'bg-emerald-50 text-emerald-700'
                                      : 'bg-amber-50 text-amber-700'
                                  }`}
                                >
                                  {docMap.puc ? 'Uploaded' : activeRto.pucStatus}
                                </span>
                              </div>
                              <div className="divide-y divide-slate-100">
                                <div className="py-2 flex justify-between">
                                  <span className="text-slate-500">Certificate number</span>
                                  <span className="font-mono font-bold text-[#0F172A]">
                                    {activeRto.pucCertNo}
                                  </span>
                                </div>
                                <div className="py-2 flex justify-between">
                                  <span className="text-slate-500">Emission norm</span>
                                  <span className="font-extrabold text-[#0F172A]">
                                    {activeRto.emissionNorm}
                                  </span>
                                </div>
                                <div className="py-2 flex justify-between">
                                  <span className="text-slate-500">Status</span>
                                  <span className="font-bold text-[#0F172A]">
                                    {docMap.puc ? 'Document uploaded in wallet' : activeRto.pucStatus}
                                  </span>
                                </div>
                                <div className="py-2 flex justify-between">
                                  <span className="text-slate-500">Valid till</span>
                                  <span className="font-mono font-bold text-[#0F172A]">
                                    {activeRto.pucValidTill}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="space-y-2.5">
                              <div className="text-sm font-extrabold text-[#0F172A]">
                                Why pollution check matters
                              </div>
                              {[
                                {
                                  title: 'Avoid fines and penalties',
                                  desc: 'Keep your bike legally compliant under the Motor Vehicles Act.',
                                  icon: Gavel,
                                },
                                {
                                  title: 'Improves fuel efficiency',
                                  desc: 'A well-tuned engine burns cleaner and maximizes mileage.',
                                  icon: Fuel,
                                },
                                {
                                  title: 'Reduces harmful emissions',
                                  desc: 'Verify exhaust catalytic & CO/HC health regularly.',
                                  icon: Leaf,
                                },
                              ].map((item) => {
                                const Icon = item.icon;
                                return (
                                  <div
                                    key={item.title}
                                    className="bg-white border border-slate-200 rounded-2xl p-3.5 flex items-center gap-3"
                                  >
                                    <div className="w-10 h-10 rounded-xl bg-red-50 text-[#DC2626] flex items-center justify-center shrink-0">
                                      <Icon className="w-5 h-5" />
                                    </div>
                                    <div>
                                      <div className="text-xs sm:text-sm font-extrabold text-[#0F172A]">
                                        {item.title}
                                      </div>
                                      <div className="text-[11px] text-slate-500">{item.desc}</div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            <button
                              type="button"
                              onClick={() => setWalletTab('documents')}
                              className="w-full h-11 rounded-xl bg-[#0F172A] hover:bg-[#DC2626] text-white text-xs font-extrabold cursor-pointer transition"
                            >
                              Upload PUC Certificate in Documents &rarr;
                            </button>
                          </div>
                        )}

                        {/* TAB 5: DOCUMENTS (OFFLINE GLOVEBOX WALLET) */}
                        {walletTab === 'documents' && (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="text-sm sm:text-base font-extrabold text-[#0F172A]">
                                  Upload documents
                                </h4>
                                <p className="text-[11px] text-slate-500">
                                  Stored securely offline on your device for instant RTO / police
                                  checks (PDF or Photo).
                                </p>
                              </div>
                            </div>

                            <div className="space-y-3">
                              {DOCUMENT_SLOTS.map((slot) => {
                                const savedDoc = docMap[slot.key];
                                return (
                                  <div
                                    key={slot.key}
                                    className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-3"
                                  >
                                    <div className="space-y-1 min-w-0 flex-1">
                                      <div className="flex items-center gap-2">
                                        <span className="text-sm font-extrabold text-[#0F172A]">
                                          {slot.title}
                                        </span>
                                        {savedDoc && (
                                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-extrabold">
                                            Saved
                                          </span>
                                        )}
                                      </div>
                                      {savedDoc ? (
                                        <>
                                          <div className="text-xs font-mono text-slate-700 truncate">
                                            {savedDoc.fileName} ({savedDoc.fileSizeLabel})
                                          </div>
                                          <div className="flex flex-wrap items-center gap-2 pt-1">
                                            <button
                                              type="button"
                                              onClick={() => setPreviewDoc(savedDoc)}
                                              className="px-2.5 py-1 rounded-lg bg-[#0F172A] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                                            >
                                              <Eye className="w-3 h-3" />
                                              <span>Preview</span>
                                            </button>
                                            <a
                                              href={savedDoc.dataUrl}
                                              download={savedDoc.fileName}
                                              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0F172A] text-[11px] font-bold inline-flex items-center gap-1"
                                            >
                                              <Download className="w-3 h-3" />
                                              <span>Download</span>
                                            </a>
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setDocMap(
                                                  removeGarageDocument(activeVehicleKey, slot.key)
                                                );
                                                onShowToast(`${slot.title} removed.`);
                                              }}
                                              className="p-1.5 rounded-lg bg-red-50 text-[#DC2626] cursor-pointer"
                                              aria-label={`Delete ${slot.title}`}
                                            >
                                              <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                          </div>
                                        </>
                                      ) : (
                                        <>
                                          <p className="text-xs text-slate-500">{slot.desc}</p>
                                          <button
                                            type="button"
                                            onClick={() => docFileRefs.current[slot.key]?.click()}
                                            className="text-xs font-extrabold text-[#DC2626] hover:underline cursor-pointer"
                                          >
                                            Upload
                                          </button>
                                        </>
                                      )}
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() => docFileRefs.current[slot.key]?.click()}
                                      className="w-20 h-20 rounded-xl border-2 border-dashed border-red-200 bg-red-50/50 hover:bg-red-50 text-[#DC2626] flex flex-col items-center justify-center gap-1 shrink-0 cursor-pointer transition"
                                    >
                                      <Upload className="w-4 h-4" />
                                      <span className="text-[11px] font-bold">
                                        {savedDoc ? 'Replace' : 'Upload'}
                                      </span>
                                    </button>

                                    <input
                                      ref={(el) => {
                                        docFileRefs.current[slot.key] = el;
                                      }}
                                      type="file"
                                      accept="image/*,application/pdf"
                                      onChange={(e) => handleDocumentUpload(slot.key, e)}
                                      className="hidden"
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    {/* Showroom Service Logs */}
                    {sectionMode === 'services' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {profile.services.length === 0 ? (
                          <div className="md:col-span-2 text-center py-8 bg-white rounded-2xl border border-slate-200 text-sm text-slate-600">
                            No showroom service logs recorded yet.
                          </div>
                        ) : (
                          profile.services.map((s) => (
                            <div
                              key={s.id}
                              className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 text-xs"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <span className="font-mono font-bold text-emerald-700 uppercase">
                                    {s.status}
                                  </span>
                                  <h5 className="text-sm font-extrabold text-[#0F172A] mt-0.5">
                                    {s.type}
                                  </h5>
                                  <div className="text-[#DC2626] font-semibold">{s.vehicle}</div>
                                </div>
                                <span className="font-mono font-bold text-sm text-[#0F172A] tabular-nums">
                                  {s.cost}
                                </span>
                              </div>
                              <div className="grid grid-cols-2 gap-2 bg-[#F8FAFC] p-2.5 rounded-xl border border-slate-200">
                                <div>
                                  <span className="text-slate-500 block">Service Date</span>
                                  <strong className="text-[#0F172A]">{s.date}</strong>
                                </div>
                                <div>
                                  <span className="text-slate-500 block">Odometer</span>
                                  <strong className="font-mono text-[#0F172A]">{s.odometer}</strong>
                                </div>
                              </div>
                              <p className="text-slate-600">
                                <strong className="text-[#0F172A]">Tech:</strong> {s.technician} ·{' '}
                                {s.items}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    )}

                    {/* Showroom Accessory Orders */}
                    {sectionMode === 'orders' && (
                      <div className="space-y-3">
                        {profile.accessory_orders.length === 0 ? (
                          <div className="text-center py-8 bg-white rounded-2xl border border-slate-200 space-y-3">
                            <ShoppingBag className="w-8 h-8 text-[#DC2626] mx-auto" />
                            <div className="text-sm font-bold text-[#0F172A]">
                              No Accessories or Riding Gear Orders Yet
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onBrowseAccessories();
                              }}
                              className="px-4 py-2 rounded-xl bg-[#DC2626] text-white text-xs font-bold cursor-pointer"
                            >
                              Browse Accessories &amp; Gear
                            </button>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {profile.accessory_orders.map((o) => (
                              <div
                                key={o.id}
                                className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5 text-xs"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-mono font-bold text-emerald-700">
                                    {o.status}
                                  </span>
                                  <span className="font-mono font-extrabold text-sm text-[#0F172A]">
                                    {o.amount}
                                  </span>
                                </div>
                                <h5 className="text-sm font-extrabold text-[#DC2626]">{o.item}</h5>
                                <div className="flex items-center justify-between bg-[#F8FAFC] p-2.5 rounded-xl border border-slate-200">
                                  <span>Receipt: {o.receipt}</span>
                                  <button
                                    type="button"
                                    onClick={() => copyValue(o.receipt, 'Receipt copied')}
                                    className="text-[#DC2626] font-bold cursor-pointer"
                                  >
                                    Copy
                                  </button>
                                </div>
                                <div className="text-emerald-800 font-medium">{o.warranty}</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* Inline Document Preview Overlay (Images & PDF, zero window.open) */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-[70] bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
          onClick={() => setPreviewDoc(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl bg-white rounded-2xl overflow-hidden shadow-2xl max-h-[90dvh] flex flex-col"
          >
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-[#DC2626] shrink-0" />
                <span className="text-xs sm:text-sm font-extrabold text-[#0F172A] truncate">
                  {previewDoc.fileName}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={previewDoc.dataUrl}
                  download={previewDoc.fileName}
                  className="px-3 py-1.5 rounded-lg bg-[#DC2626] text-white text-xs font-bold inline-flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="w-8 h-8 rounded-lg bg-slate-100 text-[#0F172A] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-4 bg-slate-100 flex items-center justify-center min-h-[300px]">
              {previewDoc.mimeType.includes('pdf') ? (
                <iframe
                  src={previewDoc.dataUrl}
                  title={previewDoc.fileName}
                  className="w-full h-[65dvh] rounded-lg bg-white border border-slate-200"
                />
              ) : (
                <img
                  src={previewDoc.dataUrl}
                  alt={previewDoc.fileName}
                  className="max-w-full max-h-[70dvh] object-contain rounded-lg shadow-sm"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Printable Report Modal triggered from Garage */}
      <VehicleReportModal data={reportData} onClose={() => setReportData(null)} />
    </div>
  );
};
