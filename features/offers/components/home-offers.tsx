import { getCachedActiveOffers } from "@/features/offers/lib/offers";
import { hasEnvVars } from "@/lib/utils";
import { HomeOffersView } from "@/features/offers/components/home-offers-view";

export async function HomeOffers() {
  if (!hasEnvVars) return null;

  const offers = await getCachedActiveOffers();
  if (offers.length === 0) return null;

  return <HomeOffersView offers={offers} />;
}
