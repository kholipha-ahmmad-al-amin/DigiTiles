"use client";

import React, { useEffect, useRef, useState } from "react";
import { Camera, RotateCcw, Save } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { usePins } from "@/lib/pins";
import { VISUALIZER_COPY as copy } from "@/lib/i18n-visualizer";
import type { DealerListing } from "@/lib/types";

type ArState = "idle" | "requesting" | "active" | "denied" | "unsupported";

const ROTATIONS = [0, 90, 180, 270] as const;
const SCALES = [0.75, 1, 1.25, 1.5] as const;

export function ArPreview({
  listing,
  onExitTo3d,
}: {
  listing: DealerListing;
  onExitTo3d: () => void;
}) {
  const { locale } = useApp();
  const { isPinned, togglePin } = usePins();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [state, setState] = useState<ArState>(() =>
    typeof navigator !== "undefined" &&
    typeof navigator.mediaDevices?.getUserMedia === "function"
      ? "idle"
      : "unsupported"
  );
  const [scale, setScale] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [saved, setSaved] = useState(false);

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  useEffect(() => stopStream, []);

  const startCamera = async () => {
    setState("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setState("active");
    } catch {
      setState("denied");
    }
  };

  const reset = () => {
    setScale(1);
    setRotation(0);
  };

  const pinned = isPinned(listing.id);
  const material = locale === "bn" ? listing.titleBn : listing.titleEn;

  if (state === "denied" || state === "unsupported") {
    return (
      <div className="space-y-4 rounded-lg border border-hairline bg-canvas p-6">
        <h3 className="flex items-center gap-2 text-base font-bold text-ink">
          <Camera className="h-5 w-5 text-accent" aria-hidden="true" />
          {copy.ar.title[locale]}
        </h3>
        <div className="rounded border border-hairline bg-surface p-4 text-sm text-ink">
          <p className="font-semibold">{copy.ar.deniedTitle[locale]}</p>
          <p className="mt-1 text-secondary">{copy.ar.deniedBody[locale]}</p>
        </div>
        <button
          type="button"
          onClick={onExitTo3d}
          className="min-h-11 rounded bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
        >
          {copy.ar.show3d[locale]}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-lg border border-hairline bg-black">
        {state === "active" ? (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="block aspect-video w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3">
              <span className="rounded bg-black/60 px-2.5 py-1 text-xs font-semibold text-white">
                {copy.ar.live[locale]}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded bg-accent-teal px-2.5 py-1 text-xs font-semibold text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-white" aria-hidden="true" />
                {copy.ar.surfaceDetected[locale]}
              </span>
            </div>
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{ transform: `translate(-50%, -50%) scale(${scale}) rotate(${rotation}deg)` }}
            >
              <div
                className="h-40 w-40 rounded border-4 border-accent/80 bg-accent/10 sm:h-56 sm:w-56"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(45deg, rgba(185,84,8,0.25) 0 8px, rgba(185,84,8,0.05) 8px 16px)",
                }}
                aria-hidden="true"
              />
            </div>
          </>
        ) : (
          <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 bg-canvas p-6 text-center">
            <Camera className="h-8 w-8 text-subtle" aria-hidden="true" />
            <p className="text-sm font-semibold text-ink">{copy.ar.subtitle[locale]}</p>
            <p className="max-w-md text-xs text-secondary">{copy.ar.hint[locale]}</p>
            {state === "requesting" ? (
              <p className="text-xs font-medium text-accent">{copy.ar.requesting[locale]}</p>
            ) : (
              <button
                type="button"
                onClick={startCamera}
                className="min-h-11 rounded bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
              >
                {copy.ar.start[locale]}
              </button>
            )}
          </div>
        )}
      </div>

      <div className="rounded-lg border border-hairline bg-surface p-4">
        <h3 className="text-sm font-bold text-ink">{copy.ar.controls[locale]}</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div className="rounded bg-canvas border border-hairline p-3">
            <div className="text-[11px] font-semibold text-subtle">{copy.ar.tile[locale]}</div>
            <div className="mt-1 truncate text-xs font-bold text-ink">{material}</div>
            <div className="font-mono text-[11px] text-secondary">{listing.dimensionsMm}</div>
          </div>
          <label className="block rounded bg-canvas border border-hairline p-3">
            <span className="text-[11px] font-semibold text-subtle">{copy.ar.scale[locale]}</span>
            <select
              value={String(scale)}
              onChange={(event) => setScale(Number(event.target.value))}
              className="mt-1 min-h-9 w-full rounded border border-hairline bg-surface px-2 text-xs text-ink"
            >
              {SCALES.map((value) => (
                <option key={value} value={value}>{value}x</option>
              ))}
            </select>
          </label>
          <div className="rounded bg-canvas border border-hairline p-3">
            <div className="text-[11px] font-semibold text-subtle">{copy.ar.rotation[locale]}</div>
            <div className="mt-1 flex gap-1">
              {ROTATIONS.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={rotation === value}
                  onClick={() => setRotation(value)}
                  className={`min-h-9 flex-1 rounded border px-1 font-mono text-[11px] ${
                    rotation === value
                      ? "border-accent bg-accent text-white"
                      : "border-hairline bg-surface text-ink"
                  }`}
                >
                  {value}°
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-11 items-center gap-2 rounded border border-hairline bg-muted px-4 py-2 text-sm font-semibold text-ink hover:bg-canvas"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {copy.ar.reset[locale]}
          </button>
          <button
            type="button"
            aria-pressed={pinned}
            onClick={() => {
              togglePin(listing.id);
              setSaved(true);
              window.setTimeout(() => setSaved(false), 2000);
            }}
            className={`inline-flex min-h-11 items-center gap-2 rounded px-4 py-2 text-sm font-semibold ${
              pinned
                ? "bg-accent-teal text-white"
                : "bg-accent text-white hover:bg-accent-hover"
            }`}
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {saved || pinned ? copy.ar.saved[locale] : copy.ar.save[locale]}
          </button>
        </div>
      </div>
    </div>
  );
}
