"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/api";
import { directionsLink, prettyPhone, telLink, whatsappLink } from "@/lib/links";
import type { Business } from "@/lib/types";
import { DirectionsIcon, PhoneIcon, WhatsAppIcon } from "./icons";

/** Bar fixed to the bottom of the screen on phones so contact is always one tap away. */
export function MobileContactBar({ business }: { business: Business }) {
  if (business.bookable || !business.phone) {
    return business.bookable ? (
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 p-3 backdrop-blur lg:hidden">
        <a href={`/b/${business.slug}/book`} className="mx-auto block max-w-md rounded-lg bg-sun-400 py-3 text-center font-semibold text-navy-950">
          Book now{business.fromPrice ? ` · from KSh ${business.fromPrice.toLocaleString("en-KE")}` : ""}
        </a>
      </div>
    ) : null;
  }
  const phone = business.phone;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 p-3 backdrop-blur lg:hidden">
      <div className="mx-auto grid max-w-md grid-cols-2 gap-2">
        <a
          href={whatsappLink(business)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent(business.id, "whatsapp")}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-whatsapp py-3 font-medium text-white"
        >
          <WhatsAppIcon /> WhatsApp
        </a>
        <a
          href={telLink(phone)}
          onClick={() => trackEvent(business.id, "call")}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-sun-400 py-3 font-medium text-navy-950"
        >
          <PhoneIcon /> Call
        </a>
      </div>
    </div>
  );
}

/** Call / WhatsApp / Directions buttons. Each click is counted for the owner's stats. */
export function ContactButtons({
  business,
  size = "md",
  trackView = false,
}: {
  business: Business;
  size?: "sm" | "md";
  trackView?: boolean;
}) {
  useEffect(() => {
    if (trackView) trackEvent(business.id, "view");
  }, [trackView, business.id]);

  if (!business.phone) return null;
  const phone = business.phone;
  const pad = size === "sm" ? "px-3 py-2 text-sm" : "px-4 py-3 text-base";
  const btn = `inline-flex items-center justify-center gap-2 rounded-lg font-medium shadow-sm transition ${pad}`;

  return (
    <div className={size === "sm" ? "flex flex-wrap gap-2" : "grid gap-3"}>
      <a
        href={whatsappLink(business)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent(business.id, "whatsapp")}
        className={`${btn} bg-whatsapp text-white hover:bg-whatsapp-dark`}
      >
        <WhatsAppIcon /> WhatsApp
      </a>
      <a
        href={telLink(phone)}
        onClick={() => trackEvent(business.id, "call")}
        className={`${btn} bg-sun-400 text-navy-950 hover:bg-sun-500`}
      >
        <PhoneIcon /> {size === "sm" ? "Call" : `Call ${prettyPhone(phone)}`}
      </a>
      <a
        href={directionsLink(business)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent(business.id, "directions")}
        className={`${btn} border border-navy-200 bg-white text-navy-800 hover:bg-navy-50`}
      >
        <DirectionsIcon /> Directions
      </a>
    </div>
  );
}
