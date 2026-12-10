import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { LogoLoader } from "@/components/logo-loader";
import { SilkBackground } from "@/components/silk-background";
import { ThemeProvider } from "@/components/theme-provider";
import { personalInfo, siteConfig } from "@/config/site";

import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(personalInfo.siteUrl),
  title: {
    default: siteConfig.title,
    template: `%s | ${personalInfo.name}`,
  },
  description: siteConfig.description,
  alternates: { canonical: personalInfo.siteUrl },
  openGraph: {
    type: "website",
    locale: "es_MX",
    url: personalInfo.siteUrl,
    siteName: personalInfo.brand,
    title: siteConfig.title,
    description: siteConfig.description,
    images: [
      {
        url: siteConfig.socialImage,
        secureUrl: siteConfig.socialImage,
        width: 1200,
        height: 630,
        alt: siteConfig.socialImageAlt,
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    images: [siteConfig.socialImage],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} min-h-screen`}>
        <ThemeProvider>
          <LogoLoader />
          <noscript><style>{"#brand-loader { display: none !important; }"}</style></noscript>
          <div id="portfolio-shell">
          <SilkBackground />
          <a className="sr-only z-[100] rounded-md bg-background p-3 focus:not-sr-only focus:fixed focus:top-2 focus:left-2" href="#main-content">
            Saltar al contenido
          </a>
          <Navbar />
          <main id="main-content" tabIndex={-1}>{children}</main>
          <Footer />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
