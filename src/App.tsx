import React, { useEffect, useState } from "react";
import {
  AmvRecentSearch,
  AppTab,
  ChallanRecord,
  CoinTransaction,
  GarageDocument,
  GarageVehicle,
  LanguageCode,
  NewsArticle,
  NewVehicle,
  OfferRecord,
  RcReport,
  RewardCoupon,
  RewardRulesConfig,
  UsedVehicle,
  UtilityServiceId,
  VehicleCategory,
} from "./types/adro";
import {
  DEFAULT_REWARD_RULES,
  INITIAL_AMV_RECENT_SEARCHES,
  INITIAL_COIN_TRANSACTIONS,
  INITIAL_REWARD_COUPONS,
  INITIAL_USED_VEHICLES,
  LIVE_RSS_DISPATCHES,
  NEWS_ARTICLES,
  NEW_VEHICLES,
} from "./data/mockCatalog";
import {
  INITIAL_CHALLANS,
  createGarageVehicleFromReg,
  normalizeRegNo,
} from "./data/vahanMock";
import { useBodyScrollLock } from "./hooks/useBodyScrollLock";
import { Header } from "./components/Header";
import { SlideDrawer } from "./components/SlideDrawer";
import { BottomNav } from "./components/BottomNav";
import { CityModal } from "./components/CityModal";
import { UtilityServiceModal } from "./components/DailyServicesGrid";
import { HomeView } from "./components/HomeView";
import { NewVehiclesView } from "./components/NewVehiclesView";
import { UsedMarketplaceView } from "./components/UsedMarketplaceView";
import { AmvCalculatorView } from "./components/AmvCalculatorView";
import { UtilitiesNewsView } from "./components/UtilitiesNewsView";
import {
  NewVehicleDetailModal,
  UsedVehicleDetailModal,
} from "./components/VehicleDetailModal";
import { SellVehicleModal } from "./components/SellVehicleModal";
import { MyGarageModal } from "./components/MyGarageModal";
import { RewardsDrawerModal } from "./components/RewardsDrawerModal";
import {
  CompareModal,
  EmiCalculatorModal,
  FeedbackModal,
  MakeOfferModal,
  OffersModal,
  PartnerAdminModal,
  RsaModal,
  SellerDetailsModal,
  WishlistModal,
} from "./components/ActionModals";

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>("home");
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [selectedCity, setSelectedCity] = useState<string>("Medak District");
  const [vehicleCategory, setVehicleCategory] = useState<VehicleCategory>("car");

  const [searchQuery, setSearchQuery] = useState("");
  const [isListening, setIsListening] = useState(false);

  // Navigation & Drawer/Modal States
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [activeService, setActiveService] = useState<UtilityServiceId | null>(null);
  const [serviceInitialReg, setServiceInitialReg] = useState<string | undefined>(undefined);
  const [serviceInsCategory, setServiceInsCategory] = useState<VehicleCategory | undefined>(
    undefined
  );

  const [sellModalOpen, setSellModalOpen] = useState(false);
  const [sellPrefill, setSellPrefill] = useState<{
    category: VehicleCategory;
    brand: string;
    model: string;
    year: number;
    kms: number;
    suggestedPrice: number;
  } | null>(null);

  const [compareState, setCompareState] = useState<{
    open: boolean;
    leftId?: string;
    rightId?: string;
  }>({ open: false });
  const [emiState, setEmiState] = useState<{ open: boolean; price?: number }>({
    open: false,
  });
  const [rsaOpen, setRsaOpen] = useState(false);
  const [offersOpen, setOffersOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [garageOpen, setGarageOpen] = useState(false);
  const [rewardsDrawerOpen, setRewardsDrawerOpen] = useState(false);
  const [partnerOpen, setPartnerOpen] = useState(false);
  const [feedbackMode, setFeedbackMode] = useState<
    "share" | "feedback" | "rate" | null
  >(null);

  // External New-Vehicle Filters from Home Discovery
  const [newBrandFilter, setNewBrandFilter] = useState<string | null>(null);
  const [newMaxLakhs, setNewMaxLakhs] = useState<number | null>(null);

  // Detail & Transaction Modals
  const [selectedUsedVehicle, setSelectedUsedVehicle] = useState<UsedVehicle | null>(null);
  const [selectedNewVehicle, setSelectedNewVehicle] = useState<NewVehicle | null>(null);
  const [offerVehicle, setOfferVehicle] = useState<UsedVehicle | null>(null);
  const [sellerVehicle, setSellerVehicle] = useState<UsedVehicle | null>(null);

  // Persistent User State
  const [listings, setListings] = useState<UsedVehicle[]>(() => {
    try {
      const saved = localStorage.getItem("adro_custom_listings");
      if (saved) {
        const parsed = JSON.parse(saved) as UsedVehicle[];
        return [...parsed, ...INITIAL_USED_VEHICLES];
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_USED_VEHICLES;
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("adro_wishlist");
      return saved ? JSON.parse(saved) : ["used-car-owner-1"];
    } catch {
      return ["used-car-owner-1"];
    }
  });

  const [offers, setOffers] = useState<OfferRecord[]>([]);
  const [userLoggedIn, setUserLoggedIn] = useState(false);
  const [userName, setUserName] = useState("Prashanth Reddy");

  // My Garage 5-Tab Wallet State (Pre-populated with TS13EH4248 & TS15EX4499)
  const [garageVehicles, setGarageVehicles] = useState<GarageVehicle[]>(() => {
    try {
      const saved = localStorage.getItem("adro_garage_vehicles_v2");
      if (saved) {
        const parsed = JSON.parse(saved) as GarageVehicle[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return [
      createGarageVehicleFromReg("TS13EH4248"),
      createGarageVehicleFromReg("TS15EX4499"),
    ];
  });
  const [activeGarageVehicleId, setActiveGarageVehicleId] = useState<string | null>(
    garageVehicles[0]?.id || null
  );

  // Recent RC Searches for "Add from recent searches"
  const [recentRcSearches, setRecentRcSearches] = useState<
    { regNo: string; title: string; category: VehicleCategory }[]
  >([
    { regNo: "TS07JC3304", title: "Mahindra XUV500", category: "car" },
    { regNo: "UP14BU5989", title: "Mahindra XUV500", category: "car" },
    { regNo: "TS13EH4248", title: "Honda Activa 3G", category: "bike" },
  ]);

  // Shared E-Challan Records (synced across My Garage Alerts & Pay E-Challan Desk)
  const [challans, setChallans] = useState<ChallanRecord[]>(INITIAL_CHALLANS);

  // Admin Pinned News & Highlighted Vehicles + Live RSS Auto-Sync Feed
  const [newsArticles, setNewsArticles] = useState<NewsArticle[]>(() => {
    try {
      const saved = localStorage.getItem("adro_news_feed_v1");
      if (saved) {
        const parsed = JSON.parse(saved) as NewsArticle[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return NEWS_ARTICLES;
  });
  const [rssSynced, setRssSynced] = useState(false);

  // ADRO Coins & Rewards Wallet State (Closed-Loop Compliant)
  const [coinBalance, setCoinBalance] = useState<number>(() => {
    try {
      const saved = localStorage.getItem("adro_coin_balance_v1");
      if (saved !== null) {
        const parsed = Number(saved);
        if (!Number.isNaN(parsed) && parsed >= 0) return parsed;
      }
    } catch {
      // ignore
    }
    return 250;
  });

  const [coinTransactions, setCoinTransactions] = useState<CoinTransaction[]>(() => {
    try {
      const saved = localStorage.getItem("adro_coin_tx_v1");
      if (saved) {
        const parsed = JSON.parse(saved) as CoinTransaction[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_COIN_TRANSACTIONS;
  });

  const [rewardCoupons, setRewardCoupons] = useState<RewardCoupon[]>(() => {
    try {
      const saved = localStorage.getItem("adro_reward_coupons_v1");
      if (saved) {
        const parsed = JSON.parse(saved) as RewardCoupon[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_REWARD_COUPONS;
  });

  const [rewardRules, setRewardRules] = useState<RewardRulesConfig>(() => {
    try {
      const saved = localStorage.getItem("adro_reward_rules_v1");
      if (saved) {
        return { ...DEFAULT_REWARD_RULES, ...JSON.parse(saved) };
      }
    } catch {
      // ignore
    }
    return DEFAULT_REWARD_RULES;
  });

  // AMV Pricing Calculator Recent Searches & Prefill
  const [amvRecentSearches, setAmvRecentSearches] = useState<AmvRecentSearch[]>(() => {
    try {
      const saved = localStorage.getItem("adro_amv_recent_v1");
      if (saved) {
        const parsed = JSON.parse(saved) as AmvRecentSearch[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_AMV_RECENT_SEARCHES;
  });
  const [amvPrefill, setAmvPrefill] = useState<{
    category: VehicleCategory;
    brand: string;
    model: string;
    year: number;
    kms: number;
    trim?: string;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem("adro_wishlist", JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      localStorage.setItem("adro_garage_vehicles_v2", JSON.stringify(garageVehicles));
    } catch {
      // ignore
    }
  }, [garageVehicles]);

  useEffect(() => {
    try {
      localStorage.setItem("adro_news_feed_v1", JSON.stringify(newsArticles));
    } catch {
      // ignore
    }
  }, [newsArticles]);

  useEffect(() => {
    try {
      localStorage.setItem("adro_coin_balance_v1", String(coinBalance));
      localStorage.setItem("adro_coin_tx_v1", JSON.stringify(coinTransactions));
      localStorage.setItem("adro_reward_coupons_v1", JSON.stringify(rewardCoupons));
      localStorage.setItem("adro_reward_rules_v1", JSON.stringify(rewardRules));
    } catch {
      // ignore
    }
  }, [coinBalance, coinTransactions, rewardCoupons, rewardRules]);

  useEffect(() => {
    try {
      localStorage.setItem("adro_amv_recent_v1", JSON.stringify(amvRecentSearches));
    } catch {
      // ignore
    }
  }, [amvRecentSearches]);

  const hasAnyModalOpen =
    drawerOpen ||
    cityModalOpen ||
    activeService !== null ||
    sellModalOpen ||
    compareState.open ||
    emiState.open ||
    rsaOpen ||
    offersOpen ||
    wishlistOpen ||
    garageOpen ||
    rewardsDrawerOpen ||
    partnerOpen ||
    feedbackMode !== null ||
    selectedUsedVehicle !== null ||
    selectedNewVehicle !== null ||
    offerVehicle !== null ||
    sellerVehicle !== null;

  useBodyScrollLock(hasAnyModalOpen);

  useEffect(() => {
    if (!hasAnyModalOpen) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [activeTab]);

  const toggleWishlist = (id: string) => {
    setWishlistIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleNavigateTab = (tab: AppTab, category?: VehicleCategory) => {
    setActiveTab(tab);
    if (category) {
      setVehicleCategory(category);
    }
  };

  const handleOpenService = (
    service: UtilityServiceId,
    regNo?: string,
    insCat?: VehicleCategory
  ) => {
    if (service === "amv") {
      setActiveService(null);
      setActiveTab("amv");
      return;
    }
    if (insCat) {
      setVehicleCategory(insCat);
    }
    setServiceInitialReg(regNo);
    setServiceInsCategory(insCat);
    setActiveService(service);
  };

  const handleSaveAmvRecentSearch = (entry: AmvRecentSearch) => {
    setAmvRecentSearches((prev) => {
      const filtered = prev.filter(
        (x) =>
          !(
            x.category === entry.category &&
            x.make.toLowerCase() === entry.make.toLowerCase() &&
            x.model.toLowerCase() === entry.model.toLowerCase() &&
            x.year === entry.year &&
            x.kms === entry.kms &&
            x.tab === entry.tab
          )
      );
      return [entry, ...filtered].slice(0, 12);
    });
  };

  const handleSearchSubmit = (q: string) => {
    const clean = q.trim().toLowerCase();
    if (!clean) return;
    if (clean.includes("amv") || clean.includes("valuation") || clean.includes("obv")) {
      setActiveTab("amv");
      return;
    }
    if (clean.includes("fastag")) {
      handleOpenService("fastag");
      return;
    }
    if (clean.includes("challan") || clean.includes("fine")) {
      handleOpenService("challan");
      return;
    }
    if (clean.includes("rc") || clean.includes("vahan") || /^[a-z]{2}\d{2}/.test(clean)) {
      handleOpenService("rc_check", q.trim().toUpperCase());
      return;
    }
    if (clean.includes("insur")) {
      handleOpenService("insurance", undefined, vehicleCategory);
      return;
    }
    if (clean.includes("fuel") || clean.includes("petrol") || clean.includes("ev")) {
      handleOpenService("fuel_ev");
      return;
    }
    if (clean.includes("spare") || clean.includes("part")) {
      if (
        clean.includes("bike") ||
        clean.includes("superbike") ||
        clean.includes("ninja") ||
        clean.includes("ktm") ||
        clean.includes("enfield")
      ) {
        setVehicleCategory("bike");
      } else if (clean.includes("car")) {
        setVehicleCategory("car");
      }
      setActiveTab("utilities");
      return;
    }
    if (
      clean.includes("bike") ||
      clean.includes("superbike") ||
      clean.includes("enfield") ||
      clean.includes("pulsar") ||
      clean.includes("ktm") ||
      clean.includes("ather") ||
      clean.includes("ola") ||
      clean.includes("scooter") ||
      clean.includes("kawasaki") ||
      clean.includes("ninja")
    ) {
      setVehicleCategory("bike");
      setActiveTab("used");
      return;
    }
    if (
      clean.includes("car") ||
      clean.includes("suv") ||
      clean.includes("sedan") ||
      clean.includes("hatchback") ||
      clean.includes("nexon") ||
      clean.includes("creta") ||
      clean.includes("baleno")
    ) {
      setVehicleCategory("car");
    }
    setActiveTab("used");
  };

  const handleVoiceSearch = () => {
    interface SpeechRecognitionWindow extends Window {
      SpeechRecognition?: new () => {
        lang: string;
        start: () => void;
        onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        start: () => void;
        onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
      };
    }
    const w = window as SpeechRecognitionWindow;
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (!SpeechRec) {
      setIsListening(true);
      setTimeout(() => {
        setIsListening(false);
        const sample = "Tata Nexon";
        setSearchQuery(sample);
        handleSearchSubmit(sample);
      }, 900);
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = "en-IN";
      setIsListening(true);
      rec.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript || "";
        if (transcript) {
          setSearchQuery(transcript);
          handleSearchSubmit(transcript);
        }
      };
      rec.onerror = () => setIsListening(false);
      rec.onend = () => setIsListening(false);
      rec.start();
    } catch {
      setIsListening(false);
    }
  };

  const handlePublishListing = (newListing: UsedVehicle) => {
    setListings((prev) => {
      const updated = [newListing, ...prev];
      try {
        const customOnly = updated.filter((item) => item.id.startsWith("user-ad-"));
        localStorage.setItem("adro_custom_listings", JSON.stringify(customOnly));
      } catch {
        // ignore
      }
      return updated;
    });
    setVehicleCategory(newListing.category);
    setActiveTab("used");
  };

  const handleAddNewsArticle = (article: NewsArticle) => {
    setNewsArticles((prev) => [article, ...prev]);
  };

  const handleUpdateNewsArticle = (article: NewsArticle) => {
    setNewsArticles((prev) => prev.map((a) => (a.id === article.id ? article : a)));
  };

  const handleTogglePinNews = (id: string) => {
    setNewsArticles((prev) =>
      prev.map((a) => (a.id === id ? { ...a, is_pinned: !a.is_pinned } : a))
    );
  };

  const handleDeleteNewsArticle = (id: string) => {
    setNewsArticles((prev) => prev.filter((a) => a.id !== id));
  };

  const handleSyncRss = () => {
    setNewsArticles((prev) => {
      const existingIds = new Set(prev.map((a) => a.id));
      const incoming = LIVE_RSS_DISPATCHES.filter((item) => !existingIds.has(item.id));
      return incoming.length > 0 ? [...prev, ...incoming] : prev;
    });
    setRssSynced(true);
  };

  const handleOpenFeaturedVehicleId = (vehicleId: string) => {
    const usedMatch = listings.find((l) => l.id === vehicleId);
    if (usedMatch) {
      setSelectedUsedVehicle(usedMatch);
      return;
    }
    const newMatch = NEW_VEHICLES.find((n) => n.id === vehicleId);
    if (newMatch) {
      setSelectedNewVehicle(newMatch);
    }
  };

  const handleToggleAssured = (id: string) => {
    setListings((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const becomingAssured = item.sellerType !== "ADRO Assured";
        return {
          ...item,
          sellerType: becomingAssured ? "ADRO Assured" : "Verified Dealer",
          dealerName: becomingAssured ? "Adarsh Motors" : item.dealerName,
          isFeatured: true,
        };
      })
    );
  };

  // Garage Wallet Handlers
  const handleAddVehicleToGarage = (rawReg: string) => {
    const clean = normalizeRegNo(rawReg);
    if (!clean) return;
    const existing = garageVehicles.find((g) => normalizeRegNo(g.regNo) === clean);
    if (existing) {
      setActiveGarageVehicleId(existing.id);
      return;
    }
    const created = createGarageVehicleFromReg(clean);
    setGarageVehicles((prev) => [created, ...prev]);
    setActiveGarageVehicleId(created.id);
  };

  const handleRemoveGarageVehicle = (id: string) => {
    setGarageVehicles((prev) => {
      const next = prev.filter((v) => v.id !== id);
      if (activeGarageVehicleId === id) {
        setActiveGarageVehicleId(next[0]?.id || null);
      }
      return next;
    });
  };

  const handleVerifyGarageOwnership = (id: string) => {
    setGarageVehicles((prev) =>
      prev.map((v) => (v.id === id ? { ...v, ownershipVerified: true } : v))
    );
  };

  const handleUpdateGaragePolicy = (
    id: string,
    patch: {
      insuranceIssuer: string;
      insuranceType: string;
      insuranceExpiry: string;
      policyNumber: string;
    }
  ) => {
    setGarageVehicles((prev) =>
      prev.map((v) =>
        v.id === id
          ? {
              ...v,
              rcReport: {
                ...v.rcReport,
                ...patch,
                insuranceStatus: "Active",
              },
            }
          : v
      )
    );
  };

  const handleUpdateGaragePucc = (
    id: string,
    patch: { puccNumber: string; puccValidTill: string }
  ) => {
    setGarageVehicles((prev) =>
      prev.map((v) =>
        v.id === id
          ? {
              ...v,
              rcReport: {
                ...v.rcReport,
                puccNumber: patch.puccNumber,
                puccValidTill: patch.puccValidTill,
                puccStatus: "Active",
              },
            }
          : v
      )
    );
  };

  const handleAddGarageDocument = (vehicleId: string, doc: GarageDocument) => {
    setGarageVehicles((prev) =>
      prev.map((v) =>
        v.id === vehicleId
          ? {
              ...v,
              documents: [doc, ...v.documents.filter((d) => d.type !== doc.type)],
              rcReport:
                doc.type === "puc"
                  ? {
                      ...v.rcReport,
                      puccStatus: "Active",
                      puccNumber:
                        v.rcReport.puccNumber === "-"
                          ? "PUCC-UPLOADED"
                          : v.rcReport.puccNumber,
                      puccValidTill:
                        v.rcReport.puccValidTill === "-- -- ----"
                          ? "18 Dec 2027"
                          : v.rcReport.puccValidTill,
                    }
                  : v.rcReport,
            }
          : v
      )
    );
  };

  const handleRemoveGarageDocument = (vehicleId: string, docId: string) => {
    setGarageVehicles((prev) =>
      prev.map((v) =>
        v.id === vehicleId
          ? { ...v, documents: v.documents.filter((d) => d.id !== docId) }
          : v
      )
    );
  };

  const handlePayChallans = (challanIds: string[]) => {
    const paidDate = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    const ref = `BBPS-${Math.floor(10000000 + Math.random() * 90000000)}`;
    setChallans((prev) =>
      prev.map((c) =>
        challanIds.includes(c.id)
          ? { ...c, status: "paid", paidAt: paidDate, bbpsRef: ref }
          : c
      )
    );
  };

  const handleRecordRcSearch = (report: RcReport) => {
    setRecentRcSearches((prev) => {
      const filtered = prev.filter((item) => item.regNo !== report.regNo);
      return [
        {
          regNo: report.regNo,
          title: `${report.brand} ${report.model}`,
          category: report.category,
        },
        ...filtered,
      ].slice(0, 6);
    });
  };

  const handleEarnCoins = (amount: number, title: string, subtitle: string) => {
    if (amount <= 0) return;
    const dateLabel = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    setCoinBalance((prev) => prev + amount);
    setCoinTransactions((prev) => [
      {
        id: `ctx-earn-${Date.now()}`,
        type: "earn",
        amount,
        title,
        subtitle,
        date: dateLabel,
      },
      ...prev,
    ]);
  };

  const handleRedeemCoins = (amount: number, title: string, subtitle: string): boolean => {
    if (amount <= 0 || coinBalance < amount) return false;
    const dateLabel = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    setCoinBalance((prev) => Math.max(0, prev - amount));
    setCoinTransactions((prev) => [
      {
        id: `ctx-redeem-${Date.now()}`,
        type: "redeem",
        amount,
        title,
        subtitle,
        date: dateLabel,
      },
      ...prev,
    ]);
    return true;
  };

  const handleClaimInsuranceVoucher = (
    coinCost: number,
    regNo: string,
    policyRef: string
  ) => {
    const ok = handleRedeemCoins(
      coinCost,
      `Post-Policy Service Voucher · ${regNo}`,
      `₹${rewardRules.insuranceVoucherValueInr} promotional gift issued after full premium payment (${policyRef})`
    );
    if (ok) {
      setRewardCoupons((prev) =>
        prev.map((c) =>
          c.scope === "insurance_voucher" ? { ...c, claimed: true } : c
        )
      );
    }
  };

  const handleToggleCouponActive = (id: string) => {
    setRewardCoupons((prev) =>
      prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c))
    );
  };

  const wishlistItems = listings.filter((l) => wishlistIds.includes(l.id));
  const similarUsed = selectedUsedVehicle
    ? listings.filter(
        (l) =>
          l.id !== selectedUsedVehicle.id &&
          l.category === selectedUsedVehicle.category
      )
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#111827]">
      <Header
        activeTab={activeTab}
        onSelectTab={(tab) => handleNavigateTab(tab)}
        onOpenDrawer={() => setDrawerOpen(true)}
        selectedCity={selectedCity}
        onOpenCityModal={() => setCityModalOpen(true)}
        wishlistCount={wishlistIds.length}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenGarage={() => setGarageOpen(true)}
        coinBalance={coinBalance}
        onOpenRewards={() => setRewardsDrawerOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        onVoiceSearch={handleVoiceSearch}
        isListening={isListening}
        language={language}
        vehicleCategory={vehicleCategory}
        onChangeVehicleCategory={setVehicleCategory}
      />

      <main className="flex-1">
        {activeTab === "home" && (
          <HomeView
            language={language}
            selectedCity={selectedCity}
            vehicleCategory={vehicleCategory}
            newsArticles={newsArticles}
            onOpenFeaturedVehicleId={handleOpenFeaturedVehicleId}
            onSelectService={(svc) => handleOpenService(svc)}
            onNavigateTab={handleNavigateTab}
            onOpenNewVehicle={(v) => setSelectedNewVehicle(v)}
            onOpenOffers={() => setOffersOpen(true)}
            onOpenCompare={(leftId, rightId) =>
              setCompareState({ open: true, leftId, rightId })
            }
            onOpenBrandFilter={(brand, cat) => {
              setNewBrandFilter(brand);
              setNewMaxLakhs(null);
              handleNavigateTab("new", cat);
            }}
            onOpenBudgetFilter={(maxLakhs, cat) => {
              setNewMaxLakhs(maxLakhs);
              setNewBrandFilter(null);
              handleNavigateTab("new", cat);
            }}
            onOpenSellModal={() => {
              setSellPrefill(null);
              setSellModalOpen(true);
            }}
          />
        )}

        {activeTab === "new" && (
          <NewVehiclesView
            category={vehicleCategory}
            selectedCity={selectedCity}
            searchQuery={searchQuery}
            initialBrandFilter={newBrandFilter}
            initialMaxLakhs={newMaxLakhs}
            onClearExternalFilters={() => {
              setNewBrandFilter(null);
              setNewMaxLakhs(null);
            }}
            onOpenVehicle={(v) => setSelectedNewVehicle(v)}
            onOpenCompare={(leftId, rightId) =>
              setCompareState({ open: true, leftId, rightId })
            }
          />
        )}

        {activeTab === "used" && (
          <UsedMarketplaceView
            category={vehicleCategory}
            listings={listings}
            selectedCity={selectedCity}
            searchQuery={searchQuery}
            wishlistIds={wishlistIds}
            onToggleWishlist={toggleWishlist}
            onSelectVehicle={(v) => setSelectedUsedVehicle(v)}
            onMakeOffer={(v) => setOfferVehicle(v)}
            onViewSeller={(v) => setSellerVehicle(v)}
            onOpenSellModal={() => {
              setSellPrefill(null);
              setSellModalOpen(true);
            }}
            language={language}
          />
        )}

        {activeTab === "amv" && (
          <AmvCalculatorView
            vehicleCategory={vehicleCategory}
            selectedCity={selectedCity}
            recentSearches={amvRecentSearches}
            prefillRequest={amvPrefill}
            onClearPrefill={() => setAmvPrefill(null)}
            onSaveRecentSearch={handleSaveAmvRecentSearch}
            onSellWithAmv={(prefill) => {
              setSellPrefill(prefill);
              setSellModalOpen(true);
            }}
            onNavigateToService={(svc) => handleOpenService(svc)}
          />
        )}

        {activeTab === "utilities" && (
          <UtilitiesNewsView
            language={language}
            vehicleCategory={vehicleCategory}
            newsArticles={newsArticles}
            onSyncRss={handleSyncRss}
            rssSynced={rssSynced}
            onOpenFeaturedVehicleId={handleOpenFeaturedVehicleId}
            onSelectService={(svc) => handleOpenService(svc)}
            onOpenEmi={() => setEmiState({ open: true })}
            onOpenRsa={() => setRsaOpen(true)}
            searchQuery={searchQuery}
            coinBalance={coinBalance}
            rewardRules={rewardRules}
            coupons={rewardCoupons}
            onRedeemCoins={handleRedeemCoins}
            onOpenRewards={() => setRewardsDrawerOpen(true)}
          />
        )}
      </main>

      {/* Clean Desktop Footer */}
      <footer className="hidden lg:block bg-white border-t border-slate-200 mt-8">
        <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between text-xs text-slate-500">
          <p>© 2026 ADRO Mobility Pvt. Ltd. · India&apos;s Complete Automobile Super-App</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setSellModalOpen(true)}
              className="hover:text-slate-900"
            >
              Sell Vehicle Free
            </button>
            <button
              type="button"
              onClick={() => setPartnerOpen(true)}
              className="hover:text-slate-900"
            >
              ADRO Partner Portal
            </button>
            <button
              type="button"
              onClick={() => setRsaOpen(true)}
              className="hover:text-slate-900"
            >
              24x7 RSA
            </button>
          </div>
        </div>
      </footer>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={(tab) => handleNavigateTab(tab)}
        language={language}
      />

      {/* Slide-out Drawer */}
      <SlideDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        language={language}
        onLanguageChange={setLanguage}
        userLoggedIn={userLoggedIn}
        userInitial={userName[0]?.toUpperCase() || "P"}
        onOpenGarage={() => setGarageOpen(true)}
        onNavigateTab={handleNavigateTab}
        onOpenSellModal={() => {
          setSellPrefill(null);
          setSellModalOpen(true);
        }}
        onOpenCompare={() => setCompareState({ open: true })}
        onOpenEmi={() => setEmiState({ open: true })}
        onOpenRsa={() => setRsaOpen(true)}
        onOpenPartnerLogin={() => setPartnerOpen(true)}
        onOpenFeedback={(mode) => setFeedbackMode(mode)}
      />

      {/* Modals */}
      <CityModal
        open={cityModalOpen}
        onClose={() => setCityModalOpen(false)}
        selectedCity={selectedCity}
        onSelectCity={setSelectedCity}
      />

      <UtilityServiceModal
        activeService={activeService}
        onSelectService={(svc) => setActiveService(svc)}
        onClose={() => setActiveService(null)}
        selectedCity={selectedCity}
        vehicleCategory={vehicleCategory}
        initialRegNo={serviceInitialReg}
        initialInsCategory={serviceInsCategory}
        challans={challans}
        onPayChallans={handlePayChallans}
        onSaveRcToGarage={(regNo) => {
          handleAddVehicleToGarage(regNo);
        }}
        onRecordRcSearch={handleRecordRcSearch}
        garageRegNos={garageVehicles.map((g) => g.regNo)}
        onListWithValuation={(prefill) => {
          setSellPrefill(prefill);
          setSellModalOpen(true);
        }}
        rewardRules={rewardRules}
        coinBalance={coinBalance}
        coupons={rewardCoupons}
        onEarnCoins={handleEarnCoins}
        onRedeemCoins={handleRedeemCoins}
        onClaimInsuranceVoucher={handleClaimInsuranceVoucher}
        onOpenRewards={() => setRewardsDrawerOpen(true)}
        onSwitchVehicleCategory={setVehicleCategory}
        onOpenAmvWithPrefill={(prefill) => {
          setVehicleCategory(prefill.category);
          setAmvPrefill(prefill);
          setActiveTab("amv");
        }}
      />

      <RewardsDrawerModal
        open={rewardsDrawerOpen}
        onClose={() => setRewardsDrawerOpen(false)}
        coinBalance={coinBalance}
        transactions={coinTransactions}
        coupons={rewardCoupons}
        rules={rewardRules}
        onOpenService={(svc) => handleOpenService(svc)}
        onOpenSpareParts={() => setActiveTab("utilities")}
        onOpenSellFeatured={() => {
          setSellPrefill(null);
          setSellModalOpen(true);
        }}
      />

      <MyGarageModal
        open={garageOpen}
        onClose={() => setGarageOpen(false)}
        garageVehicles={garageVehicles}
        activeVehicleId={activeGarageVehicleId}
        onSelectVehicleId={setActiveGarageVehicleId}
        onAddVehicleByReg={handleAddVehicleToGarage}
        onRemoveVehicle={handleRemoveGarageVehicle}
        onVerifyOwnership={handleVerifyGarageOwnership}
        onUpdatePolicy={handleUpdateGaragePolicy}
        onUpdatePucc={handleUpdateGaragePucc}
        onAddDocument={handleAddGarageDocument}
        onRemoveDocument={handleRemoveGarageDocument}
        recentSearches={recentRcSearches}
        challans={challans}
        onOpenChallanForReg={(regNo) => handleOpenService("challan", regNo)}
        onOpenInsuranceHub={(cat, regNo) => handleOpenService("insurance", regNo, cat)}
        userLoggedIn={userLoggedIn}
        userName={userName}
        onLogin={(name) => {
          setUserName(name);
          setUserLoggedIn(true);
        }}
        onLogout={() => setUserLoggedIn(false)}
      />

      <UsedVehicleDetailModal
        vehicle={selectedUsedVehicle}
        onClose={() => setSelectedUsedVehicle(null)}
        wishlistIds={wishlistIds}
        onToggleWishlist={toggleWishlist}
        onMakeOffer={(v) => setOfferVehicle(v)}
        onViewSeller={(v) => setSellerVehicle(v)}
        similarVehicles={similarUsed}
        onSelectSimilar={(v) => setSelectedUsedVehicle(v)}
      />

      <NewVehicleDetailModal
        vehicle={selectedNewVehicle}
        onClose={() => setSelectedNewVehicle(null)}
        selectedCity={selectedCity}
        onOpenEmi={(price) => setEmiState({ open: true, price })}
        onOpenCompare={(leftId) => setCompareState({ open: true, leftId })}
      />

      <SellVehicleModal
        open={sellModalOpen}
        onClose={() => setSellModalOpen(false)}
        defaultCity={selectedCity}
        defaultCategory={vehicleCategory}
        prefill={sellPrefill}
        onPublishListing={handlePublishListing}
        coinBalance={coinBalance}
        rewardRules={rewardRules}
        coupons={rewardCoupons}
        onRedeemCoins={handleRedeemCoins}
      />

      <MakeOfferModal
        vehicle={offerVehicle}
        onClose={() => setOfferVehicle(null)}
        onSubmitOffer={(off) => setOffers((prev) => [off, ...prev])}
      />

      <SellerDetailsModal
        vehicle={sellerVehicle}
        onClose={() => setSellerVehicle(null)}
      />

      <CompareModal
        open={compareState.open}
        onClose={() => setCompareState({ open: false })}
        defaultCategory={vehicleCategory}
        initialLeftId={compareState.leftId}
        initialRightId={compareState.rightId}
      />

      <EmiCalculatorModal
        open={emiState.open}
        onClose={() => setEmiState({ open: false })}
        vehicleCategory={vehicleCategory}
        initialPrice={emiState.price}
      />

      <RsaModal
        open={rsaOpen}
        onClose={() => setRsaOpen(false)}
        selectedCity={selectedCity}
      />

      <WishlistModal
        open={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        wishlistItems={wishlistItems}
        onToggleWishlist={toggleWishlist}
        onSelectVehicle={(v) => setSelectedUsedVehicle(v)}
      />

      <PartnerAdminModal
        open={partnerOpen}
        onClose={() => setPartnerOpen(false)}
        vehicleCategory={vehicleCategory}
        listings={listings}
        onToggleAssured={handleToggleAssured}
        onOpenSellModal={() => {
          setSellPrefill(null);
          setSellModalOpen(true);
        }}
        newsArticles={newsArticles}
        onAddNewsArticle={handleAddNewsArticle}
        onUpdateNewsArticle={handleUpdateNewsArticle}
        onTogglePinNews={handleTogglePinNews}
        onDeleteNewsArticle={handleDeleteNewsArticle}
        rewardRules={rewardRules}
        onUpdateRewardRules={setRewardRules}
        coupons={rewardCoupons}
        onToggleCouponActive={handleToggleCouponActive}
      />

      <OffersModal
        open={offersOpen}
        onClose={() => setOffersOpen(false)}
        selectedCity={selectedCity}
        vehicleCategory={vehicleCategory}
      />

      <FeedbackModal
        mode={feedbackMode}
        onClose={() => setFeedbackMode(null)}
      />
    </div>
  );
}
