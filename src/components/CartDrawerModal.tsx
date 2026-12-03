import React, { useState } from 'react';
import {
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  Wrench,
  X,
} from 'lucide-react';
import type { SitePhones } from '../types';
import type { CartItem } from '../lib/partsCatalog';
import { formatINR, openWhatsApp } from '../lib/helpers';
import { PartVisual } from './PartVisual';

interface CartDrawerModalProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onShowToast: (msg: string) => void;
  sitePhones: SitePhones;
}

export const CartDrawerModal: React.FC<CartDrawerModalProps> = ({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onShowToast,
  sitePhones,
}) => {
  const [fulfillment, setFulfillment] = useState<'delivery' | 'fitment'>('fitment');
  const [vehicleNote, setVehicleNote] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');

  if (!open) return null;

  const totalUnits = items.reduce((sum, it) => sum + it.quantity, 0);
  const subtotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
  const totalMrp = items.reduce((sum, it) => sum + Math.max(it.mrp, it.price) * it.quantity, 0);
  const savings = Math.max(0, totalMrp - subtotal);
  const shippingFee = fulfillment === 'delivery' && subtotal > 0 && subtotal < 2500 ? 149 : 0;
  const grandTotal = subtotal + shippingFee;

  const handleCheckoutWhatsApp = () => {
    if (items.length === 0) return;

    const lines = items.map(
      (it, idx) =>
        `${idx + 1}. ${it.name} [${it.partNumber}] x ${it.quantity} = ${formatINR(
          it.price * it.quantity
        )}`
    );

    const fulfillmentLabel =
      fulfillment === 'fitment'
        ? 'Free Showroom Fitment at Adarsh Motors SR Nagar'
        : 'Home Delivery (Pan-India Express Shipping)';

    const msg = [
      'Hello Adarsh Motors Parts & Accessories Desk,',
      'Please confirm stock & share a UPI / Payment Link for my order:',
      '',
      ...lines,
      '',
      `Subtotal: ${formatINR(subtotal)}`,
      shippingFee > 0 ? `Express Shipping: ${formatINR(shippingFee)}` : 'Shipping / Fitment: FREE',
      `Total Payable: ${formatINR(grandTotal)}`,
      `Fulfillment: ${fulfillmentLabel}`,
      vehicleNote.trim() ? `Vehicle / Reg No: ${vehicleNote.trim()}` : '',
      customerPhone.trim() ? `Customer Phone: ${customerPhone.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    openWhatsApp(msg, sitePhones, 'accessories');
    onShowToast('Opening WhatsApp with your itemized parts order...');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex justify-end overflow-hidden"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white h-full flex flex-col justify-between shadow-2xl border-l border-slate-200 overflow-hidden"
      >
        {/* Header */}
        <div className="px-4 sm:px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-4 h-4 text-[#DC2626]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-extrabold text-[#0F172A] truncate">
                Parts &amp; Gear Cart
              </h3>
              <p className="text-[11px] text-slate-500 font-mono tabular-nums">
                {totalUnits} {totalUnits === 1 ? 'item' : 'items'} · Adarsh Motors Hyderabad
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="text-xs font-bold text-slate-500 hover:text-[#DC2626] px-2 py-1 cursor-pointer"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Cart"
              className="w-9 h-9 rounded-xl bg-slate-50 hover:bg-[#DC2626] text-slate-600 hover:text-white border border-slate-200 flex items-center justify-center cursor-pointer transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Cart Body */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-3 bg-[#F8FAFC]">
            <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-400">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <h4 className="text-base font-extrabold text-[#0F172A]">Your parts cart is empty</h4>
            <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
              Add OEM service kits, engine oils, sintered brake pads, or riding gear to request
              instant showroom fitment or doorstep delivery.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-5 rounded-xl bg-[#0F172A] hover:bg-[#DC2626] text-white text-xs font-bold cursor-pointer transition"
            >
              Browse Spare Parts &amp; Gear
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8FAFC]">
              {/* Fulfillment Option Selector */}
              <div className="bg-white border border-slate-200 rounded-2xl p-3 space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Fulfillment Option
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFulfillment('fitment')}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition ${
                      fulfillment === 'fitment'
                        ? 'bg-red-50 border-[#DC2626] text-[#0F172A]'
                        : 'bg-[#F8FAFC] border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-extrabold">
                      <Wrench className="w-3.5 h-3.5 text-[#DC2626] shrink-0" />
                      <span>Showroom Fitment</span>
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      Free at SR Nagar Bay
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFulfillment('delivery')}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition ${
                      fulfillment === 'delivery'
                        ? 'bg-red-50 border-[#DC2626] text-[#0F172A]'
                        : 'bg-[#F8FAFC] border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-extrabold">
                      <Truck className="w-3.5 h-3.5 text-[#DC2626] shrink-0" />
                      <span>Home Delivery</span>
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      {subtotal >= 2500 ? 'Free Express Courier' : '₹149 (< ₹2,500)'}
                    </div>
                  </button>
                </div>
              </div>

              {/* Cart Items */}
              <div className="space-y-2.5">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border border-slate-200 rounded-2xl p-3 flex gap-3"
                  >
                    <div className="w-20 h-20 rounded-xl bg-slate-50 border border-slate-200 overflow-hidden shrink-0">
                      <PartVisual
                        imageUrl={item.imageUrl}
                        graphicKind={item.graphicKind}
                        alt={item.name}
                        brand={item.brand}
                      />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[10px] font-mono font-bold uppercase text-slate-500 truncate">
                            {item.brand} · {item.partNumber}
                          </div>
                          <h4 className="text-xs font-extrabold text-[#0F172A] line-clamp-2 leading-snug">
                            {item.name}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="w-7 h-7 rounded-lg text-slate-400 hover:text-[#DC2626] hover:bg-red-50 flex items-center justify-center shrink-0 cursor-pointer transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-2">
                        <div>
                          <div className="text-sm font-extrabold text-[#0F172A] font-mono tabular-nums">
                            {formatINR(item.price * item.quantity)}
                          </div>
                          {item.mrp > item.price && (
                            <div className="text-[10px] text-slate-400 line-through font-mono tabular-nums">
                              {formatINR(item.mrp * item.quantity)}
                            </div>
                          )}
                        </div>

                        <div className="inline-flex items-center border border-slate-200 rounded-xl bg-[#F8FAFC] overflow-hidden">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            aria-label="Decrease quantity"
                            className="w-8 h-8 flex items-center justify-center text-slate-700 hover:bg-slate-200 cursor-pointer transition"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-extrabold text-[#0F172A] font-mono tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            aria-label="Increase quantity"
                            className="w-8 h-8 flex items-center justify-center text-slate-700 hover:bg-slate-200 cursor-pointer transition"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Optional Fitment / Delivery Details */}
              <div className="bg-white border border-slate-200 rounded-2xl p-3 space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Fitment / Delivery Note (Optional)
                </div>
                <input
                  type="text"
                  value={vehicleNote}
                  onChange={(e) => setVehicleNote(e.target.value)}
                  placeholder="Vehicle Reg / Model (e.g. TS09EG7744 Z900)"
                  className="w-full h-9 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#DC2626] text-xs text-[#0F172A] focus:outline-none"
                />
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Phone / WhatsApp for GST Bill"
                  className="w-full h-9 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#DC2626] text-xs text-[#0F172A] focus:outline-none"
                />
              </div>
            </div>

            {/* Bottom Summary + Checkout CTA */}
            <div className="p-4 sm:p-5 bg-white border-t border-slate-200 space-y-3 shrink-0">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Items Subtotal ({totalUnits})</span>
                  <span className="font-mono font-bold text-[#0F172A] tabular-nums">
                    {formatINR(subtotal)}
                  </span>
                </div>
                {savings > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Adarsh Discount Savings</span>
                    <span className="font-mono tabular-nums">-{formatINR(savings)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>
                    {fulfillment === 'fitment' ? 'SR Nagar Workshop Fitment' : 'Express Shipping'}
                  </span>
                  <span className="font-mono font-bold text-emerald-700 tabular-nums">
                    {shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline">
                  <span className="text-sm font-extrabold text-[#0F172A]">Total Payable</span>
                  <span className="text-xl font-extrabold text-[#0F172A] font-mono tabular-nums">
                    {formatINR(grandTotal)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckoutWhatsApp}
                className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Order via WhatsApp / Request Payment Link</span>
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>100% Genuine OEM &amp; Motorsport Parts · GST Invoice Included</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
