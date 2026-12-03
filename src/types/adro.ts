export type VehicleCategory = "car" | "bike";

export type LanguageCode = "en" | "te" | "hi";

export type AppTab = "home" | "new" | "used" | "amv" | "utilities";

export type UtilityServiceId =
  | "fastag"
  | "challan"
  | "rc_check"
  | "insurance"
  | "amv"
  | "fuel_ev";

export interface CityInfo {
  id: string;
  name: string;
  state: string;
  localities: string[];
  petrolPrice: number;
  dieselPrice: number;
  cngPrice: number;
  evStations: {
    name: string;
    operator: string;
    connector: string;
    powerKw: number;
    distanceKm: number;
    status: "Available" | "Busy";
  }[];
}

export interface NewVehicle {
  id: string;
  category: VehicleCategory;
  brand: string;
  model: string;
  priceRange: string;
  minPriceLakhs: number;
  maxPriceLakhs: number;
  bodyType: string;
  fuelTypes: string[];
  mileageOrRange: string;
  engineOrBattery: string;
  power: string;
  safetyRating: string;
  // Car-specific comparison specs
  transmission?: string;
  bootSpace?: string;
  groundClearance?: string;
  // Bike-specific comparison specs
  torque?: string;
  kerbWeight?: string;
  seatHeight?: string;
  launchTag: string;
  isElectric?: boolean;
  isUpcoming?: boolean;
  offerText: string;
  image: string;
  highlights: string[];
}

export interface UsedVehicle {
  id: string;
  category: VehicleCategory;
  title: string;
  brand: string;
  model: string;
  variant: string;
  year: number;
  price: number; // in INR
  priceLabel: string;
  emiMonthly: number;
  kms: number;
  fuel: "Petrol" | "Diesel" | "CNG" | "Electric";
  transmission: "Manual" | "Automatic" | "CVT";
  rto: string;
  ownership: "1st Owner" | "2nd Owner" | "3rd Owner";
  bodyType: string;
  seats?: number;
  color: string;
  insuredTill?: string;
  city: string;
  locality: string;
  sellerType: "ADRO Assured" | "Direct Owner" | "Verified Dealer";
  dealerName?: string;
  isFeatured?: boolean;
  addedDaysAgo: number;
  distanceKm: number;
  images: string[];
  marketMin: number;
  marketMax: number;
  aiSummary: string;
  sellerPhone: string;
  sellerName: string;
}

export interface BrandInfo {
  id: string;
  name: string;
  category: VehicleCategory;
  activeModels: number;
  offerCount?: number;
}

export interface ComparisonPair {
  id: string;
  category: VehicleCategory;
  leftId: string;
  rightId: string;
}

export interface NewsArticle {
  id: string;
  category: VehicleCategory;
  type: "News" | "Video Review";
  highlightType?: "news" | "launch" | "featured_vehicle";
  title: string;
  summary: string;
  author: string;
  source_name: string;
  published_at: string;
  date: string;
  readTime: string;
  duration?: string;
  image: string;
  tag: string;
  is_pinned: boolean;
  vehicleId?: string;
}

export interface SparePartItem {
  id: string;
  category: VehicleCategory;
  name: string;
  brand: string;
  partNo: string;
  fitment: string;
  price: number;
  mrp: number;
  inStock: boolean;
  deliveryEta: string;
}

export interface FilterState {
  budget: string | null;
  brands: string[];
  minYear: number | null;
  fuelTypes: string[];
  transmissions: string[];
  maxKms: number | null;
  ownership: string | null;
  bodyTypes: string[];
  rto: string | null;
  colors: string[];
  recommended: string | null;
}

export type SortOption =
  | "relevance"
  | "distance"
  | "added_date"
  | "price_asc"
  | "price_desc"
  | "kms_asc"
  | "year_desc";

export interface OfferRecord {
  id: string;
  vehicleId: string;
  vehicleTitle: string;
  offerAmount: number;
  buyerName: string;
  buyerPhone: string;
  createdAt: string;
  status: "Sent to Seller" | "Under Review";
}

export type GarageDocType = "rc" | "insurance" | "dl" | "puc";

export interface GarageDocument {
  id: string;
  type: GarageDocType;
  label: string;
  fileName: string;
  fileType: string;
  previewUrl: string;
  uploadedAt: string;
}

export interface RcReport {
  regNo: string;
  category: VehicleCategory;
  brand: string;
  model: string;
  fullModelName: string;
  year: number;
  ownerNameMasked: string;
  ownershipSerial: string;
  rtoOffice: string;
  fuel: string;
  vehicleClass: string;
  color: string;
  engineNoMasked: string;
  chassisNoMasked: string;
  cubicCapacity: string;
  emissionNorm: string;
  registrationDate: string;
  fitnessValidUpto: string;
  financerStatus: string;
  blacklistStatus: string;
  insuranceIssuer: string;
  insuranceType: string;
  insuranceStatus: "Active" | "Expiring Soon" | "Expired";
  insuranceExpiry: string;
  policyNumber: string;
  puccNumber: string;
  puccStatus: "Active" | "Document not found";
  puccValidTill: string;
}

export interface GarageVehicle {
  id: string;
  category: VehicleCategory;
  regNo: string;
  brand: string;
  model: string;
  year: number;
  fuel: string;
  ownershipVerified: boolean;
  rcReport: RcReport;
  documents: GarageDocument[];
}

export interface ChallanRecord {
  id: string;
  regNo: string;
  challanNo: string;
  offence: string;
  dateTime: string;
  location: string;
  fine: number;
  status: "pending" | "paid";
  paidAt?: string;
  bbpsRef?: string;
}

export interface CoinTransaction {
  id: string;
  type: "earn" | "redeem";
  amount: number;
  title: string;
  subtitle: string;
  date: string;
}

export interface RewardCoupon {
  id: string;
  code: string;
  title: string;
  description: string;
  scope: "spare_parts" | "rc_pdi" | "featured_ad" | "insurance_voucher";
  maxDiscountPct?: number;
  voucherValueInr?: number;
  coinCost?: number;
  active: boolean;
  claimed?: boolean;
  expiry: string;
}

export interface RewardRulesConfig {
  utilityEarnPercent: number; // default 10
  utilityEarnCap: number; // default 250
  maxRedeemDiscountPercent: number; // default 15
  insuranceVoucherCoinCost: number; // default 100
  insuranceVoucherValueInr: number; // default 500
}

export type AmvTabId = "used" | "new" | "exchange" | "future" | "residual";

export interface AmvRecentSearch {
  id: string;
  tab: AmvTabId;
  category: VehicleCategory;
  vehicleType: string;
  make: string;
  model: string;
  year: number;
  trim: string;
  kms: number;
  purposeLabel: string;
  intent?: "sell" | "buy";
  party?: "dealer" | "individual";
  city: string;
  fairPrice: number;
  goodPrice: number;
  excellentPrice: number;
  timestampLabel: string;
  createdAt: number;
  exchangeTarget?: {
    isNew: boolean;
    make: string;
    model: string;
    year: number;
    trim: string;
    kms: number;
  };
  resaleYears?: number;
  expectedKmsPerYear?: number;
  leaseMonths?: number;
  monthlyMileageLimit?: number;
}

export interface VirtualDlProfile {
  dlNumber: string;
  holderName: string;
  bloodGroup: string;
  dob: string;
  issueDate: string;
  validTill: string;
  rtoAuthority: string;
  covClasses: string;
  status: "Valid / Active";
}


