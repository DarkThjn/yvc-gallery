import { Fraunces, IBM_Plex_Mono, Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollReveal from "@/components/ScrollReveal";
import SeasonalEffects from "@/components/SeasonalEffects";
import { seasonBootScript } from "@/lib/season";
import { getCachedThemeMode } from "@/lib/siteSettings";
import { absoluteUrl, siteConfig } from "@/lib/siteConfig";

const googleAnalyticsId = "G-0J086W0NWF";

const fraunces = Fraunces({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
});

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

export const metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.seoName} | CLB Văn nghệ YP1`,
    template: `%s | ${siteConfig.seoName}`,
  },
  description: siteConfig.description,
  keywords: siteConfig.keywords,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.fullName }],
  creator: siteConfig.fullName,
  publisher: siteConfig.fullName,
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/logo-yvc.png",
    apple: "/logo-yvc.png",
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: `${siteConfig.seoName} | CLB Văn nghệ YP1`,
    description: siteConfig.description,
    images: [
      {
        url: absoluteUrl("/og.png"),
        width: 1200,
        height: 630,
        alt: siteConfig.fullName,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.seoName} | CLB Văn nghệ YP1`,
    description: siteConfig.description,
    images: [absoluteUrl("/og.png")],
  },
};

export default async function RootLayout({ children }) {
  const themeMode = await getCachedThemeMode();

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteConfig.url}/#organization`,
        name: siteConfig.fullName,
        alternateName: siteConfig.alternateNames,
        url: siteConfig.url,
        logo: absoluteUrl("/logo-yvc.png"),
        foundingDate: siteConfig.since,
        email: siteConfig.contact.email,
        sameAs: [siteConfig.contact.facebookUrl],
      },
      {
        "@type": "WebSite",
        "@id": `${siteConfig.url}/#website`,
        url: siteConfig.url,
        name: siteConfig.seoName,
        alternateName: siteConfig.alternateNames,
        description: siteConfig.description,
        inLanguage: "vi-VN",
        publisher: { "@id": `${siteConfig.url}/#organization` },
      },
    ],
  };

  return (
    <html
      lang="vi"
      className={`${fraunces.variable} ${inter.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: seasonBootScript(themeMode) }}
        />
      </head>
      <body className="min-h-screen flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${googleAnalyticsId}');
          `}
        </Script>
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <ScrollReveal />
        <SeasonalEffects />
      </body>
    </html>
  );
}
