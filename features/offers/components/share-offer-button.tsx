"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getStorefrontOfferUrl } from "@/features/offers/lib/offers";
import { useLanguage } from "@/lib/i18n";

export function ShareOfferButton({
  slug,
  title,
  variant = "compact",
}: {
  slug: string;
  title: string;
  variant?: "compact" | "bar";
}) {
  const { locale } = useLanguage();
  const isAr = locale === "ar";
  const [copied, setCopied] = useState(false);

  const shareUrl = getStorefrontOfferUrl(slug);
  const shareText = isAr
    ? `شاهد عرض "${title}" على متجر elloll:`
    : `Check out "${title}" on elloll:`;

  async function handleCopy(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  }

  async function handleNativeShare(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // fallback to copy
      }
    }
    await handleCopy(e);
  }

  if (variant === "compact") {
    return (
      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={(e) => void handleCopy(e)}
          aria-label={isAr ? `نسخ رابط ${title}` : `Copy link for ${title}`}
          title={isAr ? "نسخ رابط العرض" : "Copy offer link"}
          className="h-8 gap-1.5 px-2.5 text-xs"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-500" />
              <span className="text-emerald-500">
                {isAr ? "تم النسخ" : "Copied"}
              </span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>{isAr ? "نسخ الرابط" : "Copy link"}</span>
            </>
          )}
        </Button>

        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={(e) => void handleNativeShare(e)}
          aria-label={isAr ? `مشاركة ${title}` : `Share ${title}`}
          title={isAr ? "مشاركة العرض" : "Share offer"}
          className="h-8 w-8"
        >
          <Share2 className="h-3.5 w-3.5 text-amber-500" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={(e) => void handleCopy(e)}
        className="gap-1.5"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4 text-emerald-500" />
            <span className="text-emerald-500">
              {isAr ? "تم نسخ رابط العرض" : "Offer link copied"}
            </span>
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" />
            <span>{isAr ? "نسخ رابط العرض" : "Copy offer link"}</span>
          </>
        )}
      </Button>

      <Button
        type="button"
        variant="default"
        size="sm"
        onClick={(e) => void handleNativeShare(e)}
        className="gap-1.5"
      >
        <Share2 className="h-4 w-4" />
        <span>{isAr ? "مشاركة العرض" : "Share offer"}</span>
      </Button>
    </div>
  );
}
