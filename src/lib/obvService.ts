import { BUNDLED_BIKE_ASSETS } from '../data/bundledAssets';

export type OBVMode = 'used' | 'new' | 'exchange' | 'future' | 'residual';
export type OBVVehicleCategory =
  | 'Commuter & Sports Bikes'
  | 'Scooters & EVs'
  | 'Superbikes & Cruisers'
  | 'Cars & SUVs';
export type OBVIntent = 'sell' | 'buy';
export type OBVCounterparty = 'dealer' | 'individual';
export type OBVConditionTarget = 'used' | 'new';
export type OBVOwnerSerial = '1st Owner' | '2nd Owner' | '3rd+ Owner';

export const CUSTOM_MODEL_OPTION = '__CUSTOM_MODEL__';
export const CUSTOM_MAKE_OPTION = '__CUSTOM_MAKE__';

export interface OBVTrimSpec {
  name: string;
  exShowroom: number;
  ccLabel: string;
  fuel: string;
}

export interface OBVModelSpec {
  id: string;
  name: string;
  category: OBVVehicleCategory;
  make: string;
  minYear: number;
  maxYear: number;
  retentionFactor: number;
  annualExpectedKm: number;
  imageUrl?: string;
  trims: OBVTrimSpec[];
}

export interface OBVVehicleSelection {
  category: OBVVehicleCategory;
  make: string;
  model: string;
  year: number;
  trim: string;
  kmDriven: number;
  ownerSerial?: OBVOwnerSerial;
  customMake?: string;
  customModel?: string;
  customBasePrice?: number;
}

export interface OBVValuationInput {
  mode: OBVMode;
  city: string;
  intent: OBVIntent;
  counterparty: OBVCounterparty;
  targetCondition: OBVConditionTarget;
  primary: OBVVehicleSelection;
  exchangeTarget?: OBVVehicleSelection;
  resaleYear?: number;
  expectedKmPerYear?: number;
  leaseMonths?: number;
  monthlyMileageLimit?: number;
}

export interface OBVPriceBand {
  fair: number;
  good: number;
  excellent: number;
  fairRange: [number, number];
  goodRange: [number, number];
  excellentRange: [number, number];
}

export interface OBVFuturePoint {
  year: number;
  projectedKm: number;
  fair: number;
  good: number;
  excellent: number;
}

export interface OBVValuationResult {
  id: string;
  mode: OBVMode;
  city: string;
  purposeLabel: string;
  headlineLabel: string;
  headlinePrice: number;
  primarySummary: string;
  primaryImageUrl?: string;
  ownerSerial: OBVOwnerSerial;
  exShowroomPrice: number;
  onRoadPrice: number;
  roadTaxEstimate: number;
  insuranceEstimate: number;
  band: OBVPriceBand;
  depreciationPercent: number;
  ageYears: number;
  kmImpactNote: string;
  exchangeTargetSummary?: string;
  exchangeTargetPrice?: number;
  exchangeBonus?: number;
  netPayableAmount?: number;
  resaleYear?: number;
  futureTrajectory?: OBVFuturePoint[];
  leaseMonths?: number;
  monthlyMileageLimit?: number;
  residualPercentOfBase?: number;
  calculatedAt: string;
  inputSnapshot: OBVValuationInput;
}

export interface OBVRecentSearch {
  id: string;
  mode: OBVMode;
  title: string;
  subtitle: string;
  purposeLabel: string;
  city: string;
  kmDriven: number;
  year: number;
  headlinePrice: number;
  category: OBVVehicleCategory;
  imageUrl?: string;
  checkedAtIso: string;
  input: OBVValuationInput;
}

export const OBV_CITIES = [
  'Hyderabad',
  'Bengaluru',
  'Mumbai',
  'New Delhi',
  'Chennai',
  'Pune',
];

const CITY_ROAD_TAX_RATE: Record<string, number> = {
  Hyderabad: 0.14,
  Bengaluru: 0.18,
  Mumbai: 0.13,
  'New Delhi': 0.09,
  Chennai: 0.12,
  Pune: 0.13,
};

export const OBV_VEHICLE_CATEGORIES: OBVVehicleCategory[] = [
  'Commuter & Sports Bikes',
  'Scooters & EVs',
  'Superbikes & Cruisers',
  'Cars & SUVs',
];

export const OBV_OWNER_SERIALS: OBVOwnerSerial[] = [
  '1st Owner',
  '2nd Owner',
  '3rd+ Owner',
];

function m(
  id: string,
  category: OBVVehicleCategory,
  make: string,
  name: string,
  trims: [string, number, string?, string?][],
  opts?: {
    minYear?: number;
    maxYear?: number;
    retention?: number;
    annualKm?: number;
    img?: string;
  }
): OBVModelSpec {
  const defaultImg =
    category === 'Scooters & EVs'
      ? BUNDLED_BIKE_ASSETS.budgetCommuter
      : category === 'Commuter & Sports Bikes'
        ? BUNDLED_BIKE_ASSETS.yamahaR15
        : category === 'Superbikes & Cruisers'
          ? BUNDLED_BIKE_ASSETS.kawasakiZ900
          : undefined;

  return {
    id,
    category,
    make,
    name,
    minYear: opts?.minYear ?? 2005,
    maxYear: opts?.maxYear ?? 2026,
    retentionFactor: opts?.retention ?? 1.0,
    annualExpectedKm:
      opts?.annualKm ??
      (category === 'Cars & SUVs'
        ? 12000
        : category === 'Superbikes & Cruisers'
          ? 4200
          : 7500),
    imageUrl: opts?.img ?? defaultImg,
    trims: trims.map(([trimName, exShowroom, ccLabel, fuel]) => ({
      name: trimName,
      exShowroom,
      ccLabel: ccLabel || '',
      fuel: fuel || 'Petrol',
    })),
  };
}

