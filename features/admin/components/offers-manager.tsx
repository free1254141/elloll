"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ExternalLink,
  Pencil,
  Plus,
  Search,
  Tag,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Product } from "@/features/catalog/lib/catalog";
import {
  listAdminOffers,
  type AdminOfferRow,
  type OfferInput,
} from "@/features/admin/lib/offers/offers";
import {
  createOfferAction,
  deleteOfferAction,
  toggleOfferStatusAction,
  updateOfferAction,
} from "@/features/admin/actions/offers";
import { getStorefrontOfferUrl } from "@/features/offers/lib/offers";
import { ShareOfferButton } from "@/features/offers/components/share-offer-button";
import { OfferFormModal } from "@/features/admin/components/offer-form-modal";
import { ConfirmDeleteModal } from "@/features/admin/components/confirm-delete-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Toast } from "@/components/ui/toast";
import { useLanguage } from "@/lib/i18n";

type ToastState = { message: string; tone: "success" | "error" };

export function OffersManager({
  initialOffers,
  products,
}: {
  initialOffers: AdminOfferRow[];
  products: Product[];
}) {
  const { locale } = useLanguage();
  const isAr = locale === "ar";

  const [offers, setOffers] = useState<AdminOfferRow[]>(initialOffers);
  const [searchDraft, setSearchDraft] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState<AdminOfferRow | null>(null);
  const [deleting, setDeleting] = useState<AdminOfferRow | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const inFlightRef = useRef(false);

  useEffect(() => {
    setOffers(initialOffers);
  }, [initialOffers]);

  async function refresh() {
    const supabase = createClient();
    setOffers(await listAdminOffers(supabase));
  }

  async function handleSave(input: OfferInput) {
    if (busy || inFlightRef.current) return;
    inFlightRef.current = true;
    setBusy(true);
    try {
      const res = editing
        ? await updateOfferAction(editing.id, input)
        : await createOfferAction(input);

      if (res.ok) {
        setToast({
          message: editing
            ? isAr
              ? `تم تحديث العرض "${res.offer.title}"`
              : `Updated "${res.offer.title}"`
            : isAr
              ? `تم إنشاء العرض "${res.offer.title}"`
              : `Created "${res.offer.title}"`,
          tone: "success",
        });
        setShowCreate(false);
        setEditing(null);
        await refresh();
      } else {
        setToast({ message: res.message, tone: "error" });
      }
    } finally {
      inFlightRef.current = false;
      setBusy(false);
    }
  }

  async function handleToggleStatus(offer: AdminOfferRow) {
    if (busy || inFlightRef.current) return;
    inFlightRef.current = true;
    setBusy(true);
    const nextStatus = offer.status === "active" ? "inactive" : "active";
    try {
      const res = await toggleOfferStatusAction(offer.id, nextStatus);
      if (res.ok) {
        setToast({
          message: isAr
            ? nextStatus === "active"
              ? "تم تفعيل العرض"
              : "تم إيقاف العرض"
            : nextStatus === "active"
              ? "Offer activated"
              : "Offer paused",
          tone: "success",
        });
        await refresh();
      } else {
        setToast({ message: res.message, tone: "error" });
      }
    } finally {
      inFlightRef.current = false;
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    if (busy || inFlightRef.current) return;
    inFlightRef.current = true;
    setBusy(true);
    try {
      const res = await deleteOfferAction(id);
      if (res.ok) {
        setToast({
          message: isAr ? "تم حذف العرض" : "Offer deleted",
          tone: "success",
        });
        await refresh();
      } else {
        setToast({ message: res.message, tone: "error" });
      }
    } finally {
      inFlightRef.current = false;
      setBusy(false);
      setDeleting(null);
    }
  }

  const filtered = useMemo(() => {
    const q = searchDraft.trim().toLowerCase();
    if (!q) return offers;
    return offers.filter(
      (o) =>
        o.title.toLowerCase().includes(q) ||
        (o.title_en ?? "").toLowerCase().includes(q) ||
        o.slug.toLowerCase().includes(q),
    );
  }, [offers, searchDraft]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          {isAr ? "إدارة العروض" : "Offers & Deals"}
        </h1>
        <p className="mt-1 text-muted-foreground">
          {isAr
            ? "أنشئ عروضاً وتخفيضات، حدد المنتجات المشمولة، وشارك رابط العرض مباشرة مع العملاء."
            : "Create offers, pick included products, and share offer links directly with customers."}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute start-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
            placeholder={isAr ? "ابحث في العروض..." : "Search offers..."}
            className="ps-9"
          />
        </div>
        <Button onClick={() => setShowCreate(true)} className="gap-1.5">
          <Plus className="h-4 w-4" />
          <span>{isAr ? "إضافة عرض" : "New Offer"}</span>
        </Button>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          {isAr ? "لا توجد عروض مطابقة." : "No matching offers yet."}
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((offer) => {
            const shareUrl = getStorefrontOfferUrl(offer.slug);
            const active = offer.status === "active";
            return (
              <div
                key={offer.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-4 shadow-xs sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Tag className="h-4 w-4 shrink-0 text-amber-500" />
                    <h2 className="text-base font-bold text-foreground">
                      {isAr ? offer.title : offer.title_en || offer.title}
                    </h2>
                    {offer.badge_text && (
                      <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-500">
                        {offer.badge_text}
                      </span>
                    )}
                    {offer.discount_percent !== null &&
                      offer.discount_percent > 0 && (
                        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-500">
                          -{offer.discount_percent}%
                        </span>
                      )}
                    <button
                      type="button"
                      onClick={() => void handleToggleStatus(offer)}
                      disabled={busy}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                        active
                          ? "bg-emerald-500/15 text-emerald-500 hover:bg-emerald-500/25"
                          : "bg-muted text-muted-foreground hover:bg-muted/80"
                      }`}
                    >
                      {active
                        ? isAr
                          ? "نشط"
                          : "Active"
                        : isAr
                          ? "متوقف"
                          : "Inactive"}
                    </button>
                  </div>

                  <p className="text-xs text-muted-foreground">
                    {offer.productIds.length}{" "}
                    {isAr ? "منتج" : offer.productIds.length === 1 ? "product" : "products"}{" "}
                    •{" "}
                    <span dir="ltr" className="font-mono text-[11px]">
                      /offers/{offer.slug}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <ShareOfferButton
                    slug={offer.slug}
                    title={isAr ? offer.title : offer.title_en || offer.title}
                    variant="compact"
                  />

                  <a
                    href={shareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={isAr ? "معاينة في المتجر" : "Open in Storefront"}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-input bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setEditing(offer)}
                    aria-label={isAr ? "تعديل" : "Edit"}
                    className="h-8 w-8"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setDeleting(offer)}
                    aria-label={isAr ? "حذف" : "Delete"}
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {(showCreate || editing) && (
        <OfferFormModal
          offer={editing}
          products={products}
          busy={busy}
          onSave={handleSave}
          onClose={() => {
            setShowCreate(false);
            setEditing(null);
          }}
        />
      )}

      {deleting && (
        <ConfirmDeleteModal
          title={isAr ? "حذف العرض" : "Delete Offer"}
          message={
            isAr
              ? `هل أنت متأكد من حذف العرض "${deleting.title}"؟`
              : `Are you sure you want to delete "${deleting.title}"?`
          }
          busy={busy}
          onConfirm={() => void handleDelete(deleting.id)}
          onCancel={() => setDeleting(null)}
        />
      )}

      {toast && (
        <Toast
          message={toast.message}
          tone={toast.tone}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
