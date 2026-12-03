import React, { useMemo, useState } from 'react';
import { Check, Plus, ShieldCheck, ShoppingCart, Sparkles, Wrench, X } from 'lucide-react';
import {
  generateServiceKitForVehicle,
  type CartItem,
  type StorePartItem,
  type VehiclePartsSelection,
} from '../lib/partsCatalog';
import { formatINR } from '../lib/helpers';
import { PartVisual } from './PartVisual';

interface ServiceKitModalProps {
  open: boolean;
  selection: VehiclePartsSelection;
  initialKitType?: 'oem' | 'aftermarket';
  cartItems: CartItem[];
  onClose: () => void;
  onAddPartToCart: (part: StorePartItem) => void;
  onAddAllToCart: (parts: StorePartItem[]) => void;
  onOpenCart: () => void;
}

export const ServiceKitModal: React.FC<ServiceKitModalProps> = ({
  open,
  selection,
  initialKitType = 'oem',
  cartItems,
  onClose,
  onAddPartToCart,
  onAddAllToCart,
  onOpenCart,
}) => {
  const [kitType, setKitType] = useState<'oem' | 'aftermarket'>(initialKitType);

  const kitItems = useMemo(
    () => generateServiceKitForVehicle(selection, kitType),
    [selection, kitType]
  );

  if (!open) return null;

  const subtotal = kitItems.reduce((sum, item) => sum + item.price, 0);
  const totalMrp = kitItems.reduce((sum, item) => sum + item.mrp, 0);
  const totalSaved = Math.max(0, totalMrp - subtotal);

  const cartQtyMap = new Map<string, number>();
  cartItems.forEach((c) => cartQtyMap.set(c.id, c.quantity));

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-5 overflow-hidden"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl bg-white border border-slate-200 rounded-2xl sm:rounded-3xl shadow-2xl max-h-[92dvh] flex flex-col overflow-hidden"
      >
        {/* Top Modal Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 bg-white flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#DC2626]">
              Periodic Service Kit · {kitType === 'oem' ? 'OEM Genuine Parts' : 'Aftermarket Performance'}
            </div>
            <h3 className="text-base sm:text-xl font-extrabold text-[#0F172A] leading-snug mt-0.5">
              Service Kit for {selection.make} {selection.model} ({selection.year})
            </h3>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-slate-500">
              <span>{selection.variant}</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onClose}
                className="font-bold text-[#DC2626] hover:underline cursor-pointer"
              >
                Change Vehicle
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Service Kit"
            className="w-9 h-9 rounded-xl bg-slate-50 hover:bg-[#DC2626] text-slate-600 hover:text-white border border-slate-200 flex items-center justify-center shrink-0 cursor-pointer transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* OEM vs Aftermarket Toggle & Subtotal Strip */}
        <div className="px-4 sm:px-6 py-3 bg-[#F8FAFC] border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="inline-flex p-1 bg-white border border-slate-200 rounded-xl w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setKitType('oem')}
              className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition ${
                kitType === 'oem'
                  ? 'bg-[#0F172A] text-white'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              OEM Genuine Kit
            </button>
            <button
              type="button"
              onClick={() => setKitType('aftermarket')}
              className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition inline-flex items-center justify-center gap-1.5 ${
                kitType === 'aftermarket'
                  ? 'bg-[#DC2626] text-white'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Aftermarket Performance Kit</span>
            </button>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 text-xs sm:text-sm">
            <span className="text-slate-600 font-semibold">
              Subtotal ({kitItems.length} items):
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-base sm:text-lg font-extrabold text-[#0F172A] font-mono tabular-nums">
                {formatINR(subtotal)}
              </span>
              {totalSaved > 0 && (
                <span className="text-[11px] font-bold text-emerald-700 font-mono tabular-nums">
                  Save {formatINR(totalSaved)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Service Kit Grid */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-6 bg-[#F8FAFC]">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
            {kitItems.map((part) => {
              const inCartQty = cartQtyMap.get(part.id) || 0;
              return (
                <article
                  key={part.id}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between shadow-2xs"
                >
                  <div>
                    <div className="relative aspect-[4/3] bg-slate-50 border-b border-slate-100 overflow-hidden">
                      <PartVisual
                        imageUrl={part.imageUrl}
                        graphicKind={part.graphicKind}
                        alt={part.name}
                        brand={part.brand}
                      />
                      <span
                        className={`absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${
                          part.partType === 'oem'
                            ? 'bg-[#0F172A] text-white'
                            : 'bg-[#DC2626] text-white'
                        }`}
                      >
                        {part.partType === 'oem' ? 'OEM' : 'PRO SPEC'}
                      </span>
                    </div>

                    <div className="p-3 sm:p-3.5 space-y-1.5">
                      <h4 className="text-xs sm:text-sm font-extrabold text-[#0F172A] line-clamp-2 leading-snug min-h-[2.4rem]">
                        {part.name}
                      </h4>

                      <div className="flex items-baseline justify-between gap-2 pt-0.5">
                        <div>
                          <div className="text-sm sm:text-base font-extrabold text-[#0F172A] font-mono tabular-nums">
                            {formatINR(part.price)}
                          </div>
                          {part.mrp > part.price && (
                            <div className="text-[11px] text-slate-400 line-through font-mono tabular-nums">
                              MRP: {formatINR(part.mrp)}
                            </div>
                          )}
                        </div>
                        {part.discountPct > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold font-mono tabular-nums">
                            -{part.discountPct}%
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                        <span className="font-bold text-slate-700 truncate">{part.brand}</span>
                        <span className="font-mono truncate">{part.partNumber}</span>
                      </div>

                      <div className="text-[10px] font-semibold text-emerald-700 inline-flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3 shrink-0" />
                        <span>In Stock at Adarsh Motors</span>
                      </div>
                    </div>
                  </div>

                  <div className="px-3 pb-3 sm:px-3.5 sm:pb-3.5">
                    <button
                      type="button"
                      onClick={() => onAddPartToCart(part)}
                      className={`w-full h-9 sm:h-10 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition touch-manipulation ${
                        inCartQty > 0
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          : 'bg-[#0F172A] hover:bg-[#DC2626] text-white'
                      }`}
                    >
                      {inCartQty > 0 ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Added ({inCartQty}) · Add +1</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add to Cart</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Sticky Bottom Add All Bar */}
        <div className="px-4 sm:px-6 py-3.5 bg-white border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Wrench className="w-4 h-4 text-[#DC2626] shrink-0" />
            <span>Free SR Nagar Workshop Fitment available at checkout.</span>
          </div>
          <div className="flex items-center gap-2">
            {cartItems.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCart();
                }}
                className="h-11 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0F172A] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>View Cart</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onAddAllToCart(kitItems);
                onClose();
                onOpenCart();
              }}
              className="flex-1 sm:flex-initial h-11 px-5 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition whitespace-nowrap shadow-xs"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Add All Items to Cart ({formatINR(subtotal)})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
