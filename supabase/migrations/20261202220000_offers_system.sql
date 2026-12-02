-- Offers & Deals system with shareable links and Admin management
CREATE TABLE IF NOT EXISTS public.offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title varchar(200) NOT NULL,
  title_en varchar(200),
  slug varchar(160) NOT NULL UNIQUE,
  description text,
  description_en text,
  badge_text varchar(60),
  discount_percent integer CHECK (discount_percent IS NULL OR (discount_percent >= 0 AND discount_percent <= 95)),
  banner_url text,
  starts_at timestamptz,
  ends_at timestamptz,
  status product_status NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.offer_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  offer_id uuid NOT NULL REFERENCES public.offers(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  sort_order integer NOT NULL DEFAULT 0,
  UNIQUE (offer_id, product_id)
);

CREATE INDEX IF NOT EXISTS offers_slug_idx ON public.offers(slug);
CREATE INDEX IF NOT EXISTS offers_status_created_idx ON public.offers(status, created_at DESC);
CREATE INDEX IF NOT EXISTS offer_products_offer_id_idx ON public.offer_products(offer_id);
CREATE INDEX IF NOT EXISTS offer_products_product_id_idx ON public.offer_products(product_id);

ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offer_products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Offers are readable when active or by admin" ON public.offers;
CREATE POLICY "Offers are readable when active or by admin"
  ON public.offers FOR SELECT
  USING (status = 'active' OR public.is_admin());

DROP POLICY IF EXISTS "Admins can insert offers" ON public.offers;
CREATE POLICY "Admins can insert offers"
  ON public.offers FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update offers" ON public.offers;
CREATE POLICY "Admins can update offers"
  ON public.offers FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete offers" ON public.offers;
CREATE POLICY "Admins can delete offers"
  ON public.offers FOR DELETE
  USING (public.is_admin());

DROP POLICY IF EXISTS "Offer products are publicly readable" ON public.offer_products;
CREATE POLICY "Offer products are publicly readable"
  ON public.offer_products FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins can insert offer products" ON public.offer_products;
CREATE POLICY "Admins can insert offer products"
  ON public.offer_products FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update offer products" ON public.offer_products;
CREATE POLICY "Admins can update offer products"
  ON public.offer_products FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete offer products" ON public.offer_products;
CREATE POLICY "Admins can delete offer products"
  ON public.offer_products FOR DELETE
  USING (public.is_admin());

GRANT SELECT ON public.offers TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.offers TO authenticated;

GRANT SELECT ON public.offer_products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.offer_products TO authenticated;

-- Seed an initial sample active offer so /offers is immediately populated
INSERT INTO public.offers (
  title,
  title_en,
  slug,
  description,
  description_en,
  badge_text,
  discount_percent,
  status
)
VALUES (
  'عروض الشتاء المختارة',
  'Winter Featured Deals',
  'winter-deals',
  'تشكيلة مختارة من أفضل الهوديز والسويت شيرتات الشتوية بأسعار مميزة وشحن سريع لجميع محافظات مصر.',
  'Curated winter hoodies and sweatshirts at great prices with fast nationwide delivery across Egypt.',
  'عرض خاص',
  20,
  'active'
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.offer_products (offer_id, product_id, sort_order)
SELECT o.id, p.id, row_number() OVER (ORDER BY p.created_at DESC) - 1
FROM public.offers o
CROSS JOIN LATERAL (
  SELECT id, created_at
  FROM public.products
  WHERE status = 'active'
  ORDER BY created_at DESC
  LIMIT 4
) p
WHERE o.slug = 'winter-deals'
ON CONFLICT (offer_id, product_id) DO NOTHING;
