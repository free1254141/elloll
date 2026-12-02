import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { StorefrontHeader } from "@/components/storefront-header";
import { OffersHubView } from "@/features/offers/components/offers-hub-view";
import { getCachedActiveOffers } from "@/features/offers/lib/offers";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  getSiteUrl,
} from "@/lib/seo";
import { hasEnvVars } from "@/lib/utils";

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: "/offers",
  title: "العروض والتخفيضات الحصرية في مصر | elloll",
  description:
    "اكتشف أحدث عروض وتخفيضات متجر elloll على الهوديز، السويت شيرتات، البنطلونات، والأحذية مع دفع عند الاستلام وشحن سريع لجميع محافظات مصر.",
  keywords: [
    "عروض elloll",
    "تخفيضات ملابس مصر",
    "عروض ملابس شبابي",
    "خصومات هوديز وسويت شيرتات",
    "elloll offers",
  ],
});

export default async function OffersPage() {
  const offers = hasEnvVars ? await getCachedActiveOffers() : [];
  const baseUrl = getSiteUrl();

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "عروض وتخفيضات متجر elloll",
      url: `${baseUrl}/offers`,
      inLanguage: "ar-EG",
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: offers.map((o, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: o.title,
        url: `${baseUrl}/offers/${encodeURIComponent(o.slug)}`,
      })),
    },
    buildBreadcrumbJsonLd([
      { name: "الرئيسية", path: "/" },
      { name: "العروض", path: "/offers" },
    ]),
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <StorefrontHeader />
      <main className="flex-1">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <OffersHubView offers={offers} />
      </main>
      <SiteFooter />
    </div>
  );
}
