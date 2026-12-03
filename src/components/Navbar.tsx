import React, { useEffect, useState } from 'react';
import {
  BadgeIndianRupee,
  Calculator,
  ChevronDown,
  Heart,
  Home,
  MapPin,
  Menu,
  Phone,
  Scale,
  Search,
  ShoppingBag,
  ShoppingCart,
  Warehouse,
  Wrench,
  X,
} from 'lucide-react';
import type { AppView, Branch, SitePhones } from '../types';
import { getSectionPhone } from '../lib/helpers';
import { AdarshLogo } from './AdarshLogo';

const SportbikeIcon: React.FC<{ className?: string; strokeWidth?: number }> = ({
  className = 'w-[19px] h-[19px]',
  strokeWidth = 1.9,
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Rear & Front Sport Tires */}
    <circle cx="5.2" cy="15.8" r="3.1" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="18.8" cy="15.8" r="3.1" stroke="currentColor" strokeWidth={strokeWidth} />
    {/* Rear Swingarm & Inverted Front Fork */}
    <path
      d="M10.4 14.3L5.2 15.8M15.8 9.9L18.8 15.8"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    {/* Angled Windscreen & Clip-on Handlebar */}
    <path
      d="M13.5 8.8L15.6 6.4L17.4 7.3"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Superbike Aerodynamic Fairing, Sculpted Tank & Upswept Tail */}
    <path
      d="M2.6 9.5L7.6 10.6L10.1 9.3C11.6 8.4 13.8 8.3 15.6 9.3L20.3 11.1C20.9 11.4 20.7 12.2 19.9 12.5L16.3 14.0L9.8 14.7L7.5 12.3L4.1 11.3L2.6 9.5Z"
      fill="currentColor"
    />
  </svg>
);

