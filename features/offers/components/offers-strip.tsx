import { getCachedActiveOffers } from "@/features/offers/lib/offers";
import { hasEnvVars } from "@/lib/utils";
import { OffersStripView } from "@/features/offers/components/offers-strip-view";

export async function ActiveOffersStrip() {
  if (!hasEnvVars) return null;

  const offers = await getCachedActiveOffers();
  if (offers.length === 0) return null;

  return <OffersStripView offers={offers} />;
}
