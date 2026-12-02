import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { StorefrontHeader } from "@/components/storefront-header";
import { OfferDetailView } from "@/features/offers/components/offer-detail-view";
import { getCachedFeaturedCategories } from "@/features/catalog/lib/catalog-cache";
import {
  getCachedActiveOffers,
  resolveOfferBySlug,
} from "@/features/offers/lib/offers";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  getSiteUrl,
} from "@/lib/seo";
import { hasEnvVars } from "@/lib/utils";

export const revalidate = 300;

export async function generateStaticParams() {
  if (!hasEnvVars) return [];
  try {
    const offers = await getCachedActiveOffers();
    return offers.map((o) => ({ slug: o.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const decoded = decodeURIComponent(slug);
  const offer = hasEnvVars ? await resolveOfferBySlug(decoded) : null;

  if (!offer) {
    return buildPageMetadata({
      path: `/offers/${decoded}`,
      title: "العرض غير موجود — elloll",
      description: "عذراً، هذا العرض غير متاح حالياً في متجر elloll.",
      noIndex: true,
    });
  }

  return buildPageMetadata({
    path: `/offers/${offer.slug}`,
    title: `${offer.title} | عروض elloll`,
    description:
      offer.description ||
      `تصفح ${offer.title} في متجر elloll بأسعار الجنيه المصري مع الدفع عند الاستلام وشحن لجميع محافظات مصر.`,
    keywords: [offer.title, "عروض elloll", "تخفيضات ملابس مصر", "elloll"],
  });
}

export default async function OfferDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const decoded = decodeURIComponent(slug);
  const [offer, categories] = hasEnvVars
    ? await Promise.all([
        resolveOfferBySlug(decoded),
        getCachedFeaturedCategories(),
      ])
    : [null, []];

  if (!offer) {
    notFound();
  }

  const baseUrl = getSiteUrl();
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: offer.title,
      description: offer.description || offer.title,
      url: `${baseUrl}/offers/${encodeURIComponent(offer.slug)}`,
      inLanguage: "ar-EG",
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: offer.products.map((p, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${baseUrl}/products/${p.id}`,
        name: p.name,
      })),
    },
    buildBreadcrumbJsonLd([
      { name: "الرئيسية", path: "/" },
      { name: "العروض", path: "/offers" },
      { name: offer.title, path: `/offers/${offer.slug}` },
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
        <OfferDetailView offer={offer} categories={categories} />
      </main>
      <SiteFooter />
    </div>
  );
}
