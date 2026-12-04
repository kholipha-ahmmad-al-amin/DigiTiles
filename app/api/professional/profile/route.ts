import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUserFromCookies } from "@/lib/auth";
import {
  getUserProfessionalProfile,
  loadDatabase,
  saveDatabase,
  submitProfessionalForReview,
  updateProfessionalProfile,
} from "@/lib/store";
import { ProfessionalTrade } from "@/lib/types";

const TRADES: ProfessionalTrade[] = [
  "ENGINEER",
  "ARCHITECT",
  "CONTRACTOR",
  "INTERIOR_DESIGNER",
  "SKILLED_WORKER",
];

export async function GET() {
  const user = getAuthenticatedUserFromCookies();
  if (!user) {
    return NextResponse.json(
      { ok: false, error: { code: "UNAUTHORIZED", message: "Authentication required." } },
      { status: 401 }
    );
  }
  const db = loadDatabase();
  return NextResponse.json({
    ok: true,
    data: { profile: getUserProfessionalProfile(db, user.id) ?? null },
  });
}

export async function POST(req: NextRequest) {
  try {
    const user = getAuthenticatedUserFromCookies();
    if (!user) {
      return NextResponse.json(
        { ok: false, error: { code: "UNAUTHORIZED", message: "Authentication required." } },
        { status: 401 }
      );
    }

    const body = await req.json();
    const db = loadDatabase();

    if (body.action === "submit") {
      const profile = submitProfessionalForReview(db, user);
      saveDatabase(db);
      return NextResponse.json({ ok: true, data: { profile } });
    }

    if (!user.roles.includes("PROFESSIONAL")) {
      return NextResponse.json(
        { ok: false, error: { code: "FORBIDDEN", message: "Professional role required." } },
        { status: 403 }
      );
    }

    const profile = updateProfessionalProfile(db, user, {
      trade: TRADES.includes(body.trade) ? body.trade : undefined,
      titleEn: typeof body.titleEn === "string" ? body.titleEn : undefined,
      titleBn: typeof body.titleBn === "string" ? body.titleBn : undefined,
      bioEn: typeof body.bioEn === "string" ? body.bioEn : undefined,
      bioBn: typeof body.bioBn === "string" ? body.bioBn : undefined,
      districts: Array.isArray(body.districts)
        ? body.districts.filter((d: unknown) => typeof d === "string")
        : undefined,
      skills: Array.isArray(body.skills)
        ? body.skills.filter((s: unknown) => typeof s === "string")
        : undefined,
      yearsExperience:
        typeof body.yearsExperience === "number" ? body.yearsExperience : undefined,
      rateBdt:
        body.rateBdt === null
          ? null
          : typeof body.rateBdt === "number"
            ? body.rateBdt
            : undefined,
      rateUnit: ["DAY", "SQFT", "PROJECT"].includes(body.rateUnit)
        ? body.rateUnit
        : undefined,
    });
    saveDatabase(db);
    return NextResponse.json({ ok: true, data: { profile } });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update professional profile.";
    return NextResponse.json(
      { ok: false, error: { code: "PROFESSIONAL_PROFILE_ERROR", message } },
      { status: 400 }
    );
  }
}
