import type { Accessory, VehicleRTOData } from '../types';
import { BUNDLED_ACCESSORY_ASSETS } from '../data/bundledAssets';
import { getAccessoryFallbackImage } from './helpers';
import { OBV_CATALOG, type OBVModelSpec, type OBVVehicleCategory } from './obvService';
import { fetchVehicleRTOData, normalizePlateNumber } from './rtoService';

export type PartsVehicleGroup = 'Bike / Superbike' | 'Car / SUV';
export type PartTypeFilter = 'all' | 'oem' | 'aftermarket';

export type PartCategoryId =
  | 'all'
  | 'maintenance'
  | 'filters'
  | 'brakes'
  | 'oils'
  | 'lighting'
  | 'exhaust'
  | 'tyres-chains'
  | 'gear-helmets';

export type PartGraphicKind =
  | 'oil-can'
  | 'oil-filter'
  | 'air-filter'
  | 'ac-filter'
  | 'fuel-filter'
  | 'brake-pad'
  | 'spark-plug'
  | 'chain-kit'
  | 'headlight-led'
  | 'clutch-plate'
  | 'battery'
  | 'wiper';

export interface StorePartItem {
  id: string;
  partNumber: string;
  name: string;
  brand: string;
  category: Exclude<PartCategoryId, 'all'>;
  categoryLabel: string;
  partType: 'oem' | 'aftermarket';
  mrp: number;
  price: number;
  discountPct: number;
  inStock: boolean;
  vehicleGroup: PartsVehicleGroup | 'both';
  compatibleMakes?: string[];
  compatibleModels?: string[];
  spec: string;
  fitment: string;
  imageUrl?: string;
  graphicKind?: PartGraphicKind;
  badge: string;
  isUniversal?: boolean;
  sourceAccessory?: Accessory;
}

export interface CartItem {
  id: string;
  partNumber: string;
  name: string;
  brand: string;
  partType: 'oem' | 'aftermarket';
  mrp: number;
  price: number;
  quantity: number;
  fitment: string;
  imageUrl?: string;
  graphicKind?: PartGraphicKind;
}

export interface VehiclePartsSelection {
  vehicleGroup: PartsVehicleGroup;
  make: string;
  model: string;
  year: number;
  variant: string;
}

export interface CategoryTileMeta {
  id: Exclude<PartCategoryId, 'all'>;
  label: string;
  shortLabel: string;
  subtitle: string;
}

export const PART_CATEGORIES: CategoryTileMeta[] = [
  {
    id: 'maintenance',
    label: 'Maintenance Service Parts',
    shortLabel: 'Maintenance Parts',
    subtitle: 'Spark plugs, belts, clutch & kits',
  },
  {
    id: 'filters',
    label: 'Filters (Oil/Air/AC)',
    shortLabel: 'Filters (Oil/Air/AC)',
    subtitle: 'Oil, high-flow air & cabin filters',
  },
  {
    id: 'brakes',
    label: 'Brake System (Pads/Calipers)',
    shortLabel: 'Brake System',
    subtitle: 'Sintered pads, calipers & discs',
  },
  {
    id: 'oils',
    label: 'Oils & Fluids',
    shortLabel: 'Oils & Fluids',
    subtitle: 'Motul 300V, coolant & DOT 4/5.1',
  },
  {
    id: 'lighting',
    label: 'Lighting & Electricals',
    shortLabel: 'Lighting & Electricals',
    subtitle: 'LED projectors, relays & batteries',
  },
  {
    id: 'exhaust',
    label: 'Exhaust & Performance',
    shortLabel: 'Exhaust & Performance',
    subtitle: 'Akrapovič, SC-Project & suspension',
  },
  {
    id: 'tyres-chains',
    label: 'Tyres & Chains',
    shortLabel: 'Tyres & Chains',
    subtitle: 'Pirelli Supercorsa, X-ring & sprockets',
  },
  {
    id: 'gear-helmets',
    label: 'Helmets & Riding Gear',
    shortLabel: 'Helmets & Gear',
    subtitle: 'AGV carbon helmets, suits & armor',
  },
];

const BIKE_OBV_CATEGORIES: OBVVehicleCategory[] = [
  'Superbikes & Cruisers',
  'Commuter & Sports Bikes',
  'Scooters & EVs',
];

export function getSpecsForVehicleGroup(group: PartsVehicleGroup): OBVModelSpec[] {
  if (group === 'Car / SUV') {
    return OBV_CATALOG.filter((item) => item.category === 'Cars & SUVs');
  }
  return OBV_CATALOG.filter((item) => BIKE_OBV_CATEGORIES.includes(item.category));
}

export function getMakesForPartsGroup(group: PartsVehicleGroup): string[] {
  const seen = new Set<string>();
  getSpecsForVehicleGroup(group).forEach((s) => seen.add(s.make));
  return Array.from(seen);
}

export function getModelsForPartsMake(group: PartsVehicleGroup, make: string): OBVModelSpec[] {
  return getSpecsForVehicleGroup(group).filter((s) => s.make === make);
}

export function getDefaultVehiclePartsSelection(
  group: PartsVehicleGroup = 'Bike / Superbike'
): VehiclePartsSelection {
  const specs = getSpecsForVehicleGroup(group);
  const preferred =
    group === 'Bike / Superbike'
      ? specs.find((s) => s.make === 'Kawasaki' && s.name === 'Z900') || specs[0]
      : specs.find((s) => s.make === 'Hyundai' && s.name === 'Creta') || specs[0];
  return {
    vehicleGroup: group,
    make: preferred.make,
    model: preferred.name,
    year: Math.min(2024, preferred.maxYear),
    variant: preferred.trims[0]?.name || 'Standard',
  };
}