export const OBV_CATALOG: OBVModelSpec[] = [
  // =========================================================================
  // 1. COMMUTER & SPORTS BIKES
  // =========================================================================
  // Hero
  m('hero-splendor-plus', 'Commuter & Sports Bikes', 'Hero', 'Splendor Plus', [
    ['Drum Brake Alloy', 76300, '97.2cc'],
    ['XTEC Disc Digital', 81900, '97.2cc'],
    ['Black & Accent Edition', 78200, '97.2cc'],
  ], { retention: 1.08, annualKm: 9000, img: BUNDLED_BIKE_ASSETS.budgetCommuter }),
  m('hero-hf-deluxe', 'Commuter & Sports Bikes', 'Hero', 'HF Deluxe', [
    ['Kick Start Alloy', 61800, '97.2cc'],
    ['Self Start i3S', 69400, '97.2cc'],
  ], { retention: 1.04, annualKm: 9000, img: BUNDLED_BIKE_ASSETS.budgetCommuter }),
  m('hero-glamour', 'Commuter & Sports Bikes', 'Hero', 'Glamour', [
    ['Drum i3S', 83600, '124.7cc'],
    ['XTEC Disc Bluetooth', 91800, '124.7cc'],
  ], { retention: 1.0, annualKm: 8500, img: BUNDLED_BIKE_ASSETS.budgetCommuter }),
  m('hero-xpulse-200', 'Commuter & Sports Bikes', 'Hero', 'Xpulse 200', [
    ['200 4V ABS', 147500, '199.6cc'],
    ['200 4V Pro Rally', 154800, '199.6cc'],
  ], { minYear: 2019, retention: 1.03, annualKm: 7000, img: BUNDLED_BIKE_ASSETS.ktmSuperduke }),
  m('hero-karizma-xmr', 'Commuter & Sports Bikes', 'Hero', 'Karizma XMR', [
    ['210cc Dual-Channel ABS', 181400, '210cc Liquid-Cooled'],
  ], { minYear: 2005, retention: 1.0, annualKm: 6500, img: BUNDLED_BIKE_ASSETS.yamahaR15 }),

  // Honda (Commuter & Sports)
  m('honda-shine-125', 'Commuter & Sports Bikes', 'Honda', 'Shine 125', [
    ['Drum OBD2', 81200, '123.9cc eSP'],
    ['Disc OBD2', 85200, '123.9cc eSP'],
  ], { retention: 1.09, annualKm: 9000, img: BUNDLED_BIKE_ASSETS.budgetCommuter }),
  m('honda-unicorn', 'Commuter & Sports Bikes', 'Honda', 'Unicorn', [
    ['160cc Single-Channel ABS', 111600, '162.7cc'],
  ], { retention: 1.09, annualKm: 9000, img: BUNDLED_BIKE_ASSETS.budgetCommuter }),
  m('honda-sp-125', 'Commuter & Sports Bikes', 'Honda', 'SP 125', [
    ['Drum Digital', 87400, '123.9cc'],
    ['Sports Edition Disc', 91800, '123.9cc'],
  ], { minYear: 2019, retention: 1.07, annualKm: 8500, img: BUNDLED_BIKE_ASSETS.budgetCommuter }),
  m('honda-hornet-2', 'Commuter & Sports Bikes', 'Honda', 'Hornet 2.0', [
    ['Standard USD Forks', 140000, '184.4cc'],
    ['Repsol Edition', 143000, '184.4cc'],
  ], { minYear: 2016, retention: 1.01, annualKm: 7000, img: BUNDLED_BIKE_ASSETS.hondaCbr650r }),

  // Bajaj
  m('bajaj-platina', 'Commuter & Sports Bikes', 'Bajaj', 'Platina', [
    ['100 ES Drum', 68700, '102cc'],
    ['110 ABS Disc', 71500, '115.4cc'],
  ], { retention: 1.03, annualKm: 9500, img: BUNDLED_BIKE_ASSETS.budgetCommuter }),
  m('bajaj-pulsar-150', 'Commuter & Sports Bikes', 'Bajaj', 'Pulsar 150', [
    ['Single Disc', 113800, '149.5cc'],
    ['Twin Disc Carbon', 118900, '149.5cc'],
  ], { retention: 1.03, annualKm: 8500, img: BUNDLED_BIKE_ASSETS.yamahaR15 }),
  m('bajaj-pulsar-ns200', 'Commuter & Sports Bikes', 'Bajaj', 'Pulsar NS200', [
    ['USD Forks Dual ABS', 158900, '199.5cc'],
    ['Standard ABS', 149500, '199.5cc'],
  ], { minYear: 2012, retention: 1.02, annualKm: 7500, img: BUNDLED_BIKE_ASSETS.ktmSuperduke }),
  m('bajaj-pulsar-rs200', 'Commuter & Sports Bikes', 'Bajaj', 'Pulsar RS200', [
    ['Dual-Channel ABS', 174500, '199.5cc'],
  ], { minYear: 2015, retention: 1.01, annualKm: 6800, img: BUNDLED_BIKE_ASSETS.yamahaR15 }),
  m('bajaj-dominar-400', 'Commuter & Sports Bikes', 'Bajaj', 'Dominar 400', [
    ['Factory Touring Spec', 232600, '373.3cc'],
  ], { minYear: 2017, retention: 1.02, annualKm: 6500, img: BUNDLED_BIKE_ASSETS.ktmSuperduke }),

  // TVS
  m('tvs-raider-125', 'Commuter & Sports Bikes', 'TVS', 'Raider 125', [
    ['Single Seat Drum', 97100, '124.8cc'],
    ['Split Seat Disc', 100800, '124.8cc'],
    ['SX SmartXonnect TFT', 105400, '124.8cc'],
  ], { minYear: 2021, retention: 1.04, annualKm: 8000, img: BUNDLED_BIKE_ASSETS.budgetCommuter }),
  m('tvs-apache-160-4v', 'Commuter & Sports Bikes', 'TVS', 'Apache RTR 160 4V', [
    ['Single-Channel ABS Disc', 127800, '159.7cc'],
    ['Dual-Channel ABS USD', 139900, '159.7cc'],
  ], { minYear: 2010, retention: 1.04, annualKm: 8000, img: BUNDLED_BIKE_ASSETS.yamahaR15 }),
  m('tvs-apache-200', 'Commuter & Sports Bikes', 'TVS', 'Apache RTR 200', [
    ['4V Dual ABS Ride Modes', 148600, '197.7cc'],
  ], { minYear: 2016, retention: 1.01, annualKm: 7500, img: BUNDLED_BIKE_ASSETS.ktmSuperduke }),
  m('tvs-apache-rr310', 'Commuter & Sports Bikes', 'TVS', 'Apache RR 310', [
    ['Standard Quickshifter', 275000, '312.2cc'],
    ['BTO Dynamic Pro Race Kit', 297000, '312.2cc'],
  ], { minYear: 2018, retention: 1.04, annualKm: 5500, img: BUNDLED_BIKE_ASSETS.hondaCbr650r }),

  // Yamaha
  m('yamaha-fzs-fi', 'Commuter & Sports Bikes', 'Yamaha', 'FZ-S FI', [
    ['V3 Deluxe ABS', 122900, '149cc'],
    ['V4 Traction Control LED', 130700, '149cc'],
  ], { minYear: 2009, retention: 1.04, annualKm: 8000, img: BUNDLED_BIKE_ASSETS.yamahaR15 }),
  m('yamaha-mt15', 'Commuter & Sports Bikes', 'Yamaha', 'MT-15 V2', [
    ['Standard ABS', 169900, '155cc VVA'],
    ['Deluxe Cyber Green / DLX', 173700, '155cc VVA'],
  ], { minYear: 2019, retention: 1.07, annualKm: 7000, img: BUNDLED_BIKE_ASSETS.yamahaR15 }),
  m('yamaha-r15-v4', 'Commuter & Sports Bikes', 'Yamaha', 'R15 V4', [
    ['Metallic Red / Dark Knight', 184400, '155cc VVA'],
    ['Racing Blue Quickshifter', 189400, '155cc VVA'],
    ['R15M Carbon TFT', 198200, '155cc VVA'],
  ], { minYear: 2008, retention: 1.08, annualKm: 6500, img: BUNDLED_BIKE_ASSETS.yamahaR15 }),

  // KTM
  m('ktm-duke-200', 'Commuter & Sports Bikes', 'KTM', 'Duke 200', [
    ['TFT Dual ABS', 203400, '199.5cc'],
    ['Standard BS6', 197800, '199.5cc'],
  ], { minYear: 2012, retention: 1.02, annualKm: 7000, img: BUNDLED_BIKE_ASSETS.ktmSuperduke }),
  m('ktm-duke-250', 'Commuter & Sports Bikes', 'KTM', 'Duke 250', [
    ['Gen-3 Quickshifter TFT', 245000, '249cc'],
  ], { minYear: 2017, retention: 1.02, annualKm: 6500, img: BUNDLED_BIKE_ASSETS.ktmSuperduke }),
  m('ktm-duke-390', 'Commuter & Sports Bikes', 'KTM', 'Duke 390', [
    ['Gen-3 Cornering ABS & Launch Control', 313000, '398.6cc'],
    ['Gen-2 TFT BS6', 297000, '373.2cc'],
  ], { minYear: 2013, retention: 1.03, annualKm: 6000, img: BUNDLED_BIKE_ASSETS.ktmSuperduke }),
  m('ktm-rc-390', 'Commuter & Sports Bikes', 'KTM', 'RC 390', [
    ['GP Edition Quickshifter', 321000, '373.2cc'],
    ['Factory Racing', 318000, '373.2cc'],
  ], { minYear: 2014, retention: 1.02, annualKm: 5500, img: BUNDLED_BIKE_ASSETS.ktmSuperduke }),
  m('ktm-adv-390', 'Commuter & Sports Bikes', 'KTM', 'Adventure 390', [
    ['X Touring', 284000, '373.2cc'],
    ['SW Spoked Wheel Adjustable', 363000, '373.2cc'],
  ], { minYear: 2020, retention: 1.04, annualKm: 6500, img: BUNDLED_BIKE_ASSETS.ktmSuperduke }),

  // Entry-Performance / Sub-500 Triumph, Kawasaki, BMW
  m('triumph-speed-400', 'Commuter & Sports Bikes', 'Triumph', 'Speed 400', [
    ['Standard ABS Traction Control', 240000, '398cc TR-Series'],
  ], { minYear: 2023, retention: 1.05, annualKm: 5500, img: BUNDLED_BIKE_ASSETS.triumphTriple }),
  m('triumph-scrambler-400x', 'Commuter & Sports Bikes', 'Triumph', 'Scrambler 400 X', [
    ['Switchable ABS Off-Road Spec', 266000, '398cc TR-Series'],
  ], { minYear: 2023, retention: 1.06, annualKm: 5500, img: BUNDLED_BIKE_ASSETS.triumphTriple }),
  m('kawasaki-ninja-300', 'Commuter & Sports Bikes', 'Kawasaki', 'Ninja 300', [
    ['Lime Green / Candy Plasma Dual ABS', 343000, '296cc Parallel Twin'],
  ], { minYear: 2013, retention: 1.06, annualKm: 5500, img: BUNDLED_BIKE_ASSETS.kawasakiZ900 }),
  m('bmw-g310r', 'Commuter & Sports Bikes', 'BMW', 'G 310 R', [
    ['Style Passion / Racing Red', 290000, '313cc'],
    ['Style Sport', 298000, '313cc'],
  ], { minYear: 2018, retention: 0.99, annualKm: 6000, img: BUNDLED_BIKE_ASSETS.bmwS1000rr }),
  m('bmw-g310rr', 'Commuter & Sports Bikes', 'BMW', 'G 310 RR', [
    ['Style Sport M Livery', 305000, '313cc'],
  ], { minYear: 2022, retention: 1.02, annualKm: 5500, img: BUNDLED_BIKE_ASSETS.bmwS1000rr }),

  // =========================================================================
  // 2. SCOOTERS & EVs
  // =========================================================================
  // Honda Scooters
  m('honda-activa-6g', 'Scooters & EVs', 'Honda', 'Activa 6G', [
    ['STD', 78684, '109.5cc eSP'],
    ['DLX Alloy', 81184, '109.5cc eSP'],
    ['H-Smart SmartKey', 84684, '109.5cc eSP'],
  ], { minYear: 2005, retention: 1.09, annualKm: 7500 }),
  m('honda-activa-125', 'Scooters & EVs', 'Honda', 'Activa 125', [
    ['Drum Alloy', 83900, '124cc'],
    ['Disc', 87400, '124cc'],
    ['H-Smart', 91400, '124cc'],
  ], { minYear: 2014, retention: 1.07, annualKm: 7500 }),
  m('honda-dio', 'Scooters & EVs', 'Honda', 'Dio', [
    ['Standard 110cc', 74500, '109.5cc'],
    ['125 H-Smart', 93500, '123.9cc'],
  ], { retention: 1.04, annualKm: 7500 }),

  // TVS Scooters & EV
  m('tvs-jupiter-110', 'Scooters & EVs', 'TVS', 'Jupiter 110', [
    ['Drum SmartXonnect', 77200, '113.3cc'],
    ['Disc SXC', 87500, '113.3cc'],
  ], { minYear: 2013, retention: 1.06, annualKm: 7500 }),
  m('tvs-jupiter-125', 'Scooters & EVs', 'TVS', 'Jupiter 125', [
    ['Drum Alloy', 82400, '124.8cc'],
    ['Disc SmartXonnect TFT', 93400, '124.8cc'],
  ], { minYear: 2021, retention: 1.05, annualKm: 7500 }),
  m('tvs-ntorq-125', 'Scooters & EVs', 'TVS', 'Ntorq 125', [
    ['Race Edition', 92200, '124.8cc'],
    ['Race XP Voice Assist', 99800, '124.8cc'],
    ['XT Dual Screen', 105400, '124.8cc'],
  ], { minYear: 2018, retention: 1.04, annualKm: 7500 }),
  m('tvs-iqube', 'Scooters & EVs', 'TVS', 'iQube', [
    ['2.2 kWh Electric', 107000, '3.0 kW Hub Motor', 'Electric'],
    ['3.4 kWh Standard', 136000, '4.4 kW Hub Motor', 'Electric'],
    ['ST 5.1 kWh', 185000, '4.4 kW Hub Motor', 'Electric'],
  ], { minYear: 2020, retention: 0.95, annualKm: 7500 }),

  // Suzuki Scooters
  m('suzuki-access-125', 'Scooters & EVs', 'Suzuki', 'Access 125', [
    ['Drum Alloy', 82900, '124cc'],
    ['Disc Ride Connect Edition', 91400, '124cc'],
  ], { minYear: 2007, retention: 1.09, annualKm: 7500 }),
  m('suzuki-burgman-street', 'Scooters & EVs', 'Suzuki', 'Burgman Street', [
    ['Standard Ride Connect', 98400, '124cc'],
    ['EX 12-Inch Rear', 115200, '124cc'],
  ], { minYear: 2018, retention: 1.03, annualKm: 7000 }),

  // Ola Electric
  m('ola-s1-pro', 'Scooters & EVs', 'Ola', 'S1 Pro', [
    ['Gen 2 (4 kWh, 195 km Range)', 134999, '11 kW Peak', 'Electric'],
  ], { minYear: 2021, retention: 0.92, annualKm: 8000 }),
  m('ola-s1-x', 'Scooters & EVs', 'Ola', 'S1 X', [
    ['3 kWh', 89999, '6 kW Peak', 'Electric'],
    ['4 kWh', 104999, '6 kW Peak', 'Electric'],
  ], { minYear: 2023, retention: 0.91, annualKm: 8000 }),

  // Ather Energy
  m('ather-450x', 'Scooters & EVs', 'Ather', '450X', [
    ['2.9 kWh Pro Pack', 142500, '6.4 kW PMSM', 'Electric'],
    ['3.7 kWh Apex / Pro', 162500, '7.0 kW PMSM', 'Electric'],
  ], { minYear: 2019, retention: 0.99, annualKm: 7500 }),
  m('ather-rizta', 'Scooters & EVs', 'Ather', 'Rizta', [
    ['S 2.9 kWh Family', 111500, '4.3 kW', 'Electric'],
    ['Z 3.7 kWh SkidControl', 146500, '4.3 kW', 'Electric'],
  ], { minYear: 2024, retention: 0.98, annualKm: 7500 }),

  // =========================================================================
  // 3. SUPERBIKES & CRUISERS
  // =========================================================================
  // Royal Enfield
  m('re-classic-350', 'Superbikes & Cruisers', 'Royal Enfield', 'Classic 350', [
    ['Halcyon Dual ABS', 202000, '349cc J-Series'],
    ['Signals / Dark Stealth', 221000, '349cc J-Series'],
    ['Emerald / Chrome Bronze', 228000, '349cc J-Series'],
  ], { retention: 1.11, annualKm: 7000, img: BUNDLED_BIKE_ASSETS.reGt650 }),
  m('re-bullet-350', 'Superbikes & Cruisers', 'Royal Enfield', 'Bullet 350', [
    ['Military Black / Red', 175000, '349cc'],
    ['Standard Maroon / Black Gold', 216000, '349cc'],
  ], { retention: 1.12, annualKm: 7000, img: BUNDLED_BIKE_ASSETS.reGt650 }),
  m('re-hunter-350', 'Superbikes & Cruisers', 'Royal Enfield', 'Hunter 350', [
    ['Dapper Dual ABS', 169650, '349cc'],
    ['Rebel Blue / Red Dual-Tone', 174650, '349cc'],
  ], { minYear: 2022, retention: 1.07, annualKm: 6800, img: BUNDLED_BIKE_ASSETS.reGt650 }),
  m('re-meteor-350', 'Superbikes & Cruisers', 'Royal Enfield', 'Meteor 350', [
    ['Fireball', 206000, '349cc'],
    ['Stellar / Aurora', 219000, '349cc'],
    ['Supernova Chrome', 231000, '349cc'],
  ], { minYear: 2020, retention: 1.07, annualKm: 6500, img: BUNDLED_BIKE_ASSETS.reGt650 }),
  m('re-himalayan-450', 'Superbikes & Cruisers', 'Royal Enfield', 'Himalayan 450', [
    ['Kaza Brown / Slate', 285000, '452cc Sherpa'],
    ['Hanle Black Tubeless Spoke', 298000, '452cc Sherpa'],
  ], { minYear: 2016, retention: 1.09, annualKm: 6500, img: BUNDLED_BIKE_ASSETS.reGt650 }),
  m('re-interceptor-650', 'Superbikes & Cruisers', 'Royal Enfield', 'Interceptor 650', [
    ['Canyon Red / Sunset Strip', 303000, '648cc Parallel Twin'],
    ['Barcelona Blue Alloy / Glitter', 331000, '648cc Parallel Twin'],
  ], { minYear: 2018, retention: 1.09, annualKm: 5200, img: BUNDLED_BIKE_ASSETS.reGt650 }),
  m('re-gt-650', 'Superbikes & Cruisers', 'Royal Enfield', 'Continental GT 650', [
    ['Rocker Red / British Racing Green', 319000, '648cc Parallel Twin'],
    ['Apex Grey Alloy', 339000, '648cc Parallel Twin'],
    ['Mr Clean Chrome', 345000, '648cc Parallel Twin'],
  ], { minYear: 2018, retention: 1.11, annualKm: 5000, img: BUNDLED_BIKE_ASSETS.reGt650 }),

  // Honda BigWing
  m('honda-hness-cb350', 'Superbikes & Cruisers', 'Honda', "H'ness CB350", [
    ['DLX', 210000, '348cc'],
    ['DLX Pro Chrome', 215000, '348cc'],
  ], { minYear: 2020, retention: 1.07, annualKm: 6500, img: BUNDLED_BIKE_ASSETS.hondaCbr650r }),
  m('honda-cb350rs', 'Superbikes & Cruisers', 'Honda', 'CB350RS', [
    ['Monotone / Dual-Tone Hue Edition', 217800, '348cc'],
  ], { minYear: 2021, retention: 1.07, annualKm: 6000, img: BUNDLED_BIKE_ASSETS.hondaCbr650r }),
  m('honda-cbr650r', 'Superbikes & Cruisers', 'Honda', 'CBR650R', [
    ['Grand Prix Red E-Clutch', 935000, '649cc Inline-4'],
    ['Matte Gunpowder Black', 935000, '649cc Inline-4'],
  ], { minYear: 2019, retention: 1.11, annualKm: 4200, img: BUNDLED_BIKE_ASSETS.hondaCbr650r }),

  // Kawasaki Superbikes
  m('kawasaki-ninja-650', 'Superbikes & Cruisers', 'Kawasaki', 'Ninja 650', [
    ['KRT Edition TFT', 727000, '649cc Twin'],
    ['Lime Green Metallic', 716000, '649cc Twin'],
  ], { minYear: 2012, retention: 1.04, annualKm: 4800, img: BUNDLED_BIKE_ASSETS.kawasakiZ900 }),
  m('kawasaki-z900', 'Superbikes & Cruisers', 'Kawasaki', 'Z900', [
    ['Standard BS6 KTRC', 938000, '948cc Inline-4'],
    ['SE Brembo & Ohlins', 1085000, '948cc Inline-4'],
  ], { minYear: 2017, retention: 1.1, annualKm: 3800, img: BUNDLED_BIKE_ASSETS.kawasakiZ900 }),
  m('kawasaki-zx10r', 'Superbikes & Cruisers', 'Kawasaki', 'ZX-10R', [
    ['KRT Edition Brembo M50', 1793000, '998cc Inline-4'],
    ['Metallic Graphite Grey', 1745000, '998cc Inline-4'],
  ], { minYear: 2014, retention: 1.13, annualKm: 3000, img: BUNDLED_BIKE_ASSETS.kawasakiZx10r }),

  // BMW Motorrad
  m('bmw-s1000rr', 'Superbikes & Cruisers', 'BMW', 'S 1000 RR', [
    ['Standard ShiftCam', 2075000, '999cc Inline-4'],
    ['Pro Package DDC', 2310000, '999cc Inline-4'],
    ['M Sport Carbon Forged Wheels', 2525000, '999cc Inline-4'],
  ], { minYear: 2012, retention: 1.14, annualKm: 2800, img: BUNDLED_BIKE_ASSETS.bmwS1000rr }),
  m('bmw-r1250gs', 'Superbikes & Cruisers', 'BMW', 'R 1250 GS', [
    ['Pro Rallye', 2055000, '1254cc Boxer'],
    ['Adventure GSA Pro', 2250000, '1254cc Boxer'],
  ], { minYear: 2019, retention: 1.11, annualKm: 4500, img: BUNDLED_BIKE_ASSETS.bmwS1000rr }),

  // Triumph
  m('triumph-street-triple-rs', 'Superbikes & Cruisers', 'Triumph', 'Street Triple RS', [
    ['765 RS Ohlins & Brembo Stylema', 1181000, '765cc Triple'],
    ['765 R', 1017000, '765cc Triple'],
  ], { minYear: 2014, retention: 1.09, annualKm: 3800, img: BUNDLED_BIKE_ASSETS.triumphTriple }),

  // Ducati
  m('ducati-monster', 'Superbikes & Cruisers', 'Ducati', 'Monster', [
    ['Standard Red', 1295000, '937cc Testastretta'],
    ['SP Ohlins Termignoni', 1595000, '937cc Testastretta'],
  ], { minYear: 2014, retention: 1.06, annualKm: 3500, img: BUNDLED_BIKE_ASSETS.ducatiDiavel }),
  m('ducati-panigale-v4', 'Superbikes & Cruisers', 'Ducati', 'Panigale V4', [
    ['Standard Desmosedici', 2772000, '1103cc V4'],
    ['V4 S Ohlins SmartEC', 3348000, '1103cc V4'],
  ], { minYear: 2018, retention: 1.12, annualKm: 2400, img: BUNDLED_BIKE_ASSETS.ducatiDiavel }),
  m('ducati-diavel-v4', 'Superbikes & Cruisers', 'Ducati', 'Diavel V4', [
    ['Ducati Red', 2591000, '1158cc V4 Granturismo'],
    ['Thrilling Black', 2621000, '1158cc V4 Granturismo'],
  ], { minYear: 2015, retention: 1.1, annualKm: 2600, img: BUNDLED_BIKE_ASSETS.ducatiDiavel }),

  // =========================================================================
  // 4. CARS & SUVs
  // =========================================================================
  // Maruti Suzuki
  m('ms-alto-k10', 'Cars & SUVs', 'Maruti Suzuki', 'Alto K10', [
    ['LXi 1.0', 485000, '998cc'],
    ['VXi+ AGS', 596000, '998cc'],
  ], { retention: 1.06, annualKm: 9500 }),
  m('ms-wagonr', 'Cars & SUVs', 'Maruti Suzuki', 'WagonR', [
    ['VXi 1.0', 600000, '998cc'],
    ['ZXi+ 1.2 AGS', 738000, '1197cc'],
    ['LXi S-CNG', 645000, '998cc', 'CNG'],
  ], { retention: 1.09, annualKm: 11000 }),
  m('ms-swift', 'Cars & SUVs', 'Maruti Suzuki', 'Swift', [
    ['VXi 1.2L', 729500, '1197cc'],
    ['ZXi 1.2L', 829500, '1197cc'],
    ['ZXi+ AMT', 959500, '1197cc'],
  ], { retention: 1.1, annualKm: 11500 }),
  m('ms-baleno', 'Cars & SUVs', 'Maruti Suzuki', 'Baleno', [
    ['Delta 1.2', 750000, '1197cc'],
    ['Zeta 1.2', 843000, '1197cc'],
    ['Alpha AGS 360-Cam', 988000, '1197cc'],
  ], { minYear: 2015, retention: 1.09, annualKm: 11500 }),
  m('ms-dzire', 'Cars & SUVs', 'Maruti Suzuki', 'Dzire', [
    ['VXi', 779000, '1197cc'],
    ['ZXi+ AMT Sunroof', 1014000, '1197cc'],
  ], { minYear: 2008, retention: 1.1, annualKm: 12000 }),
  m('ms-fronx', 'Cars & SUVs', 'Maruti Suzuki', 'Fronx', [
    ['Delta+ 1.2 AGS', 932500, '1197cc'],
    ['Alpha 1.0 Turbo AT', 1288000, '998cc Boosterjet'],
  ], { minYear: 2023, retention: 1.09, annualKm: 11000 }),
  m('ms-brezza', 'Cars & SUVs', 'Maruti Suzuki', 'Brezza', [
    ['ZXi Smart Hybrid', 1114500, '1462cc'],
    ['ZXi+ AT Dual Tone', 1414000, '1462cc'],
  ], { minYear: 2016, retention: 1.12, annualKm: 12000 }),
  m('ms-ertiga', 'Cars & SUVs', 'Maruti Suzuki', 'Ertiga', [
    ['VXi Smart Hybrid', 983000, '1462cc'],
    ['ZXi+ AT 7-Seater', 1308000, '1462cc'],
  ], { minYear: 2012, retention: 1.13, annualKm: 14000 }),
  m('ms-grand-vitara', 'Cars & SUVs', 'Maruti Suzuki', 'Grand Vitara', [
    ['Zeta Smart Hybrid', 1391000, '1462cc'],
    ['Alpha+ Intelligent Electric Hybrid', 1993000, '1490cc Strong Hybrid', 'Hybrid'],
  ], { minYear: 2022, retention: 1.08, annualKm: 12000 }),

  // Hyundai
  m('hyundai-i10-nios', 'Cars & SUVs', 'Hyundai', 'i10 Nios', [
    ['Magna 1.2', 682000, '1197cc'],
    ['Sportz AMT', 804000, '1197cc'],
    ['Asta', 823000, '1197cc'],
  ], { minYear: 2013, retention: 1.05, annualKm: 10500 }),
  m('hyundai-i20', 'Cars & SUVs', 'Hyundai', 'i20', [
    ['Sportz 1.2', 838000, '1197cc'],
    ['Asta(O) IVT Bose', 1121000, '1197cc'],
    ['N Line N8 DCT', 1252000, '998cc Turbo'],
  ], { minYear: 2009, retention: 1.06, annualKm: 11000 }),
  m('hyundai-venue', 'Cars & SUVs', 'Hyundai', 'Venue', [
    ['S(O) 1.2', 1002000, '1197cc'],
    ['SX(O) 1.0 Turbo DCT', 1348000, '998cc Turbo'],
  ], { minYear: 2019, retention: 1.08, annualKm: 11500 }),
  m('hyundai-creta', 'Cars & SUVs', 'Hyundai', 'Creta', [
    ['SX 1.5 Petrol', 1527000, '1497cc'],
    ['SX(O) Diesel AT', 1999900, '1493cc CRDi', 'Diesel'],
    ['SX(O) 1.5 Turbo DCT', 2015000, '1482cc GDi'],
  ], { minYear: 2015, retention: 1.14, annualKm: 12500 }),
  m('hyundai-verna', 'Cars & SUVs', 'Hyundai', 'Verna', [
    ['SX 1.5 IVT', 1427000, '1497cc'],
    ['SX(O) 1.5 Turbo DCT', 1742000, '1482cc Turbo'],
  ], { minYear: 2007, retention: 1.03, annualKm: 11500 }),

  // Tata
  m('tata-tiago', 'Cars & SUVs', 'Tata', 'Tiago', [
    ['XT 1.2 Revotron', 640000, '1199cc'],
    ['XZ+ AMT Dual Tone', 820000, '1199cc'],
  ], { minYear: 2016, retention: 1.04, annualKm: 10500 }),
  m('tata-punch', 'Cars & SUVs', 'Tata', 'Punch', [
    ['Adventure Rhythm', 752000, '1199cc'],
    ['Creative+ Flagship AMT', 1020000, '1199cc'],
  ], { minYear: 2021, retention: 1.09, annualKm: 11000 }),
  m('tata-altroz', 'Cars & SUVs', 'Tata', 'Altroz', [
    ['XZ Lux 1.2', 899000, '1199cc'],
    ['XZ+ S DCA', 1039000, '1199cc'],
  ], { minYear: 2020, retention: 1.03, annualKm: 11000 }),
  m('tata-nexon', 'Cars & SUVs', 'Tata', 'Nexon', [
    ['Creative+ 1.2 Turbo', 1219990, '1199cc'],
    ['Fearless+ S DCA', 1479990, '1199cc'],
    ['Fearless+ S Diesel AMT', 1559990, '1497cc', 'Diesel'],
  ], { minYear: 2017, retention: 1.08, annualKm: 12000 }),
  m('tata-harrier', 'Cars & SUVs', 'Tata', 'Harrier', [
    ['Adventure+ 2.0 Kryotec', 2169000, '1956cc', 'Diesel'],
    ['Fearless+ Dark AT', 2589000, '1956cc', 'Diesel'],
  ], { minYear: 2019, retention: 1.06, annualKm: 13500 }),
  m('tata-safari', 'Cars & SUVs', 'Tata', 'Safari', [
    ['Adventure+ 7-Seater', 2249000, '1956cc', 'Diesel'],
    ['Accomplished+ Dark AT', 2734000, '1956cc', 'Diesel'],
  ], { minYear: 2005, retention: 1.06, annualKm: 14000 }),

  // Mahindra
  m('mahindra-bolero', 'Cars & SUVs', 'Mahindra', 'Bolero', [
    ['B6 (O) Diesel', 1091000, '1493cc mHawk', 'Diesel'],
    ['Neo N10 (O)', 1215000, '1493cc mHawk', 'Diesel'],
  ], { retention: 1.11, annualKm: 15000 }),
  m('mahindra-xuv-3xo', 'Cars & SUVs', 'Mahindra', 'XUV 3XO', [
    ['MX3 Pro AT', 1149000, '1197cc Turbo'],
    ['AX7L Panoramic AT', 1549000, '1197cc TGDi'],
  ], { minYear: 2019, retention: 1.07, annualKm: 11500 }),
  m('mahindra-thar', 'Cars & SUVs', 'Mahindra', 'Thar', [
    ['LX Hard Top 4x4 Diesel AT', 1720000, '2184cc mHawk', 'Diesel'],
    ['ROXX AX7L 4x4 AT', 2249000, '2184cc mHawk', 'Diesel'],
  ], { minYear: 2010, retention: 1.15, annualKm: 11000 }),
  m('mahindra-scorpio-n', 'Cars & SUVs', 'Mahindra', 'Scorpio-N', [
    ['Z8 Select Diesel', 1799000, '2184cc mHawk', 'Diesel'],
    ['Z8L 4WD Diesel AT', 2454000, '2184cc mHawk', 'Diesel'],
  ], { minYear: 2005, retention: 1.14, annualKm: 13500 }),
  m('mahindra-xuv500', 'Cars & SUVs', 'Mahindra', 'XUV500', [
    ['W8 FWD', 1595000, '2179cc mHawk', 'Diesel'],
    ['W10 AWD', 1845000, '2179cc mHawk', 'Diesel'],
  ], { minYear: 2011, maxYear: 2021, retention: 0.99, annualKm: 14500 }),
  m('mahindra-xuv700', 'Cars & SUVs', 'Mahindra', 'XUV700', [
    ['AX7 Petrol AT', 2299000, '1997cc mStallion'],
    ['AX7L Diesel AWD', 2699000, '2198cc mHawk', 'Diesel'],
  ], { minYear: 2021, retention: 1.12, annualKm: 13000 }),

  // Honda Cars
  m('honda-amaze', 'Cars & SUVs', 'Honda', 'Amaze', [
    ['VX i-VTEC', 899000, '1199cc'],
    ['ZX CVT ADAS', 1090000, '1199cc'],
  ], { minYear: 2013, retention: 1.05, annualKm: 11000 }),
  m('honda-city', 'Cars & SUVs', 'Honda', 'City', [
    ['VX CVT ADAS', 1492000, '1498cc i-VTEC'],
    ['ZX e:HEV Strong Hybrid', 2055000, '1498cc Hybrid', 'Hybrid'],
  ], { retention: 1.07, annualKm: 11500 }),

  // Toyota
  m('toyota-innova-crysta', 'Cars & SUVs', 'Toyota', 'Innova Crysta', [
    ['GX+ 7-Seater', 2139000, '2393cc GD', 'Diesel'],
    ['ZX 2.4 Diesel', 2655000, '2393cc GD', 'Diesel'],
  ], { retention: 1.18, annualKm: 16000 }),
  m('toyota-innova-hycross', 'Cars & SUVs', 'Toyota', 'Innova Hycross', [
    ['VX Hybrid 7S', 2597000, '1987cc Strong Hybrid', 'Hybrid'],
    ['ZX(O) Ottoman Hybrid', 3098000, '1987cc Strong Hybrid', 'Hybrid'],
  ], { minYear: 2022, retention: 1.15, annualKm: 14000 }),
  m('toyota-fortuner', 'Cars & SUVs', 'Toyota', 'Fortuner', [
    ['4x2 Diesel AT', 3616000, '2755cc GD', 'Diesel'],
    ['4x4 Legender AT', 4764000, '2755cc GD', 'Diesel'],
  ], { minYear: 2009, retention: 1.2, annualKm: 14000 }),

  // Kia
  m('kia-sonet', 'Cars & SUVs', 'Kia', 'Sonet', [
    ['HTX 1.0 Turbo DCT', 1249000, '998cc Turbo'],
    ['GTX+ Diesel AT', 1499000, '1493cc CRDi', 'Diesel'],
  ], { minYear: 2020, retention: 1.08, annualKm: 11500 }),
  m('kia-seltos', 'Cars & SUVs', 'Kia', 'Seltos', [
    ['HTX 1.5 IVT', 1660000, '1497cc'],
    ['GTX+ 1.5 Turbo DCT', 2037000, '1482cc GDi'],
  ], { minYear: 2019, retention: 1.11, annualKm: 12000 }),
  m('kia-carens', 'Cars & SUVs', 'Kia', 'Carens', [
    ['Prestige+ 1.5 Turbo iMT', 1489000, '1482cc'],
    ['Luxury+ 6-Seater DCT', 1944000, '1482cc'],
  ], { minYear: 2022, retention: 1.08, annualKm: 13000 }),
];

