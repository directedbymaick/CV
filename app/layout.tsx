import type { Metadata, Viewport } from "next";
import { FIT } from "./fit";
import "./globals.css";
export const viewport: Viewport = { themeColor: "#0b0c0e", colorScheme: "dark" };
const origin = process.env.SITE_ORIGIN;
export const metadata: Metadata = {
  title: "Rayan Mpondo — Alternance transformation digitale, data & IA",
  description:
    "Alternance en transformation digitale, data et IA, en Île-de-France ou à Montpellier. Parcours, projets et contact de Rayan Mpondo.",
  icons: { icon: "/media/rayan-icon.png" },
  ...(origin
    ? { metadataBase: new URL(origin), alternates: { canonical: "/" } }
    : {}),
  openGraph: {
    title: "Rayan Mpondo — Alternance transformation digitale, data & IA",
    description:
      "Je cherche une alternance de 12 à 24 mois, en Île-de-France ou à Montpellier. Parcours, projets et contact.",
    locale: "fr_FR",
    type: "website",
    ...(origin
      ? {
          url: `${origin}/`,
          images: [
            {
              url: `${origin}/og-alternance.jpg`,
              width: 1200,
              height: 630,
              alt: "Rayan Mpondo — Alternance transformation digitale, data et IA",
            },
          ],
        }
      : {}),
  },
  twitter: {
    card: "summary_large_image",
    title: "Rayan Mpondo — Alternance transformation digitale, data & IA",
    ...(origin ? { images: [`${origin}/og-alternance.jpg`] } : {}),
  },
};
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Rayan Mpondo",
  jobTitle: "Marketing digital, création web et IA",
  description: "En recherche d’alternance en transformation digitale, data et IA, en Île-de-France ou à Montpellier.",
  email: "mailto:rayan.mpondo@gmail.com",
  telephone: "+33766039808",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Melun",
    addressRegion: "Île-de-France",
    addressCountry: "FR",
  },
  ...(origin ? { url: origin } : {}),
  sameAs: [
    "https://www.linkedin.com/in/rayan-m-3a8ba6145/",
    "https://www.youtube.com/@maickstream",
    "https://www.instagram.com/darthmaick/",
    "https://www.mad-makers.fr",
  ],
  knowsAbout: [
    "Transformation digitale",
    "Marketing digital B2B",
    "Création de contenu",
    "Conception web et développement assisté par IA",
    "SEO technique",
    "Accessibilité web",
    "Intelligence artificielle générative",
    "Automatisation marketing",
  ],
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body>
        {/* Avant le premier affichage : la scène s’active si l’appareil le permet. Sinon, la page reste simple et complète. */}
        <script
          dangerouslySetInnerHTML={{ __html: FIT }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* Root layout covers the whole site, so the font loads everywhere. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          precedence="default"
          href="https://fonts.googleapis.com/css2?family=Mona+Sans:wdth,wght@75..125,200..900&display=swap"
        />
        <link rel="preload" as="image" type="image/webp" href="/media/rayan-lumiere.webp" fetchPriority="high" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