function calcDiscountPct(mrp: number, price: number): number {
  if (mrp <= price || mrp <= 0) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export const SPARE_PARTS_CATALOG: StorePartItem[] = [
  {
    id: 'sp-motul-300v',
    partNumber: 'MTL-300V-10W40-4L',
    name: 'Motul 300V Factory Line 10W-40 4T Full Synthetic (1L x 4 Pack)',
    brand: 'Motul',
    category: 'oils',
    categoryLabel: 'Oils & Fluids',
    partType: 'aftermarket',
    mrp: 6800,
    price: 5490,
    discountPct: calcDiscountPct(6800, 5490),
    inStock: true,
    vehicleGroup: 'Bike / Superbike',
    spec: '100% Ester Core Synthetic · JASO MA2 · Track & High-RPM Superbike Protection',
    fitment: 'Kawasaki, BMW, Ducati, Yamaha, Triumph, KTM, Honda',
    graphicKind: 'oil-can',
    badge: 'ESTER CORE',
    isUniversal: true,
  },
  {
    id: 'sp-motul-7100',
    partNumber: 'MTL-7100-10W50-1L',
    name: 'Motul 7100 4T 10W-50 Full Synthetic Engine Oil (1 Litre)',
    brand: 'Motul',
    category: 'oils',
    categoryLabel: 'Oils & Fluids',
    partType: 'aftermarket',
    mrp: 1150,
    price: 940,
    discountPct: calcDiscountPct(1150, 940),
    inStock: true,
    vehicleGroup: 'Bike / Superbike',
    spec: 'High Shear Stability · Smooth Wet-Clutch Shifting · API SN / JASO MA2',
    fitment: 'Royal Enfield 650/350, KTM Duke/RC, Bajaj Dominar, Yamaha R15',
    graphicKind: 'oil-can',
    badge: 'BESTSELLER',
    isUniversal: true,
  },
  {
    id: 'sp-castrol-edge-5w30',
    partNumber: 'CST-EDGE-5W30-4L',
    name: 'Castrol EDGE Titanium 5W-30 Full Synthetic Car Engine Oil (4L)',
    brand: 'Castrol',
    category: 'oils',
    categoryLabel: 'Oils & Fluids',
    partType: 'aftermarket',
    mrp: 4250,
    price: 3390,
    discountPct: calcDiscountPct(4250, 3390),
    inStock: true,
    vehicleGroup: 'Car / SUV',
    spec: 'Fluid Titanium Technology · ACEA C3 · BS6 Petrol & Diesel Turbo Approved',
    fitment: 'Hyundai Creta, Maruti Swift/Baleno, Tata Harrier, Mahindra XUV700',
    graphicKind: 'oil-can',
    badge: 'BS6 SYNTHETIC',
    isUniversal: true,
  },
  {
    id: 'sp-motul-rbf600',
    partNumber: 'MTL-RBF600-500ML',
    name: 'Motul RBF 600 Factory Line DOT 4 High-Temp Racing Brake Fluid',
    brand: 'Motul',
    category: 'oils',
    categoryLabel: 'Oils & Fluids',
    partType: 'aftermarket',
    mrp: 1550,
    price: 1290,
    discountPct: calcDiscountPct(1550, 1290),
    inStock: true,
    vehicleGroup: 'both',
    spec: '312°C Dry Boiling Point · Zero Vapour Lock under Heavy Braking',
    fitment: 'All Superbikes, Track Bikes & Performance Cars',
    graphicKind: 'oil-can',
    badge: 'TRACK SPEC',
    isUniversal: true,
  },
  {
    id: 'sp-kawasaki-oem-oil-filter',
    partNumber: '16097-0008-KAW',
    name: 'Kawasaki Genuine OEM Spin-On Oil Filter Cartridge',
    brand: 'Kawasaki Genuine',
    category: 'filters',
    categoryLabel: 'Filters (Oil/Air/AC)',
    partType: 'oem',
    mrp: 1450,
    price: 1180,
    discountPct: calcDiscountPct(1450, 1180),
    inStock: true,
    vehicleGroup: 'Bike / Superbike',
    compatibleMakes: ['Kawasaki'],
    compatibleModels: ['Z900', 'Ninja ZX-10R', 'Ninja 650', 'Ninja 300', 'Z650', 'Versys 650'],
    spec: 'OEM Heavy-Duty Pleated Media · Integrated Anti-Drainback Valve',
    fitment: 'Kawasaki Z900, ZX-10R, Ninja 650, Ninja 300, Versys',
    graphicKind: 'oil-filter',
    badge: 'OEM GENUINE',
  },
  {
    id: 'sp-kn-kn303',
    partNumber: 'KN-303-PRO-BLK',
    name: 'K&N Pro Series Spin-On Oil Filter with 17mm Wrench Nut',
    brand: 'K&N Engineering',
    category: 'filters',
    categoryLabel: 'Filters (Oil/Air/AC)',
    partType: 'aftermarket',
    mrp: 1790,
    price: 1450,
    discountPct: calcDiscountPct(1790, 1450),
    inStock: true,
    vehicleGroup: 'Bike / Superbike',
    compatibleMakes: ['Kawasaki', 'Honda', 'Yamaha', 'Triumph', 'BMW'],
    spec: 'Synthetic Blend Filtration · Pre-Drilled Safety Wire Nut for Track Days',
    fitment: 'Kawasaki Z900/ZX-10R, Honda CBR650R, Triumph Street Triple, Yamaha R1/R6',
    graphicKind: 'oil-filter',
    badge: 'HIGH FLOW',
  },
  {
    id: 'sp-bmc-air-filter',
    partNumber: 'BMC-FM965-04RACE',
    name: 'BMC Washable High-Flow Performance Air Filter Element',
    brand: 'BMC Italy',
    category: 'filters',
    categoryLabel: 'Filters (Oil/Air/AC)',
    partType: 'aftermarket',
    mrp: 7900,
    price: 6850,
    discountPct: calcDiscountPct(7900, 6850),
    inStock: true,
    vehicleGroup: 'Bike / Superbike',
    compatibleMakes: ['Kawasaki', 'BMW', 'Ducati', 'Triumph', 'Honda', 'KTM'],
    spec: 'Oiled Cotton Gauze · +18% Intake Airflow · Lifetime Washable & Reusable',
    fitment: 'BMW S1000RR, Kawasaki Z900/ZX-10R, Ducati Panigale, Triumph Triple',
    graphicKind: 'air-filter',
    badge: 'ITALIAN SPEC',
  },
  {
    id: 'sp-mahindra-oem-oil-filter',
    partNumber: '0303BC0071N',
    name: 'Mahindra / Tata / Hyundai OEM Spin-On Engine Oil Filter',
    brand: 'OEM Genuine',
    category: 'filters',
    categoryLabel: 'Filters (Oil/Air/AC)',
    partType: 'oem',
    mrp: 495,
    price: 390,
    discountPct: calcDiscountPct(495, 390),
    inStock: true,
    vehicleGroup: 'Car / SUV',
    compatibleMakes: ['Mahindra', 'Hyundai', 'Maruti Suzuki', 'Tata', 'Toyota', 'Kia'],
    spec: 'OEM Factory Relief Pressure · Synthetic Micro-Glass Media · Gasket Included',
    fitment: 'Hyundai Creta/i20, Mahindra XUV700/Scorpio, Maruti Swift/Brezza, Tata Nexon',
    graphicKind: 'oil-filter',
    badge: 'OEM GENUINE',
    isUniversal: true,
  },
  {
    id: 'sp-cabin-hepa-filter',
    partNumber: 'MV1200-3680N',
    name: 'Activated Carbon PM2.5 AC Cabin Filter Element',
    brand: 'Purolator / OEM',
    category: 'filters',
    categoryLabel: 'Filters (Oil/Air/AC)',
    partType: 'oem',
    mrp: 680,
    price: 490,
    discountPct: calcDiscountPct(680, 490),
    inStock: true,
    vehicleGroup: 'Car / SUV',
    compatibleMakes: ['Hyundai', 'Maruti Suzuki', 'Tata', 'Mahindra', 'Toyota', 'Honda', 'Kia'],
    spec: 'Multi-Layer Charcoal Odour Block · Captures 99% Urban Dust & Allergens',
    fitment: 'All Popular Indian Hatchbacks, Sedans & SUVs (2014–2026)',
    graphicKind: 'ac-filter',
    badge: 'CABIN HEPA',
    isUniversal: true,
  },
  {
    id: 'sp-ebc-hh-pads',
    partNumber: 'EBC-FA379HH-SET',
    name: 'EBC Double-H Sintered Front Brake Pad Pair (Left + Right Caliper)',
    brand: 'EBC Brakes UK',
    category: 'brakes',
    categoryLabel: 'Brake System (Pads/Calipers)',
    partType: 'aftermarket',
    mrp: 6900,
    price: 5850,
    discountPct: calcDiscountPct(6900, 5850),
    inStock: true,
    vehicleGroup: 'Bike / Superbike',
    compatibleMakes: ['Kawasaki', 'Honda', 'Suzuki', 'BMW', 'Triumph', 'Yamaha'],
    spec: 'ECE R90 Safety Approved · High Friction Copper Alloy · Zero Brake Fade',
    fitment: 'Kawasaki Z900/ZX-10R, BMW S1000RR, Triumph Street Triple, Honda CBR650R',
    graphicKind: 'brake-pad',
    badge: 'HH SINTERED',
  },
  {
    id: 'sp-oem-car-brake-pads',
    partNumber: '0603BB-006KT',
    name: 'Bosch / OEM Ceramic Low-Dust Front Brake Pad Assy (Set of 4)',
    brand: 'Bosch OEM',
    category: 'brakes',
    categoryLabel: 'Brake System (Pads/Calipers)',
    partType: 'oem',
    mrp: 3650,
    price: 2950,
    discountPct: calcDiscountPct(3650, 2950),
    inStock: true,
    vehicleGroup: 'Car / SUV',
    compatibleMakes: ['Hyundai', 'Maruti Suzuki', 'Tata', 'Mahindra', 'Toyota', 'Kia', 'Honda'],
    spec: 'Copper-Free Ceramic Compound · Integrated Wear Shims & Anti-Squeal Backing',
    fitment: 'Hyundai Creta, Mahindra XUV, Maruti Brezza/Grand Vitara, Tata Harrier',
    graphicKind: 'brake-pad',
    badge: 'OEM SPEC',
    isUniversal: true,
  },
  {
    id: 'sp-ngk-iridium',
    partNumber: 'NGK-CR9EIA-9-X4',
    name: 'NGK Laser Iridium Spark Plug (High-Ignition Alloy Tip)',
    brand: 'NGK Japan',
    category: 'maintenance',
    categoryLabel: 'Maintenance Service Parts',
    partType: 'oem',
    mrp: 1450,
    price: 1190,
    discountPct: calcDiscountPct(1450, 1190),
    inStock: true,
    vehicleGroup: 'both',
    spec: '0.6mm Laser-Welded Iridium Center Electrode · Faster Cold Starts & Crisp Throttle',
    fitment: 'Kawasaki, BMW, Ducati, KTM, Royal Enfield 650, Yamaha & Petrol Cars',
    graphicKind: 'spark-plug',
    badge: 'OEM JAPAN',
    isUniversal: true,
  },
  {
    id: 'sp-re-clutch-kit',
    partNumber: 'RE-574102-CLT',
    name: 'Royal Enfield / KTM Genuine Complete Clutch Plate & Spring Assembly',
    brand: 'OEM Genuine',
    category: 'maintenance',
    categoryLabel: 'Maintenance Service Parts',
    partType: 'oem',
    mrp: 3450,
    price: 2890,
    discountPct: calcDiscountPct(3450, 2890),
    inStock: true,
    vehicleGroup: 'Bike / Superbike',
    compatibleMakes: ['Royal Enfield', 'KTM', 'Bajaj', 'TVS', 'Honda'],
    spec: 'Factory Slipper-Assist Friction & Steel Plates · Heavy-Duty Pressure Springs',
    fitment: 'Royal Enfield Classic/GT 650, KTM Duke 390/250, Bajaj Dominar 400',
    graphicKind: 'clutch-plate',
    badge: 'OEM KIT',
  },
  {
    id: 'sp-did-chain-kit',
    partNumber: 'DID-525VX3-GB-KIT',
    name: 'D.I.D 525 VX3 Gold X-Ring Chain + JT Steel Sprocket Kit',
    brand: 'D.I.D Japan',
    category: 'tyres-chains',
    categoryLabel: 'Tyres & Chains',
    partType: 'aftermarket',
    mrp: 16500,
    price: 13900,
    discountPct: calcDiscountPct(16500, 13900),
    inStock: true,
    vehicleGroup: 'Bike / Superbike',
    compatibleMakes: ['Kawasaki', 'BMW', 'Triumph', 'Ducati', 'Honda', 'KTM', 'Royal Enfield'],
    spec: 'Patented Low-Friction X-Ring Seal · 41% Longer Life · High-Carbon Steel Sprockets',
    fitment: 'Superbikes & Middleweight Twins (600cc – 1100cc) + 390/650 Series',
    graphicKind: 'chain-kit',
    badge: 'GOLD X-RING',
  },
  {
    id: 'sp-rolon-brass-chain',
    partNumber: 'RLN-BRS-520OR-KT',
    name: 'Rolon Brass O-Ring Chain & Sprocket Maintenance Kit',
    brand: 'Rolon India',
    category: 'tyres-chains',
    categoryLabel: 'Tyres & Chains',
    partType: 'aftermarket',
    mrp: 2950,
    price: 2350,
    discountPct: calcDiscountPct(2950, 2350),
    inStock: true,
    vehicleGroup: 'Bike / Superbike',
    compatibleMakes: ['Royal Enfield', 'Yamaha', 'KTM', 'Bajaj', 'TVS', 'Honda'],
    spec: 'Anti-Rust Solid Brass Finish Links · Hardened 42T/15T Sprockets',
    fitment: 'Royal Enfield 350/450, Yamaha R15/MT-15, KTM 200/390, Pulsar NS200',
    graphicKind: 'chain-kit',
    badge: 'BRASS FINISH',
  },
  {
    id: 'sp-motul-chain-care',
    partNumber: 'MTL-C2-C1-COMBO',
    name: 'Motul C1 Chain Clean + C2+ Road Sticky Chain Lube Combo (400ml + 400ml)',
    brand: 'Motul',
    category: 'oils',
    categoryLabel: 'Oils & Fluids',
    partType: 'aftermarket',
    mrp: 1380,
    price: 1090,
    discountPct: calcDiscountPct(1380, 1090),
    inStock: true,
    vehicleGroup: 'Bike / Superbike',
    spec: 'O-Ring & X-Ring Safe · Zero-Fling White PTFE Formula for High Speeds',
    fitment: 'All Chain-Driven Motorcycles & Superbikes',
    graphicKind: 'oil-can',
    badge: 'RIDER COMBO',
    isUniversal: true,
  },
  {
    id: 'sp-osram-led-headlight',
    partNumber: 'OSR-H4-H7-LED-6000K',
    name: 'Osram Night Breaker H4/H7 6000K Bi-LED Projector Headlight Upgrade',
    brand: 'Osram Germany',
    category: 'lighting',
    categoryLabel: 'Lighting & Electricals',
    partType: 'aftermarket',
    mrp: 5400,
    price: 4290,
    discountPct: calcDiscountPct(5400, 4290),
    inStock: true,
    vehicleGroup: 'both',
    spec: '+220% Night Road Throw · Sharp Cut-Off Beam · Plug-and-Play CANBUS Ready',
    fitment: 'All Halogen H4 / H7 Motorcycles & Cars/SUVs',
    graphicKind: 'headlight-led',
    badge: 'GERMAN OPTICS',
    isUniversal: true,
  },
  {
    id: 'sp-amaron-agm-battery',
    partNumber: 'AMR-ETZ9-AGM-12V',
    name: 'Amaron / Yuasa VRLA AGM Sealed Superbike Battery (12V 9Ah/10Ah)',
    brand: 'Yuasa / Amaron',
    category: 'lighting',
    categoryLabel: 'Lighting & Electricals',
    partType: 'oem',
    mrp: 4800,
    price: 3950,
    discountPct: calcDiscountPct(4800, 3950),
    inStock: true,
    vehicleGroup: 'Bike / Superbike',
    spec: 'High Cold-Cranking Amps (CCA) · Factory Activated Spill-Proof AGM Design',
    fitment: 'Kawasaki, Ducati, Triumph, KTM, Royal Enfield, Honda & Yamaha',
    graphicKind: 'battery',
    badge: '48M WARRANTY',
    isUniversal: true,
  },
  {
    id: 'sp-bosch-wiper-set',
    partNumber: 'BSH-AERO-24-16',
    name: 'Bosch Clear Advantage Aero Flat Wiper Blade Set (Front Pair)',
    brand: 'Bosch OEM',
    category: 'maintenance',
    categoryLabel: 'Maintenance Service Parts',
    partType: 'oem',
    mrp: 1290,
    price: 950,
    discountPct: calcDiscountPct(1290, 950),
    inStock: true,
    vehicleGroup: 'Car / SUV',
    spec: 'Dual-Precision Graphite Coated Rubber · Streak-Free Monsoon Performance',
    fitment: 'Hyundai, Maruti Suzuki, Tata, Mahindra, Kia, Honda, Toyota Cars',
    graphicKind: 'wiper',
    badge: 'MONSOON READY',
    isUniversal: true,
  },
];

export function mapAccessoryToCategory(acc: Accessory): Exclude<PartCategoryId, 'all'> {
  const txt = `${acc.category || ''} ${acc.name || ''} ${acc.spec || ''}`.toLowerCase();
  if (txt.includes('exhaust') || txt.includes('slip-on') || txt.includes('titanium')) return 'exhaust';
  if (txt.includes('brake') || txt.includes('caliper') || txt.includes('brembo') || txt.includes('pad')) {
    return 'brakes';
  }
  if (txt.includes('tire') || txt.includes('tyre') || txt.includes('pirelli') || txt.includes('chain')) {
    return 'tyres-chains';
  }
  if (
    txt.includes('helmet') ||
    txt.includes('suit') ||
    txt.includes('jacket') ||
    txt.includes('glove') ||
    txt.includes('riding gear') ||
    txt.includes('agv') ||
    txt.includes('dainese')
  ) {
    return 'gear-helmets';
  }
  if (txt.includes('light') || txt.includes('led') || txt.includes('battery')) return 'lighting';
  if (txt.includes('oil') || txt.includes('fluid') || txt.includes('lubricant')) return 'oils';
  if (txt.includes('filter')) return 'filters';
  if (txt.includes('shock') || txt.includes('ohlins') || txt.includes('slider') || txt.includes('guard')) {
    return 'exhaust';
  }
  return 'gear-helmets';
}

export function mapAccessoryToStorePart(acc: Accessory): StorePartItem {
  const cat = mapAccessoryToCategory(acc);
  const meta = PART_CATEGORIES.find((c) => c.id === cat) || PART_CATEGORIES[5];
  const mrp = Math.round((acc.price_raw || 10000) * 1.12);
  const price = acc.price_raw || 10000;
  return {
    id: acc.id,
    partNumber: acc.id.toUpperCase().replace(/[^A-Z0-9-]/g, ''),
    name: acc.name,
    brand: acc.brand,
    category: cat,
    categoryLabel: meta.label,
    partType: 'aftermarket',
    mrp,
    price,
    discountPct: calcDiscountPct(mrp, price),
    inStock: acc.in_stock,
    vehicleGroup: 'Bike / Superbike',
    spec: acc.spec,
    fitment: acc.fitment,
    imageUrl: acc.image_url || getAccessoryFallbackImage(acc),
    badge: acc.badge || 'PRO SPEC',
    isUniversal: acc.fitment.toLowerCase().includes('universal') || acc.fitment.toLowerCase().includes('sizes'),
    sourceAccessory: acc,
  };
}

export function buildAllStoreParts(accessories: Accessory[]): StorePartItem[] {
  const mappedAccessories = accessories.map(mapAccessoryToStorePart);
  return [...SPARE_PARTS_CATALOG, ...mappedAccessories];
}

export function generateServiceKitForVehicle(
  selection: VehiclePartsSelection,
  kitType: 'oem' | 'aftermarket'
): StorePartItem[] {
  const { vehicleGroup, make, model, year, variant } = selection;
  const makeCode = make.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4) || 'ADSH';
  const modelCode = model.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4) || 'SRV';
  const fitmentLabel = `${year} ${make} ${model} (${variant})`;

  if (vehicleGroup === 'Car / SUV') {
    const isLuxuryOrSuv = ['Toyota', 'Mahindra', 'Tata', 'Kia', 'Hyundai'].includes(make);
    const baseMul = isLuxuryOrSuv ? 1.15 : 0.92;
    const isAftermarket = kitType === 'aftermarket';

    const items: StorePartItem[] = [
      {
        id: `kit-${makeCode}-${modelCode}-oil-${kitType}`,
        partNumber: isAftermarket ? `MTL-8100-${modelCode}-4L` : `${makeCode}-0W30-SYN-4L`,
        name: isAftermarket
          ? `Motul 8100 X-Clean 5W-30 Full Synthetic Engine Oil (4L)`
          : `${make} Genuine 5W-30 Factory Spec Engine Oil (4L)`,
        brand: isAftermarket ? 'Motul' : `${make} OEM`,
        category: 'oils',
        categoryLabel: 'Oils & Fluids',
        partType: kitType,
        mrp: Math.round((isAftermarket ? 4600 : 3450) * baseMul),
        price: Math.round((isAftermarket ? 3690 : 2890) * baseMul),
        discountPct: isAftermarket ? 20 : 16,
        inStock: true,
        vehicleGroup: 'Car / SUV',
        spec: `API SP / ACEA C3 · Precision Viscosity for ${model} (${year})`,
        fitment: fitmentLabel,
        graphicKind: 'oil-can',
        badge: isAftermarket ? 'SYNTHETIC PRO' : 'OEM OIL',
      },
      {
        id: `kit-${makeCode}-${modelCode}-oilf-${kitType}`,
        partNumber: isAftermarket ? `BSH-OF-${modelCode}09` : `${makeCode}-15208-${modelCode}1N`,
        name: isAftermarket
          ? `Bosch / Mahle High-Capacity Engine Oil Filter`
          : `${make} OEM Genuine Spin-On Oil Filter Cartridge`,
        brand: isAftermarket ? 'Bosch / Mahle' : `${make} OEM`,
        category: 'filters',
        categoryLabel: 'Filters (Oil/Air/AC)',
        partType: kitType,
        mrp: Math.round((isAftermarket ? 540 : 480) * baseMul),
        price: Math.round((isAftermarket ? 420 : 380) * baseMul),
        discountPct: isAftermarket ? 22 : 21,
        inStock: true,
        vehicleGroup: 'Car / SUV',
        spec: 'Silicone Anti-Drainback Valve · Sump Washers Included',
        fitment: fitmentLabel,
        graphicKind: 'oil-filter',
        badge: isAftermarket ? 'GERMAN SPEC' : 'OEM FILTER',
      },
      {
        id: `kit-${makeCode}-${modelCode}-airf-${kitType}`,
        partNumber: isAftermarket ? `BMC-FB-${modelCode}24` : `${makeCode}-28113-${modelCode}52N`,
        name: isAftermarket
          ? `BMC / K&N Washable High-Flow Air Filter for ${model}`
          : `${make} OEM Engine Intake Air Filter Element`,
        brand: isAftermarket ? 'BMC / K&N' : `${make} OEM`,
        category: 'filters',
        categoryLabel: 'Filters (Oil/Air/AC)',
        partType: kitType,
        mrp: Math.round((isAftermarket ? 5200 : 820) * (isAftermarket ? 1 : baseMul)),
        price: Math.round((isAftermarket ? 4390 : 660) * (isAftermarket ? 1 : baseMul)),
        discountPct: isAftermarket ? 16 : 20,
        inStock: true,
        vehicleGroup: 'Car / SUV',
        spec: isAftermarket ? 'Reusable Lifetime Performance Cotton Gauze' : 'Precision Pleated Dust Trap Media',
        fitment: fitmentLabel,
        graphicKind: 'air-filter',
        badge: isAftermarket ? 'HIGH FLOW' : 'OEM AIR',
      },
      {
        id: `kit-${makeCode}-${modelCode}-acf-${kitType}`,
        partNumber: isAftermarket ? `MANN-FP-${modelCode}68` : `${makeCode}-97133-${modelCode}80N`,
        name: isAftermarket
          ? `Mann-Filter FreciousPlus Anti-Allergen Activated Carbon AC Filter`
          : `${make} OEM Cabin AC Filter Element`,
        brand: isAftermarket ? 'Mann-Filter' : `${make} OEM`,
        category: 'filters',
        categoryLabel: 'Filters (Oil/Air/AC)',
        partType: kitType,
        mrp: Math.round((isAftermarket ? 1250 : 620) * baseMul),
        price: Math.round((isAftermarket ? 990 : 480) * baseMul),
        discountPct: isAftermarket ? 21 : 23,
        inStock: true,
        vehicleGroup: 'Car / SUV',
        spec: 'Activated Charcoal PM2.5 + NOx Filtration',
        fitment: fitmentLabel,
        graphicKind: 'ac-filter',
        badge: isAftermarket ? 'BIO-HEPA' : 'OEM AC FILTER',
      },
      {
        id: `kit-${makeCode}-${modelCode}-fuelf-${kitType}`,
        partNumber: isAftermarket ? `DLP-FF-${modelCode}90` : `${makeCode}-31922-${modelCode}90N`,
        name: isAftermarket
          ? `Delphi / Bosch High-Pressure Fuel Filter Assembly`
          : `${make} Genuine Spin-On Fuel Filter`,
        brand: isAftermarket ? 'Delphi / Bosch' : `${make} OEM`,
        category: 'filters',
        categoryLabel: 'Filters (Oil/Air/AC)',
        partType: kitType,
        mrp: Math.round((isAftermarket ? 1350 : 1090) * baseMul),
        price: Math.round((isAftermarket ? 1050 : 890) * baseMul),
        discountPct: isAftermarket ? 22 : 18,
        inStock: true,
        vehicleGroup: 'Car / SUV',
        spec: '2-Micron Water Separator & Injector Protection',
        fitment: fitmentLabel,
        graphicKind: 'fuel-filter',
        badge: isAftermarket ? 'CRDI / GDI' : 'OEM FUEL',
      },
      {
        id: `kit-${makeCode}-${modelCode}-pads-${kitType}`,
        partNumber: isAftermarket ? `BRM-P-${modelCode}KT` : `${makeCode}-58101-${modelCode}KT`,
        name: isAftermarket
          ? `Brembo Prime Ceramic Front Brake Pad Set (Low Dust)`
          : `${make} OEM Front Brake Pad Assy (Set of 4)`,
        brand: isAftermarket ? 'Brembo Italy' : `${make} OEM`,
        category: 'brakes',
        categoryLabel: 'Brake System (Pads/Calipers)',
        partType: kitType,
        mrp: Math.round((isAftermarket ? 4950 : 3950) * baseMul),
        price: Math.round((isAftermarket ? 4190 : 3290) * baseMul),
        discountPct: isAftermarket ? 15 : 17,
        inStock: true,
        vehicleGroup: 'Car / SUV',
        spec: 'Thermal Scorched Lining · Zero Vibration Noise Shims',
        fitment: fitmentLabel,
        graphicKind: 'brake-pad',
        badge: isAftermarket ? 'BREMBO PRIME' : 'OEM PADS',
      },
      {
        id: `kit-${makeCode}-${modelCode}-wiper-${kitType}`,
        partNumber: isAftermarket ? `BSH-AR-${modelCode}W` : `${makeCode}-98350-${modelCode}WP`,
        name: isAftermarket
          ? `Bosch Clear Advantage Aero Twin Wiper Blade Pair`
          : `${make} Genuine Front Wiper Blade Set`,
        brand: isAftermarket ? 'Bosch' : `${make} OEM`,
        category: 'maintenance',
        categoryLabel: 'Maintenance Service Parts',
        partType: kitType,
        mrp: 1290,
        price: isAftermarket ? 950 : 840,
        discountPct: isAftermarket ? 26 : 35,
        inStock: true,
        vehicleGroup: 'Car / SUV',
        spec: 'Graphite Dual-Edge Natural Rubber · Exact Hook Fitment',
        fitment: fitmentLabel,
        graphicKind: 'wiper',
        badge: isAftermarket ? 'AERO TWIN' : 'OEM WIPERS',
      },
    ];
    return items;
  }

  // Bike / Superbike Service Kit
  const spec = getSpecsForVehicleGroup('Bike / Superbike').find(
    (s) => s.make === make && s.name === model
  );
  const exShowroom = spec?.trims[0]?.exShowroom || 250000;
  const isBigSuperbike = exShowroom >= 550000;
  const isMidPremium = exShowroom >= 220000 && exShowroom < 550000;
  const isAftermarket = kitType === 'aftermarket';

  const oilQty = isBigSuperbike ? '3L–4L' : isMidPremium ? '2L' : '1.2L';
  const oilMrp = isBigSuperbike ? (isAftermarket ? 6800 : 5200) : isMidPremium ? (isAftermarket ? 2400 : 1850) : (isAftermarket ? 1250 : 880);
  const oilPrice = Math.round(oilMrp * 0.82);

  const plugCount = isBigSuperbike ? 4 : make === 'Royal Enfield' && model.includes('650') ? 2 : 1;
  const plugMrp = plugCount * (isAftermarket ? 1450 : 650);
  const plugPrice = Math.round(plugMrp * 0.84);

  const padMrp = isBigSuperbike ? (isAftermarket ? 6900 : 5400) : isMidPremium ? (isAftermarket ? 2800 : 1950) : (isAftermarket ? 1150 : 690);
  const padPrice = Math.round(padMrp * 0.83);

  const items: StorePartItem[] = [
    {
      id: `kit-${makeCode}-${modelCode}-oil-${kitType}`,
      partNumber: isAftermarket ? `MTL-300V-${modelCode}` : `${makeCode}-FS-OIL-${modelCode}`,
      name: isAftermarket
        ? `Motul ${isBigSuperbike ? '300V 10W-40 Ester Core' : '7100 10W-50 Full Synthetic'} Oil (${oilQty})`
        : `${make} Genuine Full Synthetic 4T Engine Oil (${oilQty})`,
      brand: isAftermarket ? 'Motul' : `${make} OEM`,
      category: 'oils',
      categoryLabel: 'Oils & Fluids',
      partType: kitType,
      mrp: oilMrp,
      price: oilPrice,
      discountPct: calcDiscountPct(oilMrp, oilPrice),
      inStock: true,
      vehicleGroup: 'Bike / Superbike',
      spec: `JASO MA2 Wet-Clutch Certified · Exact Drain Capacity for ${model}`,
      fitment: fitmentLabel,
      graphicKind: 'oil-can',
      badge: isAftermarket ? 'MOTUL PRO' : 'OEM OIL',
    },
    {
      id: `kit-${makeCode}-${modelCode}-oilf-${kitType}`,
      partNumber: isAftermarket ? `KN-303-${modelCode}` : `${makeCode}-16097-${modelCode}`,
      name: isAftermarket
        ? `K&N High-Flow Oil Filter Cartridge (17mm Nut)`
        : `${make} Genuine OEM Engine Oil Filter`,
      brand: isAftermarket ? 'K&N' : `${make} OEM`,
      category: 'filters',
      categoryLabel: 'Filters (Oil/Air/AC)',
      partType: kitType,
      mrp: isBigSuperbike ? (isAftermarket ? 1790 : 1450) : isAftermarket ? 850 : 390,
      price: isBigSuperbike ? (isAftermarket ? 1450 : 1180) : isAftermarket ? 690 : 310,
      discountPct: 19,
      inStock: true,
      vehicleGroup: 'Bike / Superbike',
      spec: 'Anti-Drainback Silicone Seal · High-Temp Pleated Filtration',
      fitment: fitmentLabel,
      graphicKind: 'oil-filter',
      badge: isAftermarket ? 'HIGH FLOW' : 'OEM GENUINE',
    },
    {
      id: `kit-${makeCode}-${modelCode}-airf-${kitType}`,
      partNumber: isAftermarket ? `BMC-FM-${modelCode}` : `${makeCode}-11013-${modelCode}`,
      name: isAftermarket
        ? `BMC Washable Performance Air Filter for ${model}`
        : `${make} Genuine Intake Air Filter Element`,
      brand: isAftermarket ? 'BMC Italy' : `${make} OEM`,
      category: 'filters',
      categoryLabel: 'Filters (Oil/Air/AC)',
      partType: kitType,
      mrp: isBigSuperbike ? (isAftermarket ? 7900 : 2850) : isAftermarket ? 3600 : 620,
      price: isBigSuperbike ? (isAftermarket ? 6850 : 2350) : isAftermarket ? 2990 : 495,
      discountPct: isAftermarket ? 15 : 18,
      inStock: true,
      vehicleGroup: 'Bike / Superbike',
      spec: isAftermarket ? 'Lifetime Washable Cotton Gauze (+18% Flow)' : 'Factory Acoustic & Dust Trap Spec',
      fitment: fitmentLabel,
      graphicKind: 'air-filter',
      badge: isAftermarket ? 'BMC RACE' : 'OEM AIR',
    },
    {
      id: `kit-${makeCode}-${modelCode}-pads-${kitType}`,
      partNumber: isAftermarket ? `EBC-HH-${modelCode}` : `${makeCode}-43082-${modelCode}`,
      name: isAftermarket
        ? `EBC Double-H Sintered Front Brake Pad Pair`
        : `${make} OEM Genuine Front Brake Pad Assembly`,
      brand: isAftermarket ? 'EBC Brakes UK' : `${make} OEM`,
      category: 'brakes',
      categoryLabel: 'Brake System (Pads/Calipers)',
      partType: kitType,
      mrp: padMrp,
      price: padPrice,
      discountPct: calcDiscountPct(padMrp, padPrice),
      inStock: true,
      vehicleGroup: 'Bike / Superbike',
      spec: isAftermarket ? 'ECE R90 Sintered Copper · Zero Fade Bite' : 'OEM Progressive Road Modulation Compound',
      fitment: fitmentLabel,
      graphicKind: 'brake-pad',
      badge: isAftermarket ? 'HH SINTERED' : 'OEM PADS',
    },
    {
      id: `kit-${makeCode}-${modelCode}-plug-${kitType}`,
      partNumber: isAftermarket ? `NGK-IRID-${modelCode}X${plugCount}` : `${makeCode}-92070-${modelCode}`,
      name: isAftermarket
        ? `NGK Laser Iridium Spark Plugs (Set of ${plugCount})`
        : `${make} OEM Standard Spark Plugs (Set of ${plugCount})`,
      brand: isAftermarket ? 'NGK Japan' : `${make} OEM`,
      category: 'maintenance',
      categoryLabel: 'Maintenance Service Parts',
      partType: kitType,
      mrp: plugMrp,
      price: plugPrice,
      discountPct: calcDiscountPct(plugMrp, plugPrice),
      inStock: true,
      vehicleGroup: 'Bike / Superbike',
      spec: `${plugCount}-Cylinder Exact Heat Range & Pre-Gapped Electrode`,
      fitment: fitmentLabel,
      graphicKind: 'spark-plug',
      badge: isAftermarket ? 'LASER IRIDIUM' : 'OEM PLUG',
    },
    {
      id: `kit-${makeCode}-${modelCode}-chain-${kitType}`,
      partNumber: isAftermarket ? `MTL-C1C2-KIT` : `${makeCode}-LUBE-CARE-400`,
      name: isAftermarket
        ? `Motul C1 Chain Clean + C2+ Road Chain Lube Care Duo`
        : `${make} Genuine O-Ring Chain Lube & Cleaner Kit`,
      brand: isAftermarket ? 'Motul' : `${make} Care`,
      category: 'tyres-chains',
      categoryLabel: 'Tyres & Chains',
      partType: kitType,
      mrp: isAftermarket ? 1380 : 950,
      price: isAftermarket ? 1090 : 750,
      discountPct: isAftermarket ? 21 : 21,
      inStock: true,
      vehicleGroup: 'Bike / Superbike',
      spec: 'X-Ring & O-Ring Safe · Anti-Corrosion Seal Protection',
      fitment: fitmentLabel,
      graphicKind: 'chain-kit',
      badge: 'CHAIN CARE',
    },
  ];

  return items;
}

