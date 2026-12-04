"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, TrendingUp } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import type { DemandIntelligenceReport } from "@/lib/demand-intelligence";

const RISK_STYLES: Record<string, string> = {
  OUT_OF_STOCK: "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200",
  HIGH: "bg-orange-100 text-orange-900 dark:bg-orange-950 dark:text-orange-200",
  MEDIUM: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  LOW: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
};

const CLASS_STYLES: Record<string, string> = {
  FAST: "bg-accent/10 text-accent",
  STEADY: "bg-accent-teal/10 text-accent-teal",
  SLOW: "bg-muted text-secondary",
  NO_DEMAND: "bg-muted text-subtle",
};

export function DemandIntelligence() {
  const { locale } = useApp();
  const [report, setReport] = useState<DemandIntelligenceReport | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/dealer/demand", { cache: "no-store" })
      .then((res) => res.json())
      .then((json) => {
        if (cancelled) return;
        if (json.ok && json.data) setReport(json.data);
        else setFailed(true);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (failed) return null;

  const bn = locale === "bn";
  const s = report?.summary;

  return (
    <div className="bg-surface border border-hairline rounded-lg p-6 space-y-4">
      <div className="flex items-center justify-between border-b border-hairline pb-3">
        <h2 className="text-base font-bold text-ink flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-accent" />
          <span>{bn ? "ডিমান্ড ইন্টেলিজেন্স (SKU ভেলোসিটি)" : "Demand Intelligence (SKU Velocity)"}</span>
        </h2>
        {report && (
          <span className="text-[11px] font-mono text-subtle">
            {bn
              ? `শেষ ${report.windowDays} দিন · রিঅর্ডার টার্গেট ${report.replenishmentWeeks} সপ্তাহের কভার`
              : `Trailing ${report.windowDays}d · reorder target ${report.replenishmentWeeks}-week cover`}
          </span>
        )}
      </div>

      {!report ? (
        <p className="text-xs text-secondary">{bn ? "লোড হচ্ছে..." : "Loading..."}</p>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded bg-canvas border border-hairline p-3">
              <div className="text-lg font-mono font-bold text-ink tabular-nums">
                {s?.totalVelocityBoxesPerWeek ?? 0}
              </div>
              <div className="text-[11px] text-subtle">
                {bn ? "বক্স/সপ্তাহ (মোট ভেলোসিটি)" : "boxes/week total velocity"}
              </div>
            </div>
            <div className="rounded bg-canvas border border-hairline p-3">
              <div className="text-lg font-mono font-bold text-ink tabular-nums">
                {s?.fastMovers ?? 0}
              </div>
              <div className="text-[11px] text-subtle">
                {bn ? "ফাস্ট মুভার SKU" : "fast movers"}
              </div>
            </div>
            <div className="rounded bg-canvas border border-hairline p-3">
              <div className="text-lg font-mono font-bold text-ink tabular-nums">
                {s?.atRiskSkus ?? 0}
              </div>
              <div className="text-[11px] text-subtle">
                {bn ? "স্টকআউট ঝুঁকিতে" : "at stockout risk"}
              </div>
            </div>
            <div className="rounded bg-canvas border border-hairline p-3">
              <div className="text-lg font-mono font-bold text-ink tabular-nums">
                {s?.outOfStockSkus ?? 0}
              </div>
              <div className="text-[11px] text-subtle">
                {bn ? "স্টক শেষ" : "out of stock"}
              </div>
            </div>
          </div>

          {report.summary.atRiskSkus > 0 && (
            <p className="text-[11px] text-orange-700 dark:text-orange-300 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              {bn
                ? "উচ্চ ভেলোসিটি SKU-গুলোর days of cover কম, রিঅর্ডারের পরামর্শ নিচের টেবিলে দেখুন।"
                : "High-velocity SKUs below cover thresholds, review reorder suggestions below."}
            </p>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-left text-subtle border-b border-hairline">
                  <th className="py-2 pr-3 font-semibold">{bn ? "SKU" : "SKU"}</th>
                  <th className="py-2 pr-3 font-semibold">{bn ? "ভেলোসিটি" : "Velocity"}</th>
                  <th className="py-2 pr-3 font-semibold">{bn ? "ট্রেন্ড" : "Trend"}</th>
                  <th className="py-2 pr-3 font-semibold">{bn ? "স্টক" : "Stock"}</th>
                  <th className="py-2 pr-3 font-semibold">{bn ? "কভার (দিন)" : "Cover (days)"}</th>
                  <th className="py-2 pr-3 font-semibold">{bn ? "ঝুঁকি" : "Risk"}</th>
                  <th className="py-2 font-semibold">{bn ? "রিঅর্ডার" : "Reorder"}</th>
                </tr>
              </thead>
              <tbody>
                {report.signals.slice(0, 12).map((sig) => (
                  <tr key={sig.listingId} className="border-b border-hairline/60 last:border-0">
                    <td className="py-2 pr-3">
                      <div className="font-mono font-bold text-ink">{sig.sku}</div>
                      <div className="text-subtle">{bn ? sig.titleBn : sig.titleEn}</div>
                    </td>
                    <td className="py-2 pr-3 tabular-nums">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${CLASS_STYLES[sig.velocityClass]}`}>
                        {sig.velocityClass}
                      </span>
                      <span className="ml-1.5 text-ink font-semibold">
                        {sig.velocityBoxesPerWeek}/wk
                      </span>
                    </td>
                    <td className="py-2 pr-3 tabular-nums text-ink">
                      {sig.trendPercent === null ? "-" : `${sig.trendPercent > 0 ? "+" : ""}${sig.trendPercent}%`}
                    </td>
                    <td className="py-2 pr-3 tabular-nums text-ink">{sig.stockOnHandBoxes}</td>
                    <td className="py-2 pr-3 tabular-nums text-ink">{sig.daysOfCover ?? "-"}</td>
                    <td className="py-2 pr-3">
                      <span className={`px-2 py-0.5 rounded font-semibold ${RISK_STYLES[sig.stockoutRisk]}`}>
                        {sig.stockoutRisk}
                      </span>
                    </td>
                    <td className="py-2 tabular-nums font-semibold text-ink">
                      {sig.suggestedReorderBoxes > 0 ? sig.suggestedReorderBoxes : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-[11px] text-subtle leading-relaxed">
            {bn
              ? "পদ্ধতি: কনফার্মড অর্ডারের বক্স ভেলোসিটি (শেষ ২৮ দিন বনাম পূর্ববর্তী ২৮ দিন), বর্তমান স্টক থেকে days-of-cover, এবং ৮ সপ্তাহের কভার টার্গেটে রিঅর্ডার পরামর্শ। এটি একটি planning signal, প্রশিক্ষিত ML forecast নয়।"
              : report.method}
          </p>
        </>
      )}
    </div>
  );
}
