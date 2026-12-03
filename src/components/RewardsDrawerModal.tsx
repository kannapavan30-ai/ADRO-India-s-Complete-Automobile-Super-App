import React, { useState } from "react";
import {
  X,
  Ticket,
  History,
  Coins,
  ArrowUpRight,
  Copy,
  Check,
  ShieldCheck,
  Sparkles,
  Wrench,
  FileSearch,
  Megaphone,
  Gift,
} from "lucide-react";
import {
  CoinTransaction,
  RewardCoupon,
  RewardRulesConfig,
  UtilityServiceId,
} from "../types/adro";

interface RewardsDrawerModalProps {
  open: boolean;
  onClose: () => void;
  coinBalance: number;
  transactions: CoinTransaction[];
  coupons: RewardCoupon[];
  rules: RewardRulesConfig;
  onOpenService: (service: UtilityServiceId) => void;
  onOpenSpareParts: () => void;
  onOpenSellFeatured: () => void;
}

export const RewardsDrawerModal: React.FC<RewardsDrawerModalProps> = ({
  open,
  onClose,
  coinBalance,
  transactions,
  coupons,
  rules,
  onOpenService,
  onOpenSpareParts,
  onOpenSellFeatured,
}) => {
  const [tab, setTab] = useState<"coupons" | "history">("coupons");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  if (!open) return null;

  const activeCoupons = coupons.filter((c) => c.active);

  const handleCopy = (code: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1600);
  };

  const handleUseCoupon = (scope: RewardCoupon["scope"]) => {
    onClose();
    if (scope === "spare_parts") {
      onOpenSpareParts();
    } else if (scope === "rc_pdi") {
      onOpenService("rc_check");
    } else if (scope === "featured_ad") {
      onOpenSellFeatured();
    } else if (scope === "insurance_voucher") {
      onOpenService("insurance");
    }
  };

  const getScopeIcon = (scope: RewardCoupon["scope"]) => {
    switch (scope) {
      case "spare_parts":
        return <Wrench className="w-4 h-4 text-[#E84A24]" />;
      case "rc_pdi":
        return <FileSearch className="w-4 h-4 text-sky-600" />;
      case "featured_ad":
        return <Megaphone className="w-4 h-4 text-violet-600" />;
      case "insurance_voucher":
        return <Gift className="w-4 h-4 text-emerald-600" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full sm:max-w-md bg-[#F7F8FA] h-full flex flex-col shadow-2xl overflow-hidden">
        {/* Top Dark Gold/Teal Header */}
        <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-[#143E47] text-white px-5 pt-5 pb-5 shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center text-lg">
                🪙
              </span>
              <div>
                <h2 className="text-base font-extrabold tracking-tight">
                  ADRO Coins &amp; Rewards Wallet
                </h2>
                <p className="text-[11px] text-slate-300">
                  Compliant Closed-Loop Utility &amp; Service Rewards
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close rewards wallet"
              className="w-9 h-9 rounded-full hover:bg-white/10 flex items-center justify-center text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Balance Card */}
          <div className="mt-4 rounded-2xl bg-white/10 border border-white/15 p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium text-amber-200 uppercase tracking-wider">
                Available Balance
              </p>
              <p className="text-3xl font-extrabold tabular-nums mt-0.5 flex items-baseline gap-2">
                <span>🪙 {coinBalance.toLocaleString("en-IN")}</span>
                <span className="text-xs font-semibold text-slate-300">ADRO Coins</span>
              </p>
              <p className="text-[11px] text-slate-300 mt-1">
                1 ADRO Coin = ₹1 closed-loop value · Non-transferable
              </p>
            </div>
            <div className="text-right shrink-0">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-[11px] font-bold text-emerald-200">
                <Sparkles className="w-3 h-3" />
                {rules.utilityEarnPercent}% Back
              </span>
              <p className="text-[10px] text-slate-300 mt-1 tabular-nums">
                Cap {rules.utilityEarnCap} coins/txn
              </p>
            </div>
          </div>

          {/* Quick Earn Actions */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenService("fastag");
              }}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-left transition"
            >
              <p className="text-[11px] font-bold text-amber-300">
                +{rules.utilityEarnPercent}% Coins on FASTag
              </p>
              <p className="text-[10px] text-slate-300 flex items-center justify-between mt-0.5">
                Recharge now <ArrowUpRight className="w-3 h-3" />
              </p>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenService("challan");
              }}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-left transition"
            >
              <p className="text-[11px] font-bold text-emerald-300">
                +{rules.utilityEarnPercent}% Coins on E-Challan
              </p>
              <p className="text-[10px] text-slate-300 flex items-center justify-between mt-0.5">
                Pay via BBPS <ArrowUpRight className="w-3 h-3" />
              </p>
            </button>
          </div>
        </div>

        {/* Drawer Tabs: Active Coupons | Earned History */}
        <div className="px-5 pt-3 pb-2 bg-white border-b border-slate-200 grid grid-cols-2 gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setTab("coupons")}
            className={`h-9 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              tab === "coupons"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-600 hover:text-slate-900"
            }`}
          >
            <Ticket className="w-3.5 h-3.5" />
            Active Coupons ({activeCoupons.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("history")}
            className={`h-9 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              tab === "history"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-600 hover:text-slate-900"
            }`}
          >
            <History className="w-3.5 h-3.5" />
            Coin History ({transactions.length})
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {tab === "coupons" ? (
            <>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/80 flex items-start gap-2.5 text-[11px] text-amber-950">
                <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  Closed-loop ADRO Coins give up to{" "}
                  <strong>{rules.maxRedeemDiscountPercent}% direct discount</strong> on Spare
                  Parts, Paid RC/PDI Reports &amp; Featured Ads, plus promotional Post-Policy
                  Insurance service vouchers.
                </span>
              </div>

              {activeCoupons.map((cpn) => {
                const isCopied = copiedCode === cpn.code;
                const displayTitle =
                  cpn.scope === "insurance_voucher"
                    ? `₹${rules.insuranceVoucherValueInr} Post-Policy Free Service & Cashback Voucher`
                    : cpn.title.replace(/\d+%/, `${rules.maxRedeemDiscountPercent}%`);

                return (
                  <div
                    key={cpn.id}
                    className="bg-white rounded-2xl border border-slate-200/90 p-4 space-y-2.5 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <span className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                          {getScopeIcon(cpn.scope)}
                        </span>
                        <div>
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                            {displayTitle}
                          </h3>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {cpn.description}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-dashed border-slate-200">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopy(cpn.code)}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-mono-num text-[11px] font-bold text-slate-800 inline-flex items-center gap-1"
                        >
                          {cpn.code}
                          {isCopied ? (
                            <Check className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Copy className="w-3 h-3 text-slate-500" />
                          )}
                        </button>
                        <span className="text-[10px] text-slate-400">
                          {cpn.claimed ? "Unlocked" : cpn.expiry}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleUseCoupon(cpn.scope)}
                        className="px-3 py-1.5 rounded-lg bg-[#E84A24] hover:bg-[#d13e1b] text-white text-[11px] font-bold transition whitespace-nowrap"
                      >
                        Redeem Now
                      </button>
                    </div>
                  </div>
                );
              })}
            </>
          ) : (
            <div className="space-y-2.5">
              {transactions.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <Coins className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-sm font-bold text-slate-700">No transactions yet</p>
                  <p className="text-xs text-slate-500">
                    Pay an E-Challan or recharge FASTag to earn ADRO Coins!
                  </p>
                </div>
              ) : (
                transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="bg-white rounded-2xl border border-slate-200 p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                        {tx.title}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                        {tx.subtitle}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1">{tx.date}</p>
                    </div>
                    <span
                      className={`text-sm font-extrabold tabular-nums shrink-0 ${
                        tx.type === "earn" ? "text-emerald-600" : "text-[#E84A24]"
                      }`}
                    >
                      {tx.type === "earn" ? `+${tx.amount}` : `-${tx.amount}`} 🪙
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
