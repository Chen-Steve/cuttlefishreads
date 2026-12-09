import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Suspense } from "react";
import { GoogleAnalyticsPageViews } from "@/components/google-analytics-page-views";
import { InlineScript } from "@/components/inline-script";
import { Toaster } from "@/components/ui/sonner";
import { SITE } from "@/lib/constants";
import { nationalPark } from "@/lib/fonts";
import { GA_MEASUREMENT_ID, gtagInitScript } from "@/lib/google-analytics-id";
import { siteUrl } from "@/lib/seo";
import { christmasInitScript } from "@/lib/christmas";
import { themeInitScript } from "@/lib/theme";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf7f2" },
    { media: "(prefers-color-scheme: dark)", color: "#1c1916" },
  ],
};

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: SITE.name,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.seoDescription,
  icons: {
    icon: "/favicon.ico",
    apple: "/cuttle.png",
  },
  verification: {
    google: "2KUBSqgtMFqO85PxbI9vc_QYd1ZRQ2u05kSDa-yKv74",
    other: {
      "google-adsense-account": "ca-pub-7984663674761616",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${nationalPark.className} ${nationalPark.variable} h-full antialiased`}
    >
      <head>
        <InlineScript html={themeInitScript} />
        <InlineScript html={christmasInitScript} />
        <InlineScript html={gtagInitScript(GA_MEASUREMENT_ID)} />
      </head>
      {/* After idle, so gtag.js is not preloaded ahead of the first paint. The inline stub above queues the page view. */}
      <Script
        async
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="lazyOnload"
      />
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <Suspense fallback={null}>
          <GoogleAnalyticsPageViews />
        </Suspense>
        <Suspense fallback={null}>{children}</Suspense>
        <Toaster />
      </body>
    </html>
  );
}
