import { ChallanRecord, GarageVehicle, RcReport, VehicleCategory } from "../types/adro";

const KNOWN_RC_DATA: Record<string, RcReport> = {
  TS13EH4248: {
    regNo: "TS13EH4248",
    category: "bike",
    brand: "Honda",
    model: "Activa 3G",
    fullModelName: "ACTIVA 3G W ELECTRIC A START&K",
    year: 2016,
    ownerNameMasked: "G N*****G R*O",
    ownershipSerial: "3rd Owner",
    rtoOffice: "RTA Rangareddy (TS13)",
    fuel: "PETROL",
    vehicleClass: "M-Cycle/Scooter (2WN)",
    color: "Matte Axis Grey",
    engineNoMasked: "JF50E8****921",
    chassisNoMasked: "ME4JF505****04248",
    cubicCapacity: "109.19 cc",
    emissionNorm: "BHARAT STAGE III",
    registrationDate: "23 Jun 2016",
    fitnessValidUpto: "22 Jun 2031",
    financerStatus: "Cleared (No Hypothecation)",
    blacklistStatus: "Clean · No Blacklist",
    insuranceIssuer: "Acko General Insurance",
    insuranceType: "Comprehensive",
    insuranceStatus: "Active",
    insuranceExpiry: "22 June 2032",
    policyNumber: "ACKO-2W-884210",
    puccNumber: "-",
    puccStatus: "Document not found",
    puccValidTill: "-- -- ----",
  },
  TS15EX4499: {
    regNo: "TS15EX4499",
    category: "car",
    brand: "Tata",
    model: "Nexon XZ Plus",
    fullModelName: "TATA NEXON XZ PLUS BSVI",
    year: 2022,
    ownerNameMasked: "K A*****K R***Y",
    ownershipSerial: "1st Owner",
    rtoOffice: "RTA Sangareddy / Medak (TS15)",
    fuel: "PETROL",
    vehicleClass: "Motor Car (LMV)",
    color: "Foliage Green",
    engineNoMasked: "REV12T****718",
    chassisNoMasked: "MAT62716****14499",
    cubicCapacity: "1199 cc",
    emissionNorm: "BHARAT STAGE VI",
    registrationDate: "14 Aug 2022",
    fitnessValidUpto: "13 Aug 2037",
    financerStatus: "HDFC Bank Ltd (Hypothecated)",
    blacklistStatus: "Clean · No Blacklist",
    insuranceIssuer: "HDFC ERGO General Insurance",
    insuranceType: "Zero Depreciation",
    insuranceStatus: "Active",
    insuranceExpiry: "18 Dec 2026",
    policyNumber: "HDFC-MOT-9910482",
    puccNumber: "TS01500928174",
    puccStatus: "Active",
    puccValidTill: "11 Jun 2027",
  },
  TS07JC3304: {
    regNo: "TS07JC3304",
    category: "car",
    brand: "Mahindra",
    model: "XUV500 W11",
    fullModelName: "MAHINDRA XUV500 W11 FWD",
    year: 2020,
    ownerNameMasked: "S R***H V***A",
    ownershipSerial: "1st Owner",
    rtoOffice: "RTA Kondapur / Hyderabad West (TS07)",
    fuel: "DIESEL",
    vehicleClass: "Motor Car (LMV)",
    color: "Pearl White",
    engineNoMasked: "W11MH****304",
    chassisNoMasked: "MA1YU2WK****03304",
    cubicCapacity: "2179 cc",
    emissionNorm: "BHARAT STAGE VI",
    registrationDate: "09 Nov 2020",
    fitnessValidUpto: "08 Nov 2035",
    financerStatus: "Cleared (No Hypothecation)",
    blacklistStatus: "Clean · No Blacklist",
    insuranceIssuer: "ICICI Lombard",
    insuranceType: "Comprehensive",
    insuranceStatus: "Active",
    insuranceExpiry: "04 Nov 2027",
    policyNumber: "ICICI-CAR-441092",
    puccNumber: "TS00700419822",
    puccStatus: "Active",
    puccValidTill: "19 May 2027",
  },
  UP14BU5989: {
    regNo: "UP14BU5989",
    category: "car",
    brand: "Mahindra",
    model: "XUV500 W8",
    fullModelName: "MAHINDRA XUV500 W8 AWD",
    year: 2019,
    ownerNameMasked: "A K***R S****A",
    ownershipSerial: "2nd Owner",
    rtoOffice: "RTO Ghaziabad (UP14)",
    fuel: "DIESEL",
    vehicleClass: "Motor Car (LMV)",
    color: "Opulent Grey",
    engineNoMasked: "W8UP1****989",
    chassisNoMasked: "MA1YU2WH****95989",
    cubicCapacity: "2179 cc",
    emissionNorm: "BHARAT STAGE IV",
    registrationDate: "17 Mar 2019",
    fitnessValidUpto: "16 Mar 2034",
    financerStatus: "Cleared (No Hypothecation)",
    blacklistStatus: "Clean · No Blacklist",
    insuranceIssuer: "Bajaj Allianz",
    insuranceType: "Third Party",
    insuranceStatus: "Expiring Soon",
    insuranceExpiry: "28 Dec 2026",
    policyNumber: "BAJAJ-3P-773120",
    puccNumber: "-",
    puccStatus: "Document not found",
    puccValidTill: "-- -- ----",
  },
  TS09FE7721: {
    regNo: "TS09FE7721",
    category: "car",
    brand: "Maruti Suzuki",
    model: "Baleno Alpha",
    fullModelName: "MARUTI SUZUKI BALENO ALPHA AGS",
    year: 2023,
    ownerNameMasked: "P K***N M***Y",
    ownershipSerial: "1st Owner",
    rtoOffice: "RTA Khairatabad Central (TS09)",
    fuel: "PETROL",
    vehicleClass: "Motor Car (LMV)",
    color: "Nexa Blue",
    engineNoMasked: "K12N****721",
    chassisNoMasked: "MA3EWB22****07721",
    cubicCapacity: "1197 cc",
    emissionNorm: "BHARAT STAGE VI",
    registrationDate: "12 Jan 2023",
    fitnessValidUpto: "11 Jan 2038",
    financerStatus: "Cleared (No Hypothecation)",
    blacklistStatus: "Clean · No Blacklist",
    insuranceIssuer: "Tata AIG",
    insuranceType: "Zero Depreciation",
    insuranceStatus: "Active",
    insuranceExpiry: "11 Jan 2027",
    policyNumber: "TAIG-9920141",
    puccNumber: "TS00900812399",
    puccStatus: "Active",
    puccValidTill: "10 Jul 2027",
  },
};

