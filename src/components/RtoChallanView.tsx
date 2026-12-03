import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  Building2,
  Calendar,
  CarFront,
  CheckCircle2,
  Clock,
  Download,
  FileCheck2,
  FileSearch,
  FileWarning,
  Fuel,
  Landmark,
  Loader2,
  MessageCircle,
  Plus,
  Receipt,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
  Warehouse,
} from 'lucide-react';
import type { SitePhones, VehicleRTOData } from '../types';
import { formatINR, openWhatsApp } from '../lib/helpers';
import {
  fetchVehicleRTOData,
  getRecentPlateSearches,
  normalizePlateNumber,
} from '../lib/rtoService';
import { VehicleReportModal } from './VehicleReportModal';

interface RtoChallanViewProps {
  sitePhones: SitePhones;
  initialPlate?: string;
  initialFocus?: 'rc' | 'challan' | 'insurance' | 'report';
  onSaveToGarage: (rto: VehicleRTOData) => void;
  onShowToast: (msg: string) => void;
}

const QUICK_SERVICES = [
  {
    id: 'rc' as const,
    label: 'RC Search',
    sub: 'Owner & Vahan specs',
    icon: FileSearch,
    accent: 'bg-red-50 text-[#DC2626] border-red-200',
  },
  {
    id: 'challan' as const,
    label: 'Pay / Check Challan',
    sub: 'Pending & paid fines',
    icon: Receipt,
    accent: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  {
    id: 'insurance' as const,
    label: 'Insurance & PUC',
    sub: 'Expiry & emission status',
    icon: ShieldCheck,
    accent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    id: 'report' as const,
    label: 'Vehicle Report',
    sub: 'Adarsh Verified PDF',
    icon: FileCheck2,
    accent: 'bg-sky-50 text-sky-700 border-sky-200',
  },
];

export const RtoChallanView: React.FC<RtoChallanViewProps> = ({
  sitePhones,
  initialPlate,
  initialFocus,
  onSaveToGarage,
  onShowToast,
}) => {
  const [plateInput, setPlateInput] = useState(initialPlate || '');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [rtoData, setRtoData] = useState<VehicleRTOData | null>(null);
  const [challanTab, setChallanTab] = useState<'pending' | 'paid'>('pending');
  const [recentPlates, setRecentPlates] = useState<string[]>(() => getRecentPlateSearches());
  const [reportModalOpen, setReportModalOpen] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const challanSectionRef = useRef<HTMLDivElement>(null);
  const insuranceCardRef = useRef<HTMLDivElement>(null);

  const runLookup = async (rawPlate: string, focusAfter?: 'rc' | 'challan' | 'insurance' | 'report') => {
    const clean = normalizePlateNumber(rawPlate);
    if (!clean) {
      inputRef.current?.focus();
      return;
    }
    setPlateInput(clean);
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetchVehicleRTOData(clean);
      setRtoData(res);
      setRecentPlates(getRecentPlateSearches());
      setChallanTab('pending');
      if (focusAfter === 'report') {
        setReportModalOpen(true);
      } else if (focusAfter === 'challan') {
        setTimeout(() => challanSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
      } else if (focusAfter === 'insurance') {
        setTimeout(() => insuranceCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120);
      } else {
        setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to fetch vehicle details. Please check plate number.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialPlate && normalizePlateNumber(initialPlate)) {
      runLookup(initialPlate, initialFocus);
    }
  }, [initialPlate, initialFocus]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runLookup(plateInput);
  };

  const handleQuickServiceClick = (id: 'rc' | 'challan' | 'insurance' | 'report') => {
    if (!rtoData) {
      const fallbackPlate = normalizePlateNumber(plateInput) || 'TS09EG7744';
      onShowToast(`Checking ${fallbackPlate} for ${id === 'report' ? 'Verified Report' : id.toUpperCase()}...`);
      runLookup(fallbackPlate, id);
      return;
    }
    if (id === 'report') {
      setReportModalOpen(true);
    } else if (id === 'challan') {
      challanSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (id === 'insurance') {
      insuranceCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCheckAnother = () => {
    setPlateInput('');
    inputRef.current?.focus();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const pendingTotal = rtoData
    ? rtoData.pendingChallans.reduce((sum, item) => sum + item.amount, 0)
    : 0;

  return (
    <div className="bg-[#F8FAFC] pb-20 md:pb-12">
      {/* CarInfo-Style Dark Carbon Hero + IND License Plate Search Bar */}
      <section className="bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A] text-white py-6 sm:py-9 px-3.5 sm:px-6 lg:px-8 border-b border-slate-800">
        <div className="max-w-4xl mx-auto space-y-5">
          <div className="text-center space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DC2626] text-white text-[10px] font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>Vahan RC &amp; E-Challan Discovery Hub</span>
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Search Any Bike or Vehicle Number
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto">
              Instant owner verification, RTO RC specs, insurance expiry, PUC validity &amp; traffic
              e-challan check before you buy, sell, or ride.
            </p>
          </div>

          {/* Sleek IND License Plate Search Card */}
          <div className="bg-white text-[#0F172A] rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 shadow-2xl border border-slate-200 space-y-3.5">
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
              <div className="flex-1 flex items-stretch border-2 border-slate-200 focus-within:border-[#DC2626] rounded-xl overflow-hidden bg-[#F8FAFC] transition">
                <div className="px-3 bg-[#0F172A] text-white flex flex-col items-center justify-center shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full border border-blue-400 bg-blue-500/30 mb-0.5" />
                  <span className="text-[10px] font-extrabold tracking-widest leading-none">
                    IND
                  </span>
                </div>
                <input
                  ref={inputRef}
                  type="text"
                  value={plateInput}
                  onChange={(e) => setPlateInput(e.target.value.toUpperCase())}
                  placeholder="Enter Vehicle Number e.g. TS09EG7744"
                  required
                  className="flex-1 px-3.5 h-12 bg-transparent text-sm sm:text-base font-extrabold uppercase tracking-wider text-[#0F172A] placeholder:text-slate-400 placeholder:font-semibold placeholder:normal-case placeholder:tracking-normal focus:outline-none min-w-0"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="h-12 px-6 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-xs sm:text-sm font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer transition shrink-0 shadow-sm"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Searching...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>Search Vehicle</span>
                  </>
                )}
              </button>
            </form>

            {errorMsg && (
              <div className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-[#DC2626]">
                {errorMsg}
              </div>
            )}

            {/* Instant Test Plates & Recent Searches */}
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="font-bold text-slate-500 mr-1">Try instant check:</span>
              {Array.from(new Set(['TS09EG7744', 'TS13EH4248', 'TS09FX1000', ...recentPlates]))
                .slice(0, 5)
                .map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => runLookup(sample)}
                    className={`px-2.5 py-1 rounded-lg border font-mono font-bold cursor-pointer transition ${
                      rtoData?.regNo === sample
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-[#F8FAFC] hover:bg-red-50 hover:border-[#DC2626] border-slate-200 text-[#0F172A]'
                    }`}
                  >
                    {sample}
                  </button>
                ))}
            </div>

            {/* Clean 4-Column Quick Services Icon Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-slate-100">
              {QUICK_SERVICES.map((svc) => {
                const Icon = svc.icon;
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => handleQuickServiceClick(svc.id)}
                    className="group p-3 rounded-2xl bg-[#F8FAFC] hover:bg-white border border-slate-200 hover:border-[#DC2626] text-left transition cursor-pointer flex items-center sm:flex-col sm:text-center gap-2.5 sm:gap-1.5 shadow-2xs"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition group-hover:scale-105 ${svc.accent}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#0F172A] group-hover:text-[#DC2626] truncate">
                        {svc.label}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">{svc.sub}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Main Results Container */}
      <div className="max-w-4xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-6 space-y-6">
        {rtoData && (
          <>
            {/* Structured Vehicle RC & Challan Result Card */}
            <section
              ref={resultRef}
              className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl shadow-sm overflow-hidden"
            >
              {/* Top Result Header */}
              <div className="bg-[#0F172A] text-white p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded bg-white text-[#0F172A] font-mono text-xs font-black tracking-widest">
                      IND · {rtoData.formattedPlate}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-extrabold uppercase tracking-wider inline-flex items-center gap-1">
                      <BadgeCheck className="w-3 h-3" />
                      <span>Vahan Verified RC</span>
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-2xl font-extrabold tracking-tight truncate">
                    {rtoData.make} {rtoData.model}
                  </h2>
                  <p className="text-xs text-slate-300 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-[#DC2626] shrink-0" />
                    <span className="truncate">{rtoData.rtoOffice}</span>
                  </p>
                </div>

                {/* Primary CTAs: + Save to My Garage & Download PDF Report */}
                <div className="flex flex-wrap sm:flex-col gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSaveToGarage(rtoData)}
                    className="h-10 px-4 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Save to My Garage</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportModalOpen(true)}
                    className="h-10 px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
                  >
                    <Download className="w-3.5 h-3.5 text-amber-300" />
                    <span>Download Adarsh Verified Vehicle Report (PDF/Print)</span>
                  </button>
                </div>
              </div>

              {/* RC Facts Grid */}
              <div className="p-4 sm:p-6 space-y-5">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-slate-500">
                      <UserCheck className="w-3.5 h-3.5 text-[#DC2626]" />
                      <span>Owner (Masked)</span>
                    </div>
                    <div className="font-mono font-extrabold text-sm text-[#0F172A]">
                      {rtoData.maskedOwner}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-slate-500">
                      <CarFront className="w-3.5 h-3.5 text-[#DC2626]" />
                      <span>Ownership</span>
                    </div>
                    <div className="font-extrabold text-sm text-[#0F172A]">
                      {rtoData.ownership}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-slate-500">
                      <Fuel className="w-3.5 h-3.5 text-[#DC2626]" />
                      <span>Fuel &amp; Emission</span>
                    </div>
                    <div className="font-extrabold text-sm text-[#0F172A]">
                      {rtoData.fuel} · {rtoData.emissionNorm.replace('BHARAT STAGE ', 'BS-')}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-slate-500">
                      <Calendar className="w-3.5 h-3.5 text-[#DC2626]" />
                      <span>Registration Date</span>
                    </div>
                    <div className="font-bold text-sm text-[#0F172A]">{rtoData.regDate}</div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-slate-500">
                      <Landmark className="w-3.5 h-3.5 text-[#DC2626]" />
                      <span>Financer / Hypothecation</span>
                    </div>
                    <div className="font-bold text-xs sm:text-sm text-[#0F172A] truncate" title={rtoData.financer}>
                      {rtoData.financer}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-slate-500">
                      <Clock className="w-3.5 h-3.5 text-[#DC2626]" />
                      <span>Fitness Valid Upto</span>
                    </div>
                    <div className="font-bold text-sm text-[#0F172A]">
                      {rtoData.fitnessValidUpto}
                    </div>
                  </div>
                </div>

                {/* Insurance, PUC & Pending Challan 3-Card Status Strip */}
                <div ref={insuranceCardRef} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-2xl border border-slate-200 bg-white flex flex-col justify-between gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase text-slate-500">
                        Insurance Status
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          rtoData.insuranceStatus === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : rtoData.insuranceStatus === 'Expiring Soon'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-red-50 text-[#DC2626] border border-red-200'
                        }`}
                      >
                        {rtoData.insuranceStatus}
                      </span>
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-[#0F172A]">
                        Expires {rtoData.insuranceExpiry}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {rtoData.insuranceType} · {rtoData.insuranceCompany}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        openWhatsApp(
                          `Hello Adarsh Motors Insurance Desk, I need renewal quotes for ${rtoData.formattedPlate} (${rtoData.make} ${rtoData.model}).`,
                          sitePhones,
                          'finance'
                        )
                      }
                      className="text-left text-[11px] font-extrabold text-[#DC2626] hover:underline cursor-pointer"
                    >
                      Renew / Check Quotes via Adarsh Desk &rarr;
                    </button>
                  </div>

                  <div className="p-3.5 rounded-2xl border border-slate-200 bg-white flex flex-col justify-between gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase text-slate-500">
                        PUC Validity
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          rtoData.pucStatus === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {rtoData.pucStatus}
                      </span>
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-[#0F172A]">
                        {rtoData.pucStatus === 'Active'
                          ? `Valid till ${rtoData.pucValidTill}`
                          : 'PUC Certificate Missing'}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        Cert: {rtoData.pucCertNo}
                      </div>
                    </div>
                    <span className="text-[11px] text-slate-500">
                      Norm: {rtoData.emissionNorm}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-2xl border border-slate-200 bg-white flex flex-col justify-between gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase text-slate-500">
                        E-Challan Summary
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          rtoData.pendingChallans.length === 0
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-red-50 text-[#DC2626] border border-red-200'
                        }`}
                      >
                        {rtoData.pendingChallans.length === 0
                          ? '0 Pending'
                          : `${rtoData.pendingChallans.length} Pending`}
                      </span>
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-[#0F172A] tabular-nums">
                        {rtoData.pendingChallans.length === 0
                          ? 'No Outstanding Fines'
                          : `${formatINR(pendingTotal)} Due`}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Paid Records: {rtoData.paidChallans.length}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        challanSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                      }
                      className="text-left text-[11px] font-extrabold text-[#DC2626] hover:underline cursor-pointer"
                    >
                      View Pending &amp; Paid Tabs &darr;
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* CarInfo-Style Pending & Paid E-Challan Tabs */}
            <section
              ref={challanSectionRef}
              className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl shadow-sm overflow-hidden"
            >
              {/* Header Bar */}
              <div className="px-4 sm:px-6 pt-4 pb-0 border-b border-slate-200">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm sm:text-base font-extrabold text-[#0F172A] font-mono">
                      {rtoData.formattedPlate}
                    </span>
                    <span className="text-[11px] text-slate-500 font-semibold">
                      · Traffic E-Challan Ledger
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCheckAnother}
                    className="text-xs font-bold text-[#DC2626] hover:underline cursor-pointer"
                  >
                    Check Another
                  </button>
                </div>

                {/* Pending / Paid 2-Column Underline Tabs */}
                <div className="grid grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setChallanTab('pending')}
                    className={`py-3 text-xs sm:text-sm font-extrabold border-b-2 transition cursor-pointer flex items-center justify-center gap-1.5 ${
                      challanTab === 'pending'
                        ? 'border-[#0F172A] text-[#0F172A]'
                        : 'border-transparent text-slate-500 hover:text-[#0F172A]'
                    }`}
                  >
                    <span>Pending</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums ${
                        rtoData.pendingChallans.length > 0
                          ? 'bg-[#DC2626] text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {rtoData.pendingChallans.length}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setChallanTab('paid')}
                    className={`py-3 text-xs sm:text-sm font-extrabold border-b-2 transition cursor-pointer flex items-center justify-center gap-1.5 ${
                      challanTab === 'paid'
                        ? 'border-[#0F172A] text-[#0F172A]'
                        : 'border-transparent text-slate-500 hover:text-[#0F172A]'
                    }`}
                  >
                    <span>Paid</span>
                    <span className="px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-extrabold tabular-nums">
                      {rtoData.paidChallans.length}
                    </span>
                  </button>
                </div>
              </div>

              {/* Tab Content */}
              <div className="p-4 sm:p-6">
                {challanTab === 'pending' && (
                  <>
                    {rtoData.pendingChallans.length === 0 ? (
                      <div className="py-8 px-4 text-center space-y-3 max-w-md mx-auto">
                        <div className="w-20 h-20 mx-auto rounded-3xl bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                          <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                        </div>
                        <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
                          No pending challans found
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                          This vehicle has no outstanding fines right now. Add it to My Garage to
                          track alerts automatically.
                        </p>
                        <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={handleCheckAnother}
                            className="h-10 px-5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-extrabold cursor-pointer transition"
                          >
                            Check Another Vehicle
                          </button>
                          <button
                            type="button"
                            onClick={() => onSaveToGarage(rtoData)}
                            className="h-10 px-4 rounded-xl bg-red-50 hover:bg-red-100 text-[#DC2626] border border-red-200 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition"
                          >
                            <Warehouse className="w-3.5 h-3.5" />
                            <span>Save to My Garage</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {rtoData.pendingChallans.map((ch) => (
                          <div
                            key={ch.id}
                            className="rounded-2xl border border-red-200 bg-red-50/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 rounded bg-[#DC2626] text-white text-[10px] font-extrabold uppercase">
                                  PENDING
                                </span>
                                <span className="text-[11px] font-mono text-slate-500">
                                  #{ch.challanNo}
                                </span>
                              </div>
                              <div className="text-sm font-extrabold text-[#0F172A] flex items-center gap-1.5">
                                <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0" />
                                <span>{ch.violation}</span>
                              </div>
                              <div className="text-xs text-slate-600">
                                {ch.date} · {ch.location}
                              </div>
                            </div>

                            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                              <div className="text-lg font-extrabold text-[#DC2626] font-mono tabular-nums">
                                {formatINR(ch.amount)}
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  openWhatsApp(
                                    `Hello Adarsh Motors RTO Desk, please help settle Pending E-Challan #${ch.challanNo} (${formatINR(ch.amount)}) for ${rtoData.formattedPlate}.`,
                                    sitePhones,
                                    'billing'
                                  )
                                }
                                className="h-9 px-3.5 rounded-xl bg-[#0F172A] hover:bg-[#DC2626] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition"
                              >
                                <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                                <span>Settle via Adarsh RTO</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {challanTab === 'paid' && (
                  <>
                    {rtoData.paidChallans.length === 0 ? (
                      <div className="py-8 px-4 text-center space-y-3 max-w-md mx-auto">
                        <div className="w-20 h-20 mx-auto rounded-3xl bg-slate-100 border border-slate-200 flex items-center justify-center">
                          <Receipt className="w-10 h-10 text-slate-500" />
                        </div>
                        <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
                          No paid challans
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                          No paid challans found for this registration number. Once a challan is
                          cleared through Adarsh RTO Desk, receipts appear here.
                        </p>
                        <button
                          type="button"
                          onClick={handleCheckAnother}
                          className="h-10 px-5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-extrabold cursor-pointer transition"
                        >
                          Check Another Vehicle
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {rtoData.paidChallans.map((ch) => (
                          <div
                            key={ch.id}
                            className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-extrabold uppercase">
                                  PAID &amp; SETTLED
                                </span>
                                <span className="text-[11px] font-mono text-slate-500">
                                  #{ch.challanNo}
                                </span>
                              </div>
                              <div className="text-sm font-extrabold text-[#0F172A]">
                                {ch.violation}
                              </div>
                              <div className="text-xs text-slate-600">
                                {ch.date} · {ch.location}
                              </div>
                            </div>
                            <div className="text-base font-extrabold text-emerald-700 font-mono tabular-nums shrink-0">
                              {formatINR(ch.amount)}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </section>
          </>
        )}

        {/* Trust & Assurance Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1.5">
            <BadgeCheck className="w-5 h-5 text-[#DC2626]" />
            <div className="text-sm font-extrabold text-[#0F172A]">
              Why clear challans before transfer?
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Pending traffic fines block Form 29/30 endorsement, insurance renewal, and clean bank
              NOC release.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1.5">
            <div className="flex items-center gap-1 text-amber-500 font-extrabold text-sm">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span>4.9★ Rated Adarsh RTO Desk</span>
            </div>
            <div className="text-sm font-extrabold text-[#0F172A]">Hassle-Free RC Clearance</div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Every machine sold at Adarsh Motors includes verified Vahan RC &amp; zero-challan
              clearance before delivery.
            </p>
          </div>
        </div>

        {/* Direct WhatsApp Assistance Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
              <FileWarning className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-[#0F172A]">
                Need Official Telangana / Pan-India RTO NOC or Fine Settlement?
              </div>
              <div className="text-xs text-slate-500">
                Get instant assistance from our SR Nagar RTO Desk.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              openWhatsApp(
                `Hello Adarsh Motors RTO Desk, I need assistance with RC verification / pending E-Challan clearance${
                  rtoData ? ` for ${rtoData.formattedPlate}` : ''
                }.`,
                sitePhones,
                'billing'
              )
            }
            className="h-10 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat on WhatsApp</span>
          </button>
        </div>
      </div>

      {/* Printable Adarsh Verified Vehicle Report Modal */}
      <VehicleReportModal
        data={reportModalOpen ? rtoData : null}
        onClose={() => setReportModalOpen(false)}
      />
    </div>
  );
};