interface NavbarProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  branches: Branch[];
  activeBranchIdx: number;
  onSelectBranch: (idx: number) => void;
  sitePhones: SitePhones;
  wishlistCount: number;
  compareCount: number;
  cartCount: number;
  onOpenWishlist: () => void;
  onOpenCompare: () => void;
  onOpenCart: () => void;
  onOpenSearch: () => void;
  onOpenGarage: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onChangeView,
  branches,
  activeBranchIdx,
  onSelectBranch,
  sitePhones,
  wishlistCount,
  compareCount,
  cartCount,
  onOpenWishlist,
  onOpenCompare,
  onOpenCart,
  onOpenSearch,
  onOpenGarage,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const scrollY = window.scrollY;
    const html = document.documentElement;
    const body = document.body;

    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPosition = body.style.position;
    const prevBodyTop = body.style.top;
    const prevBodyWidth = body.style.width;

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.width = '100%';

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.position = prevBodyPosition;
      body.style.top = prevBodyTop;
      body.style.width = prevBodyWidth;
      window.scrollTo(0, scrollY);
    };
  }, [drawerOpen]);

  const activeBranch = branches[activeBranchIdx] || branches[0];
  const phoneDisplay = getSectionPhone(sitePhones);
  const telHref = `tel:${phoneDisplay.replace(/[^\d+]/g, '')}`;

  const desktopLinks: { id: AppView; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'explore', label: 'Explore Bikes' },
    { id: 'sell', label: 'Sell Bike' },
    { id: 'loans', label: 'Bike Loans' },
    { id: 'service', label: 'Service' },
    { id: 'accessories', label: 'Gear' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 lg:gap-4">
          {/* Left Zone: Hamburger + Official Racing-Red Adarsh Motors Logo + Desktop City Pill */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 lg:gap-3 min-w-0 flex-1 lg:flex-initial lg:shrink-0">
            <button
              type="button"
              onClick={() => {
                setCityOpen(false);
                setDrawerOpen(true);
              }}
              aria-label="Open Navigation Menu"
              className="w-9 h-9 rounded-xl text-[#0F172A] hover:bg-slate-100 active:bg-slate-200 flex items-center justify-center cursor-pointer shrink-0 touch-manipulation select-none"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setCityOpen(false);
                onChangeView('home');
              }}
              aria-label="Adarsh Motors Home"
              className="flex items-center shrink-0 cursor-pointer py-1 touch-manipulation select-none"
            >
              <AdarshLogo variant="light" size="header" showIcon={false} referenceWordmark headerBadge />
            </button>

            <div className="hidden sm:block relative shrink-0 max-w-[215px] xl:max-w-[260px]">
              <button
                type="button"
                onClick={() => setCityOpen((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 h-9 rounded-full bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-[#0F172A] cursor-pointer max-w-full min-w-0 transition touch-manipulation select-none"
              >
                <MapPin className="w-3.5 h-3.5 text-[#991B1B] shrink-0" />
                <span className="truncate">
                  {activeBranch?.city || 'Hyderabad'} (Beside ESI Hospital)
                </span>
                <ChevronDown className="w-3 h-3 text-slate-500 shrink-0" />
              </button>

              {cityOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setCityOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute left-0 mt-2 w-80 bg-white border border-slate-200 rounded-2xl shadow-xl p-2.5 z-50 space-y-2">
                    <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Official Showroom Location
                    </div>
                    {branches.map((branch, idx) => (
                      <div
                        key={branch.id}
                        className={`rounded-xl p-2.5 text-xs transition border ${
                          idx === activeBranchIdx
                            ? 'bg-red-50/70 border-red-200 text-[#0F172A]'
                            : 'bg-slate-50 border-slate-200 text-[#0F172A]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onSelectBranch(idx);
                            setCityOpen(false);
                          }}
                          className="w-full text-left cursor-pointer space-y-1"
                        >
                          <div className="font-extrabold text-[#991B1B] leading-snug">
                            {branch.branch_name}
                          </div>
                          <div className="text-[11px] text-slate-700 leading-relaxed font-medium">
                            {branch.address}
                          </div>
                          {branch.timings && (
                            <div className="text-[10.5px] text-slate-500">{branch.timings}</div>
                          )}
                        </button>
                        {branch.maps_url && (
                          <a
                            href={branch.maps_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setCityOpen(false)}
                            className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-bold text-[#991B1B] hover:underline"
                          >
                            <MapPin className="w-3 h-3 shrink-0" />
                            <span>View on Google Maps &rarr;</span>
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Center Zone: Clean Desktop Navigation Links with guaranteed clearance */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex flex-1 min-w-0 items-center justify-center gap-2.5 xl:gap-4 mx-3 xl:mx-5 text-xs xl:text-[13px] font-semibold text-slate-600"
          >
            {desktopLinks.map((link) => {
              const isActive = activeView === link.id;
              const shortLabel =
                link.id === 'explore'
                  ? 'Buy Bikes'
                  : link.id === 'loans'
                    ? 'Loans'
                    : link.id === 'service'
                      ? 'Service'
                      : link.label;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onChangeView(link.id)}
                  aria-label={link.id === 'home' ? 'Home' : undefined}
                  title={link.id === 'home' ? 'Home' : undefined}
                  className={`relative py-5 whitespace-nowrap shrink-0 cursor-pointer transition-colors inline-flex items-center justify-center ${
                    isActive ? 'text-[#991B1B] font-bold' : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  {link.id === 'home' ? (
                    <Home className="w-[18px] h-[18px]" />
                  ) : (
                    <>
                      <span className="xl:hidden">{shortLabel}</span>
                      <span className="hidden xl:inline">{link.label}</span>
                    </>
                  )}
                  {isActive && (
                    <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#991B1B] rounded-t" />
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={onOpenCompare}
              className="relative py-5 whitespace-nowrap shrink-0 cursor-pointer transition-colors text-slate-600 hover:text-[#991B1B] inline-flex items-center gap-1"
            >
              <Scale className="w-3.5 h-3.5 text-[#991B1B]" />
              <span>Compare</span>
              {compareCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-red-50 text-[#991B1B] text-[10px] font-extrabold tabular-nums">
                  {compareCount}
                </span>
              )}
            </button>
          </nav>

          {/* Right Zone: Search Icon + Wishlist Heart + My Garage Account */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Open Search"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 text-[#0F172A] flex items-center justify-center cursor-pointer shrink-0 transition touch-manipulation select-none"
            >
              <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>

            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label="Shortlisted Bikes"
              className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#F8FAFC] hover:bg-red-50 border border-slate-200 text-[#0F172A] flex items-center justify-center cursor-pointer shrink-0 transition touch-manipulation select-none"
            >
              <Heart
                className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                  wishlistCount > 0 ? 'fill-[#991B1B] text-[#991B1B]' : 'text-[#0F172A]'
                }`}
              />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#991B1B] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label="Parts & Gear Shopping Cart"
              className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#F8FAFC] hover:bg-red-50 border border-slate-200 text-[#0F172A] flex items-center justify-center cursor-pointer shrink-0 transition touch-manipulation select-none"
            >
              <ShoppingCart
                className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                  cartCount > 0 ? 'text-[#991B1B]' : 'text-[#0F172A]'
                }`}
              />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#991B1B] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Sleek Mobile Official Store Location Strip */}
        <div className="sm:hidden border-t border-slate-100 bg-[#FFFBFB] px-3 py-1 flex items-center justify-between gap-2 relative">
          <button
            type="button"
            onClick={() => setCityOpen((v) => !v)}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F172A] cursor-pointer min-w-0"
          >
            <MapPin className="w-3 h-3 text-[#991B1B] shrink-0" />
            <span className="truncate">
              {activeBranch?.branch_name || 'Adarsh Motors (Beside ESI Hospital, SR Nagar)'} ·{' '}
              {activeBranch?.city || 'Hyderabad'}
            </span>
            <ChevronDown className="w-3 h-3 text-slate-500 shrink-0" />
          </button>

          {cityOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setCityOpen(false)}
                aria-hidden="true"
              />
              <div className="absolute left-2.5 top-full mt-1 w-80 max-w-[calc(100vw-20px)] bg-white border border-slate-200 rounded-2xl shadow-xl p-2.5 z-50 space-y-2">
                <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Official Showroom Location
                </div>
                {branches.map((branch, idx) => (
                  <div
                    key={branch.id}
                    className={`rounded-xl p-2.5 text-xs transition border ${
                      idx === activeBranchIdx
                        ? 'bg-red-50/70 border-red-200 text-[#0F172A]'
                        : 'bg-slate-50 border-slate-200 text-[#0F172A]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectBranch(idx);
                        setCityOpen(false);
                      }}
                      className="w-full text-left cursor-pointer space-y-1"
                    >
                      <div className="font-extrabold text-[#991B1B] leading-snug">
                        {branch.branch_name}
                      </div>
                      <div className="text-[11px] text-slate-700 leading-relaxed font-medium">
                        {branch.address}
                      </div>
                      {branch.timings && (
                        <div className="text-[10.5px] text-slate-500">{branch.timings}</div>
                      )}
                    </button>
                    {branch.maps_url && (
                      <a
                        href={branch.maps_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setCityOpen(false)}
                        className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-bold text-[#991B1B] hover:underline"
                      >
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span>View on Google Maps &rarr;</span>
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Bright Spinny-Style Buy Bike / Sell Bike Switcher */}
        {(activeView === 'home' || activeView === 'sell') && (
          <div className="bg-gradient-to-b from-white to-[#FFF5F5] border-t border-slate-100 py-2 px-3 sm:px-6">
            <div className="max-w-md mx-auto grid grid-cols-2 gap-1.5 bg-[#F8FAFC] p-1 rounded-2xl border border-slate-200/90 shadow-2xs">
              <button
                type="button"
                onClick={() => onChangeView('home')}
                className={`relative py-2 text-xs sm:text-sm font-extrabold rounded-xl cursor-pointer transition ${
                  activeView === 'home'
                    ? 'bg-white text-[#991B1B] shadow-xs ring-1 ring-red-200/80'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                <span>Buy Bike</span>
                {activeView === 'home' && (
                  <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-10 h-[2.5px] rounded-full bg-[#991B1B]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => onChangeView('sell')}
                className={`relative py-2 text-xs sm:text-sm font-extrabold rounded-xl cursor-pointer transition ${
                  activeView === 'sell'
                    ? 'bg-white text-[#991B1B] shadow-xs ring-1 ring-red-200/80'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                <span>Sell Bike</span>
                {activeView === 'sell' && (
                  <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-10 h-[2.5px] rounded-full bg-[#991B1B]" />
                )}
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Slide-out Mobile Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex overflow-hidden overscroll-contain"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-72 max-w-[85vw] bg-white h-full flex flex-col justify-between p-4 shadow-2xl overflow-y-auto overscroll-contain"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <AdarshLogo variant="light" size="drawer" />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close Menu"
                  className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1">
                {desktopLinks.map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => {
                      onChangeView(link.id);
                      setDrawerOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold cursor-pointer transition ${
                      activeView === link.id
                        ? 'bg-red-50 text-[#991B1B]'
                        : 'text-[#0F172A] hover:bg-slate-50'
                    }`}
                  >
                    {link.id === 'service' ? 'Service' : link.label}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenCompare();
                  }}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold cursor-pointer transition bg-red-50/70 hover:bg-red-100/80 text-[#0F172A] border border-red-200/70 flex items-center justify-between gap-2 mt-1"
                >
                  <span className="inline-flex items-center gap-2">
                    <Scale className="w-4 h-4 text-[#991B1B] shrink-0" />
                    <span>Compare Bikes</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#991B1B] text-white text-[10px] font-extrabold tabular-nums">
                    {compareCount > 0 ? `${compareCount}/3` : '2+ Specs'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenCart();
                  }}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold cursor-pointer transition bg-[#F8FAFC] hover:bg-slate-100 text-[#0F172A] border border-slate-200 flex items-center justify-between gap-2 mt-1"
                >
                  <span className="inline-flex items-center gap-2">
                    <ShoppingCart className="w-4 h-4 text-[#991B1B] shrink-0" />
                    <span>Parts &amp; Gear Cart</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#0F172A] text-white text-[10px] font-extrabold tabular-nums">
                    {cartCount} {cartCount === 1 ? 'item' : 'items'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenGarage();
                  }}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold cursor-pointer transition bg-[#0F172A] hover:bg-slate-800 text-white flex items-center justify-between gap-2 mt-1"
                >
                  <span className="inline-flex items-center gap-2">
                    <Warehouse className="w-4 h-4 text-red-400 shrink-0" />
                    <span>My Garage</span>
                  </span>
                  <span className="text-[10px] font-semibold text-slate-300">
                    RC &amp; Docs
                  </span>
                </button>
              </div>
            </div>

            <div className="space-y-2.5 pt-4 mt-4 border-t border-slate-200">
              <a
                href={telHref}
                className="w-full h-10 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[#0F172A] text-xs font-bold flex items-center justify-center gap-2 tabular-nums"
              >
                <Phone className="w-4 h-4 text-[#991B1B]" />
                <span>Hotline: {phoneDisplay}</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Mobile & Tablet Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-8px_28px_rgba(15,23,42,0.12)] pb-[env(safe-area-inset-bottom)] touch-manipulation select-none"
      >
        <div className="max-w-2xl mx-auto grid grid-cols-6 items-stretch h-[62px] px-1">
          {[
            { id: 'home' as AppView, label: 'Home', icon: Home },
            { id: 'explore' as AppView, label: 'Bikes', icon: SportbikeIcon },
            { id: 'sell' as AppView, label: 'Sell', icon: BadgeIndianRupee },
            { id: 'loans' as AppView, label: 'Loans', icon: Calculator },
            { id: 'service' as AppView, label: 'Service', icon: Wrench },
            { id: 'accessories' as AppView, label: 'Gear', icon: ShoppingBag },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  setCityOpen(false);
                  setDrawerOpen(false);
                  onChangeView(item.id);
                }}
                className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] py-1 cursor-pointer touch-manipulation select-none transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#991B1B]/40 rounded-xl ${
                  isActive ? 'text-[#991B1B]' : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                <span
                  className={`flex items-center justify-center w-10 h-7 rounded-full transition-colors duration-150 pointer-events-none ${
                    isActive
                      ? 'bg-[#991B1B] text-white shadow-xs'
                      : 'bg-transparent text-slate-600'
                  }`}
                >
                  <Icon
                    className={item.id === 'explore' ? 'w-[19px] h-[19px]' : 'w-[17px] h-[17px]'}
                    strokeWidth={isActive ? 2.25 : 1.9}
                  />
                </span>
                <span
                  className={`text-[10.5px] sm:text-[11px] leading-none whitespace-nowrap tracking-tight pointer-events-none ${
                    isActive ? 'font-extrabold text-[#991B1B]' : 'font-semibold text-slate-600'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
