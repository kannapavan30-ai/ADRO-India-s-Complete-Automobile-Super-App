import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  Award,
  BadgeIndianRupee,
  Calculator,
  Calendar,
  Camera,
  CarFront,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  Gauge,
  Handshake,
  History,
  ImagePlus,
  Laptop,
  MapPin,
  Megaphone,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  TrendingUp,
  UploadCloud,
  Wallet,
  Wrench,
} from 'lucide-react';
import type { AppView, SitePhones } from '../types';
import { formatINR, getShareBaseUrl, openExternalUrl } from '../lib/helpers';
import { insertLeadToSupabase } from '../lib/supabase';
import { DEFAULT_BIKE_FALLBACK_IMG } from '../data/showroomData';
import {
  calculateOBVValuation,
  CUSTOM_MAKE_OPTION,
  CUSTOM_MODEL_OPTION,
  formatRelativeTime,
  getDefaultSelection,
  getMakesByCategory,
  getModelSpec,
  getModelsByCategoryAndMake,
  getYearsForModel,
  loadRecentOBVSearches,
  OBV_CITIES,
  OBV_OWNER_SERIALS,
  OBV_VEHICLE_CATEGORIES,
  saveRecentOBVSearch,
  type OBVConditionTarget,
  type OBVCounterparty,
  type OBVIntent,
  type OBVMode,
  type OBVOwnerSerial,
  type OBVRecentSearch,
  type OBVValuationInput,
  type OBVValuationResult,
  type OBVVehicleCategory,
  type OBVVehicleSelection,
} from '../lib/obvService';
import { ValuationCertificateModal } from './ValuationCertificateModal';

interface SellViewProps {
  onOpenSellModal?: (prefill?: {
    bikeModel?: string;
    year?: string;
    km?: string;
    expectedPrice?: string;
    notes?: string;
  }) => void;
  onChangeView: (view: AppView) => void;
  sitePhones?: SitePhones;
  onShowToast?: (msg: string) => void;
  onLeadSubmitted?: () => void;
}

interface SellPhotoItem {
  id: string;
  name: string;
  dataUrl: string;
}

interface SubmittedSellTicket {
  ticketId: string;
  ownerName: string;
  phone: string;
  bikeModel: string;
  year: string;
  km: string;
  expectedPrice: string;
  condition: string;
  photos: SellPhotoItem[];
  waMessage: string;
  waDigits: string;
  submittedAt: string;
}

const MAX_SELL_PHOTOS = 8;

async function compressBikePhotoToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl) {
        reject(new Error('Empty image data'));
        return;
      }
      const img = new Image();
      img.onload = () => {
        const maxSide = 680;
        let width = img.naturalWidth || 680;
        let height = img.naturalHeight || 480;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.74));
      };
      img.onerror = () => resolve(rawDataUrl);
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

const OBV_TABS: {
  id: OBVMode;
  label: string;
  subtitle: string;
}[] = [
  {
    id: 'used',
    label: 'Used',
    subtitle: 'Find the fair market price of any used bike, scooter, EV, or car for buying or selling.',
  },
  {
    id: 'new',
    label: 'New',
    subtitle: 'Check ex-showroom, RTO road tax, insurance & on-road price for new vehicles.',
  },
  {
    id: 'exchange',
    label: 'Exchange',
    subtitle: 'Compare your current vehicle against a used or new upgrade with Adarsh Exchange Bonus.',
  },
  {
    id: 'future',
    label: 'Future Price',
    subtitle: 'Forecast estimated resale value over the next 1 to 5 years based on expected usage.',
  },
  {
    id: 'residual',
    label: 'Residual Value',
    subtitle: 'Estimate end-of-lease or balloon loan residual worth by tenure and monthly mileage.',
  },
];

const STORY_FILTERS = [
  'All Stories',
  'Instant Payments',
  'Doorstep Inspection',
  'Higher Quotes',
  'RC Transfer',
];

const SOLD_STORIES = [
  {
    name: 'Vikramaditya S · SR Nagar, Hyderabad',
    bike: 'Sold 2022 Kawasaki Ninja ZX-10R',
    tag: 'Instant Payments',
    quote: 'Inspected at my office parking in 20 minutes and IMPS credited before the pickup van left.',
  },
  {
    name: 'Anirudh Kulkarni · Ameerpet, Hyderabad',
    bike: 'Sold 2023 Triumph Street Triple RS',
    tag: 'RC Transfer',
    quote: 'Zero brokerage headache. Received official RTO transfer acknowledgement directly on WhatsApp.',
  },
  {
    name: 'Meghna Reddy · Hyderabad',
    bike: 'Sold 2022 Royal Enfield Interceptor 650',
    tag: 'Higher Quotes',
    quote: 'Offered ₹28,000 more than two local dealers with transparent same-day bank settlement.',
  },
];

function updateCascadingSelection(
  current: OBVVehicleSelection,
  patch: Partial<OBVVehicleSelection>
): OBVVehicleSelection {
  const nextCategory: OBVVehicleCategory = patch.category ?? current.category;
  const makes = getMakesByCategory(nextCategory);

  let nextMake = current.make;
  if (patch.make !== undefined) {
    nextMake = patch.make;
  } else if (patch.category !== undefined) {
    nextMake = makes[0] || CUSTOM_MAKE_OPTION;
  } else if (nextMake !== CUSTOM_MAKE_OPTION && !makes.includes(nextMake)) {
    nextMake = makes[0] || CUSTOM_MAKE_OPTION;
  }

  const isCustomMake = nextMake === CUSTOM_MAKE_OPTION;
  const models = isCustomMake ? [] : getModelsByCategoryAndMake(nextCategory, nextMake);

  let nextModelName = current.model;
  if (isCustomMake) {
    nextModelName = CUSTOM_MODEL_OPTION;
  } else if (patch.model !== undefined) {
    nextModelName = patch.model;
  } else if (patch.category !== undefined || patch.make !== undefined) {
    nextModelName = models[0]?.name || CUSTOM_MODEL_OPTION;
  } else if (
    nextModelName !== CUSTOM_MODEL_OPTION &&
    !models.some((item) => item.name === nextModelName)
  ) {
    nextModelName = models[0]?.name || CUSTOM_MODEL_OPTION;
  }

  const isCustomModel = isCustomMake || nextModelName === CUSTOM_MODEL_OPTION;
  const spec = !isCustomModel
    ? getModelSpec(nextCategory, nextMake, nextModelName) || models[0]
    : undefined;
  const validYears = getYearsForModel(spec);
  const nextYear =
    patch.year !== undefined
      ? patch.year
      : validYears.includes(current.year)
        ? current.year
        : validYears[0] || 2023;

  const trims = spec?.trims || [];
  const nextTrim = isCustomModel
    ? 'Custom Variant'
    : patch.trim && trims.some((t) => t.name === patch.trim)
      ? patch.trim
      : patch.category || patch.make || patch.model
        ? trims[0]?.name || ''
        : trims.some((t) => t.name === current.trim)
          ? current.trim
          : trims[0]?.name || '';

  const nextKm =
    patch.kmDriven !== undefined
      ? patch.kmDriven
      : patch.category
        ? nextCategory === 'Cars & SUVs'
          ? 28000
          : nextCategory === 'Superbikes & Cruisers'
            ? 5500
            : 12000
        : current.kmDriven;

  const defaultCustomPrice =
    nextCategory === 'Cars & SUVs'
      ? 1200000
      : nextCategory === 'Superbikes & Cruisers'
        ? 500000
        : 110000;

  return {
    category: nextCategory,
    make: nextMake,
    model: nextModelName,
    year: nextYear,
    trim: nextTrim,
    kmDriven: nextKm,
    ownerSerial: patch.ownerSerial ?? current.ownerSerial ?? '1st Owner',
    customMake: patch.customMake ?? current.customMake ?? '',
    customModel: patch.customModel ?? current.customModel ?? '',
    customBasePrice:
      patch.customBasePrice ?? (patch.category ? defaultCustomPrice : current.customBasePrice ?? defaultCustomPrice),
  };
}

interface VehicleSelectorGridProps {
  value: OBVVehicleSelection;
  onChange: (next: OBVVehicleSelection) => void;
  hideYearAndKm?: boolean;
  prefixLabel?: string;
}

