"use server";

import { createClient } from "@/lib/supabase/server";
import type { ProductStatus } from "@/features/catalog/lib/catalog";
import { revalidateCatalogCache } from "@/features/catalog/lib/catalog-cache";
import {
  createOffer,
  deleteOffer,
  updateOffer,
  updateOfferStatus,
  type OfferInput,
  type OfferMutationResult,
} from "@/features/admin/lib/offers/offers";

export async function createOfferAction(
  input: OfferInput,
): Promise<OfferMutationResult> {
  const supabase = await createClient();
  const res = await createOffer(supabase, input);
  if (res.ok) revalidateCatalogCache();
  return res;
}

export async function updateOfferAction(
  id: string,
  input: OfferInput,
): Promise<OfferMutationResult> {
  const supabase = await createClient();
  const res = await updateOffer(supabase, id, input);
  if (res.ok) revalidateCatalogCache();
  return res;
}

export async function toggleOfferStatusAction(
  id: string,
  status: ProductStatus,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const supabase = await createClient();
  const res = await updateOfferStatus(supabase, id, status);
  if (res.ok) revalidateCatalogCache();
  return res;
}

export async function deleteOfferAction(
  id: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const supabase = await createClient();
  const res = await deleteOffer(supabase, id);
  if (res.ok) revalidateCatalogCache();
  return res;
}
