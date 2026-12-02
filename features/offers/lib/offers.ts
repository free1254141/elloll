import { unstable_cache } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import {
  PRODUCT_COLUMNS,
  type Product,
  type ProductStatus,
} from "@/features/catalog/lib/catalog";
import { getSiteUrl } from "@/lib/seo";

export type Offer = {
  id: string;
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
  created_at: string;
  updated_at: string;
};

export type OfferWithProducts = Offer & {
  products: Product[];
};

const OFFER_COLUMNS =
  "id, title, title_en, slug, description, description_en, badge_text, discount_percent, banner_url, starts_at, ends_at, status, created_at, updated_at";

const OFFERS_REVALIDATE_SECONDS = 300;

/** Converts an offer title or draft slug into a clean URL-safe slug. */
export function slugifyOfferTitle(value: string): string {
  const ascii = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return ascii || `offer-${Date.now().toString(36)}`;
}

/**
 * Returns the public storefront shareable URL for an offer slug.
 * Always targets the storefront origin even when called from the Admin host.
 */
export function getStorefrontOfferUrl(slug: string): string {
  const cleanSlug = encodeURIComponent(slug.trim());
  if (typeof window !== "undefined") {
    const { origin, port } = window.location;
    const isAdminOrigin =
      port === "3001" ||
      origin.includes("admin") ||
      process.env.NEXT_PUBLIC_APP_MODE === "admin";
    if (!isAdminOrigin) {
      return `${origin}/offers/${cleanSlug}`;
    }
    const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");
    if (configured) return `${configured}/offers/${cleanSlug}`;
    if (port === "3001") return `http://localhost:3000/offers/${cleanSlug}`;
    return `https://elloll.vercel.app/offers/${cleanSlug}`;
  }
  return `${getSiteUrl()}/offers/${cleanSlug}`;
}

export function isOfferCurrentlyLive(offer: Pick<Offer, "status" | "starts_at" | "ends_at">): boolean {
  if (offer.status !== "active") return false;
  const now = Date.now();
  if (offer.starts_at && new Date(offer.starts_at).getTime() > now) return false;
  if (offer.ends_at && new Date(offer.ends_at).getTime() < now) return false;
  return true;
}

export async function getActiveOffers(
  client: SupabaseClient,
): Promise<OfferWithProducts[]> {
  const { data: offersData, error: offersErr } = await client
    .from("offers")
    .select(OFFER_COLUMNS)
    .eq("status", "active")
    .order("created_at", { ascending: false });

  if (offersErr || !offersData || offersData.length === 0) return [];

  const liveOffers = (offersData as Offer[]).filter(isOfferCurrentlyLive);
  if (liveOffers.length === 0) return [];

  const offerIds = liveOffers.map((o) => o.id);
  const { data: linksData } = await client
    .from("offer_products")
    .select("offer_id, product_id, sort_order")
    .in("offer_id", offerIds)
    .order("sort_order", { ascending: true });

  const links = (linksData ?? []) as {
    offer_id: string;
    product_id: string;
    sort_order: number;
  }[];

  const productIds = Array.from(new Set(links.map((l) => l.product_id)));
  const productMap = new Map<string, Product>();

  if (productIds.length > 0) {
    const { data: prodsData } = await client
      .from("products")
      .select(PRODUCT_COLUMNS)
      .in("id", productIds)
      .eq("status", "active");
    for (const p of (prodsData ?? []) as Product[]) {
      productMap.set(p.id, p);
    }
  }

  return liveOffers.map((offer) => {
    const prods = links
      .filter((l) => l.offer_id === offer.id)
      .map((l) => productMap.get(l.product_id))
      .filter((p): p is Product => Boolean(p));
    return { ...offer, products: prods };
  });
}

export async function getOfferBySlug(
  client: SupabaseClient,
  slug: string,
): Promise<OfferWithProducts | null> {
  const { data: offerData, error: offerErr } = await client
    .from("offers")
    .select(OFFER_COLUMNS)
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle();

  if (offerErr || !offerData) return null;
  const offer = offerData as Offer;
  if (!isOfferCurrentlyLive(offer)) return null;

  const { data: linksData } = await client
    .from("offer_products")
    .select("product_id, sort_order")
    .eq("offer_id", offer.id)
    .order("sort_order", { ascending: true });

  const links = (linksData ?? []) as { product_id: string; sort_order: number }[];
  const productIds = links.map((l) => l.product_id);
  const productMap = new Map<string, Product>();

  if (productIds.length > 0) {
    const { data: prodsData } = await client
      .from("products")
      .select(PRODUCT_COLUMNS)
      .in("id", productIds)
      .eq("status", "active");
    for (const p of (prodsData ?? []) as Product[]) {
      productMap.set(p.id, p);
    }
  }

  const products = links
    .map((l) => productMap.get(l.product_id))
    .filter((p): p is Product => Boolean(p));

  return { ...offer, products };
}

export function getCachedActiveOffers(): Promise<OfferWithProducts[]> {
  return unstable_cache(
    async () => {
      const client = createPublicSupabaseClient();
      if (!client) return [];
      return getActiveOffers(client);
    },
    ["catalog-active-offers"],
    {
      tags: ["catalog", "offers", "products"],
      revalidate: OFFERS_REVALIDATE_SECONDS,
    },
  )();
}

export function getCachedOfferBySlug(
  slug: string,
): Promise<OfferWithProducts | null> {
  return unstable_cache(
    async () => {
      const client = createPublicSupabaseClient();
      if (!client) return null;
      return getOfferBySlug(client, slug);
    },
    ["catalog-offer-by-slug", slug],
    {
      tags: ["catalog", "offers", `offer-${slug}`, "products"],
      revalidate: OFFERS_REVALIDATE_SECONDS,
    },
  )();
}

/** Resolves an active offer by slug with a direct DB fallback on cache miss so newly created offers never return a stale 404. */
export async function resolveOfferBySlug(
  slug: string,
): Promise<OfferWithProducts | null> {
  const cached = await getCachedOfferBySlug(slug);
  if (cached) return cached;
  const client = createPublicSupabaseClient();
  if (!client) return null;
  return getOfferBySlug(client, slug);
}
