import React, { useState } from "react";
import { ArrowLeft, Search, LocateFixed, Check } from "lucide-react";
import { CITIES } from "../data/mockCatalog";

interface CityModalProps {
  open: boolean;
  onClose: () => void;
  selectedCity: string;
  onSelectCity: (cityName: string) => void;
}

export const CityModal: React.FC<CityModalProps> = ({
  open,
  onClose,
  selectedCity,
  onSelectCity,
}) => {
  const [query, setQuery] = useState("");
  const [detectStatus, setDetectStatus] = useState<string | null>(null);

  if (!open) return null;

  const filteredCities = CITIES.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.localities.some((l) => l.toLowerCase().includes(query.toLowerCase()))
  );

  const handleAutoDetect = () => {
    setDetectStatus("Detecting location...");
    if (!navigator.geolocation) {
      onSelectCity("Medak District");
      setDetectStatus("Detected: Medak District");
      setTimeout(() => {
        setDetectStatus(null);
        onClose();
      }, 500);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        let detected = "Hyderabad";
        if (lat > 27) detected = "Delhi NCR";
        else if (lat > 18 && lng < 75) detected = "Mumbai";
        else if (lat < 13.3 && lng > 79) detected = "Chennai";
        else if (lat < 13.5 && lng < 79) detected = "Bangalore";
        else if (lat >= 17.5) detected = "Medak District";
        onSelectCity(detected);
        setDetectStatus(`Detected: ${detected}`);
        setTimeout(() => {
          setDetectStatus(null);
          onClose();
        }, 500);
      },
      () => {
        onSelectCity("Hyderabad");
        setDetectStatus("Selected: Hyderabad");
        setTimeout(() => {
          setDetectStatus(null);
          onClose();
        }, 500);
      },
      { timeout: 3500 }
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center">
      <div className="bg-white w-full sm:max-w-lg h-[90vh] sm:h-[80vh] sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        {/* Top Search Bar */}
        <div className="px-4 py-3 border-b border-slate-200 flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-700"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type city name or locality"
            autoFocus
            className="flex-1 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <Search className="w-5 h-5 text-slate-500 shrink-0" />
        </div>

        {/* Auto-detect row */}
        <button
          type="button"
          onClick={handleAutoDetect}
          className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center gap-3 text-left hover:bg-slate-100 transition"
        >
          <LocateFixed className="w-5 h-5 text-sky-600 shrink-0" />
          <span className="text-sm font-medium text-slate-800">
            {detectStatus || "Auto-detect your city"}
          </span>
        </button>

        {/* Popular Cities & Localities */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          <h3 className="text-sm font-bold text-slate-900">Popular Cities</h3>
          <div className="divide-y divide-slate-100">
            {filteredCities.map((city) => {
              const isSelected = selectedCity === city.name;
              return (
                <div key={city.id} className="py-3">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCity(city.name);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between text-left py-1 group"
                  >
                    <span
                      className={`text-[15px] font-medium ${
                        isSelected
                          ? "text-[#E84A24] font-semibold"
                          : "text-slate-900 group-hover:text-[#E84A24]"
                      }`}
                    >
                      {city.name}
                    </span>
                    {isSelected && <Check className="w-4 h-4 text-[#E84A24]" />}
                  </button>
                  <div className="mt-2 pl-4 space-y-2 border-l border-slate-200">
                    {city.localities.map((loc) => (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => {
                          onSelectCity(city.name);
                          onClose();
                        }}
                        className="block w-full text-left text-sm text-slate-600 hover:text-slate-900 py-0.5"
                      >
                        {loc}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
