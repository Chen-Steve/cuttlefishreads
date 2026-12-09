import type { Metadata } from "next";
import Link from "next/link";

import { ChristmasToggle } from "@/components/christmas-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    noarchive: true,
    nosnippet: true,
  },
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header
        data-site-chrome="header"
        className="border-b border-border bg-background/90 backdrop-blur-sm"
      >
        <div className="mx-auto flex h-14 max-w-md items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href="/"
            data-site-wordmark
            className="text-sm font-semibold tracking-tight text-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {SITE.name}
          </Link>
          <div className="flex items-center gap-0.5">
            <ChristmasToggle />
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
