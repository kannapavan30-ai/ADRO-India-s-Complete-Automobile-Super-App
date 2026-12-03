import React, { useEffect, useMemo, useState } from 'react';
import {
  Car,
  Check,
  Cog,
  Disc,
  Droplet,
  Filter,
  Flame,
  Lightbulb,
  Loader2,
  MessageCircle,
  Plus,
  Search,
  Share2,
  Shield,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Wrench,
  X,
  Bike as BikeIcon,
} from 'lucide-react';
import type { Accessory, SitePhones } from '../types';
import {
  buildAccessoryShareUrl,
  formatINR,
  openWhatsApp,
} from '../lib/helpers';
import {
  PART_CATEGORIES,
  buildAllStoreParts,
  detectVehicleFromPlateForParts,
  doesPartMatchVehicleSelection,
  getDefaultVehiclePartsSelection,
  getMakesForPartsGroup,
  getModelsForPartsMake,
  type CartItem,
  type PartCategoryId,
  type PartTypeFilter,
  type PartsVehicleGroup,
  type StorePartItem,
  type VehiclePartsSelection,
} from '../lib/partsCatalog';
import { getYearsForModel } from '../lib/obvService';
import { PartVisual } from './PartVisual';
import { ServiceKitModal } from './ServiceKitModal';

interface AccessoriesSectionProps {
  accessories: Accessory[];
  category: string;
  onCategoryChange: (cat: string) => void;
  onOpenAccessoryDetail: (acc: Accessory) => void;
  onShareLink: (title: string, url: string, toastMsg: string) => void;
  sitePhones: SitePhones;
  cartItems: CartItem[];
  onAddPartToCart: (part: StorePartItem) => void;
  onAddAllToCart: (parts: StorePartItem[]) => void;
  onOpenCart: () => void;
  onShowToast: (msg: string) => void;
}

type SearchHubMode = 'vehicle' | 'plate' | 'keyword';

const CATEGORY_ICONS: Record<Exclude<PartCategoryId, 'all'>, React.ReactNode> = {
  maintenance: <Wrench className="w-5 h-5" />,
  filters: <Filter className="w-5 h-5" />,
  brakes: <Disc className="w-5 h-5" />,
  oils: <Droplet className="w-5 h-5" />,
  lighting: <Lightbulb className="w-5 h-5" />,
  exhaust: <Flame className="w-5 h-5" />,
  'tyres-chains': <Cog className="w-5 h-5" />,
  'gear-helmets': <Shield className="w-5 h-5" />,
};

function mapExternalCategoryProp(cat: string): PartCategoryId {
  const lower = (cat || 'all').trim().toLowerCase();
  if (lower === 'all') return 'all';
  if (
    lower === 'maintenance' ||
    lower === 'filters' ||
    lower === 'brakes' ||
    lower === 'oils' ||
    lower === 'lighting' ||
    lower === 'exhaust' ||
    lower === 'tyres-chains' ||
    lower === 'gear-helmets'
  ) {
    return lower as PartCategoryId;
  }
  if (lower.includes('exhaust') || lower.includes('performance')) return 'exhaust';
  if (lower.includes('gear') || lower.includes('helmet') || lower.includes('protect')) {
    return 'gear-helmets';
  }
  if (lower.includes('brake')) return 'brakes';
  if (lower.includes('oil') || lower.includes('fluid')) return 'oils';
  if (lower.includes('filter')) return 'filters';
  if (lower.includes('tire') || lower.includes('tyre') || lower.includes('chain')) {
    return 'tyres-chains';
  }
  return 'all';
}

