import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const SITE_TITLE =
  "GBEST STUDIO — Graphics Designer, Web Developer, Creative Technologist & AI Filmmaker";
const SITE_DESCRIPTION =
  "GBEST STUDIO is a multidisciplinary creative practice uniting graphics design, modern web development, creative technology and AI filmmaking.";

export const metadata: Metadata = {
  title: {
    default: SITE_TITLE,
    template: "%s | GBEST STUDIO",
  },
  description: SITE_DESCRIPTION,
  applicationName: "GBEST STUDIO",
  authors: [{ name: "GBEST STUDIO" }],
  creator: "GBEST STUDIO",
  keywords: [
    "GBEST STUDIO",
    "Graphics Designer",
    "Brand Identity",
    "Web Developer",
    "React",
    "Next.js",
    "Creative Technologist",
    "AI Filmmaker",
    "AI Video Production",
    "Creative Portfolio",
  ],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "GBEST STUDIO",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: "#101211",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

/**
 * Strictly factual structured data describing the GBEST STUDIO creative practice.
 * No personal address, phone number, client claims, or external URLs are invented.
 */
const STUDIO_STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "GBEST STUDIO",
  jobTitle:
    "Graphics Designer, Web Developer, Creative Technologist & AI Filmmaker",
  description: SITE_DESCRIPTION,
  knowsAbout: [
    "Graphics Design",
    "Brand Identity",
    "Flyer and Poster Design",
    "Web Development",
    "HTML",
    "CSS",
    "JavaScript",
    "PHP",
    "MySQL",
    "React",
    "Next.js",
    "Creative Technology",
    "AI Filmmaking",
  ],
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  const jsonLd = JSON.stringify(STUDIO_STRUCTURED_DATA).replace(
    /</g,
    "\\u003c"
  );

  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-background text-foreground antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd }}
        />
        <SmoothScrollProvider>
          <a
            href="#home"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-medium focus:text-background"
          >
            Skip to main content
          </a>
          <div aria-hidden="true" className="studio-grain" />
          {children}
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
