import "server-only";

import { isBlockedCrawlerUserAgent } from "@/lib/blocked-crawlers";
import { novelDetailCacheTag } from "@/lib/chapter-cache-tags";
import { createAdminClient } from "@/utils/supabase/admin";
import { revalidateTag } from "next/cache";

const VIEW_COOKIE = "nv";
const VIEW_TTL_MS = 30 * 60 * 1000;
const MAX_COOKIE_ENTRIES = 24;

const BOT_UA =
  /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|embedly|quora|pinterest|redditbot|applebot|semrush|ahrefs|mj12bot|dotbot|petalbot|bytespider|gptbot|claudebot|anthropic|google-inspectiontool/i;

type ViewCookieEntry = {
  key: string;
  at: number;
};

export function novelViewKey(slug: string, chapterNumber?: number): string {
  return chapterNumber ? `${slug}/${chapterNumber}` : slug;
}

export function shouldSkipNovelView(userAgent: string | null): boolean {
  if (!userAgent) return true;
  return isBlockedCrawlerUserAgent(userAgent) || BOT_UA.test(userAgent);
}

export function hasRecentNovelView(
  cookieValue: string | undefined,
  key: string,
  now = Date.now(),
): boolean {
  return parseViewCookie(cookieValue).some(
    (entry) => entry.key === key && now - entry.at < VIEW_TTL_MS,
  );
}

export function nextNovelViewCookie(
  cookieValue: string | undefined,
  key: string,
  now = Date.now(),
): string {
  const fresh = parseViewCookie(cookieValue).filter(
    (entry) => now - entry.at < VIEW_TTL_MS && entry.key !== key,
  );
  fresh.push({ key, at: now });
  return fresh
    .slice(-MAX_COOKIE_ENTRIES)
    .map((entry) => `${entry.key}@${entry.at}`)
    .join("|");
}

export async function recordNovelView(slug: string): Promise<void> {
  const admin = createAdminClient();
  const { error } = await admin.rpc("record_novel_view", {
    p_novel_slug: slug,
  });
  if (error) {
    throw new Error("Unable to record novel view", { cause: error });
  }
  revalidateTag(novelDetailCacheTag(slug), "max");
}

function parseViewCookie(cookieValue: string | undefined): ViewCookieEntry[] {
  if (!cookieValue) return [];
  const entries: ViewCookieEntry[] = [];
  for (const part of cookieValue.split("|")) {
    const splitAt = part.lastIndexOf("@");
    if (splitAt <= 0) continue;
    const key = part.slice(0, splitAt);
    const at = Number(part.slice(splitAt + 1));
    if (!key || !Number.isFinite(at)) continue;
    entries.push({ key, at });
  }
  return entries;
}

export const NOVEL_VIEW_COOKIE = VIEW_COOKIE;
export const NOVEL_VIEW_COOKIE_MAX_AGE = Math.ceil(VIEW_TTL_MS / 1000);
