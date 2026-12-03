import React from 'react';
import { Award, BadgeCheck, Printer, ShieldCheck, X } from 'lucide-react';
import type { OBVValuationResult } from '../lib/obvService';
import { formatINR } from '../lib/helpers';
import { AdarshLogo } from './AdarshLogo';

interface ValuationCertificateModalProps {
  result: OBVValuationResult | null;
  onClose: () => void;
  onBookInspection: () => void;
}

export const ValuationCertificateModal: React.FC<ValuationCertificateModalProps> = ({
  result,
  onClose,
  onBookInspection,
}) => {
  if (!result) return null;

  const certDate = new Date(result.calculatedAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div
      className="fixed inset-0 z-[75] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto overscroll-contain"
      onClick={onClose}
    >
      <div
        id="adarsh-printable-report"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[94dvh] flex flex-col"
      >
        {/* Top Action Bar (Hidden in Print) */}
        <div className="print:hidden px-4 sm:px-6 py-3 bg-[#0F172A] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-extrabold">
            <Award className="w-4 h-4 text-[#DC2626]" />
            <span>Adarsh OBV Pricing Certificate</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="h-8 px-3 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Certificate"
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Content */}
        <div className="p-5 sm:p-8 overflow-y-auto space-y-5 text-[#0F172A]">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <AdarshLogo variant="light" size="header" showIcon={false} referenceWordmark />
              <div className="text-[11px] font-semibold text-slate-500 mt-1">
                Certified Vehicle Pricing &amp; Inspection Desk · Est. 2001 · Hyderabad
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Certificate ID
              </div>
              <div className="text-xs font-mono font-extrabold text-[#0F172A] tabular-nums">
                {result.id}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Issued {certDate}</div>
            </div>
          </div>

          <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#DC2626]">
                  {result.purposeLabel} · {result.city}
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                  {result.primarySummary}
                </h2>
              </div>
              <div className="text-left sm:text-right">
                <div className="text-[11px] font-semibold text-slate-500">
                  {result.headlineLabel}
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-[#DC2626] tabular-nums">
                  {formatINR(result.headlinePrice)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-200 text-xs">
              <div>
                <div className="text-slate-500">Category &amp; Owner</div>
                <div className="font-bold">
                  {result.inputSnapshot.primary.category} · {result.ownerSerial}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Odometer</div>
                <div className="font-bold tabular-nums">
                  {result.mode === 'new'
                    ? '0 km (Brand New)'
                    : `${result.inputSnapshot.primary.kmDriven.toLocaleString('en-IN')} km`}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Ex-Showroom Ref.</div>
                <div className="font-bold tabular-nums">{formatINR(result.exShowroomPrice)}</div>
              </div>
              <div>
                <div className="text-slate-500">Depreciation Index</div>
                <div className="font-bold tabular-nums">
                  {result.depreciationPercent > 0 ? `${result.depreciationPercent}%` : '0% (New)'}
                </div>
              </div>
            </div>
          </div>

          {/* 3-Condition Price Band */}
          <div className="space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Algorithmic Valuation Band (Condition Matrix)
            </h3>
            <div className="grid grid-cols-3 gap-2.5">
              <div className="border border-slate-200 rounded-xl p-3 bg-white">
                <div className="text-[11px] font-bold text-slate-500">Fair Condition</div>
                <div className="text-sm sm:text-base font-extrabold text-[#0F172A] tabular-nums mt-0.5">
                  {formatINR(result.band.fair)}
                </div>
                <div className="text-[10px] text-slate-400 tabular-nums mt-0.5">
                  {formatINR(result.band.fairRange[0])} – {formatINR(result.band.fairRange[1])}
                </div>
              </div>
              <div className="border-2 border-[#DC2626] rounded-xl p-3 bg-red-50/40">
                <div className="text-[11px] font-extrabold text-[#DC2626]">Good (Benchmark)</div>
                <div className="text-sm sm:text-base font-extrabold text-[#0F172A] tabular-nums mt-0.5">
                  {formatINR(result.band.good)}
                </div>
                <div className="text-[10px] text-slate-600 tabular-nums mt-0.5">
                  {formatINR(result.band.goodRange[0])} – {formatINR(result.band.goodRange[1])}
                </div>
              </div>
              <div className="border border-emerald-200 rounded-xl p-3 bg-emerald-50/30">
                <div className="text-[11px] font-bold text-emerald-700">Excellent / Mint</div>
                <div className="text-sm sm:text-base font-extrabold text-[#0F172A] tabular-nums mt-0.5">
                  {formatINR(result.band.excellent)}
                </div>
                <div className="text-[10px] text-slate-500 tabular-nums mt-0.5">
                  {formatINR(result.band.excellentRange[0])} – {formatINR(result.band.excellentRange[1])}
                </div>
              </div>
            </div>
          </div>

          {result.mode === 'exchange' && result.exchangeTargetSummary && (
            <div className="border border-slate-200 rounded-xl p-3.5 text-xs space-y-1.5 bg-white">
              <div className="font-extrabold text-[#0F172A]">Exchange Settlement Breakdown</div>
              <div className="flex justify-between">
                <span className="text-slate-600">Upgrade Vehicle ({result.exchangeTargetSummary})</span>
                <span className="font-bold tabular-nums">
                  {formatINR(result.exchangeTargetPrice || 0)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Current Vehicle Trade-In Value</span>
                <span className="font-bold text-emerald-700 tabular-nums">
                  - {formatINR(result.band.good)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Adarsh Assured Exchange Bonus</span>
                <span className="font-bold text-emerald-700 tabular-nums">
                  - {formatINR(result.exchangeBonus || 0)}
                </span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-slate-200 font-extrabold text-sm">
                <span>{result.headlineLabel}</span>
                <span className="text-[#DC2626] tabular-nums">{formatINR(result.headlinePrice)}</span>
              </div>
            </div>
          )}

          <div className="flex items-start gap-2.5 text-[11px] text-slate-500 pt-2 border-t border-slate-200">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              This algorithmic valuation estimate is valid for 7 days subject to physical 150-point
              dyno &amp; chassis inspection at Adarsh Motors, Bhanu Enclave, SR Nagar, Hyderabad.
              <div className="mt-2 inline-flex items-center gap-2">
                <BadgeCheck className="w-4 h-4 text-[#991B1B] shrink-0" />
                <AdarshLogo variant="light" size="drawer" />
              </div>
            </div>
          </div>

          <div className="print:hidden flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex-1 min-w-[160px] h-11 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
            >
              <Printer className="w-4 h-4" />
              <span>Save / Print Certificate</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBookInspection();
              }}
              className="flex-1 min-w-[200px] h-11 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
            >
              <span>Book Free Doorstep Inspection &rarr;</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
