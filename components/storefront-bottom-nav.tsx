"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Ellipsis,
  Headset,
  Home,
  LayoutGrid,
  LogIn,
  LogOut,
  PackageSearch,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Tag,
  User,
  X,
} from "lucide-react";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { useStorefrontMode } from "@/components/mode-switcher";
import { useCustomerAuth } from "@/features/auth/components/customer-auth-provider";
import { cartCount, useCartStore } from "@/features/cart/lib/cart";
import { useLanguage } from "@/lib/i18n";

const GUIDE_ROUTES = [
  "/offers",
  "/track",
  "/support",
  "/login",
  "/size-guide",
  "/shipping-delivery",
  "/returns-policy",
  "/faq",
  "/about",
  "/privacy-policy",
];

const QUICK_GUIDES: { href: string; labelAr: string; labelEn: string }[] = [
  { href: "/size-guide", labelAr: "دليل المقاسات", labelEn: "Size Guide" },
  {
    href: "/shipping-delivery",
    labelAr: "الشحن والتوصيل",
    labelEn: "Shipping & Delivery",
  },
  {
    href: "/returns-policy",
    labelAr: "الاستبدال والاسترجاع",
    labelEn: "Returns Policy",
  },
  { href: "/faq", labelAr: "الأسئلة الشائعة", labelEn: "FAQ" },
  { href: "/about", labelAr: "عن المتجر", labelEn: "About elloll" },
];

