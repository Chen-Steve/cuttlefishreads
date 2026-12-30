import { NextResponse } from "next/server";

import { createAdminClient } from "@/utils/supabase/admin";

/**
 * Daily Vercel Cron. Touches the database so a quiet Supabase free project
 * is less likely to pause. Public view counts are incremented in-house and
 * are no longer overwritten from Google Analytics.
 *
 * Set CRON_SECRET on Vercel. Cron sends `Authorization: Bearer $CRON_SECRET`.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const authorized =
    typeof secret === "string" &&
    secret.length > 0 &&
    request.headers.get("authorization") === `Bearer ${secret}`;

  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin.from("novels").select("id").limit(1);
    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("refresh-views:", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
