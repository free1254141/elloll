"use client";

import Link from "next/link";
import { Calendar, Sparkles } from "lucide-react";
import type { Category } from "@/features/catalog/lib/catalog";
import { ProductCard } from "@/features/catalog/components/product-card";
import type { OfferWithProducts } from "@/features/offers/lib/offers";
import { ShareOfferButton } from "@/features/offers/components/share-offer-button";
import { useLanguage } from "@/lib/i18n";

export function OfferDetailView({
  offer,
  categories,
}: {
  offer: OfferWithProducts;
  categories: Category[];
}) {
  const { locale } = useLanguage();
  const isAr = locale === "ar";
  const title = isAr ? offer.title : offer.title_en || offer.title;
  const desc = isAr
    ? offer.description
    : offer.description_en || offer.description;

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-10">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
      >
        <Link href="/" className="transition-colors hover:text-foreground">
          {isAr ? "الرئيسية" : "Home"}
        </Link>
        <span>/</span>
        <Link href="/offers" className="transition-colors hover:text-foreground">
          {isAr ? "العروض" : "Offers"}
        </Link>
        <span>/</span>
        <span className="font-medium text-foreground">{title}</span>
      </nav>

      <header className="mb-8 space-y-4 rounded-2xl border border-border bg-card/70 p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-500">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{offer.badge_text || (isAr ? "عرض خاص" : "Special Offer")}</span>
          </span>
          {offer.discount_percent !== null && offer.discount_percent > 0 && (
            <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
              {isAr
                ? `خصم ${offer.discount_percent}%`
                : `${offer.discount_percent}% OFF`}
            </span>
          )}
          {offer.ends_at && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
              <Calendar className="h-3.5 w-3.5 text-amber-500" />
              {isAr ? "ساري حتى" : "Valid until"}{" "}
              {new Date(offer.ends_at).toLocaleDateString(
                isAr ? "ar-EG" : "en-US",
              )}
            </span>
          )}
        </div>

        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          {title}
        </h1>

        {desc && (
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {desc}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
          <span className="text-xs font-medium text-muted-foreground">
            {offer.products.length}{" "}
            {isAr
              ? "منتج مشمول في العرض"
              : offer.products.length === 1
                ? "product in offer"
                : "products in offer"}
          </span>

          <ShareOfferButton slug={offer.slug} title={title} variant="bar" />
        </div>
      </header>

      {offer.products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-10 text-center">
          <p className="text-sm text-muted-foreground">
            {isAr
              ? "لا توجد منتجات مضافة لهذا العرض حالياً. "
              : "No products attached to this offer yet. "}
            <Link
              href="/products"
              className="font-semibold text-amber-500 underline"
            >
              {isAr ? "عرض كل المنتجات" : "View all products"}
            </Link>
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {offer.products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              categories={categories}
              discountPercent={offer.discount_percent}
            />
          ))}
        </div>
      )}
    </div>
  );
}
