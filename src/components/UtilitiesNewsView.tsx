import React, { useState } from "react";
import { Play, Calculator, ShieldAlert, X } from "lucide-react";
import { LanguageCode, NewsArticle, UtilityServiceId } from "../types/adro";
import { NEWS_ARTICLES } from "../data/mockCatalog";
import { DailyServicesGrid } from "./DailyServicesGrid";
import { VehicleImage } from "./BrandMark";

interface UtilitiesNewsViewProps {
  language: LanguageCode;
  onSelectService: (service: UtilityServiceId) => void;
  onOpenEmi: () => void;
  onOpenRsa: () => void;
  searchQuery: string;
}

export const UtilitiesNewsView: React.FC<UtilitiesNewsViewProps> = ({
  language,
  onSelectService,
  onOpenEmi,
  onOpenRsa,
  searchQuery,
}) => {
  const [filter, setFilter] = useState<"all" | "car" | "bike" | "video">("all");
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);

  const articles = NEWS_ARTICLES.filter((a) => {
    if (filter === "car" && a.category !== "car") return false;
    if (filter === "bike" && a.category !== "bike") return false;
    if (filter === "video" && a.type !== "Video Review") return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (!`${a.title} ${a.summary} ${a.tag}`.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-6 pb-24 lg:pb-12">
      <DailyServicesGrid language={language} onSelectService={onSelectService} />

      {/* Ownership Tools Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={onOpenEmi}
          className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between text-left hover:shadow-sm transition"
        >
          <div className="flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Car &amp; Bike EMI Calculator</h3>
              <p className="text-xs text-slate-500">
                Adjust down payment, tenure &amp; interest rate
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-[#E84A24]">Open</span>
        </button>

        <button
          type="button"
          onClick={onOpenRsa}
          className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between text-left hover:shadow-sm transition"
        >
          <div className="flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900">24x7 Emergency RSA</h3>
              <p className="text-xs text-slate-500">
                Towing, puncture, jumpstart &amp; fuel support
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-[#E84A24]">SOS</span>
        </button>
      </div>

      {/* Auto News & Video Reviews Feed (matching screenshot 9.27.59_PM) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
            Auto News &amp; Video Reviews
          </h2>
          <div className="flex items-center gap-1.5 bg-slate-200/70 p-1 rounded-xl">
            {(
              [
                { id: "all", label: "All" },
                { id: "car", label: "Cars" },
                { id: "bike", label: "Bikes" },
                { id: "video", label: "Videos" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  filter === tab.id ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {articles.map((art) => (
            <article
              key={art.id}
              onClick={() => setSelectedArticle(art)}
              className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden hover:shadow-md transition cursor-pointer flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-slate-900">
                <VehicleImage src={art.image} alt={art.title} category={art.category} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                {art.type === "Video Review" && (
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#EF1D1D] text-white text-[11px] font-bold flex items-center gap-1">
                    <Play className="w-3 h-3 fill-white" />
                    {art.duration}
                  </span>
                )}
                <p className="absolute bottom-3 left-3.5 right-3.5 text-sm font-bold text-white line-clamp-2">
                  {art.tag} · {art.category === "car" ? "Car" : "Bike"}
                </p>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 leading-snug">{art.title}</h3>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">{art.summary}</p>
                </div>
                <p className="text-[11px] text-slate-400 font-medium pt-1">
                  By {art.author} · {art.date} · {art.readTime}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Article / Video Reader Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-xl max-h-[88vh] rounded-t-3xl sm:rounded-2xl overflow-hidden flex flex-col shadow-2xl">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-[#E84A24]">
                {selectedArticle.type} · {selectedArticle.tag}
              </span>
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto p-5 space-y-4">
              <div className="aspect-[16/9] rounded-xl overflow-hidden bg-slate-100">
                <VehicleImage
                  src={selectedArticle.image}
                  alt={selectedArticle.title}
                  category={selectedArticle.category}
                />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900 leading-snug">
                {selectedArticle.title}
              </h3>
              <p className="text-xs text-slate-500">
                By {selectedArticle.author} · {selectedArticle.date} · {selectedArticle.readTime}
              </p>
              <p className="text-sm text-slate-700 leading-relaxed">{selectedArticle.summary}</p>
              <p className="text-sm text-slate-700 leading-relaxed">
                ADRO testers evaluated real-world fuel efficiency, suspension composure on Indian
                highways, spare-part pricing, and resale demand across Hyderabad, Medak, Bangalore,
                and Mumbai before publishing this briefing.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
