import { NextResponse } from "next/server";
import { getAuthenticatedUserFromCookies } from "@/lib/auth";
import { calculateDemandSignals } from "@/lib/demand-intelligence";
import { getUserOrganization, loadDatabase } from "@/lib/store";

export function GET() {
  const user = getAuthenticatedUserFromCookies();
  const db = loadDatabase();
  const context = user?.roles.includes("DEALER") && getUserOrganization(db, user.id);
  if (!context) {
    return NextResponse.json({ ok: false, error: { code: "FORBIDDEN" } }, { status: 403 });
  }
  return NextResponse.json({
    ok: true,
    data: calculateDemandSignals(db, context.organization.id),
  });
}