export async function detectVehicleFromPlateForParts(
  rawPlate: string
): Promise<{
  rto: VehicleRTOData;
  selection: VehiclePartsSelection;
}> {
  const clean = normalizePlateNumber(rawPlate);
  const rto = await fetchVehicleRTOData(clean);

  const isCar =
    rto.vehicleClass.toLowerCase().includes('lmv') ||
    rto.vehicleClass.toLowerCase().includes('car') ||
    rto.vehicleClass.toLowerCase().includes('suv');

  const group: PartsVehicleGroup = isCar ? 'Car / SUV' : 'Bike / Superbike';
  const specs = getSpecsForVehicleGroup(group);

  const rtoMakeLower = rto.make.toLowerCase();
  const rtoModelLower = rto.model.toLowerCase();

  let matchedSpec =
    specs.find(
      (s) =>
        (rtoMakeLower.includes(s.make.toLowerCase()) ||
          s.make.toLowerCase().includes(rtoMakeLower.split(' ')[0])) &&
        (rtoModelLower.includes(s.name.toLowerCase()) ||
          s.name
            .toLowerCase()
            .split(' ')
            .some((token) => token.length >= 3 && rtoModelLower.includes(token)))
    ) ||
    specs.find(
      (s) =>
        rtoMakeLower.includes(s.make.toLowerCase()) ||
        s.make.toLowerCase().includes(rtoMakeLower.split(' ')[0])
    ) ||
    getSpecsForVehicleGroup(group)[0];

  const yearMatch = rto.regDate.match(/(20\d{2}|19\d{2})/);
  const parsedYear = yearMatch ? Number(yearMatch[1]) : 2023;
  const clampedYear = Math.min(matchedSpec.maxYear, Math.max(matchedSpec.minYear, parsedYear));

  return {
    rto,
    selection: {
      vehicleGroup: group,
      make: matchedSpec.make,
      model: matchedSpec.name,
      year: clampedYear,
      variant: matchedSpec.trims[0]?.name || 'Standard',
    },
  };
}

