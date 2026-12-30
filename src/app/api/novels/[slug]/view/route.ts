import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { getNovel } from "@/lib/data";
import {
  hasRecentNovelView,
  nextNovelViewCookie,
  NOVEL_VIEW_COOKIE,
  NOVEL_VIEW_COOKIE_MAX_AGE,
  novelViewKey,
  recordNovelView,
  shouldSkipNovelView,
} from "@/lib/record-novel-view";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (!slug) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (shouldSkipNovelView(request.headers.get("user-agent"))) {
    return new NextResponse(null, { status: 204 });
  }

  const novel = await getNovel(slug);
  if (!novel) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const chapterNumber =
    body?.chapter == null ? undefined : Number(body.chapter);
  if (
    chapterNumber != null &&
    (!Number.isSafeInteger(chapterNumber) || chapterNumber < 1)
  ) {
    return NextResponse.json({ error: "Invalid chapter." }, { status: 400 });
  }

  const key = novelViewKey(novel.slug, chapterNumber);
  const currentCookie = (await cookies()).get(NOVEL_VIEW_COOKIE)?.value;

  if (hasRecentNovelView(currentCookie, key)) {
    return new NextResponse(null, { status: 204 });
  }

  try {
    await recordNovelView(novel.slug);
  } catch (error) {
    console.error("record novel view:", error);
    return NextResponse.json(
      { error: "Could not record view." },
      { status: 500 },
    );
  }

  const response = new NextResponse(null, { status: 204 });
  response.cookies.set(NOVEL_VIEW_COOKIE, nextNovelViewCookie(currentCookie, key), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: NOVEL_VIEW_COOKIE_MAX_AGE,
  });
  return response;
}
