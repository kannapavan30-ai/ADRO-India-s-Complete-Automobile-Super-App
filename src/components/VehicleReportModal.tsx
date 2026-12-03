import React from 'react';
import { CheckCircle2, FileText, Printer, ShieldCheck, X } from 'lucide-react';
import type { VehicleRTOData } from '../types';
import { AdarshLogo } from './AdarshLogo';
import { formatINR } from '../lib/helpers';

interface VehicleReportModalProps {
  data: VehicleRTOData | null;
  onClose: () => void;
}

export const VehicleReportModal: React.FC<VehicleReportModalProps> = ({ data, onClose }) => {
  if (!data) return null;

  const totalPendingAmt = data.pendingChallans.reduce((acc, c) => acc + c.amount, 0);

  return (
    <div
      className="fixed inset-0 z-[60] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto overscroll-contain"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 max-h-[94dvh] flex flex-col overflow-hidden"
      >
        {/* Top Action Bar (Hidden in Print) */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 flex items-center justify-between gap-2 bg-[#F8FAFC] shrink-0 print:hidden">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="w-4 h-4 text-[#DC2626] shrink-0" />
            <span className="text-xs sm:text-sm font-extrabold text-[#0F172A] truncate">
              Adarsh Verified Vehicle History Report · {data.formattedPlate}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="h-9 px-3.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Save PDF / Print</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Vehicle Report"
              className="w-9 h-9 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Official Certificate Sheet */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-white">
          <div
            id="adarsh-printable-report"
            className="border-2 border-slate-200 rounded-2xl p-5 sm:p-7 space-y-5 bg-white text-[#0F172A]"
          >
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b-2 border-[#DC2626]">
              <AdarshLogo variant="light" size="header" showIcon={false} referenceWordmark />
              <div className="sm:text-right">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-extrabold uppercase tracking-wider">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Vahan &amp; RTO Verified Dossier</span>
                </div>
                <div className="text-[11px] font-mono text-slate-500 mt-1">
                  Report ID: ADM-VHR-{data.regNo} · {new Date().toLocaleDateString('en-IN')}
                </div>
              </div>
            </div>

            {/* Vehicle Summary Banner */}
            <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="inline-block px-2.5 py-0.5 rounded bg-[#0F172A] text-white font-mono text-xs font-extrabold tracking-widest mb-1.5">
                  IND · {data.formattedPlate}
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                  {data.make} {data.model}
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  {data.vehicleClass} · {data.rtoOffice}
                </p>
              </div>
              <div className="text-left sm:text-right shrink-0">
                <div className="text-[10px] font-bold uppercase text-slate-500">Ownership</div>
                <div className="text-sm font-extrabold text-[#DC2626]">{data.ownership}</div>
                <div className="text-xs font-mono text-slate-600">Owner: {data.maskedOwner}</div>
              </div>
            </div>

            {/* Structured RC Details Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              {[
                { label: 'Registration Date', val: data.regDate },
                { label: 'Fuel & Emission Norm', val: `${data.fuel} · ${data.emissionNorm}` },
                { label: 'Engine Displacement', val: data.cc },
                { label: 'Vehicle Color', val: data.color },
                { label: 'Engine No. (Masked)', val: data.engineMasked },
                { label: 'Chassis No. (Masked)', val: data.chassisMasked },
                { label: 'Fitness / RC Valid Upto', val: data.fitnessValidUpto },
                { label: 'Road Tax Status', val: data.taxValidUpto },
                { label: 'Financer / Hypothecation', val: data.financer },
              ].map((row) => (
                <div
                  key={row.label}
                  className="p-2.5 rounded-xl bg-white border border-slate-200 space-y-0.5"
                >
                  <div className="text-[10px] font-bold uppercase text-slate-500">{row.label}</div>
                  <div className="font-bold text-[#0F172A] break-words">{row.val}</div>
                </div>
              ))}
            </div>

            {/* Compliance Status: Insurance, PUC, Challans */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
                <div className="font-extrabold uppercase text-[10px] text-slate-500">
                  Motor Insurance
                </div>
                <div
                  className={`text-sm font-extrabold ${
                    data.insuranceStatus === 'Active' ? 'text-emerald-700' : 'text-[#DC2626]'
                  }`}
                >
                  {data.insuranceStatus} ({data.insuranceType})
                </div>
                <div className="text-slate-600">{data.insuranceCompany}</div>
                <div className="font-mono text-[11px] text-slate-500">
                  Valid till: {data.insuranceExpiry}
                </div>
              </div>

              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
                <div className="font-extrabold uppercase text-[10px] text-slate-500">
                  PUCC Pollution Status
                </div>
                <div
                  className={`text-sm font-extrabold ${
                    data.pucStatus === 'Active' ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {data.pucStatus}
                </div>
                <div className="font-mono text-[11px] text-slate-600">
                  Cert: {data.pucCertNo}
                </div>
                <div className="font-mono text-[11px] text-slate-500">
                  Valid till: {data.pucValidTill}
                </div>
              </div>

              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
                <div className="font-extrabold uppercase text-[10px] text-slate-500">
                  Pending E-Challans
                </div>
                <div
                  className={`text-sm font-extrabold ${
                    data.pendingChallans.length === 0 ? 'text-emerald-700' : 'text-[#DC2626]'
                  }`}
                >
                  {data.pendingChallans.length === 0
                    ? '₹0 · Clean Track Record'
                    : `${data.pendingChallans.length} Pending · ${formatINR(totalPendingAmt)}`}
                </div>
                <div className="text-[11px] text-slate-600">
                  Paid History: {data.paidChallans.length} settled record(s)
                </div>
              </div>
            </div>

            {/* Pending Challan Breakdown if any */}
            {data.pendingChallans.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#DC2626]">
                  Outstanding Traffic Challans
                </div>
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden text-xs">
                  {data.pendingChallans.map((c) => (
                    <div key={c.id} className="p-3 flex items-center justify-between gap-3">
                      <div>
                        <div className="font-bold text-[#0F172A]">{c.violation}</div>
                        <div className="text-[11px] text-slate-500">
                          {c.challanNo} · {c.date} · {c.location}
                        </div>
                      </div>
                      <div className="font-mono font-extrabold text-[#DC2626] shrink-0">
                        {formatINR(c.amount)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Footer Certification */}
            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-500">
              <div className="flex items-center gap-1.5 text-emerald-700 font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Generated by Adarsh Motors RTO &amp; Inspection Desk · Hyderabad (Est. 2001)</span>
              </div>
              <span className="font-mono">Bhanu Enclave, SR Nagar · +91 90145 40489</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