export function getMakesByCategory(category: OBVVehicleCategory): string[] {
  const seen = new Set<string>();
  OBV_CATALOG.filter((item) => item.category === category).forEach((item) => seen.add(item.make));
  return Array.from(seen);
}

export function getModelsByCategoryAndMake(
  category: OBVVehicleCategory,
  make: string
): OBVModelSpec[] {
  return OBV_CATALOG.filter((item) => item.category === category && item.make === make);
}

export function getModelSpec(
  category: OBVVehicleCategory,
  make: string,
  modelName: string
): OBVModelSpec | undefined {
  return OBV_CATALOG.find(
    (item) => item.category === category && item.make === make && item.name === modelName
  );
}

export function getYearsForModel(spec?: OBVModelSpec): number[] {
  const min = spec?.minYear ?? 2005;
  const max = spec?.maxYear ?? 2026;
  const years: number[] = [];
  for (let y = max; y >= min; y -= 1) years.push(y);
  return years;
}

export function getDefaultSelection(
  category: OBVVehicleCategory = 'Superbikes & Cruisers'
): OBVVehicleSelection {
  const make = getMakesByCategory(category)[0] || 'Kawasaki';
  const model = getModelsByCategoryAndMake(category, make)[0] || OBV_CATALOG[0];
  return {
    category,
    make: model.make,
    model: model.name,
    year: Math.min(2023, model.maxYear),
    trim: model.trims[0]?.name || '',
    kmDriven: category === 'Cars & SUVs' ? 28000 : category === 'Superbikes & Cruisers' ? 5500 : 12000,
    ownerSerial: '1st Owner',
    customMake: '',
    customModel: '',
    customBasePrice:
      category === 'Cars & SUVs' ? 1200000 : category === 'Superbikes & Cruisers' ? 500000 : 110000,
  };
}

