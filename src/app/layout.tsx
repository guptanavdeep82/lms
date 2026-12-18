import { SchemaMarkup } from "@/components/SchemaMarkup";
import { siteOrigin } from "@/lib/site-url";
import type { Metadata } from "next";
import Script from "next/script";
import { Bebas_Neue, Montserrat, Poppins, Rajdhani, Sora } from "next/font/google";
import { CaptureGuard } from "@/components/CaptureGuard";
import { FcmProvider } from "@/components/notifications/FcmProvider";
import { PublicChrome } from "@/components/PublicChrome";
import { StaticRuntime } from "@/components/StaticRuntime";
import { fetchHeaderCmsPages } from "@/lib/cms-pages";
import { fetchHomePageData } from "@/lib/home-page";
import "./globals.css";
import "@/components/public-header.css";
import "@/components/public-footer.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
});

const bebasNeue = Bebas_Neue({
  variable: "--font-bebas",
  subsets: ["latin"],
  weight: "400",
});

const rajdhani = Rajdhani({
  variable: "--font-rajdhani",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const defaultDescription =
  "Public LMS website for competitive exam courses, mock tests, notes, live classes, forums, and student subscriptions.";

export async function generateMetadata(): Promise<Metadata> {
  const home = await fetchHomePageData();
  const settings = home?.settings;

  return {
    metadataBase: new URL(siteOrigin()),
    title: settings?.meta_title || "Kaneesh Reena Logics LMS",
    description: settings?.meta_description || defaultDescription,
    keywords: settings?.meta_keywords || undefined,
    icons: {
      icon: "/kr-logics-logo.png",
      apple: "/kr-logics-logo.png",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [homeData, headerPages] = await Promise.all([
    fetchHomePageData(),
    fetchHeaderCmsPages(),
  ]);

  return (
    <html
      lang="en"
      className={`${poppins.variable} ${montserrat.variable} ${sora.variable} ${bebasNeue.variable} ${rajdhani.variable} h-full antialiased`}
    >
      <head>
        <Script id="gtm-datalayer" strategy="beforeInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
        </Script>
        <Script
          id="gtm-script"
          src="https://www.googletagmanager.com/gtm.js?id=GTM-WHH3DWNB"
          strategy="beforeInteractive"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css"
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
        />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground font-[family-name:var(--font-poppins)]">
        <SchemaMarkup value={homeData?.settings.schema_markup} />
        <StaticRuntime>
          <FcmProvider>
            <CaptureGuard />
            <PublicChrome footerSettings={homeData?.settings ?? null} headerPages={headerPages}>
              {children}
            </PublicChrome>
          </FcmProvider>
        </StaticRuntime>
      </body>
    </html>
  );
}