const VehicleSelectorGrid: React.FC<VehicleSelectorGridProps> = ({
  value,
  onChange,
  hideYearAndKm = false,
  prefixLabel,
}) => {
  const makes = useMemo(() => getMakesByCategory(value.category), [value.category]);
  const isCustomMake = value.make === CUSTOM_MAKE_OPTION;
  const models = useMemo(
    () => (isCustomMake ? [] : getModelsByCategoryAndMake(value.category, value.make)),
    [value.category, value.make, isCustomMake]
  );
  const isCustomModel = isCustomMake || value.model === CUSTOM_MODEL_OPTION;
  const spec = useMemo(
    () => (!isCustomModel ? getModelSpec(value.category, value.make, value.model) || models[0] : undefined),
    [value.category, value.make, value.model, models, isCustomModel]
  );
  const years = useMemo(() => getYearsForModel(spec), [spec]);
  const trims = spec?.trims || [];

  return (
    <div className="space-y-2.5">
      <div>
        <label className="block text-[11px] font-bold text-slate-600 mb-1">
          {prefixLabel ? `${prefixLabel} Vehicle Type` : 'Vehicle Type'}
        </label>
        <select
          value={value.category}
          onChange={(e) =>
            onChange(
              updateCascadingSelection(value, {
                category: e.target.value as OBVVehicleCategory,
              })
            )
          }
          className="w-full h-11 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#991B1B] text-xs sm:text-sm font-bold text-[#0F172A] focus:outline-none cursor-pointer"
        >
          {OBV_VEHICLE_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Make / Brand</label>
          <select
            value={value.make}
            onChange={(e) =>
              onChange(updateCascadingSelection(value, { make: e.target.value }))
            }
            className="w-full h-11 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#991B1B] text-xs sm:text-sm font-bold text-[#0F172A] focus:outline-none cursor-pointer"
          >
            {makes.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
            <option value={CUSTOM_MAKE_OPTION}>Other / Custom Brand</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Model</label>
          <select
            value={value.model}
            onChange={(e) =>
              onChange(updateCascadingSelection(value, { model: e.target.value }))
            }
            className="w-full h-11 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#991B1B] text-xs sm:text-sm font-bold text-[#0F172A] focus:outline-none cursor-pointer"
          >
            {models.map((mod) => (
              <option key={mod.id} value={mod.name}>
                {mod.name}
              </option>
            ))}
            <option value={CUSTOM_MODEL_OPTION}>Other / Custom Model (Enter Manually)</option>
          </select>
        </div>
      </div>

      {/* Custom Manual Entry Fields for Rare / Unlisted Vehicles */}
      {isCustomModel && (
        <div className="bg-red-50/60 border border-red-200/80 rounded-xl p-3 space-y-2.5">
          <div className="text-[11px] font-extrabold text-[#991B1B] uppercase tracking-wider">
            Manual Custom Vehicle Entry
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {isCustomMake && (
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Brand Name
                </label>
                <input
                  type="text"
                  value={value.customMake || ''}
                  onChange={(e) => onChange({ ...value, customMake: e.target.value })}
                  placeholder="e.g. Aprilia, Harley, MG"
                  className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 focus:border-[#991B1B] text-xs font-bold text-[#0F172A] focus:outline-none"
                />
              </div>
            )}
            <div className={isCustomMake ? '' : 'sm:col-span-1'}>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Model Name
              </label>
              <input
                type="text"
                value={value.customModel || ''}
                onChange={(e) => onChange({ ...value, customModel: e.target.value })}
                placeholder="e.g. RS 457 / Iron 883 / Astor"
                className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 focus:border-[#991B1B] text-xs font-bold text-[#0F172A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Approx. On-Road Price (₹)
              </label>
              <input
                type="number"
                min={20000}
                step={5000}
                value={value.customBasePrice || ''}
                onChange={(e) =>
                  onChange({
                    ...value,
                    customBasePrice: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                placeholder="e.g. 480000"
                className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 focus:border-[#991B1B] text-xs font-extrabold text-[#0F172A] focus:outline-none tabular-nums"
              />
            </div>
          </div>
        </div>
      )}

      {!hideYearAndKm && (
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Year</label>
            <select
              value={value.year}
              onChange={(e) =>
                onChange(updateCascadingSelection(value, { year: Number(e.target.value) }))
              }
              className="w-full h-11 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#991B1B] text-xs sm:text-sm font-bold text-[#0F172A] focus:outline-none cursor-pointer tabular-nums"
            >
              {years.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          {!isCustomModel ? (
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Trim / Variant
              </label>
              <select
                value={value.trim}
                onChange={(e) =>
                  onChange(updateCascadingSelection(value, { trim: e.target.value }))
                }
                className="w-full h-11 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#991B1B] text-xs sm:text-sm font-bold text-[#0F172A] focus:outline-none cursor-pointer"
              >
                {trims.map((tr) => (
                  <option key={tr.name} value={tr.name}>
                    {tr.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Owner Serial
              </label>
              <select
                value={value.ownerSerial || '1st Owner'}
                onChange={(e) =>
                  onChange({ ...value, ownerSerial: e.target.value as OBVOwnerSerial })
                }
                className="w-full h-11 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#991B1B] text-xs sm:text-sm font-bold text-[#0F172A] focus:outline-none cursor-pointer"
              >
                {OBV_OWNER_SERIALS.map((ow) => (
                  <option key={ow} value={ow}>
                    {ow}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {hideYearAndKm && !isCustomModel && (
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Trim / Variant</label>
          <select
            value={value.trim}
            onChange={(e) =>
              onChange(updateCascadingSelection(value, { trim: e.target.value }))
            }
            className="w-full h-11 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#991B1B] text-xs sm:text-sm font-bold text-[#0F172A] focus:outline-none cursor-pointer"
          >
            {trims.map((tr) => (
              <option key={tr.name} value={tr.name}>
                {tr.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {!hideYearAndKm && (
        <div className="grid grid-cols-2 gap-2.5">
          <div className={isCustomModel ? 'col-span-2' : ''}>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">KMs Driven</label>
            <div className="relative">
              <input
                type="number"
                min={0}
                max={400000}
                step={500}
                value={value.kmDriven}
                onChange={(e) =>
                  onChange({
                    ...value,
                    kmDriven: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                placeholder="e.g. 6500"
                className="w-full h-11 px-3.5 pr-11 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#991B1B] text-xs sm:text-sm font-extrabold text-[#0F172A] focus:outline-none tabular-nums"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400">
                km
              </span>
            </div>
          </div>

          {!isCustomModel && (
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Owner Serial</label>
              <select
                value={value.ownerSerial || '1st Owner'}
                onChange={(e) =>
                  onChange({ ...value, ownerSerial: e.target.value as OBVOwnerSerial })
                }
                className="w-full h-11 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#991B1B] text-xs sm:text-sm font-bold text-[#0F172A] focus:outline-none cursor-pointer"
              >
                {OBV_OWNER_SERIALS.map((ow) => (
                  <option key={ow} value={ow}>
                    {ow}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const SellView: React.FC<SellViewProps> = ({
  onChangeView,
  sitePhones,
  onShowToast,
  onLeadSubmitted,
}) => {
  // Top Hero "Sell Your Bike in 15 Mins" Form State
  const [sellerName, setSellerName] = useState('');
  const [sellerPhone, setSellerPhone] = useState('');
  const [sellBikeModel, setSellBikeModel] = useState('');
  const [sellYear, setSellYear] = useState('');
  const [sellKm, setSellKm] = useState('');
  const [sellExpectedPrice, setSellExpectedPrice] = useState('');
  const [sellCondition, setSellCondition] = useState('Very Good (Clean / Well maintained)');
  const [sellNotes, setSellNotes] = useState('');
  const [sellPhotos, setSellPhotos] = useState<SellPhotoItem[]>([]);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [isDraggingPhotos, setIsDraggingPhotos] = useState(false);
  const [submittingLead, setSubmittingLead] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<SubmittedSellTicket | null>(null);
  const [formSyncFlash, setFormSyncFlash] = useState(false);

  const sellFormRef = useRef<HTMLDivElement>(null);
  const calculatorRef = useRef<HTMLElement>(null);
  const cameraGalleryInputRef = useRef<HTMLInputElement>(null);
  const browseFilesInputRef = useRef<HTMLInputElement>(null);

  // OBV Multi-Mode Pricing Calculator State
  const [mode, setMode] = useState<OBVMode>('used');
  const [city, setCity] = useState('Hyderabad');
  const [intent, setIntent] = useState<OBVIntent>('sell');
  const [counterparty, setCounterparty] = useState<OBVCounterparty>('dealer');
  const [targetCondition, setTargetCondition] = useState<OBVConditionTarget>('used');
  const [primary, setPrimary] = useState<OBVVehicleSelection>(() =>
    getDefaultSelection('Superbikes & Cruisers')
  );
  const [exchangeTarget, setExchangeTarget] = useState<OBVVehicleSelection>(() => ({
    category: 'Superbikes & Cruisers',
    make: 'BMW',
    model: 'S 1000 RR',
    year: 2024,
    trim: 'Pro Package DDC',
    kmDriven: 2500,
    ownerSerial: '1st Owner',
  }));
  const [resaleYear, setResaleYear] = useState(2029);
  const [expectedKmPerYear, setExpectedKmPerYear] = useState(5000);
  const [leaseMonths, setLeaseMonths] = useState(36);
  const [monthlyMileageLimit, setMonthlyMileageLimit] = useState(1000);

  const [result, setResult] = useState<OBVValuationResult>(() =>
    calculateOBVValuation({
      mode: 'used',
      city: 'Hyderabad',
      intent: 'sell',
      counterparty: 'dealer',
      targetCondition: 'used',
      primary: getDefaultSelection('Superbikes & Cruisers'),
    })
  );
  const [recentSearches, setRecentSearches] = useState<OBVRecentSearch[]>(() =>
    loadRecentOBVSearches()
  );
  const [certificateOpen, setCertificateOpen] = useState(false);
  const [regNo, setRegNo] = useState('');
  const [activeStoryFilter, setActiveStoryFilter] = useState('All Stories');
  const resultRef = useRef<HTMLDivElement>(null);

  const adsenseClient = import.meta.env.VITE_ADSENSE_CLIENT as string | undefined;
  const adsenseSlot = import.meta.env.VITE_ADSENSE_SLOT as string | undefined;

  const activeTabMeta = OBV_TABS.find((t) => t.id === mode) || OBV_TABS[0];

  const notify = (msg: string) => {
    if (onShowToast) onShowToast(msg);
  };

  const addBikePhotoFiles = async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (incoming.length === 0) {
      setPhotoError('Please choose valid JPG, PNG, or WEBP bike photos.');
      return;
    }

    const remainingSlots = MAX_SELL_PHOTOS - sellPhotos.length;
    if (remainingSlots <= 0) {
      setPhotoError(`Maximum ${MAX_SELL_PHOTOS} photos allowed.`);
      notify(`Maximum ${MAX_SELL_PHOTOS} bike photos reached.`);
      return;
    }

    const slice = incoming.slice(0, remainingSlots);
    const converted: SellPhotoItem[] = [];
    for (let i = 0; i < slice.length; i += 1) {
      const f = slice[i];
      try {
        const dataUrl = await compressBikePhotoToDataUrl(f);
        converted.push({
          id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
          name: f.name || `bike-photo-${i + 1}.jpg`,
          dataUrl,
        });
      } catch {
        // Skip unreadable file
      }
    }

    if (converted.length > 0) {
      setSellPhotos((prev) => [...prev, ...converted].slice(0, MAX_SELL_PHOTOS));
      setPhotoError(null);
      if (incoming.length > remainingSlots) {
        notify(`Added ${converted.length} photos (capped at ${MAX_SELL_PHOTOS} photos).`);
      }
    }
  };

  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await addBikePhotoFiles(e.target.files);
    }
    e.target.value = '';
  };

  const handleDropPhotos = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingPhotos(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await addBikePhotoFiles(e.dataTransfer.files);
    }
  };

  const removeSellPhoto = (id: string) => {
    setSellPhotos((prev) => prev.filter((item) => item.id !== id));
  };

  const getTradeInWhatsAppDigits = (): string => {
    const raw = (sitePhones?.sections?.tradeIn || '').trim() || '919666249691';
    const digits = raw.replace(/\D/g, '');
    if (digits.length === 10) return `91${digits}`;
    return digits || '919666249691';
  };

  const handleSellFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = sellerPhone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      notify('Please enter a valid 10-digit WhatsApp mobile number.');
      return;
    }
    if (sellPhotos.length === 0) {
      setPhotoError('Please upload at least 1 photo of your bike (Front, Side, or Odometer) before submitting.');
      notify('Please upload current bike photos for valuation.');
      return;
    }

    setSubmittingLead(true);
    setPhotoError(null);

    const ticketId = `ADM-SELL-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowIso = new Date().toISOString();
    const previewUrls = sellPhotos.map((p) => p.dataUrl);

    const leadPayload = {
      ticket_id: ticketId,
      type: 'sell_bike_15min_lead',
      name: sellerName.trim(),
      phone: cleanPhone,
      bike_model: sellBikeModel.trim(),
      year: sellYear.trim(),
      km: sellKm.trim(),
      expected_price: sellExpectedPrice.trim(),
      condition: sellCondition,
      photos_count: sellPhotos.length,
      photo_previews: previewUrls,
      notes: sellNotes.trim(),
      status: 'New Lead',
      created_at: nowIso,
    };

    const waMsg = [
      `*ADARSH MOTORS — 15-Min Sell Valuation Request*`,
      `*Ticket ID:* ${ticketId}`,
      `*Owner Name:* ${leadPayload.name}`,
      `*WhatsApp Mobile:* +91 ${leadPayload.phone}`,
      `*Make & Model:* ${leadPayload.bike_model}`,
      `*Year of Reg.:* ${leadPayload.year}`,
      `*Total KM:* ${leadPayload.km} km`,
      `*Expected Price:* ${leadPayload.expected_price}`,
      `*Condition:* ${leadPayload.condition}`,
      `*Bike Photos Uploaded:* ${sellPhotos.length} photos attached on portal (sending photos next)`,
      `*Additional Details / Upgrades:* ${leadPayload.notes || 'None'}`,
    ].join('\n');

    const waDigits = getTradeInWhatsAppDigits();
    openExternalUrl(`https://wa.me/${waDigits}?text=${encodeURIComponent(waMsg)}`);

    await insertLeadToSupabase(leadPayload);
    if (onLeadSubmitted) onLeadSubmitted();

    setSubmittedTicket({
      ticketId,
      ownerName: leadPayload.name,
      phone: leadPayload.phone,
      bikeModel: leadPayload.bike_model,
      year: leadPayload.year,
      km: leadPayload.km,
      expectedPrice: leadPayload.expected_price,
      condition: leadPayload.condition,
      photos: [...sellPhotos],
      waMessage: waMsg,
      waDigits,
      submittedAt: nowIso,
    });

    setSubmittingLead(false);
    notify(`Ticket ${ticketId} created! Opening WhatsApp to Adarsh Motors.`);
  };

  const handleResetSellTicket = () => {
    setSubmittedTicket(null);
    setSellerName('');
    setSellerPhone('');
    setSellBikeModel('');
    setSellYear('');
    setSellKm('');
    setSellExpectedPrice('');
    setSellNotes('');
    setSellPhotos([]);
    setPhotoError(null);
  };

  const handleShareSellPage = () => {
    const base = sitePhones ? getShareBaseUrl(sitePhones) : window.location.origin + window.location.pathname;
    const shareUrl = `${base}?section=sell`;
    if (navigator.share) {
      navigator
        .share({ title: 'Sell Your Bike in 15 Mins · Adarsh Motors', url: shareUrl })
        .catch(() => {
          navigator.clipboard?.writeText(shareUrl);
          notify('Sell valuation link copied!');
        });
    } else {
      navigator.clipboard?.writeText(shareUrl);
      notify('Sell valuation link copied!');
    }
  };

  const runValuation = (customInput?: OBVValuationInput, shouldScroll = true) => {
    const input: OBVValuationInput = customInput || {
      mode,
      city,
      intent,
      counterparty,
      targetCondition,
      primary,
      exchangeTarget,
      resaleYear,
      expectedKmPerYear,
      leaseMonths,
      monthlyMileageLimit,
    };
    const nextRes = calculateOBVValuation(input);
    setResult(nextRes);
    const updatedHistory = saveRecentOBVSearch(nextRes);
    setRecentSearches(updatedHistory);
    if (shouldScroll) {
      requestAnimationFrame(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }
  };

  const handleReset = () => {
    const defaultPrimary = getDefaultSelection('Superbikes & Cruisers');
    setCity('Hyderabad');
    setIntent('sell');
    setCounterparty('dealer');
    setTargetCondition('used');
    setPrimary(defaultPrimary);
    setExchangeTarget({
      category: 'Superbikes & Cruisers',
      make: 'BMW',
      model: 'S 1000 RR',
      year: 2024,
      trim: 'Pro Package DDC',
      kmDriven: 2500,
      ownerSerial: '1st Owner',
    });
    setResaleYear(2029);
    setExpectedKmPerYear(5000);
    setLeaseMonths(36);
    setMonthlyMileageLimit(1000);
    setResult(
      calculateOBVValuation({
        mode,
        city: 'Hyderabad',
        intent: 'sell',
        counterparty: 'dealer',
        targetCondition: 'used',
        primary: defaultPrimary,
      })
    );
  };

  const handleReCheckRecent = (item: OBVRecentSearch) => {
    const inp = item.input;
    setMode(inp.mode);
    setCity(inp.city);
    setIntent(inp.intent);
    setCounterparty(inp.counterparty);
    setTargetCondition(inp.targetCondition);
    setPrimary(inp.primary);
    if (inp.exchangeTarget) setExchangeTarget(inp.exchangeTarget);
    if (inp.resaleYear) setResaleYear(inp.resaleYear);
    if (inp.expectedKmPerYear) setExpectedKmPerYear(inp.expectedKmPerYear);
    if (inp.leaseMonths) setLeaseMonths(inp.leaseMonths);
    if (inp.monthlyMileageLimit) setMonthlyMileageLimit(inp.monthlyMileageLimit);
    runValuation(inp, true);
  };

  const prefillTopSellFormAndScroll = (data: {
    bikeModel?: string;
    year?: string;
    km?: string;
    expectedPrice?: string;
    notes?: string;
  }) => {
    setSubmittedTicket(null);
    if (data.bikeModel) setSellBikeModel(data.bikeModel);
    if (data.year) setSellYear(data.year);
    if (data.km !== undefined) setSellKm(data.km);
    if (data.expectedPrice) setSellExpectedPrice(data.expectedPrice);
    if (data.notes) setSellNotes(data.notes);
    setFormSyncFlash(true);
    setTimeout(() => setFormSyncFlash(false), 2600);
    requestAnimationFrame(() => {
      sellFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    notify('Estimated price pre-filled! Attach up to 8 bike photos above and submit.');
  };

  const handleBookDoorstepInspection = () => {
    const inp = result.inputSnapshot;
    const summaryNotes =
      result.mode === 'exchange' && result.exchangeTargetSummary
        ? `OBV Exchange Quote (${result.city}): Current ${result.primarySummary} est. ${formatINR(result.band.good)} + ₹${(result.exchangeBonus || 0).toLocaleString('en-IN')} bonus toward ${result.exchangeTargetSummary} (Net payable ~${formatINR(result.headlinePrice)})`
        : `OBV Valuation Certificate ${result.id} (${result.purposeLabel}, ${result.ownerSerial}, ${result.city}): Fair ${formatINR(result.band.fair)} | Good ${formatINR(result.band.good)} | Excellent ${formatINR(result.band.excellent)}`;

    prefillTopSellFormAndScroll({
      bikeModel: result.primarySummary,
      year: String(inp.primary.year),
      km: String(inp.mode === 'new' ? 0 : inp.primary.kmDriven),
      expectedPrice: formatINR(result.band.good),
      notes: summaryNotes,
    });
  };

  const handleRegSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = regNo.trim().toUpperCase();
    prefillTopSellFormAndScroll({
      bikeModel: cleaned ? `Reg: ${cleaned}` : result.primarySummary,
      notes: cleaned ? `Registration No: ${cleaned} · Requesting 15-min IMPS offer` : undefined,
    });
  };

  const visibleStories =
    activeStoryFilter === 'All Stories'
      ? SOLD_STORIES
      : SOLD_STORIES.filter((s) => s.tag === activeStoryFilter);

  const hidePrimaryYearKm =
    mode === 'new' || ((mode === 'future' || mode === 'residual') && targetCondition === 'new');

  return (
    <div className="bg-[#F8FAFC] pb-20 md:pb-10">
      {/* Top Hero: Sell Your Bike in 15 Mins Lead & Photo Submission Card */}
      <section className="bg-gradient-to-b from-[#FFF5F5] via-[#F8FAFC] to-[#F8FAFC] pt-4 sm:pt-7 pb-8 px-3.5 sm:px-6 lg:px-8 border-b border-slate-200/80">
        <div
          ref={sellFormRef}
          className={`max-w-3xl mx-auto bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-xl transition-all duration-300 border ${
            formSyncFlash
              ? 'border-[#991B1B] ring-4 ring-red-100'
              : 'border-slate-200/90'
          }`}
        >
          <div className="flex items-start justify-between gap-3 mb-5">
            <div className="space-y-1">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#991B1B]">
                FASTEST TWO-WHEELER VALUATION
              </div>
              <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#0F172A] tracking-tight leading-tight">
                Sell Your Bike in 15 Mins
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 max-w-xl leading-relaxed">
                Best market price guaranteed. Submit your vehicle photos for quick valuation,
                instant bank transfer, and zero brokerage.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleShareSellPage}
                title="Share Sell Valuation Form"
                aria-label="Share Sell Valuation Form"
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer transition"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  calculatorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                title="Jump to Vehicle Pricing Calculator"
                className="h-9 px-3 rounded-full bg-[#0F172A] hover:bg-slate-800 text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
              >
                <Calculator className="w-3.5 h-3.5 text-red-400" />
                <span className="hidden sm:inline">Price Calculator</span>
              </button>
            </div>
          </div>

          {submittedTicket ? (
            <div className="bg-[#F8FAFC] border border-emerald-200 rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                      Valuation Ticket Queued · Admin Desk Synced
                    </div>
                    <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A] tabular-nums">
                      Ticket #{submittedTicket.ticketId}
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Our buyer desk will call{' '}
                      <span className="font-bold text-[#0F172A] tabular-nums">
                        +91 {submittedTicket.phone}
                      </span>{' '}
                      within 15 minutes with your confirmed offer.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-white border border-slate-200 rounded-xl p-3">
                  <div className="text-[11px] text-slate-500">Vehicle</div>
                  <div className="font-extrabold text-[#0F172A] mt-0.5 truncate">
                    {submittedTicket.bikeModel}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3">
                  <div className="text-[11px] text-slate-500">Year &amp; KM</div>
                  <div className="font-extrabold text-[#0F172A] mt-0.5 tabular-nums">
                    {submittedTicket.year} · {submittedTicket.km} km
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3">
                  <div className="text-[11px] text-slate-500">Expected Price</div>
                  <div className="font-extrabold text-[#991B1B] mt-0.5 tabular-nums">
                    {submittedTicket.expectedPrice}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3">
                  <div className="text-[11px] text-slate-500">Condition</div>
                  <div className="font-bold text-[#0F172A] mt-0.5 truncate">
                    {submittedTicket.condition}
                  </div>
                </div>
              </div>

              {submittedTicket.photos.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-700 tabular-nums">
                    Uploaded Photos ({submittedTicket.photos.length}/{MAX_SELL_PHOTOS})
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                    {submittedTicket.photos.map((photo) => (
                      <div
                        key={photo.id}
                        className="aspect-square rounded-lg overflow-hidden border border-slate-200 bg-white"
                      >
                        <img
                          src={photo.dataUrl}
                          alt={photo.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    openExternalUrl(
                      `https://wa.me/${submittedTicket.waDigits}?text=${encodeURIComponent(
                        submittedTicket.waMessage
                      )}`
                    )
                  }
                  className="flex-1 h-11 px-4 rounded-xl bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition"
                >
                  <Handshake className="w-4 h-4" />
                  <span>Open WhatsApp Chat (+91 96662 49691)</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetSellTicket}
                  className="h-11 px-4 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs sm:text-sm font-bold text-[#0F172A] cursor-pointer transition"
                >
                  Submit Another Bike
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSellFormSubmit} className="space-y-4">
              {/* Row 1: Name & Mobile */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                    Your Name <span className="text-[#991B1B]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={sellerName}
                    onChange={(e) => setSellerName(e.target.value)}
                    placeholder="Owner name"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#991B1B] focus:bg-white text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                    Mobile Number (WhatsApp) <span className="text-[#991B1B]">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    value={sellerPhone}
                    onChange={(e) => setSellerPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="10-digit mobile number"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#991B1B] focus:bg-white text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none tabular-nums transition"
                  />
                </div>
              </div>

              {/* Row 2: Make & Model, Year of Reg., Total KM */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                    Make &amp; Model <span className="text-[#991B1B]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={sellBikeModel}
                    onChange={(e) => setSellBikeModel(e.target.value)}
                    placeholder="e.g. Royal Enfield / Z900"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#991B1B] focus:bg-white text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                    Year of Reg. <span className="text-[#991B1B]">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min={2000}
                    max={2026}
                    value={sellYear}
                    onChange={(e) => setSellYear(e.target.value)}
                    placeholder="e.g. 2022"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#991B1B] focus:bg-white text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none tabular-nums transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                    Total KM <span className="text-[#991B1B]">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={sellKm}
                    onChange={(e) => setSellKm(e.target.value)}
                    placeholder="e.g. 8500"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#991B1B] focus:bg-white text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none tabular-nums transition"
                  />
                </div>
              </div>

              {/* Row 3: Expected Price & Current Vehicle Condition */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                    Expected Price (₹ INR) <span className="text-[#991B1B]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={sellExpectedPrice}
                    onChange={(e) => setSellExpectedPrice(e.target.value)}
                    placeholder="e.g. ₹4,50,000"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#991B1B] focus:bg-white text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none tabular-nums transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                    Current Vehicle Condition <span className="text-[#991B1B]">*</span>
                  </label>
                  <select
                    value={sellCondition}
                    onChange={(e) => setSellCondition(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#991B1B] focus:bg-white text-sm font-semibold text-[#0F172A] focus:outline-none cursor-pointer transition"
                  >
                    <option value="Very Good (Clean / Well maintained)">
                      Very Good (Clean / Well maintained)
                    </option>
                    <option value="Good (Minor wear)">Good (Minor wear)</option>
                    <option value="Fair (Needs servicing)">Fair (Needs servicing)</option>
                    <option value="Excellent (Like New / Mint)">
                      Excellent (Like New / Mint)
                    </option>
                  </select>
                </div>
              </div>

              {/* Photo Upload Box matching Reference Screenshot */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingPhotos(true);
                }}
                onDragLeave={() => setIsDraggingPhotos(false)}
                onDrop={handleDropPhotos}
                className={`bg-[#F8FAFC] border rounded-2xl p-4 sm:p-5 space-y-3 transition ${
                  photoError
                    ? 'border-[#991B1B] bg-red-50/30'
                    : isDraggingPhotos
                      ? 'border-[#991B1B] bg-red-50/40'
                      : 'border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-[#0F172A] flex items-center gap-2">
                      <Camera className="w-4 h-4 text-[#991B1B] shrink-0" />
                      <span>Upload Photos of Current Bike Condition</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Front, Rear, Odometer reading, Left &amp; Right angles
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-[11px] font-mono font-bold text-slate-600 tabular-nums shrink-0">
                    {sellPhotos.length} / {MAX_SELL_PHOTOS} photos
                  </span>
                </div>

                {/* Two Explicit Gallery/Camera & Browse PC Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => cameraGalleryInputRef.current?.click()}
                    className="h-11 px-4 rounded-xl bg-white hover:bg-red-50/70 border border-slate-200 hover:border-red-300 text-xs sm:text-sm font-bold text-[#0F172A] inline-flex items-center justify-center gap-2 cursor-pointer transition shadow-2xs"
                  >
                    <ImagePlus className="w-4 h-4 text-[#991B1B]" />
                    <span>Choose from Gallery / Camera</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => browseFilesInputRef.current?.click()}
                    className="h-11 px-4 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 hover:border-slate-300 text-xs sm:text-sm font-bold text-[#0F172A] inline-flex items-center justify-center gap-2 cursor-pointer transition shadow-2xs"
                  >
                    <Laptop className="w-4 h-4 text-slate-700" />
                    <span>Choose Files / Browse PC</span>
                  </button>
                </div>

                <input
                  ref={cameraGalleryInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  multiple
                  onChange={handleFileInputChange}
                  className="hidden"
                />
                <input
                  ref={browseFilesInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileInputChange}
                  className="hidden"
                />

                {/* Drag-and-Drop Zone + Thumbnail Grid */}
                {sellPhotos.length === 0 ? (
                  <button
                    type="button"
                    onClick={() => browseFilesInputRef.current?.click()}
                    className="w-full py-5 px-4 rounded-xl border border-dashed border-slate-300 hover:border-[#991B1B] bg-white/70 flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer transition"
                  >
                    <UploadCloud className="w-6 h-6 text-slate-400" />
                    <span className="text-xs font-medium text-slate-500">
                      Tap buttons above or drop bike photos here
                    </span>
                  </button>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                    {sellPhotos.map((photo, idx) => (
                      <div
                        key={photo.id}
                        className="relative aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-white group"
                      >
                        <img
                          src={photo.dataUrl}
                          alt={`Bike photo ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeSellPhoto(photo.id)}
                          aria-label={`Remove photo ${idx + 1}`}
                          className="absolute top-1.5 right-1.5 w-7 h-7 rounded-lg bg-[#0F172A]/85 hover:bg-[#991B1B] text-white flex items-center justify-center cursor-pointer transition shadow-sm"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                    {sellPhotos.length < MAX_SELL_PHOTOS && (
                      <button
                        type="button"
                        onClick={() => browseFilesInputRef.current?.click()}
                        className="aspect-[4/3] rounded-xl border border-dashed border-slate-300 hover:border-[#991B1B] bg-white flex flex-col items-center justify-center gap-1 text-[11px] font-bold text-slate-500 hover:text-[#991B1B] cursor-pointer transition"
                      >
                        <UploadCloud className="w-4 h-4" />
                        <span>Add More</span>
                      </button>
                    )}
                  </div>
                )}

                {photoError && (
                  <p className="text-xs font-semibold text-[#991B1B]">{photoError}</p>
                )}
              </div>

              {/* Additional Details / Upgrades */}
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                  Additional Details / Upgrades (Optional)
                </label>
                <textarea
                  rows={2}
                  value={sellNotes}
                  onChange={(e) => setSellNotes(e.target.value)}
                  placeholder="e.g. Single owner, aftermarket exhaust, full service record with authorized dealer..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#991B1B] focus:bg-white text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none transition"
                />
              </div>

              <button
                type="submit"
                disabled={submittingLead}
                className="w-full h-12 sm:h-[52px] rounded-xl bg-[#991B1B] hover:bg-[#7F1D1D] disabled:opacity-70 text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer transition shadow-md"
              >
                <Handshake className="w-4 h-4" />
                <span>
                  {submittingLead
                    ? 'Submitting Valuation...'
                    : 'SUBMIT VALUATION & SEND VIA WHATSAPP'}
                </span>
              </button>
            </form>
          )}
        </div>
      </section>

      {/* OBV Multi-Mode Vehicle Pricing Calculator Header & Workspace */}
      <section
        ref={calculatorRef}
        className="bg-[#0F172A] text-white pt-7 pb-8 px-3.5 sm:px-6 lg:px-8"
      >
        <div className="max-w-5xl mx-auto space-y-5">
          <div className="text-center space-y-1.5">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-red-400">
              Adarsh OBV Algorithmic Pricing Engine · 2005–2026 Indian Database
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Vehicle Pricing Calculator
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto">
              Check instant used market prices, new on-road quotes, exchange upgrade differences,
              5-year resale forecasts &amp; lease residual values across bikes, scooters, EVs &amp; cars.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Left/Main Card: 5-Tab OBV Calculator Form */}
            <div className="lg:col-span-7 bg-white text-[#0F172A] rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border border-slate-200">
              <div className="border-b border-slate-200 bg-white px-2 sm:px-4 pt-2 flex items-center gap-1 overflow-x-auto no-scrollbar">
                {OBV_TABS.map((tab) => {
                  const active = mode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setMode(tab.id)}
                      className={`relative px-3 sm:px-4 py-3 text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition ${
                        active ? 'text-[#991B1B]' : 'text-slate-500 hover:text-[#0F172A]'
                      }`}
                    >
                      <span>{tab.label}</span>
                      {active && (
                        <span className="absolute inset-x-1.5 bottom-0 h-[3px] bg-[#991B1B] rounded-t" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="p-4 sm:p-6 space-y-4">
                <p className="text-xs text-slate-600 text-center font-medium">
                  {activeTabMeta.subtitle}
                </p>

                {/* Mode 1: USED Controls (Sell / Buy + To/From Dealer vs Individual) */}
                {mode === 'used' && (
                  <div className="space-y-3 bg-[#F8FAFC] border border-slate-200 rounded-2xl p-3.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 text-center">
                      I Want To
                    </div>
                    <div className="grid grid-cols-2 gap-2 max-w-xs mx-auto">
                      <button
                        type="button"
                        onClick={() => setIntent('sell')}
                        className={`h-10 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition ${
                          intent === 'sell'
                            ? 'bg-[#991B1B] text-white shadow-xs'
                            : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <Wallet className="w-4 h-4" />
                        <span>Sell</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIntent('buy')}
                        className={`h-10 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition ${
                          intent === 'buy'
                            ? 'bg-[#0F172A] text-white shadow-xs'
                            : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <CarFront className="w-4 h-4" />
                        <span>Buy</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-center gap-5 pt-1">
                      <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0F172A] cursor-pointer">
                        <input
                          type="radio"
                          name="obv-counterparty"
                          checked={counterparty === 'dealer'}
                          onChange={() => setCounterparty('dealer')}
                          className="accent-[#991B1B] w-4 h-4 cursor-pointer"
                        />
                        <span>{intent === 'sell' ? 'To Dealer' : 'From Dealer'}</span>
                      </label>
                      <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0F172A] cursor-pointer">
                        <input
                          type="radio"
                          name="obv-counterparty"
                          checked={counterparty === 'individual'}
                          onChange={() => setCounterparty('individual')}
                          className="accent-[#991B1B] w-4 h-4 cursor-pointer"
                        />
                        <span>{intent === 'sell' ? 'To Individual' : 'From Individual'}</span>
                      </label>
                    </div>
                  </div>
                )}

                {/* Mode 4 & 5: Used Vehicle / New Vehicle Radio */}
                {(mode === 'future' || mode === 'residual') && (
                  <div className="flex items-center justify-center gap-6 bg-[#F8FAFC] border border-slate-200 rounded-xl py-2.5 px-3">
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0F172A] cursor-pointer">
                      <input
                        type="radio"
                        name="obv-start-cond"
                        checked={targetCondition === 'used'}
                        onChange={() => setTargetCondition('used')}
                        className="accent-[#991B1B] w-4 h-4 cursor-pointer"
                      />
                      <span>Used Vehicle</span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0F172A] cursor-pointer">
                      <input
                        type="radio"
                        name="obv-start-cond"
                        checked={targetCondition === 'new'}
                        onChange={() => setTargetCondition('new')}
                        className="accent-[#991B1B] w-4 h-4 cursor-pointer"
                      />
                      <span>New Vehicle</span>
                    </label>
                  </div>
                )}

                {/* Primary Cascading Vehicle Selectors */}
                <VehicleSelectorGrid
                  value={primary}
                  onChange={setPrimary}
                  hideYearAndKm={hidePrimaryYearKm}
                  prefixLabel={mode === 'exchange' ? 'Your Current' : undefined}
                />

                {/* City / Location Selector */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    City / RTO Circle
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-[#991B1B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full h-11 pl-9 pr-3 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#991B1B] text-xs sm:text-sm font-bold text-[#0F172A] focus:outline-none cursor-pointer"
                    >
                      {OBV_CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Mode 3: EXCHANGE WITH Section */}
                {mode === 'exchange' && (
                  <div className="pt-3 border-t border-slate-200 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-[#0F172A] inline-flex items-center gap-1.5">
                        <ArrowLeftRight className="w-4 h-4 text-[#991B1B]" />
                        <span>Exchange With</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F172A] cursor-pointer">
                          <input
                            type="radio"
                            name="obv-exchange-cond"
                            checked={targetCondition === 'used'}
                            onChange={() => setTargetCondition('used')}
                            className="accent-[#991B1B] w-4 h-4 cursor-pointer"
                          />
                          <span>Used Vehicle</span>
                        </label>
                        <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F172A] cursor-pointer">
                          <input
                            type="radio"
                            name="obv-exchange-cond"
                            checked={targetCondition === 'new'}
                            onChange={() => setTargetCondition('new')}
                            className="accent-[#991B1B] w-4 h-4 cursor-pointer"
                          />
                          <span>New Vehicle</span>
                        </label>
                      </div>
                    </div>

                    <VehicleSelectorGrid
                      value={exchangeTarget}
                      onChange={setExchangeTarget}
                      hideYearAndKm={targetCondition === 'new'}
                      prefixLabel="Target Upgrade"
                    />
                  </div>
                )}

                {/* Mode 4: FUTURE PRICE Controls */}
                {mode === 'future' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Resale Year
                      </label>
                      <select
                        value={resaleYear}
                        onChange={(e) => setResaleYear(Number(e.target.value))}
                        className="w-full h-11 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#991B1B] text-xs sm:text-sm font-bold text-[#0F172A] focus:outline-none cursor-pointer tabular-nums"
                      >
                        {[2027, 2028, 2029, 2030, 2031].map((yr) => (
                          <option key={yr} value={yr}>
                            {yr} ({yr - 2026} {yr - 2026 === 1 ? 'Year' : 'Years'} Ahead)
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Expected KMs Driven Per Year
                      </label>
                      <input
                        type="number"
                        min={500}
                        max={60000}
                        step={500}
                        value={expectedKmPerYear}
                        onChange={(e) =>
                          setExpectedKmPerYear(Math.max(500, Number(e.target.value) || 3000))
                        }
                        className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#991B1B] text-xs sm:text-sm font-extrabold text-[#0F172A] focus:outline-none tabular-nums"
                      />
                    </div>
                  </div>
                )}

                {/* Mode 5: RESIDUAL VALUE Controls */}
                {mode === 'residual' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Term of Lease / Loan (Months)
                      </label>
                      <select
                        value={leaseMonths}
                        onChange={(e) => setLeaseMonths(Number(e.target.value))}
                        className="w-full h-11 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#991B1B] text-xs sm:text-sm font-bold text-[#0F172A] focus:outline-none cursor-pointer tabular-nums"
                      >
                        {[12, 24, 36, 48, 60].map((mo) => (
                          <option key={mo} value={mo}>
                            {mo} Months ({mo / 12} {mo === 12 ? 'Yr' : 'Yrs'})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Mileage Limit per Month (km)
                      </label>
                      <input
                        type="number"
                        min={250}
                        max={10000}
                        step={250}
                        value={monthlyMileageLimit}
                        onChange={(e) =>
                          setMonthlyMileageLimit(Math.max(250, Number(e.target.value) || 1000))
                        }
                        className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#991B1B] text-xs sm:text-sm font-extrabold text-[#0F172A] focus:outline-none tabular-nums"
                      />
                    </div>
                  </div>
                )}

                {/* Reset & Calculate Action Buttons */}
                <div className="flex items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="h-11 px-4 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => runValuation(undefined, true)}
                    className="flex-1 h-11 px-5 rounded-xl bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-xs sm:text-sm font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer transition shadow-md"
                  >
                    <Calculator className="w-4 h-4" />
                    <span>Check OBV Valuation</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Live Visual OBV Valuation Result + Quick Reg Number Bar */}
            <div ref={resultRef} className="lg:col-span-5 space-y-4">
              <div className="bg-white text-[#0F172A] rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-2xl border border-slate-200 space-y-4">
                <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                  <div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#991B1B]">
                      {result.purposeLabel} · {result.city}
                    </div>
                    <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A] leading-snug mt-0.5">
                      {result.primarySummary}
                    </h2>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-slate-400 shrink-0">
                    {result.id}
                  </span>
                </div>

                {/* Big Headline Price */}
                <div className="bg-gradient-to-br from-[#FFF5F5] via-white to-slate-50 border border-red-100 rounded-2xl p-4 space-y-1">
                  <div className="text-xs font-bold text-slate-600">{result.headlineLabel}</div>
                  <div className="text-3xl sm:text-4xl font-extrabold text-[#991B1B] tabular-nums tracking-tight">
                    {formatINR(result.headlinePrice)}
                  </div>
                  <div className="text-[11px] font-medium text-slate-500">
                    {result.kmImpactNote}
                  </div>
                </div>

                {/* Visual 3-Condition Price Range Bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                    <span>Valuation Price Band</span>
                    <span className="tabular-nums">Ex-Showroom: {formatINR(result.exShowroomPrice)}</span>
                  </div>

                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden grid grid-cols-3 gap-0.5 p-0.5">
                    <div className="rounded-l-full bg-amber-400" />
                    <div className="bg-[#991B1B]" />
                    <div className="rounded-r-full bg-emerald-500" />
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-2.5">
                      <div className="text-[10px] font-bold text-slate-500">Fair Condition</div>
                      <div className="text-xs sm:text-sm font-extrabold text-[#0F172A] tabular-nums mt-0.5">
                        {formatINR(result.band.fair)}
                      </div>
                    </div>
                    <div className="rounded-xl border-2 border-[#991B1B] bg-red-50/50 p-2.5">
                      <div className="text-[10px] font-extrabold text-[#991B1B]">Good Condition</div>
                      <div className="text-xs sm:text-sm font-extrabold text-[#0F172A] tabular-nums mt-0.5">
                        {formatINR(result.band.good)}
                      </div>
                    </div>
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-2.5">
                      <div className="text-[10px] font-bold text-emerald-700">Excellent</div>
                      <div className="text-xs sm:text-sm font-extrabold text-[#0F172A] tabular-nums mt-0.5">
                        {formatINR(result.band.excellent)}
                      </div>
                    </div>
                  </div>
                </div>

                {result.mode === 'new' && (
                  <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3 text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Ex-Showroom Price</span>
                      <span className="font-bold tabular-nums">{formatINR(result.exShowroomPrice)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">{result.city} RTO &amp; Road Tax</span>
                      <span className="font-bold tabular-nums">{formatINR(result.roadTaxEstimate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Comprehensive Insurance</span>
                      <span className="font-bold tabular-nums">{formatINR(result.insuranceEstimate)}</span>
                    </div>
                    <div className="flex justify-between pt-1.5 border-t border-slate-200 font-extrabold text-[#0F172A]">
                      <span>Estimated On-Road</span>
                      <span className="text-[#991B1B] tabular-nums">{formatINR(result.onRoadPrice)}</span>
                    </div>
                  </div>
                )}

                {result.mode === 'exchange' && result.exchangeTargetSummary && (
                  <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3 text-xs space-y-1.5">
                    <div className="font-extrabold text-[#0F172A]">Exchange Upgrade Summary</div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-600 truncate">{result.exchangeTargetSummary}</span>
                      <span className="font-bold tabular-nums shrink-0">
                        {formatINR(result.exchangeTargetPrice || 0)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Current Trade-In Quote</span>
                      <span className="font-bold text-emerald-700 tabular-nums">
                        - {formatINR(result.band.good)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Adarsh Exchange Bonus</span>
                      <span className="font-bold text-emerald-700 tabular-nums">
                        - {formatINR(result.exchangeBonus || 0)}
                      </span>
                    </div>
                  </div>
                )}

                {result.mode === 'future' && result.futureTrajectory && (
                  <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3 space-y-2">
                    <div className="text-xs font-extrabold text-[#0F172A] flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5 text-[#991B1B]" />
                      <span>5-Year Resale Trajectory</span>
                    </div>
                    <div className="space-y-1.5">
                      {result.futureTrajectory.map((pt) => {
                        const pct = Math.max(
                          12,
                          Math.min(100, Math.round((pt.good / Math.max(1, result.onRoadPrice)) * 100))
                        );
                        const isTarget = pt.year === result.resaleYear;
                        return (
                          <div key={pt.year} className="space-y-0.5">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className={isTarget ? 'font-extrabold text-[#991B1B]' : 'font-semibold text-slate-600'}>
                                {pt.year} · {pt.projectedKm.toLocaleString('en-IN')} km
                              </span>
                              <span className="font-extrabold text-[#0F172A] tabular-nums">
                                {formatINR(pt.good)}
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${isTarget ? 'bg-[#991B1B]' : 'bg-[#0F172A]'}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {result.mode === 'residual' && (
                  <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3 text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Lease / Loan Term</span>
                      <span className="font-bold tabular-nums">{result.leaseMonths} Months</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Value Retained vs Ex-Showroom</span>
                      <span className="font-extrabold text-emerald-700 tabular-nums">
                        {result.residualPercentOfBase}% Retained
                      </span>
                    </div>
                  </div>
                )}

                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setCertificateOpen(true)}
                    className="w-full h-11 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition"
                  >
                    <Download className="w-4 h-4 text-red-400" />
                    <span>Download Valuation Certificate</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleBookDoorstepInspection}
                    className="w-full h-11 rounded-xl bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition shadow-sm"
                  >
                    <ClipboardCheck className="w-4 h-4" />
                    <span>Book Free Doorstep Inspection at Adarsh Motors</span>
                  </button>
                </div>

                <p className="text-[11px] leading-relaxed text-amber-800 bg-amber-50 border border-amber-200/90 rounded-xl px-3 py-2 flex items-start gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    <strong className="font-bold">Indicative Estimate Only:</strong> Final price
                    depends on official physical inspection and actual vehicle condition at Adarsh
                    Motors.
                  </span>
                </p>
              </div>

              {/* Compact IND Reg No Quick Quote Box */}
              <form
                onSubmit={handleRegSubmit}
                className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 space-y-2"
              >
                <div className="text-[11px] font-bold text-slate-300">
                  Have a registration number? Get a 15-min IMPS offer:
                </div>
                <div className="flex gap-2">
                  <div className="flex-1 flex items-center bg-white rounded-xl overflow-hidden h-10">
                    <div className="px-2.5 h-full bg-[#991B1B] text-white flex items-center justify-center text-[10px] font-extrabold tracking-widest shrink-0">
                      IND
                    </div>
                    <input
                      type="text"
                      value={regNo}
                      onChange={(e) => setRegNo(e.target.value.toUpperCase())}
                      placeholder="TS 09 EX 9901"
                      className="flex-1 px-3 h-full bg-transparent text-xs font-extrabold uppercase tracking-wider text-[#0F172A] placeholder:text-slate-400 focus:outline-none min-w-0"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-10 px-4 rounded-xl bg-white hover:bg-red-50 text-[#0F172A] text-xs font-extrabold cursor-pointer shrink-0 transition"
                  >
                    Get Quote
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Clear Valuation Disclaimer Note at the Bottom of Calculator Section */}
          <div className="rounded-2xl bg-amber-500/12 border border-amber-400/40 px-4 py-3.5 sm:px-5 sm:py-4 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center shrink-0 mt-0.5">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="space-y-1 text-left">
              <div className="text-xs sm:text-[13px] font-extrabold uppercase tracking-wider text-amber-300">
                Note: Indicative Estimate Only — Not a Fixed Market Quote
              </div>
              <p className="text-xs sm:text-[13px] text-slate-200 leading-relaxed">
                The pricing shown above is an approximate estimate generated purely for basic
                knowledge and general reference. It is not a fixed market value or a final binding
                offer. The actual buying or selling price will be confirmed only after an official
                in-person inspection at Adarsh Motors based on your vehicle&apos;s physical
                condition, engine health, service history, tyre wear, accidental checks, and RC
                verification.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Price Checks (localStorage) + Configurable Sponsor / Ad Banner Slot */}
      <section className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-7 space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <History className="w-5 h-5 text-[#991B1B] shrink-0" />
              <div className="min-w-0">
                <h2 className="text-base sm:text-xl font-extrabold text-[#0F172A]">
                  Recent Price Checks
                </h2>
                <p className="text-xs text-slate-500 truncate">
                  Your saved OBV valuations—tap to re-check live pricing anytime.
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold text-slate-500 tabular-nums whitespace-nowrap shrink-0">
              {recentSearches.length} Saved
            </span>
          </div>

          <div className="flex lg:grid lg:grid-cols-4 gap-3 overflow-x-auto no-scrollbar pb-1">
            {recentSearches.map((item) => (
              <div
                key={item.id}
                className="min-w-[260px] lg:min-w-0 bg-white border border-slate-200 rounded-2xl p-3.5 shadow-2xs flex flex-col justify-between gap-3 shrink-0"
              >
                <div className="flex items-start gap-3">
                  <div className="w-16 h-14 rounded-xl bg-[#F8FAFC] border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        onError={(e) => {
                          const el = e.currentTarget as HTMLImageElement;
                          el.onerror = null;
                          el.src = DEFAULT_BIKE_FALLBACK_IMG;
                        }}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <CarFront className="w-7 h-7 text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="text-xs sm:text-sm font-extrabold text-[#0F172A] line-clamp-1">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-2 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Gauge className="w-3 h-3 text-[#991B1B]" />
                        {item.kmDriven.toLocaleString('en-IN')} km
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        {item.year}
                      </span>
                    </div>
                    <div className="text-[11px] font-semibold text-slate-600 truncate">
                      {item.purposeLabel} · {item.city}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <div>
                    <div className="text-xs sm:text-sm font-extrabold text-[#991B1B] tabular-nums">
                      {formatINR(item.headlinePrice)}
                    </div>
                    <div className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5" />
                      <span>{formatRelativeTime(item.checkedAtIso)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleReCheckRecent(item)}
                    className="h-8 px-3 rounded-lg bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-[11px] font-extrabold cursor-pointer transition shrink-0"
                  >
                    Re-Check Price
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Configurable Sponsor / AdSense / AdMob Monetization Slot */}
        <div
          data-ad-slot={adsenseSlot || 'adarsh-obv-calculator-banner'}
          data-ad-client={adsenseClient || 'unconfigured'}
          className="rounded-2xl sm:rounded-3xl border border-slate-200 bg-gradient-to-r from-[#0F172A] via-slate-900 to-[#1E293B] text-white p-4 sm:p-6 shadow-sm"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-400">
                <Megaphone className="w-3.5 h-3.5" />
                <span>Sponsored Partner Slot · AdSense / Brand Ready</span>
              </div>
              <h3 className="text-base sm:text-xl font-extrabold">
                Upgrade Today with 90% Pre-Approved Superbike Loans (10.5% APR)
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                Trading in or buying? Unlock 2-hour spot loan approval + zero foreclosure charges with
                Adarsh FinServe &amp; partner banks.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onChangeView('loans')}
                className="h-10 px-4 rounded-xl bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-xs font-extrabold cursor-pointer transition inline-flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Check Instant Loan Offer</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeView('explore')}
                className="h-10 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold cursor-pointer transition"
              >
                Browse Certified Stock
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Sell Your Bike in 3 Simple Steps */}
      <section className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-7">
        <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A] mb-3">
          Sell your bike in 3 simple steps
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {[
            {
              step: '01',
              title: 'Quick Price Estimate',
              desc: 'Use the OBV Calculator or registration lookup for an instant fair market quote.',
              icon: Calculator,
            },
            {
              step: '02',
              title: 'Free Doorstep Inspection',
              desc: 'Master technician checks 150 points at your home or office.',
              icon: ClipboardCheck,
            },
            {
              step: '03',
              title: 'Same-Day IMPS Payout',
              desc: 'Instant bank transfer before handover with legal RC transfer.',
              icon: BadgeIndianRupee,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 shadow-2xs"
              >
                <div className="w-10 h-10 rounded-xl bg-red-50 text-[#991B1B] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] font-extrabold text-[#991B1B] uppercase tracking-wider">
                    Step {item.step}
                  </div>
                  <div className="text-sm sm:text-base font-extrabold text-[#0F172A]">
                    {item.title}
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Trusted Across India Dark Strip */}
      <section className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-7">
        <div className="rounded-2xl sm:rounded-3xl bg-[#0F172A] text-white p-5 sm:p-7">
          <div className="text-xs font-extrabold uppercase tracking-wider text-red-400 mb-1">
            Trusted by riders across India
          </div>
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div>
              <div className="text-xl sm:text-3xl font-extrabold text-white tabular-nums">
                50,000+
              </div>
              <div className="text-[11px] sm:text-xs text-slate-300">Machines Delivered</div>
            </div>
            <div>
              <div className="text-xl sm:text-3xl font-extrabold text-white tabular-nums">
                25+ Yrs
              </div>
              <div className="text-[11px] sm:text-xs text-slate-300">Serving Since 2001</div>
            </div>
            <div>
              <div className="text-xl sm:text-3xl font-extrabold text-amber-400 tabular-nums inline-flex items-center gap-1">
                <span>4.9</span>
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              </div>
              <div className="text-[11px] sm:text-xs text-slate-300">Verified Seller Rating</div>
            </div>
          </div>
        </div>
      </section>

      {/* Sold Rider Stories */}
      <section className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-7">
        <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A] mb-3">
          Sold Rider Stories
        </h2>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3">
          {STORY_FILTERS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setActiveStoryFilter(tag)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition ${
                activeStoryFilter === tag
                  ? 'bg-[#991B1B] text-white'
                  : 'bg-white border border-slate-200 text-[#0F172A]'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {visibleStories.map((story) => (
            <div
              key={story.name}
              className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2 shadow-2xs"
            >
              <div className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#991B1B] uppercase">
                <Award className="w-3 h-3" />
                <span>Sold &amp; Settled</span>
              </div>
              <div className="text-xs font-extrabold text-[#0F172A]">{story.bike}</div>
              <p className="text-xs text-slate-600 leading-relaxed">&ldquo;{story.quote}&rdquo;</p>
              <div className="text-[11px] font-bold text-[#0F172A] pt-1 border-t border-slate-100">
                {story.name}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Explore Other Services */}
      <section className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-7">
        <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A] mb-3">
          Explore Other Services
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => onChangeView('accessories')}
            className="bg-white border border-slate-200 hover:border-[#991B1B] rounded-2xl p-4 text-left flex items-center justify-between gap-3 cursor-pointer transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-50 text-[#991B1B] flex items-center justify-center shrink-0">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-extrabold text-[#0F172A]">Parts &amp; Service Kits</div>
                <div className="text-xs text-slate-500">OEM spares &amp; riding gear</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={() => onChangeView('service')}
            className="bg-white border border-slate-200 hover:border-[#991B1B] rounded-2xl p-4 text-left flex items-center justify-between gap-3 cursor-pointer transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-[#0F172A] flex items-center justify-center shrink-0">
                <Wrench className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-extrabold text-[#0F172A]">Dyno &amp; Service</div>
                <div className="text-xs text-slate-500">150-pt inspection &amp; Motul care</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={() => onChangeView('loans')}
            className="bg-white border border-slate-200 hover:border-[#991B1B] rounded-2xl p-4 text-left flex items-center justify-between gap-3 cursor-pointer transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-extrabold text-[#0F172A]">Superbike Loans</div>
                <div className="text-xs text-slate-500">Up to 90% on-road financing</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </button>
        </div>
      </section>

      <ValuationCertificateModal
        result={certificateOpen ? result : null}
        onClose={() => setCertificateOpen(false)}
        onBookInspection={handleBookDoorstepInspection}
      />
    </div>
  );
};
