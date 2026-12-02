"use client";

import Link from "next/link";
import { Tag } from "lucide-react";
import type { OfferWithProducts } from "@/features/offers/lib/offers";
import { useLanguage } from "@/lib/i18n";

export function OffersStripView({ offers }: { offers: OfferWithProducts[] }) {
  const { locale } = useLanguage();
  const isAr = locale === "ar";

  return (
    <div className="mx-auto w-full max-w-5xl px-5 pt-6">
      <div className="-mx-1 flex flex-nowrap items-center gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-500 px-3 py-1.5 text-xs font-bold text-black shadow-sm">
          <Tag className="h-3.5 w-3.5" />
          {isAr ? "العروض الحالية" : "Live offers"}
        </span>
        {offers.map((offer) => {
          const title = isAr ? offer.title : offer.title_en || offer.title;
          return (
            <Link
              key={offer.id}
              href={`/offers/${offer.slug}`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-500 transition-colors hover:bg-amber-500/20"
            >
              <span className="max-w-[180px] truncate sm:max-w-none">
                {title}
              </span>
              {offer.discount_percent != null && offer.discount_percent > 0 && (
                <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  -{offer.discount_percent}%
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