const STATE_RTO_MAP: Record<string, string> = {
  TS: "Telangana RTA",
  TG: "Telangana RTA",
  AP: "Andhra Pradesh RTA",
  KA: "Karnataka RTO",
  MH: "Maharashtra RTO",
  DL: "Delhi Transport Dept",
  UP: "Uttar Pradesh RTO",
  TN: "Tamil Nadu RTO",
  HR: "Haryana RTO",
  GJ: "Gujarat RTO",
};

export function normalizeRegNo(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
}

export function formatPlateDisplay(regNo: string): string {
  const clean = normalizeRegNo(regNo);
  const m = clean.match(/^([A-Z]{2})(\d{2})([A-Z]{1,3})(\d{1,4})$/);
  if (m) {
    return `${m[1]} ${m[2]} ${m[3]} ${m[4]}`;
  }
  return clean;
}

export function lookupRcReport(rawReg: string): RcReport {
  const regNo = normalizeRegNo(rawReg) || "TS13EH4248";
  if (KNOWN_RC_DATA[regNo]) {
    return KNOWN_RC_DATA[regNo];
  }

  const stateCode = regNo.slice(0, 2) || "TS";
  const rtoDigits = regNo.slice(2, 4) || "09";
  const tail = regNo.slice(-4) || "1234";
  const lastDigit = Number(tail[tail.length - 1]) || 0;
  const isBike: boolean = lastDigit % 3 === 0;
  const category: VehicleCategory = isBike ? "bike" : "car";

  return {
    regNo,
    category,
    brand: isBike ? "Royal Enfield" : "Hyundai",
    model: isBike ? "Classic 350" : "Creta SX",
    fullModelName: isBike
      ? "ROYAL ENFIELD CLASSIC 350 DUAL ABS"
      : "HYUNDAI CRETA 1.5 SX IVT",
    year: isBike ? 2023 : 2022,
    ownerNameMasked: "R***SH K***R",
    ownershipSerial: "1st Owner",
    rtoOffice: `${STATE_RTO_MAP[stateCode] || "State Transport RTO"} (${stateCode}${rtoDigits})`,
    fuel: "PETROL",
    vehicleClass: isBike ? "M-Cycle/Scooter (2WN)" : "Motor Car (LMV)",
    color: isBike ? "Stealth Black" : "Atlas White",
    engineNoMasked: `${stateCode}E92****${tail.slice(-3)}`,
    chassisNoMasked: `MA${stateCode}501****${tail}`,
    cubicCapacity: isBike ? "349 cc" : "1497 cc",
    emissionNorm: "BHARAT STAGE VI",
    registrationDate: "18 May 2022",
    fitnessValidUpto: "17 May 2037",
    financerStatus: "Cleared (No Hypothecation)",
    blacklistStatus: "Clean · No Blacklist",
    insuranceIssuer: "Acko General Insurance",
    insuranceType: "Comprehensive",
    insuranceStatus: "Active",
    insuranceExpiry: "24 Aug 2027",
    policyNumber: `ACKO-${tail}-4410`,
    puccNumber: `${stateCode}${rtoDigits}88412${tail.slice(0, 2)}`,
    puccStatus: "Active",
    puccValidTill: "15 Sep 2027",
  };
}

