import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import PreferencesProvider from "@/components/PreferencesProvider";
import { ToastProvider } from "@/components/Toast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
  preload: true,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://smartpreach.app";
const siteName = "SmartPreach";
const siteDescription =
  "Instant Bible verses for church preaching. Search by keyword or verse reference (John 3:16, love, grace) and display presentation-ready verses for your congregation.";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0f" },
  ],
  width: "device-width",
  initialScale: 1,
  colorScheme: "light dark",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "SmartPreach — Instant Bible Verses for Preaching",
    template: "%s | SmartPreach",
  },
  description: siteDescription,
  applicationName: siteName,
  keywords: ["bible verses", "church preaching", "sermon tool", "John 3:16", "KJV", "bible search", "pastor tool"],
  authors: [{ name: siteName }],
  creator: siteName,
  publisher: siteName,
  formatDetection: { email: false, address: false, telephone: false },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName,
    title: "SmartPreach — Instant Bible Verses for Preaching",
    description: siteDescription,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "SmartPreach — Bible verses for preaching" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "SmartPreach — Instant Bible Verses for Preaching",
    description: siteDescription,
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  icons: { icon: "/favicon.ico", apple: "/apple-touch-icon.png" },
  manifest: "/manifest.json",
  category: "lifestyle",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SmartPreach",
  description: siteDescription,
  url: siteUrl,
  applicationCategory: "LifestyleApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  featureList: "Bible verse search, presentation mode, AI suggestions, translation, keyboard shortcuts",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://bible-api.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://api.mymemory.translated.net" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme');
                  var resolvedTheme = 'light';
                  if (theme === 'dark') resolvedTheme = 'dark';
                  else if (theme === 'light') resolvedTheme = 'light';
                  else if (theme === 'system' || !theme) resolvedTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                  document.documentElement.classList.remove('dark', 'light');
                  document.documentElement.classList.add(resolvedTheme);
                  if (resolvedTheme === 'dark') {
                    document.documentElement.style.setProperty('--background', '#0a0a0a');
                    document.documentElement.style.setProperty('--foreground', '#ededed');
                  } else {
                    document.documentElement.style.setProperty('--background', '#ffffff');
                    document.documentElement.style.setProperty('--foreground', '#171717');
                  }
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning
      >
        {/* Skip to content for keyboard users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-slate-900 focus:text-white focus:outline-none"
        >
          Skip to content
        </a>
        <ThemeProvider><PreferencesProvider><ToastProvider>{children}<div aria-live="polite" aria-atomic="true" className="sr-only" id="a11y-announcer" /></ToastProvider></PreferencesProvider></ThemeProvider>
      </body>
    </html>
  );
}
