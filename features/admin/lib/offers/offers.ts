import type { SupabaseClient } from "@supabase/supabase-js";
import type { ProductStatus } from "@/features/catalog/lib/catalog";
import {
  slugifyOfferTitle,
  type Offer,
} from "@/features/offers/lib/offers";

export type AdminOfferRow = Offer & {
  productIds: string[];
};

export type OfferInput = {
  title: string;
  title_en: string | null;
  slug: string;
  description: string | null;
  description_en: string | null;
  badge_text: string | null;
  discount_percent: number | null;
  banner_url: string | null;
  starts_at: string | null;
  ends_at: string | null;
  status: ProductStatus;
  productIds: string[];
};

export type OfferMutationResult =
  | { ok: true; offer: AdminOfferRow }
  | { ok: false; message: string };

export async function listAdminOffers(
  client: SupabaseClient,
): Promise<AdminOfferRow[]> {
  const [{ data: offersData, error: offersErr }, { data: linksData }] =
    await Promise.all([
      client
        .from("offers")
        .select(
          "id, title, title_en, slug, description, description_en, badge_text, discount_percent, banner_url, starts_at, ends_at, status, created_at, updated_at",
        )
        .order("created_at", { ascending: false }),
      client
        .from("offer_products")
        .select("offer_id, product_id, sort_order")
        .order("sort_order", { ascending: true }),
    ]);

  if (offersErr || !offersData) return [];

  const linksByOffer = new Map<string, string[]>();
  for (const l of (linksData ?? []) as {
    offer_id: string;
    product_id: string;
  }[]) {
    const arr = linksByOffer.get(l.offer_id) ?? [];
    arr.push(l.product_id);
    linksByOffer.set(l.offer_id, arr);
  }

  return (offersData as Offer[]).map((offer) => ({
    ...offer,
    productIds: linksByOffer.get(offer.id) ?? [],
  }));
}

async function syncOfferProducts(
  client: SupabaseClient,
  offerId: string,
  productIds: string[],
) {
  await client.from("offer_products").delete().eq("offer_id", offerId);
  const uniqueIds = Array.from(
    new Set(productIds.map((x) => x.trim()).filter(Boolean)),
  );
  if (uniqueIds.length === 0) return null;
  const rows = uniqueIds.map((productId, idx) => ({
    offer_id: offerId,
    product_id: productId,
    sort_order: idx,
  }));
  const { error } = await client.from("offer_products").insert(rows);
  return error?.message ?? null;
}

function normalizeOfferPayload(input: OfferInput) {
  const cleanTitle = input.title.trim();
  const cleanSlug = slugifyOfferTitle(input.slug.trim() || cleanTitle);
  const discount =
    input.discount_percent !== null &&
    Number.isFinite(input.discount_percent) &&
    input.discount_percent >= 0
      ? Math.min(95, Math.max(0, Math.round(input.discount_percent)))
      : null;

  return {
    title: cleanTitle,
    title_en: input.title_en?.trim() || null,
    slug: cleanSlug,
    description: input.description?.trim() || null,
    description_en: input.description_en?.trim() || null,
    badge_text: input.badge_text?.trim() || null,
    discount_percent: discount,
    banner_url: input.banner_url?.trim() || null,
    starts_at: input.starts_at || null,
    ends_at: input.ends_at || null,
    status: input.status,
    updated_at: new Date().toISOString(),
  };
}

export async function createOffer(
  client: SupabaseClient,
  input: OfferInput,
): Promise<OfferMutationResult> {
  if (!input.title.trim()) {
    return { ok: false, message: "عنوان العرض مطلوب." };
  }
  const payload = normalizeOfferPayload(input);
  const { data, error } = await client
    .from("offers")
    .insert(payload)
    .select(
      "id, title, title_en, slug, description, description_en, badge_text, discount_percent, banner_url, starts_at, ends_at, status, created_at, updated_at",
    )
    .single();

  if (error || !data) {
    return {
      ok: false,
      message: error?.message ?? "تعذر إنشاء العرض.",
    };
  }

  const offer = data as Offer;
  const linkErr = await syncOfferProducts(client, offer.id, input.productIds);
  if (linkErr) {
    return { ok: false, message: linkErr };
  }

  return {
    ok: true,
    offer: { ...offer, productIds: input.productIds },
  };
}

export async function updateOffer(
  client: SupabaseClient,
  id: string,
  input: OfferInput,
): Promise<OfferMutationResult> {
  if (!input.title.trim()) {
    return { ok: false, message: "عنوان العرض مطلوب." };
  }
  const payload = normalizeOfferPayload(input);
  const { data, error } = await client
    .from("offers")
    .update(payload)
    .eq("id", id)
    .select(
      "id, title, title_en, slug, description, description_en, badge_text, discount_percent, banner_url, starts_at, ends_at, status, created_at, updated_at",
    )
    .single();

  if (error || !data) {
    return {
      ok: false,
      message: error?.message ?? "تعذر حفظ تعديلات العرض.",
    };
  }

  const offer = data as Offer;
  const linkErr = await syncOfferProducts(client, offer.id, input.productIds);
  if (linkErr) {
    return { ok: false, message: linkErr };
  }

  return {
    ok: true,
    offer: { ...offer, productIds: input.productIds },
  };
}

export async function updateOfferStatus(
  client: SupabaseClient,
  id: string,
  status: ProductStatus,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const { error } = await client
    .from("offers")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) return { ok: false, message: error.message };
  return { ok: true };
}

export async function deleteOffer(
  client: SupabaseClient,
  id: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const { error } = await client.from("offers").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };
  return { ok: true };
}
