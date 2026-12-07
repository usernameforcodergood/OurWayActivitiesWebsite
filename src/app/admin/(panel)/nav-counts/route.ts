import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { getNavCounts } from "../../_lib/booking-queries";

const noStore = { "Cache-Control": "no-store" };

/** Sidebar badge counts (admins only). The shell refetches them after each navigation. */
export async function GET() {
  const admin = await getAdmin();
  if (admin.status !== "admin") return NextResponse.json({ error: "forbidden" }, { status: 403, headers: noStore });
  try {
    return NextResponse.json(await getNavCounts(), { headers: noStore });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers: noStore });
  }
}
