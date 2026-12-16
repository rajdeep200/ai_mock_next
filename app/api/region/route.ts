// app/api/region/route.ts
// Tells the browser whether this visitor must be asked before analytics runs. The country comes from Vercel's own
// request header (free, nothing stored). Unknown country (local dev, some proxies) counts as "ask", the careful default.
import { NextRequest, NextResponse } from "next/server";
import { CONSENT_COUNTRIES } from "@/lib/analytics/config";

export const dynamic = "force-dynamic";

export function GET(req: NextRequest) {
  const country = (req.headers.get("x-vercel-ip-country") || "").toUpperCase();
  return NextResponse.json(
    { needsConsent: !country || CONSENT_COUNTRIES.has(country) },
    { headers: { "Cache-Control": "no-store" } }
  );
}
