import React, { useEffect, useState } from "react";
import {
  AppTab,
  ChallanRecord,
  GarageDocument,
  GarageVehicle,
  LanguageCode,
  NewVehicle,
  OfferRecord,
  RcReport,
  UsedVehicle,
  UtilityServiceId,
  VehicleCategory,
} from "./types/adro";
import { INITIAL_USED_VEHICLES } from "./data/mockCatalog";
import {
  INITIAL_CHALLANS,
  createGarageVehicleFromReg,
  normalizeRegNo,
} from "./data/vahanMock";
import { Header } from "./components/Header";
import { SlideDrawer } from "./components/SlideDrawer";
import { BottomNav } from "./components/BottomNav";
import { CityModal } from "./components/CityModal";
import { UtilityServiceModal } from "./components/DailyServicesGrid";
import { HomeView } from "./components/HomeView";
import { NewVehiclesView } from "./components/NewVehiclesView";
import { UsedMarketplaceView } from "./components/UsedMarketplaceView";
import { UtilitiesNewsView } from "./components/UtilitiesNewsView";
import {
  NewVehicleDetailModal,
  UsedVehicleDetailModal,
} from "./components/VehicleDetailModal";
import { SellVehicleModal } from "./components/SellVehicleModal";
import { MyGarageModal } from "./components/MyGarageModal";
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
  const [homeCategory, setHomeCategory] = useState<VehicleCategory>("car");
  const [newCategory, setNewCategory] = useState<VehicleCategory>("car");
  const [usedCategory, setUsedCategory] = useState<VehicleCategory>("car");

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

  const toggleWishlist = (id: string) => {
    setWishlistIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleNavigateTab = (tab: AppTab, category?: VehicleCategory) => {
    setActiveTab(tab);
    if (category) {
      if (tab === "new") setNewCategory(category);
      if (tab === "used") setUsedCategory(category);
      if (tab === "home") setHomeCategory(category);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleOpenService = (
    service: UtilityServiceId,
    regNo?: string,
    insCat?: VehicleCategory
  ) => {
    setServiceInitialReg(regNo);
    setServiceInsCategory(insCat);
    setActiveService(service);
  };

  const handleSearchSubmit = (q: string) => {
    const clean = q.trim().toLowerCase();
    if (!clean) return;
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
      handleOpenService("insurance");
      return;
    }
    if (clean.includes("fuel") || clean.includes("petrol") || clean.includes("ev")) {
      handleOpenService("fuel_ev");
      return;
    }
    if (
      clean.includes("bike") ||
      clean.includes("enfield") ||
      clean.includes("pulsar") ||
      clean.includes("ktm") ||
      clean.includes("ather") ||
      clean.includes("ola") ||
      clean.includes("scooter")
    ) {
      setUsedCategory("bike");
      setActiveTab("used");
      return;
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
    setUsedCategory(newListing.category);
    setActiveTab("used");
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
        userLoggedIn={userLoggedIn}
        userInitial={userName[0]?.toUpperCase() || "P"}
        onOpenGarage={() => setGarageOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        onVoiceSearch={handleVoiceSearch}
        isListening={isListening}
        language={language}
      />

      <main className="flex-1">
        {activeTab === "home" && (
          <HomeView
            language={language}
            selectedCity={selectedCity}
            homeCategory={homeCategory}
            onChangeHomeCategory={setHomeCategory}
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
            category={newCategory}
            onChangeCategory={setNewCategory}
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
            category={usedCategory}
            onChangeCategory={setUsedCategory}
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

        {activeTab === "utilities" && (
          <UtilitiesNewsView
            language={language}
            onSelectService={(svc) => handleOpenService(svc)}
            onOpenEmi={() => setEmiState({ open: true })}
            onOpenRsa={() => setRsaOpen(true)}
            searchQuery={searchQuery}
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
        prefill={sellPrefill}
        onPublishListing={handlePublishListing}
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
        initialLeftId={compareState.leftId}
        initialRightId={compareState.rightId}
      />

      <EmiCalculatorModal
        open={emiState.open}
        onClose={() => setEmiState({ open: false })}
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
        listings={listings}
        onToggleAssured={handleToggleAssured}
        onOpenSellModal={() => {
          setSellPrefill(null);
          setSellModalOpen(true);
        }}
      />

      <OffersModal
        open={offersOpen}
        onClose={() => setOffersOpen(false)}
        selectedCity={selectedCity}
      />

      <FeedbackModal
        mode={feedbackMode}
        onClose={() => setFeedbackMode(null)}
      />
    </div>
  );
}