export const AccessoriesSection: React.FC<AccessoriesSectionProps> = ({
  accessories,
  category,
  onCategoryChange,
  onOpenAccessoryDetail,
  onShareLink,
  sitePhones,
  cartItems,
  onAddPartToCart,
  onAddAllToCart,
  onOpenCart,
  onShowToast,
}) => {
  const [hubMode, setHubMode] = useState<SearchHubMode>('vehicle');
  const [vehicleDraft, setVehicleDraft] = useState<VehiclePartsSelection>(() =>
    getDefaultVehiclePartsSelection('Bike / Superbike')
  );
  const [appliedVehicle, setAppliedVehicle] = useState<VehiclePartsSelection | null>(null);

  const [plateInput, setPlateInput] = useState('TS09EG7744');
  const [plateLoading, setPlateLoading] = useState(false);
  const [plateError, setPlateError] = useState('');
  const [detectedPlateBadge, setDetectedPlateBadge] = useState<string>('');

  const [keywordQuery, setKeywordQuery] = useState('');
  const [partTypeFilter, setPartTypeFilter] = useState<PartTypeFilter>('all');
  const [serviceKitModal, setServiceKitModal] = useState<{
    open: boolean;
    kitType: 'oem' | 'aftermarket';
  }>({ open: false, kitType: 'oem' });

  const activeCategory = mapExternalCategoryProp(category);

  const makesForGroup = useMemo(
    () => getMakesForPartsGroup(vehicleDraft.vehicleGroup),
    [vehicleDraft.vehicleGroup]
  );

  const modelsForMake = useMemo(
    () => getModelsForPartsMake(vehicleDraft.vehicleGroup, vehicleDraft.make),
    [vehicleDraft.vehicleGroup, vehicleDraft.make]
  );

  const currentModelSpec = useMemo(
    () => modelsForMake.find((m) => m.name === vehicleDraft.model) || modelsForMake[0],
    [modelsForMake, vehicleDraft.model]
  );

  const yearsForModel = useMemo(() => getYearsForModel(currentModelSpec), [currentModelSpec]);

  useEffect(() => {
    if (!currentModelSpec) return;
    if (!currentModelSpec.trims.some((t) => t.name === vehicleDraft.variant)) {
      setVehicleDraft((prev) => ({
        ...prev,
        variant: currentModelSpec.trims[0]?.name || 'Standard',
      }));
    }
  }, [currentModelSpec, vehicleDraft.variant]);

  const handleGroupChange = (group: PartsVehicleGroup) => {
    setVehicleDraft(getDefaultVehiclePartsSelection(group));
  };

  const handleMakeChange = (make: string) => {
    const models = getModelsForPartsMake(vehicleDraft.vehicleGroup, make);
    const first = models[0];
    if (!first) return;
    setVehicleDraft((prev) => ({
      ...prev,
      make,
      model: first.name,
      year: Math.min(2024, first.maxYear),
      variant: first.trims[0]?.name || 'Standard',
    }));
  };

  const handleModelChange = (modelName: string) => {
    const spec = modelsForMake.find((m) => m.name === modelName);
    if (!spec) return;
    setVehicleDraft((prev) => ({
      ...prev,
      model: spec.name,
      year: Math.min(prev.year, spec.maxYear),
      variant: spec.trims[0]?.name || 'Standard',
    }));
  };

  const handleApplyVehicleSearch = () => {
    setAppliedVehicle({ ...vehicleDraft });
    setDetectedPlateBadge('');
    document.getElementById('parts-catalog-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    onShowToast(`Showing compatible parts for ${vehicleDraft.year} ${vehicleDraft.make} ${vehicleDraft.model}`);
  };

  const handleOpenServiceKit = (kitType: 'oem' | 'aftermarket' = 'oem') => {
    setAppliedVehicle({ ...vehicleDraft });
    setServiceKitModal({ open: true, kitType });
  };

  const handlePlateSearch = async (plateToSearch?: string) => {
    const target = (plateToSearch ?? plateInput).trim();
    if (!target) {
      setPlateError('Enter a valid registration number (e.g. TS09EG7744).');
      return;
    }
    setPlateError('');
    setPlateLoading(true);
    try {
      const { rto, selection } = await detectVehicleFromPlateForParts(target);
      setVehicleDraft(selection);
      setAppliedVehicle(selection);
      setDetectedPlateBadge(`${rto.formattedPlate} · ${rto.make} ${rto.model}`);
      onShowToast(`Detected ${rto.make} ${rto.model} (${selection.year}) from ${rto.formattedPlate}`);
    } catch (err: any) {
      setPlateError(err?.message || 'Unable to detect vehicle from registration plate.');
    } finally {
      setPlateLoading(false);
    }
  };

  const allParts = useMemo(() => buildAllStoreParts(accessories), [accessories]);

  const filteredParts = useMemo(() => {
    const q = keywordQuery.trim().toLowerCase();
    return allParts.filter((part) => {
      if (activeCategory !== 'all' && part.category !== activeCategory) return false;
      if (partTypeFilter !== 'all' && part.partType !== partTypeFilter) return false;
      if (appliedVehicle && !doesPartMatchVehicleSelection(part, appliedVehicle)) return false;

      if (q) {
        const hay = `${part.name} ${part.brand} ${part.partNumber} ${part.spec} ${part.fitment} ${part.categoryLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allParts, activeCategory, partTypeFilter, appliedVehicle, keywordQuery]);

  const cartQtyMap = useMemo(() => {
    const map = new Map<string, number>();
    cartItems.forEach((c) => map.set(c.id, c.quantity));
    return map;
  }, [cartItems]);

  const totalCartUnits = cartItems.reduce((sum, c) => sum + c.quantity, 0);

  return (
    <section id="accessories" className="py-8 sm:py-12 bg-[#F8FAFC] border-b border-slate-200 pb-24 md:pb-14">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#DC2626] mb-1">
              OEM Spares, Periodic Service Kits &amp; Pro Gear
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
              Spare Parts, Service Kits &amp; Riding Gear Store
            </h1>
          </div>
          <div className="flex items-center gap-2.5 self-start md:self-auto">
            <button
              type="button"
              onClick={onOpenCart}
              className="h-10 px-4 rounded-xl bg-[#0F172A] hover:bg-[#DC2626] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition shadow-xs"
            >
              <ShoppingCart className="w-4 h-4 text-red-400" />
              <span>Parts Cart</span>
              <span className="px-1.5 py-0.5 rounded-md bg-white/15 font-mono tabular-nums">
                {totalCartUnits}
              </span>
            </button>
          </div>
        </div>

        {/* BOODMO-STYLE "FIND EXACT PARTS FOR YOUR VEHICLE" HUB */}
        <div className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                Find Exact Parts for Your Vehicle
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Match OEM &amp; aftermarket spares by vehicle model, number plate, or part number.
              </p>
            </div>

            {/* 3 Search Mode Tabs */}
            <div className="grid grid-cols-3 gap-1 p-1 bg-[#F8FAFC] border border-slate-200 rounded-xl w-full lg:w-auto">
              <button
                type="button"
                onClick={() => setHubMode('vehicle')}
                className={`px-3 py-2 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap cursor-pointer transition ${
                  hubMode === 'vehicle'
                    ? 'bg-[#0F172A] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                By Vehicle
              </button>
              <button
                type="button"
                onClick={() => setHubMode('plate')}
                className={`px-3 py-2 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap cursor-pointer transition ${
                  hubMode === 'plate'
                    ? 'bg-[#0F172A] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                Number Plate
              </button>
              <button
                type="button"
                onClick={() => setHubMode('keyword')}
                className={`px-3 py-2 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap cursor-pointer transition ${
                  hubMode === 'keyword'
                    ? 'bg-[#0F172A] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                Part / Keyword
              </button>
            </div>
          </div>

          {/* MODE 1: Search by Vehicle */}
          {hubMode === 'vehicle' && (
            <div className="space-y-4">
              <div className="inline-flex p-1 bg-[#F8FAFC] border border-slate-200 rounded-xl">
                <button
                  type="button"
                  onClick={() => handleGroupChange('Bike / Superbike')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition ${
                    vehicleDraft.vehicleGroup === 'Bike / Superbike'
                      ? 'bg-[#DC2626] text-white'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  <BikeIcon className="w-3.5 h-3.5" />
                  <span>Bike / Superbike</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleGroupChange('Car / SUV')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition ${
                    vehicleDraft.vehicleGroup === 'Car / SUV'
                      ? 'bg-[#DC2626] text-white'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  <Car className="w-3.5 h-3.5" />
                  <span>Car / SUV</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Make
                  </label>
                  <select
                    value={vehicleDraft.make}
                    onChange={(e) => handleMakeChange(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#DC2626] text-xs sm:text-sm font-semibold text-[#0F172A] focus:outline-none"
                  >
                    {makesForGroup.map((mk) => (
                      <option key={mk} value={mk}>
                        {mk}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Model
                  </label>
                  <select
                    value={vehicleDraft.model}
                    onChange={(e) => handleModelChange(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#DC2626] text-xs sm:text-sm font-semibold text-[#0F172A] focus:outline-none"
                  >
                    {modelsForMake.map((md) => (
                      <option key={md.id} value={md.name}>
                        {md.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Year
                  </label>
                  <select
                    value={vehicleDraft.year}
                    onChange={(e) =>
                      setVehicleDraft((prev) => ({ ...prev, year: Number(e.target.value) }))
                    }
                    className="w-full h-11 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#DC2626] text-xs sm:text-sm font-semibold text-[#0F172A] font-mono tabular-nums focus:outline-none"
                  >
                    {yearsForModel.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Variant / Modification
                  </label>
                  <select
                    value={vehicleDraft.variant}
                    onChange={(e) =>
                      setVehicleDraft((prev) => ({ ...prev, variant: e.target.value }))
                    }
                    className="w-full h-11 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#DC2626] text-xs sm:text-sm font-semibold text-[#0F172A] focus:outline-none"
                  >
                    {(currentModelSpec?.trims || [{ name: 'Standard' }]).map((tr) => (
                      <option key={tr.name} value={tr.name}>
                        {tr.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleApplyVehicleSearch}
                  className="flex-1 sm:flex-initial h-11 px-6 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition"
                >
                  <Search className="w-4 h-4" />
                  <span>Search Parts</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenServiceKit('oem')}
                  className="flex-1 sm:flex-initial h-11 px-6 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition shadow-xs"
                >
                  <Wrench className="w-4 h-4" />
                  <span>Open Service Kit</span>
                </button>
              </div>
            </div>
          )}

          {/* MODE 2: Search by Number Plate */}
          {hubMode === 'plate' && (
            <div className="space-y-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handlePlateSearch();
                }}
                className="flex flex-col sm:flex-row gap-2.5"
              >
                <div className="flex-1 flex items-center h-12 rounded-xl border-2 border-slate-200 focus-within:border-[#DC2626] bg-[#F8FAFC] overflow-hidden">
                  <div className="h-full px-3 bg-[#1E3A8A] text-white flex flex-col items-center justify-center shrink-0">
                    <span className="w-2.5 h-2.5 rounded-full border border-amber-300 mb-0.5" />
                    <span className="text-[9px] font-extrabold tracking-widest leading-none">IND</span>
                  </div>
                  <input
                    type="text"
                    value={plateInput}
                    onChange={(e) => setPlateInput(e.target.value.toUpperCase())}
                    placeholder="Enter Vehicle Number e.g. TS09EG7744"
                    className="w-full h-full px-3 bg-transparent text-sm sm:text-base font-extrabold tracking-wider uppercase text-[#0F172A] placeholder:text-slate-400 placeholder:font-normal placeholder:tracking-normal focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={plateLoading}
                  className="h-12 px-6 rounded-xl bg-[#DC2626] hover:bg-red-700 disabled:opacity-60 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition shrink-0"
                >
                  {plateLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Detecting...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4" />
                      <span>Find Matching Parts</span>
                    </>
                  )}
                </button>
              </form>

              {plateError && (
                <p className="text-xs font-semibold text-[#DC2626]">{plateError}</p>
              )}

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-500 font-semibold">Quick test plates:</span>
                {['TS09EG7744', 'TS13EH4248', 'TS09FX1000'].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setPlateInput(sample);
                      handlePlateSearch(sample);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#F8FAFC] hover:bg-red-50 border border-slate-200 hover:border-[#DC2626] font-mono font-bold text-[#0F172A] cursor-pointer transition"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* MODE 3: Keyword & Part Code Search */}
          {hubMode === 'keyword' && (
            <div className="space-y-3">
              <div className="flex items-center h-12 rounded-xl border-2 border-slate-200 focus-within:border-[#DC2626] bg-[#F8FAFC] px-3.5">
                <Search className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
                <input
                  type="text"
                  value={keywordQuery}
                  onChange={(e) => setKeywordQuery(e.target.value)}
                  placeholder='Search "Oil Filter, Brake Pads, Motul 300V, Akrapovic, Helmet"...'
                  className="w-full bg-transparent text-sm font-semibold text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
                />
                {keywordQuery && (
                  <button
                    type="button"
                    onClick={() => setKeywordQuery('')}
                    aria-label="Clear search"
                    className="p-1 text-slate-400 hover:text-[#0F172A] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-500 font-semibold">Popular searches:</span>
                {['Oil Filter', 'Brake Pads', 'Motul 300V', 'Akrapovic', 'Helmet', 'Iridium'].map(
                  (kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => setKeywordQuery(kw)}
                      className="px-2.5 py-1 rounded-lg bg-[#F8FAFC] hover:bg-red-50 border border-slate-200 hover:border-[#DC2626] font-semibold text-[#0F172A] cursor-pointer transition"
                    >
                      {kw}
                    </button>
                  )
                )}
              </div>
            </div>
          )}

          {/* Active Vehicle Match Bar */}
          {appliedVehicle && (
            <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-emerald-700 inline-flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4" />
                  Matched Vehicle:
                </span>
                <span className="font-extrabold text-[#0F172A]">
                  {appliedVehicle.year} {appliedVehicle.make} {appliedVehicle.model}
                </span>
                <span className="text-slate-500">({appliedVehicle.variant})</span>
                {detectedPlateBadge && (
                  <span className="font-mono text-[11px] font-bold text-[#DC2626]">
                    · {detectedPlateBadge}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleOpenServiceKit('oem')}
                  className="h-8 px-3 rounded-lg bg-[#DC2626] hover:bg-red-700 text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Open Service Kit</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAppliedVehicle(null);
                    setDetectedPlateBadge('');
                  }}
                  className="h-8 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer transition"
                >
                  Clear Filter
                </button>
              </div>
            </div>
          )}
        </div>

        {/* SEARCH BY CATEGORY (2-col mobile / 4-col desktop grid) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
              Search by Category
            </h2>
            {activeCategory !== 'all' && (
              <button
                type="button"
                onClick={() => onCategoryChange('all')}
                className="text-xs font-bold text-[#DC2626] hover:underline cursor-pointer"
              >
                View All Categories
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3.5">
            {PART_CATEGORIES.map((cat) => {
              const selected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onCategoryChange(selected ? 'all' : cat.id)}
                  className={`p-3 sm:p-4 rounded-2xl border text-left transition cursor-pointer flex items-start gap-3 ${
                    selected
                      ? 'bg-[#0F172A] border-[#0F172A] text-white shadow-sm'
                      : 'bg-white border-slate-200 hover:border-[#DC2626]/50 text-[#0F172A]'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      selected
                        ? 'bg-[#DC2626] text-white'
                        : 'bg-[#F8FAFC] border border-slate-200 text-[#DC2626]'
                    }`}
                  >
                    {CATEGORY_ICONS[cat.id]}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-extrabold leading-snug">
                      {cat.label}
                    </div>
                    <div
                      className={`text-[11px] mt-0.5 line-clamp-1 ${
                        selected ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {cat.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* OEM VS AFTERMARKET FILTER BAR + INSTANT SEARCH */}
        <div
          id="parts-catalog-results"
          className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
        >
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-1 bg-[#F8FAFC] border border-slate-200 rounded-xl">
              {(
                [
                  { id: 'all', label: 'All Parts' },
                  { id: 'oem', label: 'OEM Genuine' },
                  { id: 'aftermarket', label: 'Aftermarket Performance' },
                ] as { id: PartTypeFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPartTypeFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition ${
                    partTypeFilter === tab.id
                      ? 'bg-[#DC2626] text-white'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <span className="text-xs font-mono text-slate-600 tabular-nums px-1">
              <strong className="text-[#0F172A]">{filteredParts.length}</strong> parts ready
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center bg-[#F8FAFC] border border-slate-200 focus-within:border-[#DC2626] rounded-xl px-3 h-10 flex-1 lg:w-72">
              <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
              <input
                type="text"
                value={keywordQuery}
                onChange={(e) => setKeywordQuery(e.target.value)}
                placeholder="Filter by part name, code or brand..."
                className="w-full bg-transparent text-xs sm:text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => handleOpenServiceKit(partTypeFilter === 'aftermarket' ? 'aftermarket' : 'oem')}
              className="h-10 px-3.5 rounded-xl bg-red-50 hover:bg-[#DC2626] text-[#DC2626] hover:text-white border border-red-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition shrink-0 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Service Kit</span>
              <span className="sm:hidden">Kit</span>
            </button>
          </div>
        </div>

        {/* PRODUCT GRID */}
        {filteredParts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
            <h3 className="text-base font-extrabold text-[#0F172A]">
              No matching parts found for current filters
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Try switching OEM/Aftermarket filter or opening the curated Service Kit for your
              exact vehicle model.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  onCategoryChange('all');
                  setPartTypeFilter('all');
                  setKeywordQuery('');
                  setAppliedVehicle(null);
                }}
                className="h-9 px-4 rounded-xl bg-[#0F172A] text-white text-xs font-bold cursor-pointer"
              >
                Reset All Filters
              </button>
              <button
                type="button"
                onClick={() => handleOpenServiceKit('oem')}
                className="h-9 px-4 rounded-xl bg-[#DC2626] text-white text-xs font-bold cursor-pointer"
              >
                Open Service Kit
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            {filteredParts.map((part) => {
              const inCartQty = cartQtyMap.get(part.id) || 0;
              return (
                <article
                  key={part.id}
                  className="bg-white border border-slate-200 hover:border-[#DC2626]/40 rounded-2xl overflow-hidden flex flex-col justify-between transition shadow-2xs hover:shadow-md"
                >
                  <div>
                    <div
                      onClick={() => {
                        if (part.sourceAccessory) {
                          onOpenAccessoryDetail(part.sourceAccessory);
                        }
                      }}
                      className={`relative aspect-[4/3] bg-slate-50 border-b border-slate-100 overflow-hidden ${
                        part.sourceAccessory ? 'cursor-pointer' : ''
                      }`}
                    >
                      <PartVisual
                        imageUrl={part.imageUrl}
                        graphicKind={part.graphicKind}
                        alt={part.name}
                        brand={part.brand}
                        className={part.sourceAccessory ? 'hover:scale-[1.03] transition-transform duration-500' : ''}
                      />

                      <span
                        className={`absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${
                          part.partType === 'oem'
                            ? 'bg-[#0F172A] text-white'
                            : 'bg-white/95 text-[#DC2626] border border-red-200'
                        }`}
                      >
                        {part.partType === 'oem' ? 'OEM GENUINE' : part.badge}
                      </span>

                      {part.sourceAccessory && (
                        <button
                          type="button"
                          aria-label={`Share ${part.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onShareLink(
                              `${part.name} | Adarsh Motors`,
                              buildAccessoryShareUrl(part.sourceAccessory!, sitePhones),
                              `${part.name} link copied!`
                            );
                          }}
                          className="absolute top-2.5 right-2.5 w-7 h-7 rounded-md bg-white/95 hover:bg-[#DC2626] text-slate-700 hover:text-white border border-slate-200 flex items-center justify-center cursor-pointer transition"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div
                      onClick={() => {
                        if (part.sourceAccessory) onOpenAccessoryDetail(part.sourceAccessory);
                      }}
                      className={`p-3.5 sm:p-4 space-y-1.5 ${
                        part.sourceAccessory ? 'cursor-pointer' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-mono font-semibold text-slate-500">
                        <span className="uppercase truncate">{part.brand}</span>
                        <span className="truncate">{part.partNumber}</span>
                      </div>

                      <h3 className="text-sm font-extrabold text-[#0F172A] line-clamp-2 leading-snug min-h-[2.45rem]">
                        {part.name}
                      </h3>

                      <p className="text-xs text-slate-600 line-clamp-2">{part.spec}</p>

                      <div className="text-[11px] text-slate-500 truncate pt-1 border-t border-slate-100">
                        Fitment: {part.fitment}
                      </div>
                    </div>
                  </div>

                  <div className="px-3.5 sm:px-4 pb-3.5 sm:pb-4 space-y-2.5">
                    <div className="flex items-end justify-between gap-2">
                      <div>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-lg font-extrabold text-[#0F172A] font-mono tabular-nums">
                            {formatINR(part.price)}
                          </span>
                          {part.discountPct > 0 && (
                            <span className="text-[10px] font-extrabold text-emerald-700 font-mono tabular-nums">
                              -{part.discountPct}%
                            </span>
                          )}
                        </div>
                        {part.mrp > part.price && (
                          <div className="text-[11px] text-slate-400 line-through font-mono tabular-nums">
                            MRP: {formatINR(part.mrp)}
                          </div>
                        )}
                      </div>

                      <span className="text-[10px] font-bold text-emerald-700 inline-flex items-center gap-1 text-right">
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>{part.inStock ? 'In Stock at Adarsh Motors' : 'On Order'}</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onAddPartToCart(part)}
                        className={`flex-1 h-9 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition ${
                          inCartQty > 0
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                            : 'bg-[#0F172A] hover:bg-[#DC2626] text-white'
                        }`}
                      >
                        {inCartQty > 0 ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>In Cart ({inCartQty}) · +1</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add to Cart</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        aria-label={`Enquire on WhatsApp for ${part.name}`}
                        onClick={() => {
                          openWhatsApp(
                            `Hello Adarsh Motors Parts Desk, please confirm availability & fitment for ${part.name} (Part Code: ${part.partNumber}, Price: ${formatINR(part.price)}).`,
                            sitePhones,
                            'accessories'
                          );
                        }}
                        className="w-9 h-9 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 flex items-center justify-center shrink-0 cursor-pointer transition"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Periodic Service Kit Modal */}
      <ServiceKitModal
        open={serviceKitModal.open}
        selection={appliedVehicle || vehicleDraft}
        initialKitType={serviceKitModal.kitType}
        cartItems={cartItems}
        onClose={() => setServiceKitModal((prev) => ({ ...prev, open: false }))}
        onAddPartToCart={onAddPartToCart}
        onAddAllToCart={onAddAllToCart}
        onOpenCart={onOpenCart}
      />
    </section>
  );
};