export function createGarageVehicleFromReg(rawReg: string): GarageVehicle {
  const rc = lookupRcReport(rawReg);
  return {
    id: `gv-${rc.regNo}-${Date.now()}`,
    category: rc.category,
    regNo: rc.regNo,
    brand: rc.brand,
    model: rc.model,
    year: rc.year,
    fuel: rc.fuel,
    ownershipVerified: false,
    rcReport: rc,
    documents: [],
  };
}

export const INITIAL_CHALLANS: ChallanRecord[] = [
  {
    id: "ch-101",
    regNo: "TS15EX4499",
    challanNo: "TS15009842101",
    offence: "Over Speeding (84 km/h in 60 km/h zone)",
    dateTime: "18 Nov 2026 · 04:12 PM",
    location: "ORR Exit 3, Patancheru",
    fine: 1035,
    status: "pending",
  },
  {
    id: "ch-102",
    regNo: "TS15EX4499",
    challanNo: "TS15009841882",
    offence: "Signal Jump — Automatic Red Light Camera",
    dateTime: "04 Nov 2026 · 10:28 AM",
    location: "Cyber Towers Junction, HITEC City",
    fine: 1000,
    status: "pending",
  },
  {
    id: "ch-103",
    regNo: "TS09FE7721",
    challanNo: "TS09007712903",
    offence: "Improper Parking / No Parking Zone",
    dateTime: "21 Nov 2026 · 01:45 PM",
    location: "Banjara Hills Road No. 12",
    fine: 535,
    status: "pending",
  },
  {
    id: "ch-104",
    regNo: "TS07JC3304",
    challanNo: "TS07006541290",
    offence: "Triple Riding / Pillions Helmet Non-Compliance",
    dateTime: "11 Oct 2026 · 06:05 PM",
    location: "Gachibowli Flyover",
    fine: 235,
    status: "paid",
    paidAt: "15 Oct 2026",
    bbpsRef: "BBPS-99018241",
  },
];
