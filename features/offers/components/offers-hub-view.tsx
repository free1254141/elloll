"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Calendar, Sparkles, Tag } from "lucide-react";
import { getProductImages } from "@/features/catalog/lib/catalog";
import type { OfferWithProducts } from "@/features/offers/lib/offers";
import { ShareOfferButton } from "@/features/offers/components/share-offer-button";
import { useLanguage } from "@/lib/i18n";

export function OffersHubView({ offers }: { offers: OfferWithProducts[] }) {
  const { locale, dir } = useLanguage();
  const isAr = locale === "ar";
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-10">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex items-center gap-2 text-xs text-muted-foreground"
      >
        <Link href="/" className="transition-colors hover:text-foreground">
          {isAr ? "الرئيسية" : "Home"}
        </Link>
        <span>/</span>
        <span className="font-medium text-foreground">
          {isAr ? "العروض" : "Offers"}
        </span>
      </nav>

      <header className="mb-8 space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-500">
          <Sparkles className="h-3.5 w-3.5" />
          <span>{isAr ? "عروض elloll الحصرية" : "elloll Exclusive Deals"}</span>
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          {isAr ? "العروض والتخفيضات" : "Offers & Deals"}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {isAr
            ? "اكتشف أحدث العروض والتشكيلات المختارة بأسعار مميزة في مصر، وشارك رابط أي عرض بضغطة واحدة."
            : "Explore our latest deals and curated offers across Egypt, and share any offer link in one tap."}
        </p>
      </header>

      {offers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center">
          <Tag className="mx-auto mb-3 h-8 w-8 text-muted-foreground/60" />
          <p className="text-sm text-muted-foreground">
            {isAr
              ? "لا توجد عروض نشطة حالياً. يمكنك "
              : "No active offers right now. "}
            <Link
              href="/products"
              className="font-semibold text-amber-500 underline"
            >
              {isAr ? "تصفح كل المنتجات" : "Browse all products"}
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {offers.map((offer) => {
            const title = isAr ? offer.title : offer.title_en || offer.title;
            const desc = isAr
              ? offer.description
              : offer.description_en || offer.description;
            const cover =
              offer.banner_url ||
              (offer.products[0]
                ? getProductImages(offer.products[0])[0] ?? null
                : null);

            return (
              <div
                key={offer.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all hover:border-amber-500/50 hover:shadow-md"
              >
                <Link
                  href={`/offers/${offer.slug}`}
                  className="relative aspect-[16/9] w-full overflow-hidden bg-muted"
                >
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

                  <div className="absolute start-3 top-3 flex flex-wrap gap-1.5">
                    {offer.badge_text && (
                      <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-xs font-bold text-black shadow-sm">
                        {offer.badge_text}
                      </span>
                    )}
                    {offer.discount_percent !== null &&
                      offer.discount_percent > 0 && (
                        <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white shadow-sm">
                          -{offer.discount_percent}%
                        </span>
                      )}
                  </div>
                </Link>

                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/offers/${offer.slug}`}
                        className="font-display text-lg font-bold transition-colors group-hover:text-amber-500"
                      >
                        {title}
                      </Link>
                      <span className="shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                        {offer.products.length}{" "}
                        {isAr
                          ? "منتج"
                          : offer.products.length === 1
                            ? "item"
                            : "items"}
                      </span>
                    </div>

                    {desc && (
                      <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                        {desc}
                      </p>
                    )}

                    {offer.ends_at && (
                      <p className="inline-flex items-center gap-1.5 text-[11px] text-amber-500">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>
                          {isAr ? "ساري حتى" : "Valid until"}{" "}
                          {new Date(offer.ends_at).toLocaleDateString(
                            isAr ? "ar-EG" : "en-US",
                          )}
                        </span>
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
                    <Link
                      href={`/offers/${offer.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-500 hover:underline"
                    >
                      <span>{isAr ? "تصفح العرض" : "Explore offer"}</span>
                      <Arrow className="h-3.5 w-3.5" />
                    </Link>

                    <ShareOfferButton
                      slug={offer.slug}
                      title={title}
                      variant="compact"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
