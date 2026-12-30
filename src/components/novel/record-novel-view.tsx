"use client";

import { useEffect } from "react";

export function RecordNovelView({
  slug,
  chapterNumber,
}: {
  slug: string;
  chapterNumber?: number;
}) {
  useEffect(() => {
    const key = `view:${slug}:${chapterNumber ?? ""}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // Private mode can block sessionStorage; the server cookie still dedupes.
    }

    void fetch(`/api/novels/${encodeURIComponent(slug)}/view`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        chapterNumber == null ? {} : { chapter: chapterNumber },
      ),
      keepalive: true,
    }).catch(() => {
      // View counting must never interrupt reading.
    });
  }, [slug, chapterNumber]);

  return null;
}