function roundTo500(val: number): number {
  return Math.max(8000, Math.round(val / 500) * 500);
}

/**
 * Standard Indian used-vehicle depreciation curve:
 * Year 1: -15%
 * Year 2: -10%
 * Year 3–5: -8%/yr
 * Year 6+: -6%/yr
 */
function computeIndianDepreciationFactor(ageYears: number, retentionFactor: number): number {
  if (ageYears <= 0) return 0.94;
  let retention = 1.0;
  for (let y = 1; y <= ageYears; y += 1) {
    if (y === 1) retention *= 0.85; // -15%
    else if (y === 2) retention *= 0.90; // -10%
    else if (y <= 5) retention *= 0.92; // -8%/yr
    else retention *= 0.94; // -6%/yr
  }
  const adjusted = retention * (0.95 + (retentionFactor - 1) * 0.5);
  return Math.min(0.95, Math.max(0.14, adjusted));
}

function computeKmAdjustmentFactor(
  ageYears: number,
  kmDriven: number,
  expectedAnnualKm: number
): { factor: number; note: string } {
  const benchmarkKm = Math.max(1, ageYears) * expectedAnnualKm;
  const ratio = kmDriven / benchmarkKm;

  if (kmDriven <= 3000 && ageYears >= 1) {
    return { factor: 1.05, note: 'Low-odometer collector bonus (+5.0%)' };
  }
  if (ratio <= 0.7) {
    return { factor: 1.03, note: 'Low KMs driven bonus (+3.0%)' };
  }
  if (ratio <= 1.25) {
    return { factor: 1.0, note: 'Standard KMs for age (Neutral)' };
  }
  if (ratio <= 1.8) {
    return { factor: 0.94, note: 'Above-average usage adjustment (-6.0%)' };
  }
  return { factor: 0.87, note: 'High-mileage penalty (-13.0%)' };
}

