"use client";

import { useMemo, useState } from "react";
import { Check, Link2, Search, X } from "lucide-react";
import type { Product, ProductStatus } from "@/features/catalog/lib/catalog";
import type {
  AdminOfferRow,
  OfferInput,
} from "@/features/admin/lib/offers/offers";
import {
  getStorefrontOfferUrl,
  slugifyOfferTitle,
} from "@/features/offers/lib/offers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/lib/i18n";

function toDateInputValue(iso: string | null): string {
  if (!iso) return "";
  try {
    return new Date(iso).toISOString().slice(0, 10);
  } catch {
    return "";
  }
}

export function OfferFormModal({
  offer,
  products,
  busy,
  onSave,
  onClose,
}: {
  offer: AdminOfferRow | null;
  products: Product[];
  busy: boolean;
  onSave: (input: OfferInput) => Promise<void>;
  onClose: () => void;
}) {
  const { locale, dir } = useLanguage();
  const isAr = locale === "ar";

  const [title, setTitle] = useState(offer?.title ?? "");
  const [titleEn, setTitleEn] = useState(offer?.title_en ?? "");
  const [slug, setSlug] = useState(offer?.slug ?? "");
  const [badgeText, setBadgeText] = useState(offer?.badge_text ?? "");
  const [discountPercent, setDiscountPercent] = useState(
    offer?.discount_percent !== null && offer?.discount_percent !== undefined
      ? String(offer.discount_percent)
      : "",
  );
  const [description, setDescription] = useState(offer?.description ?? "");
  const [descriptionEn, setDescriptionEn] = useState(
    offer?.description_en ?? "",
  );
  const [startsAt, setStartsAt] = useState(
    toDateInputValue(offer?.starts_at ?? null),
  );
  const [endsAt, setEndsAt] = useState(
    toDateInputValue(offer?.ends_at ?? null),
  );
  const [status, setStatus] = useState<ProductStatus>(
    offer?.status ?? "active",
  );
  const [selectedIds, setSelectedIds] = useState<string[]>(
    offer?.productIds ?? [],
  );
  const [productSearch, setProductSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  const previewSlug = useMemo(
    () => slugifyOfferTitle(slug || title || "new-offer"),
    [slug, title],
  );
  const previewShareUrl = getStorefrontOfferUrl(previewSlug);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    const active = products.filter((p) => p.status === "active");
    if (!q) return active;
    return active.filter((p) => p.name.toLowerCase().includes(q));
  }, [products, productSearch]);

  function toggleProduct(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError(isAr ? "عنوان العرض مطلوب." : "Offer title is required.");
      return;
    }
    setError(null);

    const parsedDiscount =
      discountPercent.trim() === "" ? null : Number(discountPercent);
    if (
      parsedDiscount !== null &&
      (!Number.isFinite(parsedDiscount) ||
        parsedDiscount < 0 ||
        parsedDiscount > 95)
    ) {
      setError(
        isAr
          ? "نسبة الخصم يجب أن تكون بين 0 و 95."
          : "Discount percent must be between 0 and 95.",
      );
      return;
    }

    await onSave({
      title: title.trim(),
      title_en: titleEn.trim() || null,
      slug: previewSlug,
      description: description.trim() || null,
      description_en: descriptionEn.trim() || null,
      badge_text: badgeText.trim() || null,
      discount_percent: parsedDiscount,
      banner_url: null,
      starts_at: startsAt ? new Date(`${startsAt}T00:00:00Z`).toISOString() : null,
      ends_at: endsAt ? new Date(`${endsAt}T23:59:59Z`).toISOString() : null,
      status,
      productIds: selectedIds,
    });
  }

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="text-lg font-bold">
            {offer
              ? isAr
                ? "تعديل العرض"
                : "Edit Offer"
              : isAr
                ? "إضافة عرض جديد"
                : "Create New Offer"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? "إغلاق" : "Close"}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="flex-1 space-y-4 overflow-y-auto p-5"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="offer-title">
                {isAr ? "عنوان العرض (عربي) *" : "Offer Title (AR) *"}
              </Label>
              <Input
                id="offer-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={isAr ? "مثال: عروض الشتاء" : "e.g. Winter Deals"}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="offer-title-en">
                {isAr ? "عنوان العرض (إنجليزي)" : "Offer Title (EN)"}
              </Label>
              <Input
                id="offer-title-en"
                dir="ltr"
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder="Winter Featured Deals"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5 sm:col-span-1">
              <Label htmlFor="offer-slug">
                {isAr ? "رابط العرض (Slug)" : "URL Slug"}
              </Label>
              <Input
                id="offer-slug"
                dir="ltr"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="winter-deals"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="offer-badge">
                {isAr ? "شارة العرض" : "Badge Text"}
              </Label>
              <Input
                id="offer-badge"
                value={badgeText}
                onChange={(e) => setBadgeText(e.target.value)}
                placeholder={isAr ? "عرض خاص" : "Hot Deal"}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="offer-discount">
                {isAr ? "نسبة الخصم %" : "Discount %"}
              </Label>
              <Input
                id="offer-discount"
                type="number"
                min={0}
                max={95}
                dir="ltr"
                value={discountPercent}
                onChange={(e) => setDiscountPercent(e.target.value)}
                placeholder="20"
              />
            </div>
          </div>

          <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-500">
              <Link2 className="h-3.5 w-3.5" />
              {isAr ? "رابط المشاركة الجاهز:" : "Shareable link preview:"}
            </span>
            <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground" dir="ltr">
              {previewShareUrl}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="offer-desc">
                {isAr ? "وصف العرض (عربي)" : "Description (AR)"}
              </Label>
              <textarea
                id="offer-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  isAr
                    ? "تفاصيل العرض والمميزات..."
                    : "Offer details in Arabic..."
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="offer-desc-en">
                {isAr ? "وصف العرض (إنجليزي)" : "Description (EN)"}
              </Label>
              <textarea
                id="offer-desc-en"
                rows={2}
                dir="ltr"
                value={descriptionEn}
                onChange={(e) => setDescriptionEn(e.target.value)}
                placeholder="Offer details in English..."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="offer-starts">
                {isAr ? "تاريخ البداية (اختياري)" : "Starts At (optional)"}
              </Label>
              <Input
                id="offer-starts"
                type="date"
                dir="ltr"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="offer-ends">
                {isAr ? "تاريخ الانتهاء (اختياري)" : "Ends At (optional)"}
              </Label>
              <Input
                id="offer-ends"
                type="date"
                dir="ltr"
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="offer-status">
                {isAr ? "حالة العرض" : "Status"}
              </Label>
              <select
                id="offer-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ProductStatus)}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="active">{isAr ? "نشط" : "Active"}</option>
                <option value="inactive">{isAr ? "متوقف" : "Inactive"}</option>
              </select>
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-border p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label>
                {isAr
                  ? `المنتجات المشمولة في العرض (${selectedIds.length})`
                  : `Included Products (${selectedIds.length})`}
              </Label>
              <div className="relative w-full sm:w-56">
                <Search className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder={isAr ? "ابحث عن منتج..." : "Search products..."}
                  className="h-8 ps-8 text-xs"
                />
              </div>
            </div>

            <div className="grid max-h-52 gap-1.5 overflow-y-auto pt-1 sm:grid-cols-2">
              {filteredProducts.map((p) => {
                const picked = selectedIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => toggleProduct(p.id)}
                    className={`flex items-center gap-2.5 rounded-lg border p-2 text-start text-xs transition-colors ${
                      picked
                        ? "border-amber-500 bg-amber-500/10"
                        : "border-border bg-card hover:border-amber-500/40"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.image_url}
                      alt={p.name}
                      className="h-9 w-9 shrink-0 rounded-md object-cover bg-muted"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-foreground">
                        {p.name}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {p.price} {isAr ? "ج.م" : "EGP"}
                      </p>
                    </div>
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        picked
                          ? "border-amber-500 bg-amber-500 text-black"
                          : "border-border"
                      }`}
                    >
                      {picked && <Check className="h-3 w-3" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && <p className="text-xs font-medium text-destructive">{error}</p>}

          <div className="flex items-center justify-end gap-2 border-t border-border pt-3">
            <Button type="button" variant="outline" onClick={onClose} disabled={busy}>
              {isAr ? "إلغاء" : "Cancel"}
            </Button>
            <Button type="submit" disabled={busy}>
              {busy
                ? isAr
                  ? "جاري الحفظ..."
                  : "Saving..."
                : offer
                  ? isAr
                    ? "حفظ التعديلات"
                    : "Save Changes"
                  : isAr
                    ? "إنشاء العرض"
                    : "Create Offer"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
