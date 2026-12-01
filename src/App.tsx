import React, { useEffect, useState } from "react";
import {
  AppTab,
  GarageVehicle,
  LanguageCode,
  NewVehicle,
  OfferRecord,
  UsedVehicle,
  UtilityServiceId,
  VehicleCategory,
} from "./types/adro";
import { INITIAL_USED_VEHICLES } from "./data/mockCatalog";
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
import {
  CompareModal,
  EmiCalculatorModal,
  FeedbackModal,
  GarageAuthModal,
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
  const [myPostedAds, setMyPostedAds] = useState<UsedVehicle[]>([]);
  const [userLoggedIn, setUserLoggedIn] = useState(false);
  const [userName, setUserName] = useState("Prashanth Reddy");
  const [garageVehicles, setGarageVehicles] = useState<GarageVehicle[]>([
    {
      id: "gv-default-1",
      category: "car",
      regNo: "TS15EX4499",
      model: "Tata Nexon XZ+",
      year: 2022,
      fuel: "Petrol",
      insuranceDue: "Dec 2026",
      pucDue: "Jun 2027",
    },
  ]);

  useEffect(() => {
    try {
      localStorage.setItem("adro_wishlist", JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds]);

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

  const handleSearchSubmit = (q: string) => {
    const clean = q.trim().toLowerCase();
    if (!clean) return;
    if (clean.includes("fastag")) {
      setActiveService("fastag");
      return;
    }
    if (clean.includes("challan") || clean.includes("fine")) {
      setActiveService("challan");
      return;
    }
    if (clean.includes("rc") || clean.includes("vahan") || /^[a-z]{2}\d{2}/.test(clean)) {
      setActiveService("rc_check");
      return;
    }
    if (clean.includes("insur")) {
      setActiveService("insurance");
      return;
    }
    if (clean.includes("fuel") || clean.includes("petrol") || clean.includes("ev")) {
      setActiveService("fuel_ev");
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
    setMyPostedAds((prev) => [newListing, ...prev]);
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
            onSelectService={(svc) => setActiveService(svc)}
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
            onSelectService={(svc) => setActiveService(svc)}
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
        onClose={() => setActiveService(null)}
        selectedCity={selectedCity}
        onListWithValuation={(prefill) => {
          setSellPrefill(prefill);
          setSellModalOpen(true);
        }}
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

      <GarageAuthModal
        open={garageOpen}
        onClose={() => setGarageOpen(false)}
        userLoggedIn={userLoggedIn}
        userName={userName}
        onLogin={(name) => {
          setUserName(name);
          setUserLoggedIn(true);
        }}
        onLogout={() => setUserLoggedIn(false)}
        garageVehicles={garageVehicles}
        onAddGarageVehicle={(gv) => setGarageVehicles((prev) => [gv, ...prev])}
        offers={offers}
        myPostedAds={myPostedAds}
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
