import type { DealerListing, Order, RuntimeDatabase } from "./types";

const DAY_MS = 24 * 60 * 60 * 1000;
const WINDOW_DAYS = 28;
const REPLENISHMENT_WEEKS = 8;
const MS_PER_WEEK = 7 * DAY_MS;

export type DemandVelocityClass = "FAST" | "STEADY" | "SLOW" | "NO_DEMAND";
export type StockoutRisk = "OUT_OF_STOCK" | "HIGH" | "MEDIUM" | "LOW";

export interface SkuDemandSignal {
  listingId: string;
  sku: string;
  titleEn: string;
  titleBn: string;
  categoryId: string;
  recentBoxes28d: number;
  previousBoxes28d: number;
  velocityBoxesPerWeek: number;
  trendPercent: number | null;
  stockOnHandBoxes: number;
  daysOfCover: number | null;
  stockoutRisk: StockoutRisk;
  velocityClass: DemandVelocityClass;
  suggestedReorderBoxes: number;
}

export interface DemandIntelligenceReport {
  generatedAt: string;
  windowDays: number;
  replenishmentWeeks: number;
  method: string;
  summary: {
    trackedSkus: number;
    fastMovers: number;
    steadyMovers: number;
    slowMovers: number;
    noDemand: number;
    atRiskSkus: number;
    outOfStockSkus: number;
    totalVelocityBoxesPerWeek: number;
  };
  signals: SkuDemandSignal[];
}

function isCountedOrder(order: Order): boolean {
  return order.state !== "CANCELLED";
}

function velocityClassFor(boxesPerWeek: number): DemandVelocityClass {
  if (boxesPerWeek <= 0) return "NO_DEMAND";
  if (boxesPerWeek >= 8) return "FAST";
  if (boxesPerWeek >= 2) return "STEADY";
  return "SLOW";
}

function stockoutRiskFor(stockOnHand: number, daysOfCover: number | null): StockoutRisk {
  if (stockOnHand <= 0) return "OUT_OF_STOCK";
  if (daysOfCover === null) return "LOW";
  if (daysOfCover < 14) return "HIGH";
  if (daysOfCover < 30) return "MEDIUM";
  return "LOW";
}

/**
 * Heuristic demand baseline computed from confirmed order item snapshots.
 * Trailing 28-day box velocity vs the prior 28 days, days-of-cover against
 * current stockBoxes, and a reorder suggestion sized to an 8-week cover.
 * This is a deterministic planning signal, not a trained forecast model.
 */
export function calculateDemandSignals(
  db: RuntimeDatabase,
  organizationId?: string,
  now: Date = new Date()
): DemandIntelligenceReport {
  const nowMs = now.getTime();
  const recentCutoff = nowMs - WINDOW_DAYS * DAY_MS;
  const previousCutoff = nowMs - 2 * WINDOW_DAYS * DAY_MS;

  const listings = db.listings.filter(
    (listing) => !organizationId || listing.organizationId === organizationId
  );
  const listingById = new Map(listings.map((listing) => [listing.id, listing]));

  const orders = db.orders.filter(
    (order) => isCountedOrder(order) && (!organizationId || order.organizationId === organizationId)
  );

  const recent = new Map<string, number>();
  const previous = new Map<string, number>();
  for (const order of orders) {
    const createdMs = Date.parse(order.createdAt);
    if (!Number.isFinite(createdMs) || createdMs < previousCutoff || createdMs > nowMs) continue;
    const bucket = createdMs >= recentCutoff ? recent : previous;
    for (const item of order.itemSnapshots) {
      if (!listingById.has(item.listingId) || !Number.isSafeInteger(item.quotedBoxes) || item.quotedBoxes <= 0) {
        continue;
      }
      bucket.set(item.listingId, (bucket.get(item.listingId) ?? 0) + item.quotedBoxes);
    }
  }

  const signals: SkuDemandSignal[] = listings.map((listing: DealerListing) => {
    const recentBoxes = recent.get(listing.id) ?? 0;
    const previousBoxes = previous.get(listing.id) ?? 0;
    const velocityBoxesPerWeek = recentBoxes / (WINDOW_DAYS / 7);
    const trendPercent =
      previousBoxes > 0
        ? Math.round(((recentBoxes - previousBoxes) / previousBoxes) * 1000) / 10
        : null;
    const stockOnHandBoxes = Math.max(0, Math.floor(listing.stockBoxes));
    const daysOfCover =
      velocityBoxesPerWeek > 0 ? Math.round((stockOnHandBoxes / velocityBoxesPerWeek) * 7 * 10) / 10 : null;
    const suggestedReorderBoxes =
      velocityBoxesPerWeek > 0
        ? Math.max(0, Math.ceil(velocityBoxesPerWeek * REPLENISHMENT_WEEKS - stockOnHandBoxes))
        : 0;
    return {
      listingId: listing.id,
      sku: listing.sku,
      titleEn: listing.titleEn,
      titleBn: listing.titleBn,
      categoryId: listing.categoryId,
      recentBoxes28d: recentBoxes,
      previousBoxes28d: previousBoxes,
      velocityBoxesPerWeek: Math.round(velocityBoxesPerWeek * 100) / 100,
      trendPercent,
      stockOnHandBoxes,
      daysOfCover,
      stockoutRisk: stockoutRiskFor(stockOnHandBoxes, daysOfCover),
      velocityClass: velocityClassFor(velocityBoxesPerWeek),
      suggestedReorderBoxes,
    };
  });

  const rank = { FAST: 0, STEADY: 1, SLOW: 2, NO_DEMAND: 3 };
  const riskRank = { OUT_OF_STOCK: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
  signals.sort(
    (a, b) =>
      riskRank[a.stockoutRisk] - riskRank[b.stockoutRisk] ||
      rank[a.velocityClass] - rank[b.velocityClass] ||
      b.velocityBoxesPerWeek - a.velocityBoxesPerWeek ||
      a.sku.localeCompare(b.sku)
  );

  return {
    generatedAt: now.toISOString(),
    windowDays: WINDOW_DAYS,
    replenishmentWeeks: REPLENISHMENT_WEEKS,
    method:
      "Deterministic heuristic: trailing-28d box velocity from confirmed order snapshots vs prior 28d; days-of-cover = stockBoxes / weekly velocity; reorder target = 8-week cover. Not a trained ML forecast.",
    summary: {
      trackedSkus: signals.length,
      fastMovers: signals.filter((s) => s.velocityClass === "FAST").length,
      steadyMovers: signals.filter((s) => s.velocityClass === "STEADY").length,
      slowMovers: signals.filter((s) => s.velocityClass === "SLOW").length,
      noDemand: signals.filter((s) => s.velocityClass === "NO_DEMAND").length,
      atRiskSkus: signals.filter((s) => s.stockoutRisk === "HIGH" || s.stockoutRisk === "OUT_OF_STOCK").length,
      outOfStockSkus: signals.filter((s) => s.stockoutRisk === "OUT_OF_STOCK").length,
      totalVelocityBoxesPerWeek: Math.round(signals.reduce((sum, s) => sum + s.velocityBoxesPerWeek, 0) * 100) / 100,
    },
    signals,
  };
}