function getOwnerSerialFactor(ownerSerial: OBVOwnerSerial = '1st Owner'): number {
  if (ownerSerial === '2nd Owner') return 0.93;
  if (ownerSerial === '3rd+ Owner') return 0.84;
  return 1.0;
}

function buildPriceBand(midGoodPrice: number): OBVPriceBand {
  const fair = roundTo500(midGoodPrice * 0.9);
  const good = roundTo500(midGoodPrice);
  const excellent = roundTo500(midGoodPrice * 1.09);
  return {
    fair,
    good,
    excellent,
    fairRange: [roundTo500(fair * 0.96), roundTo500(fair * 1.03)],
    goodRange: [roundTo500(good * 0.97), roundTo500(good * 1.03)],
    excellentRange: [roundTo500(excellent * 0.97), roundTo500(excellent * 1.04)],
  };
}

function resolveDisplayMakeModel(sel: OBVVehicleSelection): { make: string; model: string; trim: string } {
  const isCustomMake = sel.make === CUSTOM_MAKE_OPTION;
  const isCustomModel = sel.model === CUSTOM_MODEL_OPTION || isCustomMake;
  const makeLabel = isCustomMake ? sel.customMake?.trim() || 'Custom Brand' : sel.make;
  const modelLabel = isCustomModel ? sel.customModel?.trim() || 'Custom Vehicle' : sel.model;
  const trimLabel = isCustomModel ? 'Custom Variant' : sel.trim;
  return { make: makeLabel, model: modelLabel, trim: trimLabel };
}

