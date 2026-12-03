import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  Bike,
  Calculator,
  Calendar,
  CarFront,
  CheckCircle2,
  Clock,
  Download,
  FileCheck2,
  Gauge,
  History,
  Lock,
  MapPin,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  AmvRecentSearch,
  AmvTabId,
  UtilityServiceId,
  VehicleCategory,
} from "../types/adro";
import {
  AMV_BRAND_MODELS,
  AMV_CITY_RATES,
  AMV_TRIMS_BY_CATEGORY,
  AMV_VEHICLE_TYPES,
  IMG_BIKE_CRUISER,
  IMG_BIKE_SCOOTER,
  IMG_CAR_HATCH,
  IMG_CAR_SUV,
  formatIndianPrice,
} from "../data/mockCatalog";

interface AmvCalculatorViewProps {
  vehicleCategory: VehicleCategory;
  selectedCity: string;
  recentSearches: AmvRecentSearch[];
  prefillRequest?: {
    category: VehicleCategory;
    brand: string;
    model: string;
    year: number;
    kms: number;
    trim?: string;
  } | null;
  onClearPrefill?: () => void;
  onSaveRecentSearch: (search: AmvRecentSearch) => void;
  onSellWithAmv: (data: {
    category: VehicleCategory;
    brand: string;
    model: string;
    year: number;
    kms: number;
    suggestedPrice: number;
  }) => void;
  onNavigateToService: (svc: UtilityServiceId) => void;
}

const OTHER_OPTION = "__OTHER__";

const YEARS_LIST = Array.from({ length: 19 }, (_, idx) => 2026 - idx);

interface AmvValuationResult {
  tab: AmvTabId;
  vehicleLabel: string;
  trimLabel: string;
  cityLabel: string;
  fairPrice: number;
  goodPrice: number;
  excellentPrice: number;
  // Tab-specific extras
  newBreakdown?: {
    exShowroom: number;
    roadTax: number;
    insurance: number;
    registration: number;
    onRoadTotal: number;
    taxPct: number;
  };
  exchangeBreakdown?: {
    currentFair: number;
    currentGood: number;
    currentExcellent: number;
    targetLabel: string;
    targetPrice: number;
    netDifference: number;
  };
  futureBreakdown?: {
    yearsAhead: number;
    resaleCalendarYear: number;
    expectedYearlyKms: number;
    projectedTotalKms: number;
    annualForecast: { yearLabel: string; value: number }[];
  };
  residualBreakdown?: {
    termMonths: number;
    mileageLimitPerMonth: number;
    projectedEndKms: number;
    retainedPct: number;
    initialValue: number;
  };
  certId: string;
  generatedAt: string;
}

function formatFullInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

function resolveVehicleThumb(category: VehicleCategory, vehicleType: string, model: string): string {
  const lower = `${vehicleType} ${model}`.toLowerCase();
  if (category === "bike") {
    if (
      lower.includes("scooter") ||
      lower.includes("activa") ||
      lower.includes("ather") ||
      lower.includes("ola") ||
      lower.includes("jupiter") ||
      lower.includes("access") ||
      lower.includes("chetak")
    ) {
      return IMG_BIKE_SCOOTER;
    }
    return IMG_BIKE_CRUISER;
  }
  if (
    lower.includes("hatch") ||
    lower.includes("sedan") ||
    lower.includes("swift") ||
    lower.includes("baleno") ||
    lower.includes("i20") ||
    lower.includes("city") ||
    lower.includes("dzire")
  ) {
    return IMG_CAR_HATCH;
  }
  return IMG_CAR_SUV;
}

function computeBaseVehiclePrice(
  category: VehicleCategory,
  brand: string,
  model: string,
  trim: string,
  vehicleType: string
): number {
  const brandMap = AMV_BRAND_MODELS[category];
  const brandEntry = brandMap[brand];
  let base = brandEntry?.basePrice ?? (category === "car" ? 1150000 : 195000);

  if (brandEntry && brandEntry.models.length > 0) {
    const idx = brandEntry.models.indexOf(model);
    if (idx >= 0) {
      // Slightly vary price across models in same make
      const offsets = [-0.08, 0.0, 0.14, 0.24, 0.32];
      base = Math.round(base * (1 + (offsets[idx % offsets.length] || 0)));
    }
  }

  const trimLower = trim.toLowerCase();
  if (trimLower.includes("base") || trimLower.includes("drum")) {
    base = Math.round(base * 0.88);
  } else if (trimLower.includes("top") || trimLower.includes("turbo") || trimLower.includes("krt") || trimLower.includes("pro")) {
    base = Math.round(base * 1.12);
  } else if (trimLower.includes("automatic") || trimLower.includes("dual")) {
    base = Math.round(base * 1.08);
  }

  const typeLower = vehicleType.toLowerCase();
  if (category === "car" && typeLower.includes("electric")) {
    base = Math.round(base * 1.16);
  } else if (category === "bike" && typeLower.includes("superbike")) {
    base = Math.max(base, 720000);
  }

  return base;
}

function computeUsedBand(params: {
  baseExShowroom: number;
  year: number;
  kms: number;
  intent: "sell" | "buy";
  party: "dealer" | "individual";
}): { fair: number; good: number; excellent: number } {
  const age = Math.max(0, 2026 - params.year);
  const ageDep = Math.min(0.68, age * 0.092);
  const kmDep = Math.min(0.24, (Math.max(0, params.kms) / 100000) * 0.155);
  let factor = Math.max(0.24, 1 - ageDep - kmDep);

  // Market calibration: Dealer buy/sell vs Direct individual
  if (params.intent === "sell" && params.party === "dealer") {
    factor *= 0.91;
  } else if (params.intent === "buy" && params.party === "dealer") {
    factor *= 1.05;
  } else if (params.intent === "sell" && params.party === "individual") {
    factor *= 0.98;
  }

  const good = Math.round(params.baseExShowroom * factor);
  const fair = Math.round(good * 0.93);
  const excellent = Math.round(good * 1.06);
  return { fair, good, excellent };
}

