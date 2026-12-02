import { listAdminOffers } from "@/features/admin/lib/offers/offers";
import { listAdminProducts } from "@/features/admin/lib/products/products";
import { OffersManager } from "@/features/admin/components/offers-manager";
import { createClient } from "@/lib/supabase/server";

export default async function AdminOffersPage() {
  const supabase = await createClient();
  const [offers, products] = await Promise.all([
    listAdminOffers(supabase),
    listAdminProducts(supabase),
  ]);

  return <OffersManager initialOffers={offers} products={products} />;
}