function estimateVehicleFairValue(
  sel: OBVVehicleSelection,
  intent: OBVIntent,
  counterparty: OBVCounterparty,
  isBrandNew: boolean,
  city: string
): {
  exShowroom: number;
  onRoad: number;
  roadTax: number;
  insurance: number;
  goodPrice: number;
  ageYears: number;
  depreciationPercent: number;
  kmNote: string;
  retentionFactor: number;
  annualExpectedKm: number;
  imageUrl?: string;
} {
  const isCustom = sel.make === CUSTOM_MAKE_OPTION || sel.model === CUSTOM_MODEL_OPTION;
  const spec = !isCustom
    ? getModelSpec(sel.category, sel.make, sel.model) ||
      OBV_CATALOG.find((item) => item.category === sel.category) ||
      OBV_CATALOG[0]
    : undefined;

  const trimSpec = spec?.trims.find((t) => t.name === sel.trim) || spec?.trims[0];
  const taxRate = CITY_ROAD_TAX_RATE[city] ?? 0.14;

  let exShowroom: number;
  let roadTax: number;
  let insurance: number;
  let onRoad: number;

  if (isCustom) {
    const fallbackOnRoad =
      sel.category === 'Cars & SUVs'
        ? 1200000
        : sel.category === 'Superbikes & Cruisers'
          ? 500000
          : 110000;
    onRoad = Math.max(25000, sel.customBasePrice || fallbackOnRoad);
    exShowroom = roundTo500(onRoad / (1 + taxRate + 0.045));
    roadTax = roundTo500(exShowroom * taxRate);
    insurance = Math.max(1500, onRoad - exShowroom - roadTax);
  } else {
    exShowroom = trimSpec?.exShowroom || 150000;
    roadTax = roundTo500(exShowroom * taxRate);
    insurance = roundTo500(exShowroom * (sel.category === 'Cars & SUVs' ? 0.042 : 0.048));
    onRoad = exShowroom + roadTax + insurance;
  }

  const retentionFactor = spec?.retentionFactor ?? 1.0;
  const annualExpectedKm =
    spec?.annualExpectedKm ??
    (sel.category === 'Cars & SUVs'
      ? 12000
      : sel.category === 'Superbikes & Cruisers'
        ? 4200
        : 7500);

  const fallbackImg =
    spec?.imageUrl ||
    (sel.category === 'Scooters & EVs'
      ? BUNDLED_BIKE_ASSETS.budgetCommuter
      : sel.category === 'Commuter & Sports Bikes'
        ? BUNDLED_BIKE_ASSETS.yamahaR15
        : sel.category === 'Superbikes & Cruisers'
          ? BUNDLED_BIKE_ASSETS.kawasakiZ900
          : undefined);

  if (isBrandNew) {
    return {
      exShowroom,
      onRoad,
      roadTax,
      insurance,
      goodPrice: onRoad,
      ageYears: 0,
      depreciationPercent: 0,
      kmNote: `Includes ${city} RTO tax (${Math.round(taxRate * 100)}%) & comprehensive insurance`,
      retentionFactor,
      annualExpectedKm,
      imageUrl: fallbackImg,
    };
  }

  const currentYear = 2026;
  const ageYears = Math.max(0, currentYear - sel.year);
  const depFactor = computeIndianDepreciationFactor(ageYears, retentionFactor);
  const { factor: kmFactor, note: kmNote } = computeKmAdjustmentFactor(
    ageYears,
    Math.max(0, sel.kmDriven),
    annualExpectedKm
  );
  const ownerFactor = getOwnerSerialFactor(sel.ownerSerial || '1st Owner');

  // Effective base captures Ex-Showroom + partial amortized road tax (~45%)
  const effectiveBaseline = exShowroom + roadTax * 0.45;
  let marketValue = effectiveBaseline * depFactor * kmFactor * ownerFactor;

  // Apply Dealer vs Individual & Sell vs Buy spread
  if (intent === 'sell') {
    marketValue *= counterparty === 'dealer' ? 0.93 : 1.02;
  } else {
    marketValue *= counterparty === 'dealer' ? 1.08 : 0.99;
  }

  const goodPrice = roundTo500(marketValue);
  const depreciationPercent = Math.max(
    4,
    Math.min(86, Math.round((1 - goodPrice / Math.max(1, onRoad)) * 100))
  );

  return {
    exShowroom,
    onRoad,
    roadTax,
    insurance,
    goodPrice,
    ageYears,
    depreciationPercent,
    kmNote: `${sel.ownerSerial || '1st Owner'} · ${kmNote}`,
    retentionFactor,
    annualExpectedKm,
    imageUrl: fallbackImg,
  };
}

