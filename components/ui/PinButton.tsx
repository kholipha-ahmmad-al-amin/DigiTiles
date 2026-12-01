"use client";

import React from "react";
import { Bookmark } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { usePins } from "@/lib/pins";

export function PinButton({ listingId, className = "" }: { listingId: string; className?: string }) {
  const { locale } = useApp();
  const { isPinned, togglePin } = usePins();
  const pinned = isPinned(listingId);

  return (
    <button
      type="button"
      aria-pressed={pinned}
      aria-label={
        pinned
          ? locale === "bn" ? "সেভ করা থেকে সরান" : "Remove from saved"
          : locale === "bn" ? "পিন বোর্ডে সেভ করুন" : "Save to pin board"
      }
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        togglePin(listingId);
      }}
      className={`pin-button ${className}`}
    >
      <Bookmark className="w-4 h-4" fill={pinned ? "currentColor" : "none"} aria-hidden="true" />
    </button>
  );
}
