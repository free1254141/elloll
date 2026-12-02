"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { getProductImages } from "@/features/catalog/lib/catalog";
import type { OfferWithProducts } from "@/features/offers/lib/offers";
import { useLanguage } from "@/lib/i18n";

export function HomeOffersView({ offers }: { offers: OfferWithProducts[] }) {
  const { locale, dir } = useLanguage();
  const isAr = locale === "ar";
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <section className="mx-auto w-full max-w-5xl px-5 pt-12">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-500">
            <Sparkles className="h-3 w-3" />
            <span>{isAr ? "وفّر أكتر" : "Save more"}</span>
          </div>
          <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            {isAr ? "العروض والتخفيضات" : "Offers & Deals"}
          </h2>
        </div>
        <Link
          href="/offers"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-opacity hover:opacity-80"
        >
          <span>{isAr ? "كل العروض" : "All offers"}</span>
          <Arrow className="h-4 w-4" />
        </Link>
      </div>

      <div className="-mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {offers.map((offer) => {
          const title = isAr ? offer.title : offer.title_en || offer.title;
          const cover =
            offer.banner_url ||
            (offer.products[0]
              ? getProductImages(offer.products[0])[0] ?? null
              : null);

          return (
            <Link
              key={offer.id}
              href={`/offers/${offer.slug}`}
              className="group w-[240px] shrink-0 snap-start overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-0.5 hover:border-amber-500/50 hover:shadow-md sm:w-[280px]"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
                {cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={cover}
                    alt={title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                    elloll
                  </div>
                )}
                <div className="absolute start-2 top-2 flex flex-wrap gap-1.5">
                  {offer.discount_percent != null &&
                    offer.discount_percent > 0 && (
                      <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-bold text-white shadow-sm">
                        -{offer.discount_percent}%
                      </span>
                    )}
                  {offer.badge_text && (
                    <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[11px] font-bold text-black shadow-sm">
                      {offer.badge_text}
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-1.5 p-3.5">
                <h3 className="line-clamp-1 font-display text-sm font-bold transition-colors group-hover:text-amber-500">
                  {title}
                </h3>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">
                    {offer.products.length}{" "}
                    {isAr
                      ? "منتج"
                      : offer.products.length === 1
                        ? "item"
                        : "items"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-500">
                    {isAr ? "تصفح العرض" : "Explore"}
                    <Arrow className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
