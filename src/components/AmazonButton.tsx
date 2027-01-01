"use client";

import { useEffect, useState } from "react";
import {
  buildAmazonAffiliateUrl,
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonLinkInput,
  type AmazonRegion,
} from "@/lib/amazon";

interface AmazonButtonProps extends AmazonLinkInput {
  label?: string;
  className?: string;
  directUrlES?: string | null;
  regionOverride?: AmazonRegion;
}

export default function AmazonButton({
  queryES,
  queryUS,
  asinES,
  asinUS,
  label = "Ver en Amazon",
  className = "",
  directUrlES,
  regionOverride,
}: AmazonButtonProps) {
  const [detectedRegion, setDetectedRegion] = useState<AmazonRegion>("ES");

  useEffect(() => {
    if (regionOverride) return;
    setDetectedRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setDetectedRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, [regionOverride]);

  const region = regionOverride ?? detectedRegion;
  const href =
    region === "ES" && directUrlES && /amazon\.es/i.test(directUrlES)
      ? directUrlES
      : buildAmazonAffiliateUrl({ queryES, queryUS, asinES, asinUS }, region);
  const storeTag = region === "ES" ? "Amazon.es" : "Amazon.com";

  return (
    <a
      href={href}
      target="_blank"
      rel="nofollow sponsored"
      className={
        className ||
        "inline-flex min-h-[48px] max-w-full items-center justify-center gap-2 rounded-full bg-[#c8101a] px-5 py-2.5 text-sm font-black tracking-tight text-white transition-all duration-300 hover:scale-[1.03] hover:bg-[#a90c15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8101a] focus-visible:ring-offset-2 sm:px-6"
      }
    >
      <span>{label}</span>
      <span className="shrink-0 rounded-full bg-black/20 px-2 py-0.5 text-[11px] font-semibold">
        {storeTag}
      </span>
    </a>
  );
}