export const AmvCalculatorView: React.FC<AmvCalculatorViewProps> = ({
  vehicleCategory,
  selectedCity,
  recentSearches,
  prefillRequest,
  onClearPrefill,
  onSaveRecentSearch,
  onSellWithAmv,
  onNavigateToService,
}) => {
  const brandMap = AMV_BRAND_MODELS[vehicleCategory];
  const makeOptions = useMemo(() => Object.keys(brandMap), [brandMap]);
  const typeOptions = AMV_VEHICLE_TYPES[vehicleCategory];
  const trimOptions = AMV_TRIMS_BY_CATEGORY[vehicleCategory];

  const [activeAmvTab, setActiveAmvTab] = useState<AmvTabId>("used");

  // Primary vehicle fields (Used / New / Exchange Current / Future / Residual)
  const [intent, setIntent] = useState<"sell" | "buy">("sell");
  const [party, setParty] = useState<"dealer" | "individual">("dealer");
  const [conditionMode, setConditionMode] = useState<"used" | "new">("used");

  const [vehicleType, setVehicleType] = useState<string>(typeOptions[0]);
  const [customVehicleType, setCustomVehicleType] = useState<string>("");

  const [make, setMake] = useState<string>(makeOptions[0]);
  const [customMake, setCustomMake] = useState<string>("");

  const [model, setModel] = useState<string>(brandMap[makeOptions[0]]?.models[0] || "");
  const [customModel, setCustomModel] = useState<string>("");

  const [year, setYear] = useState<number>(2022);

  const [trim, setTrim] = useState<string>(trimOptions[2] || trimOptions[0]);
  const [customTrim, setCustomTrim] = useState<string>("");

  const [kms, setKms] = useState<number>(vehicleCategory === "bike" ? 14000 : 32000);

  // Tab 2 (New) city selector
  const [newCity, setNewCity] = useState<string>(
    AMV_CITY_RATES.some((c) => c.city === selectedCity) ? selectedCity : "Hyderabad"
  );

  // Tab 3 (Exchange) target vehicle fields
  const [exTargetCondition, setExTargetCondition] = useState<"used" | "new">("new");
  const [exTargetMake, setExTargetMake] = useState<string>(makeOptions[1] || makeOptions[0]);
  const [exCustomMake, setExCustomMake] = useState<string>("");
  const [exTargetModel, setExTargetModel] = useState<string>(
    brandMap[makeOptions[1] || makeOptions[0]]?.models[0] || ""
  );
  const [exCustomModel, setExCustomModel] = useState<string>("");
  const [exTargetYear, setExTargetYear] = useState<number>(2023);
  const [exTargetTrim, setExTargetTrim] = useState<string>(trimOptions[2] || trimOptions[0]);
  const [exCustomTrim, setExCustomTrim] = useState<string>("");
  const [exTargetKms, setExTargetKms] = useState<number>(vehicleCategory === "bike" ? 8000 : 18000);

  // Tab 4 (Future Price)
  const [resaleYearsAhead, setResaleYearsAhead] = useState<number>(3);
  const [expectedKmsPerYear, setExpectedKmsPerYear] = useState<number>(
    vehicleCategory === "bike" ? 6000 : 12000
  );

  // Tab 5 (Residual Value)
  const [leaseTermMonths, setLeaseTermMonths] = useState<number>(36);
  const [monthlyMileageLimit, setMonthlyMileageLimit] = useState<number>(
    vehicleCategory === "bike" ? 800 : 1500
  );

  // Calculated result & certificate feedback
  const [result, setResult] = useState<AmvValuationResult | null>(null);
  const [certDownloadedNotice, setCertDownloadedNotice] = useState<string | null>(null);

  const resetFormForCategory = (cat: VehicleCategory) => {
    const map = AMV_BRAND_MODELS[cat];
    const firstMake = Object.keys(map)[0];
    const secondMake = Object.keys(map)[1] || firstMake;
    setVehicleType(AMV_VEHICLE_TYPES[cat][0]);
    setCustomVehicleType("");
    setMake(firstMake);
    setCustomMake("");
    setModel(map[firstMake]?.models[0] || "");
    setCustomModel("");
    setYear(2022);
    setTrim(AMV_TRIMS_BY_CATEGORY[cat][2] || AMV_TRIMS_BY_CATEGORY[cat][0]);
    setCustomTrim("");
    setKms(cat === "bike" ? 14000 : 32000);

    setExTargetMake(secondMake);
    setExCustomMake("");
    setExTargetModel(map[secondMake]?.models[0] || "");
    setExCustomModel("");
    setExTargetYear(2023);
    setExTargetTrim(AMV_TRIMS_BY_CATEGORY[cat][2] || AMV_TRIMS_BY_CATEGORY[cat][0]);
    setExCustomTrim("");
    setExTargetKms(cat === "bike" ? 8000 : 18000);

    setExpectedKmsPerYear(cat === "bike" ? 6000 : 12000);
    setMonthlyMileageLimit(cat === "bike" ? 800 : 1500);
    setResult(null);
    setCertDownloadedNotice(null);
  };

  // Sync strictly when top Car | Bike toggle changes
  useEffect(() => {
    resetFormForCategory(vehicleCategory);
  }, [vehicleCategory]);

  // Apply external prefill from RC Check modal ("Check Resale Value (AMV)")
  useEffect(() => {
    if (!prefillRequest) return;
    if (prefillRequest.category !== vehicleCategory) return;

    const map = AMV_BRAND_MODELS[prefillRequest.category];
    const matchedMake =
      Object.keys(map).find((b) =>
        b.toLowerCase().includes(prefillRequest.brand.toLowerCase())
      ) || OTHER_OPTION;

    if (matchedMake === OTHER_OPTION) {
      setMake(OTHER_OPTION);
      setCustomMake(prefillRequest.brand);
      setModel(OTHER_OPTION);
      setCustomModel(prefillRequest.model);
    } else {
      setMake(matchedMake);
      setCustomMake("");
      const matchedModel = map[matchedMake].models.find((m) =>
        m.toLowerCase().includes(prefillRequest.model.toLowerCase())
      );
      if (matchedModel) {
        setModel(matchedModel);
        setCustomModel("");
      } else {
        setModel(OTHER_OPTION);
        setCustomModel(prefillRequest.model);
      }
    }

    setYear(prefillRequest.year);
    setKms(prefillRequest.kms);
    if (prefillRequest.trim) {
      setTrim(OTHER_OPTION);
      setCustomTrim(prefillRequest.trim);
    }
    setActiveAmvTab("used");

    // Auto-calculate immediately for prefill
    const effectiveMake = prefillRequest.brand;
    const effectiveModel = prefillRequest.model;
    const effectiveTrim = prefillRequest.trim || trimOptions[2] || trimOptions[0];
    const baseEx = computeBaseVehiclePrice(
      prefillRequest.category,
      matchedMake === OTHER_OPTION ? "" : matchedMake,
      effectiveModel,
      effectiveTrim,
      AMV_VEHICLE_TYPES[prefillRequest.category][0]
    );
    const band = computeUsedBand({
      baseExShowroom: baseEx,
      year: prefillRequest.year,
      kms: prefillRequest.kms,
      intent: "sell",
      party: "individual",
    });

    setResult({
      tab: "used",
      vehicleLabel: `${prefillRequest.year} ${effectiveMake} ${effectiveModel}`,
      trimLabel: effectiveTrim,
      cityLabel: selectedCity,
      fairPrice: band.fair,
      goodPrice: band.good,
      excellentPrice: band.excellent,
      certId: `ADRO-AMV-${Math.floor(100000 + Math.random() * 900000)}`,
      generatedAt: new Date().toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    });

    onClearPrefill?.();
  }, [prefillRequest, vehicleCategory]);

  const resolvedType =
    vehicleType === OTHER_OPTION ? customVehicleType.trim() || typeOptions[0] : vehicleType;
  const resolvedMake =
    make === OTHER_OPTION ? customMake.trim() || "Custom Make" : make;
  const resolvedModel =
    model === OTHER_OPTION ? customModel.trim() || "Custom Model" : model;
  const resolvedTrim =
    trim === OTHER_OPTION ? customTrim.trim() || "Standard Variant" : trim;

  const modelChoices =
    make !== OTHER_OPTION && brandMap[make] ? brandMap[make].models : [];

  const exModelChoices =
    exTargetMake !== OTHER_OPTION && brandMap[exTargetMake]
      ? brandMap[exTargetMake].models
      : [];

  const handleCalculate = (override?: {
    tab?: AmvTabId;
    make?: string;
    model?: string;
    year?: number;
    kms?: number;
    trim?: string;
    vehicleType?: string;
    intent?: "sell" | "buy";
    party?: "dealer" | "individual";
    city?: string;
  }) => {
    const calcTab = override?.tab ?? activeAmvTab;
    const calcMake = override?.make ?? resolvedMake;
    const calcModel = override?.model ?? resolvedModel;
    const calcYear = override?.year ?? year;
    const calcKms = override?.kms ?? kms;
    const calcTrim = override?.trim ?? resolvedTrim;
    const calcType = override?.vehicleType ?? resolvedType;
    const calcIntent = override?.intent ?? intent;
    const calcParty = override?.party ?? party;
    const calcCity = override?.city ?? (calcTab === "new" ? newCity : selectedCity);

    const baseEx = computeBaseVehiclePrice(
      vehicleCategory,
      calcMake,
      calcModel,
      calcTrim,
      calcType
    );
    const certId = `ADRO-AMV-${Math.floor(100000 + Math.random() * 900000)}`;
    const generatedAt = new Date().toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    setCertDownloadedNotice(null);

    if (calcTab === "used") {
      const band = computeUsedBand({
        baseExShowroom: baseEx,
        year: calcYear,
        kms: calcKms,
        intent: calcIntent,
        party: calcParty,
      });

      setResult({
        tab: "used",
        vehicleLabel: `${calcYear} ${calcMake} ${calcModel}`,
        trimLabel: calcTrim,
        cityLabel: calcCity,
        fairPrice: band.fair,
        goodPrice: band.good,
        excellentPrice: band.excellent,
        certId,
        generatedAt,
      });

      const purposeLabel =
        calcIntent === "sell"
          ? calcParty === "dealer"
            ? "Sell To Dealer"
            : "Sell To Individual"
          : calcParty === "dealer"
          ? "Buy From Dealer"
          : "Buy From Individual";

      onSaveRecentSearch({
        id: `amv-${Date.now()}`,
        tab: "used",
        category: vehicleCategory,
        vehicleType: calcType,
        make: calcMake,
        model: calcModel,
        year: calcYear,
        trim: calcTrim,
        kms: calcKms,
        purposeLabel,
        intent: calcIntent,
        party: calcParty,
        city: calcCity,
        fairPrice: band.fair,
        goodPrice: band.good,
        excellentPrice: band.excellent,
        timestampLabel: "Just now",
        createdAt: Date.now(),
      });
      return;
    }

    if (calcTab === "new") {
      const cityRate =
        AMV_CITY_RATES.find((c) => c.city === calcCity) || AMV_CITY_RATES[0];
      const roadTax = Math.round((baseEx * cityRate.roadTaxPct) / 100);
      const insurance = cityRate.insuranceBaseInr[vehicleCategory];
      const registration = cityRate.regCharges;
      const onRoadTotal = baseEx + roadTax + insurance + registration;

      const fair = Math.round(onRoadTotal * 0.96);
      const good = onRoadTotal;
      const excellent = Math.round(onRoadTotal * 1.03);

      setResult({
        tab: "new",
        vehicleLabel: `2026 ${calcMake} ${calcModel}`,
        trimLabel: calcTrim,
        cityLabel: cityRate.city,
        fairPrice: fair,
        goodPrice: good,
        excellentPrice: excellent,
        newBreakdown: {
          exShowroom: baseEx,
          roadTax,
          insurance,
          registration,
          onRoadTotal,
          taxPct: cityRate.roadTaxPct,
        },
        certId,
        generatedAt,
      });

      onSaveRecentSearch({
        id: `amv-${Date.now()}`,
        tab: "new",
        category: vehicleCategory,
        vehicleType: calcType,
        make: calcMake,
        model: calcModel,
        year: 2026,
        trim: calcTrim,
        kms: 0,
        purposeLabel: "New On-Road Price",
        city: cityRate.city,
        fairPrice: fair,
        goodPrice: good,
        excellentPrice: excellent,
        timestampLabel: "Just now",
        createdAt: Date.now(),
      });
      return;
    }

    if (calcTab === "exchange") {
      const currentBand = computeUsedBand({
        baseExShowroom: baseEx,
        year: calcYear,
        kms: calcKms,
        intent: "sell",
        party: "dealer",
      });

      const resolvedExMake =
        exTargetMake === OTHER_OPTION
          ? exCustomMake.trim() || "Target Make"
          : exTargetMake;
      const resolvedExModel =
        exTargetModel === OTHER_OPTION
          ? exCustomModel.trim() || "Target Model"
          : exTargetModel;
      const resolvedExTrim =
        exTargetTrim === OTHER_OPTION
          ? exCustomTrim.trim() || "Standard Variant"
          : exTargetTrim;

      const targetBaseEx = computeBaseVehiclePrice(
        vehicleCategory,
        resolvedExMake,
        resolvedExModel,
        resolvedExTrim,
        calcType
      );

      let targetPrice = targetBaseEx;
      if (exTargetCondition === "new") {
        const cityRate =
          AMV_CITY_RATES.find((c) => c.city === selectedCity) || AMV_CITY_RATES[0];
        targetPrice =
          targetBaseEx +
          Math.round((targetBaseEx * cityRate.roadTaxPct) / 100) +
          cityRate.insuranceBaseInr[vehicleCategory] +
          cityRate.regCharges;
      } else {
        targetPrice = computeUsedBand({
          baseExShowroom: targetBaseEx,
          year: exTargetYear,
          kms: exTargetKms,
          intent: "buy",
          party: "dealer",
        }).good;
      }

      const netDifference = targetPrice - currentBand.good;

      setResult({
        tab: "exchange",
        vehicleLabel: `${calcYear} ${calcMake} ${calcModel}`,
        trimLabel: calcTrim,
        cityLabel: calcCity,
        fairPrice: currentBand.fair,
        goodPrice: currentBand.good,
        excellentPrice: currentBand.excellent,
        exchangeBreakdown: {
          currentFair: currentBand.fair,
          currentGood: currentBand.good,
          currentExcellent: currentBand.excellent,
          targetLabel:
            exTargetCondition === "new"
              ? `Brand New ${resolvedExMake} ${resolvedExModel}`
              : `${exTargetYear} ${resolvedExMake} ${resolvedExModel}`,
          targetPrice,
          netDifference,
        },
        certId,
        generatedAt,
      });

      onSaveRecentSearch({
        id: `amv-${Date.now()}`,
        tab: "exchange",
        category: vehicleCategory,
        vehicleType: calcType,
        make: calcMake,
        model: calcModel,
        year: calcYear,
        trim: calcTrim,
        kms: calcKms,
        purposeLabel: `Exchange With ${resolvedExMake} ${resolvedExModel}`,
        city: calcCity,
        fairPrice: currentBand.fair,
        goodPrice: currentBand.good,
        excellentPrice: currentBand.excellent,
        timestampLabel: "Just now",
        createdAt: Date.now(),
      });
      return;
    }

    if (calcTab === "future") {
      const startYear = conditionMode === "new" ? 2026 : calcYear;
      const startKms = conditionMode === "new" ? 0 : calcKms;
      const resaleCalendarYear = 2026 + resaleYearsAhead;
      const projectedTotalKms = startKms + resaleYearsAhead * expectedKmsPerYear;

      const calcFutureAtYear = (ahead: number) => {
        const totalAge = Math.max(1, 2026 + ahead - startYear);
        const totalKmsAtHorizon = startKms + ahead * expectedKmsPerYear;
        const ageDep = Math.min(0.72, totalAge * 0.088);
        const kmDep = Math.min(0.24, (totalKmsAtHorizon / 120000) * 0.16);
        const factor = Math.max(0.2, 1 - ageDep - kmDep);
        return Math.round(baseEx * factor);
      };

      const projectedGood = calcFutureAtYear(resaleYearsAhead);
      const projectedFair = Math.round(projectedGood * 0.92);
      const projectedExcellent = Math.round(projectedGood * 1.07);

      const annualForecast = [1, 2, 3, 4, 5].map((yr) => ({
        yearLabel: `${2026 + yr} (+${yr}Y)`,
        value: calcFutureAtYear(yr),
      }));

      setResult({
        tab: "future",
        vehicleLabel: `${startYear} ${calcMake} ${calcModel}`,
        trimLabel: calcTrim,
        cityLabel: calcCity,
        fairPrice: projectedFair,
        goodPrice: projectedGood,
        excellentPrice: projectedExcellent,
        futureBreakdown: {
          yearsAhead: resaleYearsAhead,
          resaleCalendarYear,
          expectedYearlyKms: expectedKmsPerYear,
          projectedTotalKms,
          annualForecast,
        },
        certId,
        generatedAt,
      });

      onSaveRecentSearch({
        id: `amv-${Date.now()}`,
        tab: "future",
        category: vehicleCategory,
        vehicleType: calcType,
        make: calcMake,
        model: calcModel,
        year: startYear,
        trim: calcTrim,
        kms: startKms,
        purposeLabel: `Future Resale (${resaleCalendarYear})`,
        city: calcCity,
        fairPrice: projectedFair,
        goodPrice: projectedGood,
        excellentPrice: projectedExcellent,
        timestampLabel: "Just now",
        createdAt: Date.now(),
      });
      return;
    }

    // Tab 5: Residual Value
    const startYear = conditionMode === "new" ? 2026 : calcYear;
    const startKms = conditionMode === "new" ? 0 : calcKms;
    const initialValue =
      conditionMode === "new"
        ? baseEx
        : computeUsedBand({
            baseExShowroom: baseEx,
            year: calcYear,
            kms: calcKms,
            intent: "buy",
            party: "dealer",
          }).good;

    const termYears = leaseTermMonths / 12;
    const projectedEndKms = startKms + leaseTermMonths * monthlyMileageLimit;
    const retainedFactor = Math.max(
      0.22,
      1 - termYears * 0.115 - (leaseTermMonths * monthlyMileageLimit) / 420000
    );
    const residualGood = Math.round(initialValue * retainedFactor);
    const residualFair = Math.round(residualGood * 0.93);
    const residualExcellent = Math.round(residualGood * 1.06);
    const retainedPct = Math.round((residualGood / Math.max(1, initialValue)) * 100);

    setResult({
      tab: "residual",
      vehicleLabel: `${startYear} ${calcMake} ${calcModel}`,
      trimLabel: calcTrim,
      cityLabel: calcCity,
      fairPrice: residualFair,
      goodPrice: residualGood,
      excellentPrice: residualExcellent,
      residualBreakdown: {
        termMonths: leaseTermMonths,
        mileageLimitPerMonth: monthlyMileageLimit,
        projectedEndKms,
        retainedPct,
        initialValue,
      },
      certId,
      generatedAt,
    });

    onSaveRecentSearch({
      id: `amv-${Date.now()}`,
      tab: "residual",
      category: vehicleCategory,
      vehicleType: calcType,
      make: calcMake,
      model: calcModel,
      year: startYear,
      trim: calcTrim,
      kms: startKms,
      purposeLabel: `Residual (${leaseTermMonths} Mo Lease)`,
      city: calcCity,
      fairPrice: residualFair,
      goodPrice: residualGood,
      excellentPrice: residualExcellent,
      timestampLabel: "Just now",
      createdAt: Date.now(),
    });
  };

  const handleDownloadCertificate = () => {
    if (!result) return;
    const htmlContent = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>ADRO AMV Valuation Certificate - ${result.certId}</title>
<style>
  body { font-family: Arial, sans-serif; background: #f8fafc; color: #0f172a; padding: 32px; }
  .card { max-width: 720px; margin: 0 auto; background: #fff; border: 2px solid #143E47; border-radius: 16px; padding: 28px; }
  .hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #E84A24; padding-bottom: 14px; margin-bottom: 18px; }
  .brand { font-size: 24px; font-weight: 800; color: #E84A24; letter-spacing: 1px; }
  .meta { font-size: 12px; color: #475569; text-align: right; }
  .title { font-size: 20px; font-weight: 800; margin: 0 0 6px; }
  .sub { font-size: 13px; color: #475569; margin: 0 0 18px; }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin: 18px 0; }
  .box { border: 1px solid #cbd5e1; border-radius: 12px; padding: 14px; text-align: center; }
  .box.good { border-color: #E84A24; background: #fff7ed; }
  .lbl { font-size: 11px; text-transform: uppercase; font-weight: 700; color: #64748b; }
  .val { font-size: 20px; font-weight: 800; color: #0f172a; margin-top: 6px; }
  .foot { margin-top: 22px; font-size: 11px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 12px; }
</style>
</head>
<body>
  <div class="card">
    <div class="hdr">
      <div>
        <div class="brand">ADRO · AMV</div>
        <div style="font-size:12px;color:#143E47;font-weight:700;">Adarsh Market Value Algorithmic Pricing Certificate</div>
      </div>
      <div class="meta">
        <div><strong>Cert ID:</strong> ${result.certId}</div>
        <div><strong>Issued:</strong> ${result.generatedAt}</div>
        <div><strong>City:</strong> ${result.cityLabel}</div>
      </div>
    </div>
    <h1 class="title">${result.vehicleLabel}</h1>
    <p class="sub">Variant / Trim: ${result.trimLabel} · Mode: ${vehicleCategory.toUpperCase()} · Valuation Type: ${result.tab.toUpperCase()}</p>
    <div class="grid">
      <div class="box">
        <div class="lbl">Fair Condition</div>
        <div class="val">${formatFullInr(result.fairPrice)}</div>
      </div>
      <div class="box good">
        <div class="lbl">Good Condition (AMV Benchmark)</div>
        <div class="val">${formatFullInr(result.goodPrice)}</div>
      </div>
      <div class="box">
        <div class="lbl">Excellent Condition</div>
        <div class="val">${formatFullInr(result.excellentPrice)}</div>
      </div>
    </div>
    <div class="foot">
      Verified by ADRO Algorithmic Pricing Engine (OBV Standard). Benchmark reference for buyers, sellers, banks, NBFCs &amp; motor insurance IDV estimation.
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ADRO_AMV_Certificate_${result.certId}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setCertDownloadedNotice(result.certId);
  };

  const handleReloadRecentSearch = (item: AmvRecentSearch) => {
    setActiveAmvTab(item.tab);
    setVehicleType(
      AMV_VEHICLE_TYPES[vehicleCategory].includes(item.vehicleType)
        ? item.vehicleType
        : OTHER_OPTION
    );
    if (!AMV_VEHICLE_TYPES[vehicleCategory].includes(item.vehicleType)) {
      setCustomVehicleType(item.vehicleType);
    }

    if (makeOptions.includes(item.make)) {
      setMake(item.make);
      setCustomMake("");
      const models = brandMap[item.make]?.models || [];
      if (models.includes(item.model)) {
        setModel(item.model);
        setCustomModel("");
      } else {
        setModel(OTHER_OPTION);
        setCustomModel(item.model);
      }
    } else {
      setMake(OTHER_OPTION);
      setCustomMake(item.make);
      setModel(OTHER_OPTION);
      setCustomModel(item.model);
    }

    setYear(item.year);
    if (trimOptions.includes(item.trim)) {
      setTrim(item.trim);
      setCustomTrim("");
    } else {
      setTrim(OTHER_OPTION);
      setCustomTrim(item.trim);
    }
    setKms(item.kms);
    if (item.intent) setIntent(item.intent);
    if (item.party) setParty(item.party);

    handleCalculate({
      tab: item.tab,
      make: item.make,
      model: item.model,
      year: item.year,
      kms: item.kms,
      trim: item.trim,
      vehicleType: item.vehicleType,
      intent: item.intent,
      party: item.party,
      city: item.city,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const filteredRecentSearches = useMemo(
    () => recentSearches.filter((r) => r.category === vehicleCategory),
    [recentSearches, vehicleCategory]
  );

  const tabs: { id: AmvTabId; label: string }[] = [
    { id: "used", label: "Used" },
    { id: "new", label: "New" },
    { id: "exchange", label: "Exchange" },
    { id: "future", label: "Future Price" },
    { id: "residual", label: "Residual Value" },
  ];

  const tabSubtitle: Record<AmvTabId, string> = {
    used: "Find The Fair Market Price Of Any Used Vehicle For Buying Or Selling",
    new: "Find the Ex-Showroom & City On-Road Price of Any New Vehicle",
    exchange:
      "Select the Vehicle you want to Exchange Your Current Vehicle With and Know The Price Difference",
    future:
      "Know the Estimated Re-Selling Price for Your Vehicle in Coming Years.",
    residual:
      "Residual Value of the Vehicle Provides an Estimate of the Worth of the Vehicle at the End of the Lease.",
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-24 lg:pb-12 space-y-6">
      {/* Top Banner + Synced Mode Indicator */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#E84A24] to-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Calculator className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                AMV — Vehicle Pricing Calculator
              </h1>
              <span className="px-2 py-0.5 rounded-md bg-orange-50 border border-orange-200 text-[11px] font-bold text-[#E84A24]">
                OBV Standard · Resale ka MRP
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Algorithmic Adarsh Market Value engine for Used, New, Exchange, Future Price &amp; Lease Residual Value
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800">
            {vehicleCategory === "bike" ? (
              <Bike className="w-4 h-4 text-[#E84A24]" />
            ) : (
              <CarFront className="w-4 h-4 text-[#E84A24]" />
            )}
            <span>
              {vehicleCategory === "bike" ? "Bikes & Scooters" : "Cars & SUVs"}
            </span>
            <Lock className="w-3 h-3 text-slate-400" />
          </span>
        </div>
      </div>

      {/* Main 2-Column Workspace: 5-Tab OBV Calculator + Result Card / Info */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left/Main Calculator Card */}
        <section
          aria-label="Vehicle Pricing Calculator"
          className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden"
        >
          {/* Card Header */}
          <div className="px-5 pt-5 pb-3 text-center border-b border-slate-100">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
              Vehicle Pricing Calculator
            </h2>

            {/* Exact 5 Tabs */}
            <div className="mt-3 flex items-center justify-start sm:justify-center gap-1 overflow-x-auto no-scrollbar border-b border-slate-200 -mx-5 px-4">
              {tabs.map((t) => {
                const isActive = activeAmvTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setActiveAmvTab(t.id);
                      setResult(null);
                      setCertDownloadedNotice(null);
                    }}
                    className={`relative px-3.5 py-2.5 text-xs sm:text-sm font-bold whitespace-nowrap transition-colors shrink-0 ${
                      isActive
                        ? "text-[#143E47]"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {t.label}
                    {isActive && (
                      <span className="absolute left-2 right-2 bottom-0 h-[3px] bg-[#143E47] rounded-t-full" />
                    )}
                  </button>
                );
              })}
            </div>

            <p className="mt-3 text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
              {tabSubtitle[activeAmvTab]}
            </p>
          </div>

          {/* Form Body */}
          <div className="p-4 sm:p-6 space-y-4">
            {/* TAB 1 SPECIFIC: I Want To (Sell vs Buy) + To Dealer vs To Individual */}
            {activeAmvTab === "used" && (
              <div className="space-y-3.5 pb-1">
                <p className="text-center text-xs font-bold uppercase tracking-wide text-slate-600">
                  I Want To
                </p>
                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIntent("sell");
                      setResult(null);
                    }}
                    className={`min-w-[126px] h-11 px-5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition shadow-xs ${
                      intent === "sell"
                        ? "bg-[#0086C9] text-white"
                        : "bg-slate-200 text-slate-700 hover:bg-slate-300/80"
                    }`}
                  >
                    <span>₹</span>
                    <span>Sell</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIntent("buy");
                      setResult(null);
                    }}
                    className={`min-w-[126px] h-11 px-5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition shadow-xs ${
                      intent === "buy"
                        ? "bg-[#0086C9] text-white"
                        : "bg-slate-200 text-slate-700 hover:bg-slate-300/80"
                    }`}
                  >
                    <span>Buy</span>
                  </button>
                </div>

                <div className="flex items-center justify-center gap-6 pt-1 text-xs sm:text-sm font-semibold text-slate-700">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="amv-party"
                      checked={party === "dealer"}
                      onChange={() => {
                        setParty("dealer");
                        setResult(null);
                      }}
                      className="w-4 h-4 accent-[#0086C9]"
                    />
                    <span>{intent === "sell" ? "To Dealer" : "From Dealer"}</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="amv-party"
                      checked={party === "individual"}
                      onChange={() => {
                        setParty("individual");
                        setResult(null);
                      }}
                      className="w-4 h-4 accent-[#0086C9]"
                    />
                    <span>{intent === "sell" ? "To Individual" : "From Individual"}</span>
                  </label>
                </div>
              </div>
            )}

            {/* TAB 4 & TAB 5 SPECIFIC: Used Vehicle vs New Vehicle Radio */}
            {(activeAmvTab === "future" || activeAmvTab === "residual") && (
              <div className="flex items-center justify-center gap-6 py-1 text-xs sm:text-sm font-semibold text-slate-700">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="amv-condition"
                    checked={conditionMode === "used"}
                    onChange={() => {
                      setConditionMode("used");
                      setResult(null);
                    }}
                    className="w-4 h-4 accent-[#0086C9]"
                  />
                  <span>Used Vehicle</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="amv-condition"
                    checked={conditionMode === "new"}
                    onChange={() => {
                      setConditionMode("new");
                      setResult(null);
                    }}
                    className="w-4 h-4 accent-[#0086C9]"
                  />
                  <span>New Vehicle</span>
                </label>
              </div>
            )}

            {/* Primary Vehicle Selector Grid */}
            <div className="space-y-3">
              {/* Select Vehicle Type */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Select Vehicle Type
                </label>
                <select
                  value={vehicleType}
                  onChange={(e) => {
                    setVehicleType(e.target.value);
                    setResult(null);
                  }}
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-900 focus:border-[#E84A24] focus:outline-none"
                >
                  {typeOptions.map((vt) => (
                    <option key={vt} value={vt}>
                      {vt}
                    </option>
                  ))}
                  <option value={OTHER_OPTION}>Other / Enter Manually</option>
                </select>
                {vehicleType === OTHER_OPTION && (
                  <input
                    type="text"
                    value={customVehicleType}
                    onChange={(e) => setCustomVehicleType(e.target.value)}
                    placeholder={`Enter ${vehicleCategory === "bike" ? "Two-Wheeler" : "Car"} Type`}
                    className="mt-2 w-full h-10 px-3 rounded-xl border border-slate-300 text-sm focus:border-[#E84A24] focus:outline-none"
                  />
                )}
              </div>

              {/* Select Make & Select Model */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Select Make
                  </label>
                  <select
                    value={make}
                    onChange={(e) => {
                      const next = e.target.value;
                      setMake(next);
                      if (next === OTHER_OPTION) {
                        setModel(OTHER_OPTION);
                      } else {
                        setModel(brandMap[next]?.models[0] || OTHER_OPTION);
                      }
                      setResult(null);
                    }}
                    className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-900 focus:border-[#E84A24] focus:outline-none"
                  >
                    {makeOptions.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                    <option value={OTHER_OPTION}>Other / Enter Manually</option>
                  </select>
                  {make === OTHER_OPTION && (
                    <input
                      type="text"
                      value={customMake}
                      onChange={(e) => setCustomMake(e.target.value)}
                      placeholder="Type Make (e.g. Skoda / Triumph)"
                      className="mt-2 w-full h-10 px-3 rounded-xl border border-slate-300 text-sm focus:border-[#E84A24] focus:outline-none"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Select Model
                  </label>
                  <select
                    value={model}
                    onChange={(e) => {
                      setModel(e.target.value);
                      setResult(null);
                    }}
                    className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-900 focus:border-[#E84A24] focus:outline-none"
                  >
                    {modelChoices.map((mdl) => (
                      <option key={mdl} value={mdl}>
                        {mdl}
                      </option>
                    ))}
                    <option value={OTHER_OPTION}>Other / Enter Manually</option>
                  </select>
                  {model === OTHER_OPTION && (
                    <input
                      type="text"
                      value={customModel}
                      onChange={(e) => setCustomModel(e.target.value)}
                      placeholder="Type Model Name"
                      className="mt-2 w-full h-10 px-3 rounded-xl border border-slate-300 text-sm focus:border-[#E84A24] focus:outline-none"
                    />
                  )}
                </div>
              </div>

              {/* Select Year (when not New-only) + Select Trim */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(activeAmvTab === "used" ||
                  activeAmvTab === "exchange" ||
                  ((activeAmvTab === "future" || activeAmvTab === "residual") &&
                    conditionMode === "used")) && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Select Year
                    </label>
                    <select
                      value={year}
                      onChange={(e) => {
                        setYear(Number(e.target.value));
                        setResult(null);
                      }}
                      className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm font-medium tabular-nums text-slate-900 focus:border-[#E84A24] focus:outline-none"
                    >
                      {YEARS_LIST.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div
                  className={
                    activeAmvTab === "new" ||
                    ((activeAmvTab === "future" || activeAmvTab === "residual") &&
                      conditionMode === "new")
                      ? "sm:col-span-1"
                      : ""
                  }
                >
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Select Trim / Variant
                  </label>
                  <select
                    value={trim}
                    onChange={(e) => {
                      setTrim(e.target.value);
                      setResult(null);
                    }}
                    className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-900 focus:border-[#E84A24] focus:outline-none"
                  >
                    {trimOptions.map((tr) => (
                      <option key={tr} value={tr}>
                        {tr}
                      </option>
                    ))}
                    <option value={OTHER_OPTION}>Other / Enter Manually</option>
                  </select>
                  {trim === OTHER_OPTION && (
                    <input
                      type="text"
                      value={customTrim}
                      onChange={(e) => setCustomTrim(e.target.value)}
                      placeholder="Type Trim (e.g. ZX(O) AT)"
                      className="mt-2 w-full h-10 px-3 rounded-xl border border-slate-300 text-sm focus:border-[#E84A24] focus:outline-none"
                    />
                  )}
                </div>

                {/* Tab 2 (New) City Selector sits beside Trim */}
                {activeAmvTab === "new" && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Select City (RTO On-Road)
                    </label>
                    <select
                      value={newCity}
                      onChange={(e) => {
                        setNewCity(e.target.value);
                        setResult(null);
                      }}
                      className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-900 focus:border-[#E84A24] focus:outline-none"
                    >
                      {AMV_CITY_RATES.map((c) => (
                        <option key={c.city} value={c.city}>
                          {c.city}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* KMs Driven (Used / Exchange Current / Used Future / Used Residual) */}
              {(activeAmvTab === "used" ||
                activeAmvTab === "exchange" ||
                ((activeAmvTab === "future" || activeAmvTab === "residual") &&
                  conditionMode === "used")) && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    KMs Driven
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={kms}
                    onChange={(e) => {
                      setKms(Math.max(0, Number(e.target.value) || 0));
                      setResult(null);
                    }}
                    placeholder="e.g. 32000"
                    className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-semibold tabular-nums focus:border-[#E84A24] focus:outline-none"
                  />
                </div>
              )}

              {/* TAB 3 SPECIFIC: Exchange With Section */}
              {activeAmvTab === "exchange" && (
                <div className="pt-3 border-t border-slate-200 space-y-3">
                  <div className="text-center space-y-2">
                    <p className="text-sm font-bold text-slate-900">Exchange With</p>
                    <div className="flex items-center justify-center gap-6 text-xs sm:text-sm font-semibold text-slate-700">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="ex-target-cond"
                          checked={exTargetCondition === "used"}
                          onChange={() => {
                            setExTargetCondition("used");
                            setResult(null);
                          }}
                          className="w-4 h-4 accent-[#0086C9]"
                        />
                        <span>Used Vehicle</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="ex-target-cond"
                          checked={exTargetCondition === "new"}
                          onChange={() => {
                            setExTargetCondition("new");
                            setResult(null);
                          }}
                          className="w-4 h-4 accent-[#0086C9]"
                        />
                        <span>New Vehicle</span>
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Target Make
                      </label>
                      <select
                        value={exTargetMake}
                        onChange={(e) => {
                          const next = e.target.value;
                          setExTargetMake(next);
                          if (next === OTHER_OPTION) {
                            setExTargetModel(OTHER_OPTION);
                          } else {
                            setExTargetModel(brandMap[next]?.models[0] || OTHER_OPTION);
                          }
                          setResult(null);
                        }}
                        className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm font-medium focus:border-[#E84A24] focus:outline-none"
                      >
                        {makeOptions.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                        <option value={OTHER_OPTION}>Other / Enter Manually</option>
                      </select>
                      {exTargetMake === OTHER_OPTION && (
                        <input
                          type="text"
                          value={exCustomMake}
                          onChange={(e) => setExCustomMake(e.target.value)}
                          placeholder="Target Make"
                          className="mt-2 w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                        />
                      )}
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Target Model
                      </label>
                      <select
                        value={exTargetModel}
                        onChange={(e) => {
                          setExTargetModel(e.target.value);
                          setResult(null);
                        }}
                        className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm font-medium focus:border-[#E84A24] focus:outline-none"
                      >
                        {exModelChoices.map((mdl) => (
                          <option key={mdl} value={mdl}>
                            {mdl}
                          </option>
                        ))}
                        <option value={OTHER_OPTION}>Other / Enter Manually</option>
                      </select>
                      {exTargetModel === OTHER_OPTION && (
                        <input
                          type="text"
                          value={exCustomModel}
                          onChange={(e) => setExCustomModel(e.target.value)}
                          placeholder="Target Model"
                          className="mt-2 w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                        />
                      )}
                    </div>

                    {exTargetCondition === "used" && (
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Target Year
                        </label>
                        <select
                          value={exTargetYear}
                          onChange={(e) => {
                            setExTargetYear(Number(e.target.value));
                            setResult(null);
                          }}
                          className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm font-medium tabular-nums"
                        >
                          {YEARS_LIST.map((y) => (
                            <option key={y} value={y}>
                              {y}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className={exTargetCondition === "new" ? "sm:col-span-2" : ""}>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Target Trim / Variant
                      </label>
                      <select
                        value={exTargetTrim}
                        onChange={(e) => {
                          setExTargetTrim(e.target.value);
                          setResult(null);
                        }}
                        className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm font-medium"
                      >
                        {trimOptions.map((tr) => (
                          <option key={tr} value={tr}>
                            {tr}
                          </option>
                        ))}
                        <option value={OTHER_OPTION}>Other / Enter Manually</option>
                      </select>
                      {exTargetTrim === OTHER_OPTION && (
                        <input
                          type="text"
                          value={exCustomTrim}
                          onChange={(e) => setExCustomTrim(e.target.value)}
                          placeholder="Target Trim"
                          className="mt-2 w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
                        />
                      )}
                    </div>
                  </div>

                  {exTargetCondition === "used" && (
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Target Vehicle KMs Driven
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={500}
                        value={exTargetKms}
                        onChange={(e) => {
                          setExTargetKms(Math.max(0, Number(e.target.value) || 0));
                          setResult(null);
                        }}
                        className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-semibold tabular-nums"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4 SPECIFIC: Resale Year (1-5 Years) & Expected KMs/Year */}
              {activeAmvTab === "future" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Resale Year (1–5 Years)
                    </label>
                    <select
                      value={resaleYearsAhead}
                      onChange={(e) => {
                        setResaleYearsAhead(Number(e.target.value));
                        setResult(null);
                      }}
                      className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm font-medium tabular-nums focus:border-[#E84A24] focus:outline-none"
                    >
                      {[1, 2, 3, 4, 5].map((yr) => (
                        <option key={yr} value={yr}>
                          {2026 + yr} ({yr} {yr === 1 ? "Year" : "Years"} From Now)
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
                      min={1000}
                      step={1000}
                      value={expectedKmsPerYear}
                      onChange={(e) => {
                        setExpectedKmsPerYear(Math.max(500, Number(e.target.value) || 5000));
                        setResult(null);
                      }}
                      className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-semibold tabular-nums focus:border-[#E84A24] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* TAB 5 SPECIFIC: Term of Lease (Months) & Mileage Limit per Month */}
              {activeAmvTab === "residual" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Term of Lease / Loan (Months)
                    </label>
                    <select
                      value={leaseTermMonths}
                      onChange={(e) => {
                        setLeaseTermMonths(Number(e.target.value));
                        setResult(null);
                      }}
                      className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm font-medium tabular-nums focus:border-[#E84A24] focus:outline-none"
                    >
                      {[12, 24, 36, 48, 60].map((m) => (
                        <option key={m} value={m}>
                          {m} Months ({m / 12} {m === 12 ? "Year" : "Years"})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Mileage Limit per Month (KMs)
                    </label>
                    <input
                      type="number"
                      min={200}
                      step={100}
                      value={monthlyMileageLimit}
                      onChange={(e) => {
                        setMonthlyMileageLimit(Math.max(100, Number(e.target.value) || 1000));
                        setResult(null);
                      }}
                      className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-semibold tabular-nums focus:border-[#E84A24] focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Reset + Check AMV Price Buttons */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => resetFormForCategory(vehicleCategory)}
                className="h-12 px-5 rounded-xl bg-[#0086C9] hover:bg-[#0074AE] text-white text-sm font-bold flex items-center justify-center gap-1.5 transition shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
              <button
                type="button"
                onClick={() => handleCalculate()}
                className="flex-1 h-12 rounded-xl bg-[#E84A24] hover:bg-[#d13e1b] text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm transition"
              >
                <TrendingUp className="w-4 h-4" />
                Check AMV Price
              </button>
            </div>
          </div>
        </section>

        {/* Right Column: Instant Fair / Good / Excellent Valuation Output + Actions */}
        <aside className="lg:col-span-5 space-y-4">
          {result ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="bg-gradient-to-r from-[#143E47] to-[#1D5460] text-white p-5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 font-bold text-amber-300">
                    <Sparkles className="w-3.5 h-3.5" />
                    AMV Certified Valuation
                  </span>
                  <span className="font-mono-num text-teal-100">{result.certId}</span>
                </div>
                <h3 className="text-lg font-extrabold mt-1.5 leading-snug">
                  {result.vehicleLabel}
                </h3>
                <p className="text-xs text-teal-100 mt-0.5">
                  {result.trimLabel} · {result.cityLabel}
                </p>
              </div>

              <div className="p-5 space-y-4">
                {/* Fair / Good / Excellent Price Band */}
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">
                    {result.tab === "new"
                      ? "City On-Road Price Band"
                      : result.tab === "future"
                      ? `Forecast Resale Band (${result.futureBreakdown?.resaleCalendarYear})`
                      : result.tab === "residual"
                      ? `End-of-Term Residual Band (${result.residualBreakdown?.termMonths} Mo)`
                      : "Fair / Good / Excellent Condition Price"}
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
                      <span className="block text-[11px] font-bold text-slate-500">Fair</span>
                      <span className="block text-sm font-extrabold text-slate-900 tabular-nums mt-1">
                        {formatFullInr(result.fairPrice)}
                      </span>
                    </div>
                    <div className="rounded-xl border-2 border-[#E84A24] bg-orange-50/70 p-3 text-center">
                      <span className="block text-[11px] font-extrabold text-[#E84A24]">
                        Good
                      </span>
                      <span className="block text-sm sm:text-base font-extrabold text-slate-950 tabular-nums mt-1">
                        {formatFullInr(result.goodPrice)}
                      </span>
                    </div>
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-center">
                      <span className="block text-[11px] font-bold text-emerald-700">
                        Excellent
                      </span>
                      <span className="block text-sm font-extrabold text-slate-900 tabular-nums mt-1">
                        {formatFullInr(result.excellentPrice)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Tab 2: New Vehicle City On-Road Breakdown */}
                {result.newBreakdown && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2 text-xs">
                    <p className="font-bold text-slate-900">
                      On-Road Price Breakdown ({result.cityLabel})
                    </p>
                    <div className="flex justify-between text-slate-600">
                      <span>Ex-Showroom Price</span>
                      <span className="font-bold text-slate-900 tabular-nums">
                        {formatFullInr(result.newBreakdown.exShowroom)}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>RTO Road Tax ({result.newBreakdown.taxPct}%)</span>
                      <span className="font-bold text-slate-900 tabular-nums">
                        {formatFullInr(result.newBreakdown.roadTax)}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>1st Year Comprehensive Insurance</span>
                      <span className="font-bold text-slate-900 tabular-nums">
                        {formatFullInr(result.newBreakdown.insurance)}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Registration &amp; Smart Card</span>
                      <span className="font-bold text-slate-900 tabular-nums">
                        {formatFullInr(result.newBreakdown.registration)}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-extrabold text-slate-900">
                      <span>Estimated On-Road Price</span>
                      <span className="text-[#E84A24] tabular-nums">
                        {formatFullInr(result.newBreakdown.onRoadTotal)}
                      </span>
                    </div>
                  </div>
                )}

                {/* Tab 3: Exchange Price Difference Breakdown */}
                {result.exchangeBreakdown && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-600">Your Current Trade-In (Good)</span>
                      <span className="font-bold text-emerald-700 tabular-nums">
                        {formatFullInr(result.exchangeBreakdown.currentGood)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-600 truncate">
                        Target ({result.exchangeBreakdown.targetLabel})
                      </span>
                      <span className="font-bold text-slate-900 tabular-nums shrink-0">
                        {formatFullInr(result.exchangeBreakdown.targetPrice)}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">
                        {result.exchangeBreakdown.netDifference >= 0
                          ? "Net Upgrade Cash Needed"
                          : "Net Cash Back to You"}
                      </span>
                      <span className="text-base font-extrabold text-[#E84A24] tabular-nums">
                        {formatFullInr(Math.abs(result.exchangeBreakdown.netDifference))}
                      </span>
                    </div>
                  </div>
                )}

                {/* Tab 4: Future Price Yearly Forecast */}
                {result.futureBreakdown && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">5-Year Resale Trajectory</span>
                      <span className="text-slate-500 tabular-nums">
                        Est. {result.futureBreakdown.projectedTotalKms.toLocaleString("en-IN")} km by{" "}
                        {result.futureBreakdown.resaleCalendarYear}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {result.futureBreakdown.annualForecast.map((pt, idx) => {
                        const maxVal = result.futureBreakdown!.annualForecast[0].value || 1;
                        const pct = Math.max(20, Math.round((pt.value / maxVal) * 100));
                        const highlighted = idx + 1 === result.futureBreakdown!.yearsAhead;
                        return (
                          <div key={pt.yearLabel} className="space-y-0.5">
                            <div className="flex justify-between text-[11px]">
                              <span
                                className={
                                  highlighted ? "font-extrabold text-[#E84A24]" : "text-slate-600"
                                }
                              >
                                {pt.yearLabel}
                              </span>
                              <span className="font-bold tabular-nums text-slate-900">
                                {formatFullInr(pt.value)}
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  highlighted ? "bg-[#E84A24]" : "bg-[#143E47]"
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Tab 5: Residual Value Summary */}
                {result.residualBreakdown && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Lease / Loan Term</span>
                      <span className="font-bold text-slate-900">
                        {result.residualBreakdown.termMonths} Months
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Projected End Odometer</span>
                      <span className="font-bold text-slate-900 tabular-nums">
                        {result.residualBreakdown.projectedEndKms.toLocaleString("en-IN")} km
                      </span>
                    </div>
                    <div className="flex justify-between pt-1.5 border-t border-slate-200">
                      <span className="font-bold text-slate-900">Value Retained at End of Term</span>
                      <span className="font-extrabold text-emerald-700 tabular-nums">
                        {result.residualBreakdown.retainedPct}%
                      </span>
                    </div>
                  </div>
                )}

                {/* Certificate Download + Sell / Get Instant Offer CTA */}
                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleDownloadCertificate}
                    className="w-full h-11 rounded-xl border border-[#143E47] bg-teal-50/60 hover:bg-teal-50 text-[#143E47] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition"
                  >
                    <Download className="w-4 h-4" />
                    Download AMV Valuation Certificate
                  </button>

                  {certDownloadedNotice && (
                    <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>
                        Certificate <span className="font-mono-num">{certDownloadedNotice}</span>{" "}
                        downloaded!
                      </span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      onSellWithAmv({
                        category: vehicleCategory,
                        brand: resolvedMake,
                        model: resolvedModel,
                        year,
                        kms,
                        suggestedPrice: result.goodPrice,
                      })
                    }
                    className="w-full h-12 rounded-xl bg-[#E84A24] hover:bg-[#d13e1b] text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm transition"
                  >
                    <span>
                      Sell / Get Instant Offer on ADRO ({formatIndianPrice(result.goodPrice)})
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Helpful Placeholder Card before clicking Check AMV Price */
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl bg-orange-50 text-[#E84A24] flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Why Use ADRO AMV Valuation?
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    India&apos;s algorithmic benchmark price for fair deals—trusted by buyers,
                    sellers, dealers, banks &amp; insurers.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 text-xs">
                {[
                  {
                    icon: <FileCheck2 className="w-4 h-4 text-emerald-600" />,
                    title: "Fair / Good / Excellent Band",
                    desc: "Instant price band calibrated to city, trim, year, and odometer reading.",
                  },
                  {
                    icon: <RefreshCw className="w-4 h-4 text-sky-600" />,
                    title: "5 Specialized Calculators",
                    desc: "Used trade-in, New city On-Road, Exchange diff, Future resale & Residual value.",
                  },
                  {
                    icon: <ShieldCheck className="w-4 h-4 text-amber-600" />,
                    title: "Cross-Check RC Before Buying",
                    desc: "Verify hypothecation, owner count, and pending challans in 1 tap.",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-2.5"
                  >
                    <span className="mt-0.5 shrink-0">{item.icon}</span>
                    <div>
                      <p className="font-bold text-slate-900">{item.title}</p>
                      <p className="text-slate-500 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onNavigateToService("rc_check")}
                className="w-full h-10 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-800 flex items-center justify-center gap-1.5 transition"
              >
                Verify Vehicle RC &amp; Owner Details First
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </aside>
      </div>

      {/* MY RECENT AMV SEARCHES (Screenshot 3 & Screenshot 7 layout) */}
      <section aria-label="My Recent AMV Searches" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-[#E84A24]" />
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                My Recent AMV Searches
              </h2>
              <p className="text-xs text-slate-500">
                Your recent {vehicleCategory === "bike" ? "Two-Wheeler" : "Car & SUV"} OBV-standard price checks — tap to reload
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-slate-500 tabular-nums">
            {filteredRecentSearches.length} saved checks
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredRecentSearches.map((item) => {
            const thumb = resolveVehicleThumb(item.category, item.vehicleType, item.model);
            return (
              <article
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-3.5 sm:p-4 shadow-2xs hover:border-slate-300 transition flex gap-3.5 items-center"
              >
                {/* Left Thumbnail + Timestamp */}
                <div className="w-28 sm:w-32 shrink-0 space-y-1.5">
                  <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 border border-slate-100">
                    <img
                      src={thumb}
                      alt={`${item.make} ${item.model}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400" />
                    <span>{item.timestampLabel}</span>
                  </p>
                </div>

                {/* Right Details + Orange "Check AMV Price" CTA */}
                <div className="flex-1 min-w-0 space-y-2">
                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
                      {item.make} {item.model}
                    </h3>
                    <p className="text-[11px] text-slate-500 truncate">{item.trim}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-slate-700">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Gauge className="w-3.5 h-3.5 text-slate-400" />
                      {item.kms > 0 ? `${item.kms.toLocaleString("en-IN")} Kms` : "Brand New"}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {item.year}
                    </span>
                  </div>

                  <div className="text-xs text-slate-600 space-y-0.5">
                    <p className="truncate">
                      <span className="text-slate-400">Purpose:</span>{" "}
                      <span className="font-semibold text-slate-800">{item.purposeLabel}</span>
                    </p>
                    <p className="inline-flex items-center gap-1 text-slate-600">
                      <MapPin className="w-3 h-3 text-[#E84A24] shrink-0" />
                      <span>{item.city}</span>
                      <span className="mx-1 text-slate-300">·</span>
                      <span className="font-bold text-slate-900 tabular-nums">
                        {formatIndianPrice(item.goodPrice)}
                      </span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleReloadRecentSearch(item)}
                    className="w-full h-9 rounded-lg bg-[#E84A24] hover:bg-[#d13e1b] text-white text-xs font-extrabold transition"
                  >
                    Check AMV Price
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