export function StorefrontBottomNav() {
  const pathname = usePathname();
  const { t, locale, dir } = useLanguage();
  const isAr = locale === "ar";
  const { mode } = useStorefrontMode();
  const { user, signOut } = useCustomerAuth();
  const items = useCartStore((state) => state.items);
  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const [moreOpen, setMoreOpen] = useState(false);

  const count = hasHydrated ? cartCount(items) : 0;
  const showCartBadge = hasHydrated && count > 0;

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!moreOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMoreOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [moreOpen]);

  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/auth") ||
    (mode === "chat_only" && pathname === "/")
  ) {
    return null;
  }

  const isHome = pathname === "/" && !moreOpen;
  const isCollections = pathname.startsWith("/collections") && !moreOpen;
  const isProducts = pathname.startsWith("/products") && !moreOpen;
  const isCart =
    (pathname === "/cart" || pathname === "/checkout") && !moreOpen;
  const isMore =
    moreOpen || GUIDE_ROUTES.some((route) => pathname.startsWith(route));

  const tabClass = (active: boolean) =>
    `relative flex h-full flex-col items-center justify-center gap-0.5 text-[11px] transition-colors ${
      active
        ? "font-bold text-amber-500"
        : "font-medium text-muted-foreground hover:text-foreground"
    }`;

  const pillClass = (active: boolean) =>
    `relative flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
      active ? "bg-amber-500/12" : ""
    }`;

  return (
    <>
      <nav
        dir={dir}
        aria-label={isAr ? "شريط التنقل السفلي" : "Mobile bottom navigation"}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg md:hidden"
      >
        <div className="mx-auto grid h-16 max-w-md grid-cols-5 items-center">
          <Link
            href="/"
            onClick={() => setMoreOpen(false)}
            className={tabClass(isHome)}
          >
            {isHome && (
              <span className="absolute top-0 h-0.5 w-8 rounded-full bg-amber-500" />
            )}
            <span className={pillClass(isHome)}>
              <Home className="h-5 w-5" />
            </span>
            <span className="truncate">{t("home")}</span>
          </Link>

          <Link
            href="/collections"
            onClick={() => setMoreOpen(false)}
            className={tabClass(isCollections)}
          >
            {isCollections && (
              <span className="absolute top-0 h-0.5 w-8 rounded-full bg-amber-500" />
            )}
            <span className={pillClass(isCollections)}>
              <LayoutGrid className="h-5 w-5" />
            </span>
            <span className="truncate">{t("collections")}</span>
          </Link>

          <Link
            href="/products"
            onClick={() => setMoreOpen(false)}
            className={tabClass(isProducts)}
          >
            {isProducts && (
              <span className="absolute top-0 h-0.5 w-8 rounded-full bg-amber-500" />
            )}
            <span className={pillClass(isProducts)}>
              <ShoppingBag className="h-5 w-5" />
            </span>
            <span className="truncate">{t("products")}</span>
          </Link>

          <Link
            href="/cart"
            onClick={() => setMoreOpen(false)}
            aria-label={`${t("cart")}, ${count}`}
            className={tabClass(isCart)}
          >
            {isCart && (
              <span className="absolute top-0 h-0.5 w-8 rounded-full bg-amber-500" />
            )}
            <span className={pillClass(isCart)}>
              <ShoppingCart className="h-5 w-5" />
              {showCartBadge && (
                <span className="absolute -top-0.5 end-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold leading-none text-black">
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </span>
            <span className="truncate">{t("cart")}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            aria-expanded={moreOpen}
            aria-haspopup="dialog"
            aria-controls="store-more-sheet"
            className={tabClass(isMore)}
          >
            {isMore && (
              <span className="absolute top-0 h-0.5 w-8 rounded-full bg-amber-500" />
            )}
            <span className={pillClass(isMore)}>
              <Ellipsis className="h-5 w-5" />
            </span>
            <span className="truncate">{isAr ? "المزيد" : "More"}</span>
          </button>
        </div>
      </nav>

      {moreOpen &&
        createPortal(
          <div className="md:hidden" dir={dir}>
            <button
              type="button"
              aria-label={t("closeMenu")}
              onClick={() => setMoreOpen(false)}
              className="fixed inset-0 bottom-16 z-40 bg-black/60 backdrop-blur-xs"
            />
            <div
              id="store-more-sheet"
              role="dialog"
              aria-modal="true"
              aria-label={isAr ? "المزيد والخدمات" : "More & Services"}
              className="fixed inset-x-0 bottom-16 z-50 mx-auto max-h-[72dvh] overflow-y-auto rounded-t-3xl border-t border-border bg-background p-4 pb-6 shadow-2xl"
            >
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-muted-foreground/30" />

              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-bold text-foreground">
                  {isAr ? "المزيد والخدمات" : "More & Services"}
                </h2>
                <button
                  type="button"
                  onClick={() => setMoreOpen(false)}
                  aria-label={t("closeMenu")}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/offers"
                  onClick={() => setMoreOpen(false)}
                  className="col-span-2 flex items-center justify-between gap-2.5 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs font-bold text-amber-500 transition-colors hover:bg-amber-500/15"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-500">
                      <Tag className="h-4 w-4" />
                    </span>
                    <span>
                      {isAr ? "العروض والتخفيضات" : "Offers & Deals"}
                    </span>
                  </span>
                  <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-black">
                    {isAr ? "جديد" : "NEW"}
                  </span>
                </Link>

                <Link
                  href="/track"
                  onClick={() => setMoreOpen(false)}
                  className="flex items-center gap-2.5 rounded-2xl border border-border bg-card p-3 text-xs font-semibold text-foreground transition-colors hover:border-amber-500/50"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/12 text-amber-500">
                    <PackageSearch className="h-4 w-4" />
                  </span>
                  <span className="truncate">{t("trackOrder")}</span>
                </Link>

                <Link
                  href="/support"
                  onClick={() => setMoreOpen(false)}
                  className="flex items-center gap-2.5 rounded-2xl border border-border bg-card p-3 text-xs font-semibold text-foreground transition-colors hover:border-amber-500/50"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/12 text-amber-500">
                    <Headset className="h-4 w-4" />
                  </span>
                  <span className="truncate">{t("support")}</span>
                </Link>

                {user ? (
                  <div className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-card p-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/12 text-amber-500">
                        <User className="h-4 w-4" />
                      </span>
                      <span className="truncate text-xs font-semibold text-foreground">
                        {user.name}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setMoreOpen(false);
                        void signOut();
                      }}
                      aria-label={isAr ? "تسجيل الخروج" : "Sign out"}
                      className="shrink-0 rounded-lg p-1 text-destructive hover:bg-destructive/10"
                    >
                      <LogOut className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setMoreOpen(false)}
                    className="flex items-center gap-2.5 rounded-2xl border border-border bg-card p-3 text-xs font-semibold text-foreground transition-colors hover:border-amber-500/50"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/12 text-amber-500">
                      <LogIn className="h-4 w-4" />
                    </span>
                    <span className="truncate">
                      {isAr ? "تسجيل الدخول" : "Sign in"}
                    </span>
                  </Link>
                )}

                <a
                  href="/elloll.apk"
                  download="elloll.apk"
                  onClick={() => setMoreOpen(false)}
                  className="flex items-center gap-2.5 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs font-semibold text-amber-500 transition-colors hover:bg-amber-500/15"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-500">
                    <Smartphone className="h-4 w-4" />
                  </span>
                  <span className="truncate">
                    {isAr ? "تطبيق الأندرويد APK" : "Android APK"}
                  </span>
                </a>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-border/70 pt-3">
                {QUICK_GUIDES.map((guide) => {
                  const active = pathname === guide.href;
                  return (
                    <Link
                      key={guide.href}
                      href={guide.href}
                      onClick={() => setMoreOpen(false)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? "border-amber-500/50 bg-amber-500/10 text-amber-500 font-semibold"
                          : "border-border bg-card text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {isAr ? guide.labelAr : guide.labelEn}
                    </Link>
                  );
                })}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3">
                <LanguageSwitcher />
                <ThemeSwitcher />
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