export function doesPartMatchVehicleSelection(
  part: StorePartItem,
  selection: VehiclePartsSelection | null
): boolean {
  if (!selection) return true;
  if (part.vehicleGroup !== 'both' && part.vehicleGroup !== selection.vehicleGroup) {
    return false;
  }
  const makeLower = selection.make.toLowerCase();
  const modelLower = selection.model.toLowerCase();
  const fitmentLower = `${part.fitment} ${part.name} ${part.spec}`.toLowerCase();

  if (
    part.compatibleMakes &&
    part.compatibleMakes.some((m) => m.toLowerCase() === makeLower || fitmentLower.includes(makeLower))
  ) {
    if (part.compatibleModels && part.compatibleModels.length > 0) {
      const modelHit = part.compatibleModels.some(
        (m) =>
          m.toLowerCase() === modelLower ||
          modelLower.includes(m.toLowerCase()) ||
          m.toLowerCase().includes(modelLower)
      );
      if (modelHit) return true;
    }
    return true;
  }

  if (fitmentLower.includes(makeLower) || fitmentLower.includes(modelLower)) {
    return true;
  }

  return Boolean(part.isUniversal);
}

const PARTS_CART_STORAGE_KEY = 'adarsh_motors_parts_cart_v1';

export function loadPartsCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(PARTS_CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePartsCart(items: CartItem[]): void {
  try {
    localStorage.setItem(PARTS_CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function storePartToCartItem(part: StorePartItem, qty = 1): CartItem {
  return {
    id: part.id,
    partNumber: part.partNumber,
    name: part.name,
    brand: part.brand,
    partType: part.partType,
    mrp: part.mrp,
    price: part.price,
    quantity: qty,
    fitment: part.fitment,
    imageUrl: part.imageUrl || (part.sourceAccessory ? getAccessoryFallbackImage(part.sourceAccessory) : undefined),
    graphicKind: part.graphicKind,
  };
}

export function resolveFallbackImageForPart(part: Pick<StorePartItem, 'imageUrl' | 'brand' | 'category'>): string {
  if (part.imageUrl) return part.imageUrl;
  if (part.category === 'brakes') return BUNDLED_ACCESSORY_ASSETS.brembo[0];
  if (part.category === 'tyres-chains') return BUNDLED_ACCESSORY_ASSETS.pirelli[0];
  if (part.category === 'gear-helmets') return BUNDLED_ACCESSORY_ASSETS.agvHelmet[0];
  if (part.brand.toLowerCase().includes('sc')) return BUNDLED_ACCESSORY_ASSETS.scProject[0];
  return BUNDLED_ACCESSORY_ASSETS.akrapovic[0];
}