export function calculateOBVValuation(input: OBVValuationInput): OBVValuationResult {
  const city = input.city || 'Hyderabad';
  const currentYear = 2026;
  const ownerSerial: OBVOwnerSerial = input.primary.ownerSerial || '1st Owner';
  const primaryLabels = resolveDisplayMakeModel(input.primary);

  if (input.mode === 'new') {
    const est = estimateVehicleFairValue(input.primary, 'buy', 'dealer', true, city);
    return {
      id: `OBV-${Date.now().toString(36).toUpperCase()}`,
      mode: 'new',
      city,
      purposeLabel: `New Vehicle On-Road (${city})`,
      headlineLabel: `Estimated ${city} On-Road Price`,
      headlinePrice: est.onRoad,
      primarySummary: `${primaryLabels.make} ${primaryLabels.model} · ${primaryLabels.trim}`,
      primaryImageUrl: est.imageUrl,
      ownerSerial: '1st Owner',
      exShowroomPrice: est.exShowroom,
      onRoadPrice: est.onRoad,
      roadTaxEstimate: est.roadTax,
      insuranceEstimate: est.insurance,
      band: buildPriceBand(est.onRoad),
      depreciationPercent: 0,
      ageYears: 0,
      kmImpactNote: est.kmNote,
      calculatedAt: new Date().toISOString(),
      inputSnapshot: input,
    };
  }

  if (input.mode === 'exchange') {
    const currentEst = estimateVehicleFairValue(input.primary, 'sell', 'dealer', false, city);
    const targetSel = input.exchangeTarget || getDefaultSelection(input.primary.category);
    const targetIsNew = input.targetCondition === 'new';
    const targetEst = estimateVehicleFairValue(targetSel, 'buy', 'dealer', targetIsNew, city);
    const targetLabels = resolveDisplayMakeModel(targetSel);

    const exchangeBonus =
      currentEst.goodPrice >= 800000
        ? 25000
        : currentEst.goodPrice >= 300000
          ? 15000
          : 10000;
    const effectiveTradeIn = currentEst.goodPrice + exchangeBonus;
    const netPayableAmount = targetEst.goodPrice - effectiveTradeIn;

    return {
      id: `OBV-${Date.now().toString(36).toUpperCase()}`,
      mode: 'exchange',
      city,
      purposeLabel: `Exchange With ${targetIsNew ? 'New' : 'Used'} Vehicle`,
      headlineLabel:
        netPayableAmount >= 0
          ? 'Net Upgrade Amount Payable'
          : 'Estimated Cashback to You',
      headlinePrice: Math.abs(netPayableAmount),
      primarySummary: `${input.primary.year} ${primaryLabels.make} ${primaryLabels.model} (${primaryLabels.trim})`,
      primaryImageUrl: currentEst.imageUrl,
      ownerSerial,
      exShowroomPrice: currentEst.exShowroom,
      onRoadPrice: currentEst.onRoad,
      roadTaxEstimate: currentEst.roadTax,
      insuranceEstimate: currentEst.insurance,
      band: buildPriceBand(currentEst.goodPrice),
      depreciationPercent: currentEst.depreciationPercent,
      ageYears: currentEst.ageYears,
      kmImpactNote: currentEst.kmNote,
      exchangeTargetSummary: `${targetIsNew ? 'New' : targetSel.year} ${targetLabels.make} ${targetLabels.model} (${targetLabels.trim})`,
      exchangeTargetPrice: targetEst.goodPrice,
      exchangeBonus,
      netPayableAmount,
      calculatedAt: new Date().toISOString(),
      inputSnapshot: input,
    };
  }

  if (input.mode === 'future') {
    const isNewStart = input.targetCondition === 'new';
    const baseYear = isNewStart ? currentYear : input.primary.year;
    const baseKm = isNewStart ? 0 : input.primary.kmDriven;
    const annualKm = Math.max(1000, input.expectedKmPerYear || 6000);
    const resaleYear = Math.max(
      currentYear + 1,
      Math.min(currentYear + 5, input.resaleYear || currentYear + 3)
    );

    const currentEst = estimateVehicleFairValue(
      { ...input.primary, year: baseYear, kmDriven: baseKm },
      'sell',
      'individual',
      isNewStart,
      city
    );

    const ownerFactor = getOwnerSerialFactor(isNewStart ? '1st Owner' : ownerSerial);
    const trajectory: OBVFuturePoint[] = [];

    for (let yr = currentYear + 1; yr <= currentYear + 5; yr += 1) {
      const yearsForward = yr - currentYear;
      const totalFutureKm = baseKm + yearsForward * annualKm;
      const futureAge = Math.max(1, yr - baseYear);
      const depFactor = computeIndianDepreciationFactor(futureAge, currentEst.retentionFactor);
      const kmAdj = computeKmAdjustmentFactor(
        futureAge,
        totalFutureKm,
        currentEst.annualExpectedKm
      );
      const effectiveBase = currentEst.exShowroom + currentEst.roadTax * 0.45;
      const midPrice = roundTo500(effectiveBase * depFactor * kmAdj.factor * ownerFactor);
      const pointBand = buildPriceBand(midPrice);
      trajectory.push({
        year: yr,
        projectedKm: totalFutureKm,
        fair: pointBand.fair,
        good: pointBand.good,
        excellent: pointBand.excellent,
      });
    }

    const targetPoint = trajectory.find((t) => t.year === resaleYear) || trajectory[0];

    return {
      id: `OBV-${Date.now().toString(36).toUpperCase()}`,
      mode: 'future',
      city,
      purposeLabel: `Future Resale Forecast (${resaleYear})`,
      headlineLabel: `Projected ${resaleYear} Resale Value`,
      headlinePrice: targetPoint.good,
      primarySummary: `${isNewStart ? 'New' : input.primary.year} ${primaryLabels.make} ${primaryLabels.model} · ${primaryLabels.trim}`,
      primaryImageUrl: currentEst.imageUrl,
      ownerSerial: isNewStart ? '1st Owner' : ownerSerial,
      exShowroomPrice: currentEst.exShowroom,
      onRoadPrice: currentEst.onRoad,
      roadTaxEstimate: currentEst.roadTax,
      insuranceEstimate: currentEst.insurance,
      band: buildPriceBand(targetPoint.good),
      depreciationPercent: Math.max(
        5,
        Math.min(88, Math.round((1 - targetPoint.good / Math.max(1, currentEst.onRoad)) * 100))
      ),
      ageYears: Math.max(1, resaleYear - baseYear),
      kmImpactNote: `Projected odometer in ${resaleYear}: ${targetPoint.projectedKm.toLocaleString('en-IN')} km (${annualKm.toLocaleString('en-IN')} km/yr)`,
      resaleYear,
      futureTrajectory: trajectory,
      calculatedAt: new Date().toISOString(),
      inputSnapshot: input,
    };
  }

  if (input.mode === 'residual') {
    const isNewStart = input.targetCondition === 'new';
    const leaseMonths = Math.max(6, Math.min(72, input.leaseMonths || 36));
    const monthlyLimit = Math.max(250, input.monthlyMileageLimit || 1000);
    const baseYear = isNewStart ? currentYear : input.primary.year;
    const baseKm = isNewStart ? 0 : input.primary.kmDriven;

    const est = estimateVehicleFairValue(
      { ...input.primary, year: baseYear, kmDriven: baseKm },
      'sell',
      'dealer',
      isNewStart,
      city
    );

    const endAgeYears = Math.max(0.5, currentYear - baseYear + leaseMonths / 12);
    const projectedTotalKm = baseKm + leaseMonths * monthlyLimit;
    const depFactor = computeIndianDepreciationFactor(
      Math.round(endAgeYears),
      est.retentionFactor
    );
    const fractionalAdjust = 1 - (endAgeYears % 1) * 0.05;
    const kmAdj = computeKmAdjustmentFactor(
      Math.max(1, Math.round(endAgeYears)),
      projectedTotalKm,
      est.annualExpectedKm
    );
    const ownerFactor = getOwnerSerialFactor(isNewStart ? '1st Owner' : ownerSerial);

    const residualMid = roundTo500(
      (est.exShowroom + est.roadTax * 0.42) *
        depFactor *
        fractionalAdjust *
        kmAdj.factor *
        ownerFactor
    );
    const residualPct = Math.max(
      14,
      Math.min(82, Math.round((residualMid / Math.max(1, est.exShowroom)) * 100))
    );

    return {
      id: `OBV-${Date.now().toString(36).toUpperCase()}`,
      mode: 'residual',
      city,
      purposeLabel: `Lease Residual (${leaseMonths} Months)`,
      headlineLabel: `End-of-Term Residual Value (${leaseMonths} Mo)`,
      headlinePrice: residualMid,
      primarySummary: `${isNewStart ? 'New' : input.primary.year} ${primaryLabels.make} ${primaryLabels.model} · ${primaryLabels.trim}`,
      primaryImageUrl: est.imageUrl,
      ownerSerial: isNewStart ? '1st Owner' : ownerSerial,
      exShowroomPrice: est.exShowroom,
      onRoadPrice: est.onRoad,
      roadTaxEstimate: est.roadTax,
      insuranceEstimate: est.insurance,
      band: buildPriceBand(residualMid),
      depreciationPercent: 100 - residualPct,
      ageYears: Math.round(endAgeYears),
      kmImpactNote: `End-of-lease odometer: ${projectedTotalKm.toLocaleString('en-IN')} km (${monthlyLimit.toLocaleString('en-IN')} km/mo cap)`,
      leaseMonths,
      monthlyMileageLimit: monthlyLimit,
      residualPercentOfBase: residualPct,
      calculatedAt: new Date().toISOString(),
      inputSnapshot: input,
    };
  }

  // Default: 'used' mode
  const usedEst = estimateVehicleFairValue(
    input.primary,
    input.intent,
    input.counterparty,
    false,
    city
  );
  const purposeLabel = `${input.intent === 'sell' ? 'Sell' : 'Buy'} ${
    input.intent === 'sell' ? 'To' : 'From'
  } ${input.counterparty === 'dealer' ? 'Dealer' : 'Individual'}`;

  return {
    id: `OBV-${Date.now().toString(36).toUpperCase()}`,
    mode: 'used',
    city,
    purposeLabel,
    headlineLabel: `OBV Fair Market Price (${purposeLabel})`,
    headlinePrice: usedEst.goodPrice,
    primarySummary: `${input.primary.year} ${primaryLabels.make} ${primaryLabels.model} · ${primaryLabels.trim}`,
    primaryImageUrl: usedEst.imageUrl,
    ownerSerial,
    exShowroomPrice: usedEst.exShowroom,
    onRoadPrice: usedEst.onRoad,
    roadTaxEstimate: usedEst.roadTax,
    insuranceEstimate: usedEst.insurance,
    band: buildPriceBand(usedEst.goodPrice),
    depreciationPercent: usedEst.depreciationPercent,
    ageYears: usedEst.ageYears,
    kmImpactNote: usedEst.kmNote,
    calculatedAt: new Date().toISOString(),
    inputSnapshot: input,
  };
}

