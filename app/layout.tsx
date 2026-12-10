import type { Metadata } from "next";
import { headers } from "next/headers";
import { SiteFrame } from "./components/site-frame";
import { getPublicSiteContent } from "./content-store";
import "@fontsource/anton/400.css";
import "@fontsource/spectral/300.css";
import "@fontsource/spectral/300-italic.css";
import "@fontsource/spectral/400.css";
import "@fontsource/spectral/500.css";
// Telugu glyphs only (the founder's quote); downloaded just on pages that show Telugu text.
import "@fontsource/noto-serif-telugu/telugu-400.css";
import "@fontsource/hind/400.css";
import "@fontsource/hind/500.css";
import "@fontsource/hind/600.css";
import "./globals.css";

/**
 * Hides the opening until the scroll scenes are ready, so it animates in instead of flashing.
 * Skipped for editors, reduced motion and paused animations; always cleared after 2.5 seconds.
 */
const INTRO_GUARD = `(function(){try{var d=document.documentElement,p=location.pathname;if(p.indexOf("/admin")===0||p.indexOf("/fullyeditmode")===0)return;if(matchMedia("(prefers-reduced-motion: reduce)").matches||localStorage.getItem("academy-motion")==="paused")return;d.dataset.intro="pending";setTimeout(function(){delete d.dataset.intro},2500);if(!sessionStorage.getItem("academy-seen")){sessionStorage.setItem("academy-seen","1");d.dataset.loader="on";d.dataset.curtain="covered";setTimeout(function(){if(d.dataset.loader){delete d.dataset.loader;delete d.dataset.curtain}},4000)}}catch(e){}})()`;

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:2000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.includes("localhost") ? "http" : "https");

  return {
    metadataBase: new URL(`${protocol}://${host}`),
    title: {
      default: "Sri Vari Padalu Academy | Classical Dance & Music",
      template: "%s | Sri Vari Padalu Academy",
    },
    description:
      "Bharatanatyam, Kuchipudi, and Carnatic music education in West Marredpally, Secunderabad.",
    icons: { icon: "/academy/gallery/gallery-07.webp" },
    openGraph: {
      type: "website",
      title: "Sri Vari Padalu Academy",
      description: "Bharatanatyam, Kuchipudi and Carnatic music classes in West Marredpally, Secunderabad.",
      images: [{ url: "/academy/hero/hero-desktop.webp", width: 3200, height: 1800 }],
    },
    twitter: {
      card: "summary_large_image",
      title: "Sri Vari Padalu Academy",
      description: "Bharatanatyam, Kuchipudi and Carnatic music classes in West Marredpally, Secunderabad.",
      images: ["/academy/hero/hero-desktop.webp"],
    },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RootLayoutContent>{children}</RootLayoutContent>;
}

async function RootLayoutContent({ children }: Readonly<{ children: React.ReactNode }>) {
  const content = await getPublicSiteContent();
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: INTRO_GUARD }} /></head>
      <body>
        <SiteFrame content={{ academy: content.academy, header: content.header, footer: content.footer, navigation: content.navigation, programs: content.programs, classTimings: content.classTimings }}>{children}</SiteFrame>
      </body>
    </html>
  );
}