const OBV_RECENT_STORAGE_KEY = 'adarsh_motors_obv_recent_v2';

const DEFAULT_RECENT_SEEDS: OBVRecentSearch[] = [
  {
    id: 'seed-z900',
    mode: 'used',
    title: 'Kawasaki Z900 (Standard BS6 KTRC)',
    subtitle: '2022 · 5,500 Kms',
    purposeLabel: 'Sell To Dealer',
    city: 'Hyderabad',
    kmDriven: 5500,
    year: 2022,
    headlinePrice: 704500,
    category: 'Superbikes & Cruisers',
    imageUrl: BUNDLED_BIKE_ASSETS.kawasakiZ900,
    checkedAtIso: new Date(Date.now() - 86400000).toISOString(),
    input: {
      mode: 'used',
      city: 'Hyderabad',
      intent: 'sell',
      counterparty: 'dealer',
      targetCondition: 'used',
      primary: {
        category: 'Superbikes & Cruisers',
        make: 'Kawasaki',
        model: 'Z900',
        year: 2022,
        trim: 'Standard BS6 KTRC',
        kmDriven: 5500,
        ownerSerial: '1st Owner',
      },
    },
  },
  {
    id: 'seed-activa',
    mode: 'used',
    title: 'Honda Activa 6G (DLX Alloy)',
    subtitle: '2021 · 18,000 Kms',
    purposeLabel: 'Buy From Individual',
    city: 'Hyderabad',
    kmDriven: 18000,
    year: 2021,
    headlinePrice: 54500,
    category: 'Scooters & EVs',
    imageUrl: BUNDLED_BIKE_ASSETS.budgetCommuter,
    checkedAtIso: new Date(Date.now() - 172800000).toISOString(),
    input: {
      mode: 'used',
      city: 'Hyderabad',
      intent: 'buy',
      counterparty: 'individual',
      targetCondition: 'used',
      primary: {
        category: 'Scooters & EVs',
        make: 'Honda',
        model: 'Activa 6G',
        year: 2021,
        trim: 'DLX Alloy',
        kmDriven: 18000,
        ownerSerial: '1st Owner',
      },
    },
  },
  {
    id: 'seed-creta',
    mode: 'used',
    title: 'Hyundai Creta (SX(O) Diesel AT)',
    subtitle: '2022 · 32,000 Kms',
    purposeLabel: 'Buy From Dealer',
    city: 'Hyderabad',
    kmDriven: 32000,
    year: 2022,
    headlinePrice: 1589000,
    category: 'Cars & SUVs',
    checkedAtIso: new Date(Date.now() - 259200000).toISOString(),
    input: {
      mode: 'used',
      city: 'Hyderabad',
      intent: 'buy',
      counterparty: 'dealer',
      targetCondition: 'used',
      primary: {
        category: 'Cars & SUVs',
        make: 'Hyundai',
        model: 'Creta',
        year: 2022,
        trim: 'SX(O) Diesel AT',
        kmDriven: 32000,
        ownerSerial: '1st Owner',
      },
    },
  },
];

export function loadRecentOBVSearches(): OBVRecentSearch[] {
  try {
    const raw = localStorage.getItem(OBV_RECENT_STORAGE_KEY);
    if (!raw) return DEFAULT_RECENT_SEEDS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return DEFAULT_RECENT_SEEDS;
  } catch {
    return DEFAULT_RECENT_SEEDS;
  }
}

export function saveRecentOBVSearch(result: OBVValuationResult): OBVRecentSearch[] {
  const labels = resolveDisplayMakeModel(result.inputSnapshot.primary);
  const entry: OBVRecentSearch = {
    id: result.id,
    mode: result.mode,
    title: `${labels.make} ${labels.model} (${labels.trim})`,
    subtitle:
      result.mode === 'new'
        ? `Brand New · ${result.city}`
        : `${result.inputSnapshot.primary.year} · ${result.inputSnapshot.primary.kmDriven.toLocaleString('en-IN')} Kms`,
    purposeLabel: result.purposeLabel,
    city: result.city,
    kmDriven: result.inputSnapshot.primary.kmDriven,
    year: result.inputSnapshot.primary.year,
    headlinePrice: result.headlinePrice,
    category: result.inputSnapshot.primary.category,
    imageUrl: result.primaryImageUrl,
    checkedAtIso: result.calculatedAt,
    input: result.inputSnapshot,
  };

  try {
    const current = loadRecentOBVSearches();
    const deduped = current.filter(
      (item) =>
        !(
          item.title === entry.title &&
          item.mode === entry.mode &&
          item.year === entry.year &&
          item.city === entry.city &&
          item.purposeLabel === entry.purposeLabel
        )
    );
    const next = [entry, ...deduped].slice(0, 8);
    localStorage.setItem(OBV_RECENT_STORAGE_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [entry];
  }
}

export function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 2) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return days === 1 ? '1 day ago' : `${days} days ago`;
}
