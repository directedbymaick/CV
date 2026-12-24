/* eslint-disable @next/next/no-img-element */
// Les logos accompagnent toujours un nom écrit : ils restent muets pour les lecteurs d’écran.
// Chargés dès le départ (90 Ko en tout, en priorité basse) : sinon ils manquent à l’impression.
import { Fragment } from "react";

// Entreprises, projets et écoles : un carré arrondi, le logo officiel dedans.
// Sans logo disponible, ses initiales, sans imiter un logo.
const MARKS: Record<string, { file?: string; text?: string }> = {
  "Mad Makers": { file: "mad-makers.svg" },
  Invoka: { file: "invoka.svg" },
  ARMD: { file: "armd.webp" },
  Maickstream: { file: "maickstream.webp" },
  "VINCI Construction": { file: "vinci.svg" },
  "BIM&CO": { file: "bimandco.svg" },
  "Sud Toilettes Sèches": { file: "sud-toilettes-seches.webp" },
  Ineoprod: { file: "ineoprod.svg" },
  Adéna: { text: "A" },
  "Orange Business Services": { file: "orange.svg" },
  ISCOD: { file: "iscod.svg" },
  "École DSP": { file: "dsp.svg" },
  "Césame Sup": { file: "cesame-sup.webp" },
  "CCI Sud Formation": { text: "CCI" },
};

// « free » : la place est libre (« Votre entreprise »).
export function Mark({ of, free = false }: { of: string; free?: boolean }) {
  const m = MARKS[of];
  if (!m && !free) return null;
  if (m?.file)
    return (
      <img
        className="mark"
        src={`/logos/entreprises/${m.file}`}
        alt=""
        width={64}
        height={64}
        fetchPriority="low"
        decoding="async"
      />
    );
  return (
    <span className={`mark ${m?.text ? "mark-text" : "mark-free"}`} aria-hidden="true">
      {m?.text}
    </span>
  );
}

// Outils. « clair » : logo blanc, à noircir sur une page imprimée.
const TOOLS: Record<string, { file: string; clair?: boolean }> = {
  "Claude Code": { file: "claude.svg" },
  Codex: { file: "codex.svg" },
  Antigravity: { file: "antigravity.webp" },
  Midjourney: { file: "midjourney.svg", clair: true },
  "ChatGPT Images": { file: "openai.svg", clair: true },
  "Grok Imagine": { file: "grok.svg", clair: true },
  "GitHub Actions": { file: "github-actions.svg" },
  "Next.js": { file: "nextjs.svg", clair: true },
  TypeScript: { file: "typescript.svg" },
  Astro: { file: "astro.svg", clair: true },
  PostgreSQL: { file: "postgresql.svg" },
  Docker: { file: "docker.svg" },
  WordPress: { file: "wordpress.svg", clair: true },
  Framer: { file: "framer.svg", clair: true },
  Figma: { file: "figma.svg" },
  "Three.js": { file: "threejs.svg", clair: true },
  Vercel: { file: "vercel.svg", clair: true },
  HubSpot: { file: "hubspot.svg" },
  "LinkedIn Sales Navigator": { file: "linkedin.svg" },
  "Sales Navigator": { file: "linkedin.svg" },
  LinkedIn: { file: "linkedin.svg" },
  Waalaxy: { file: "waalaxy.webp" },
  "Facebook Ads": { file: "facebook.svg" },
  Shopify: { file: "shopify.svg" },
  "Google Analytics 4": { file: "google-analytics.svg" },
  SharePoint: { file: "sharepoint.svg" },
  "After Effects": { file: "after-effects.svg" },
  "Premiere Pro": { file: "premiere-pro.svg" },
  "Suite Adobe": { file: "adobe.svg" },
  YouTube: { file: "youtube.svg" },
  Twitch: { file: "twitch.svg" },
  Instagram: { file: "instagram.svg" },
  // Pas des marques : de simples pictogrammes
  "SEO technique": { file: "seo.svg", clair: true },
  Accessibilité: { file: "accessibilite.svg", clair: true },
};

export function ToolIcon({ of }: { of: string }) {
  const t = TOOLS[of.replace(/\u00a0/g, " ")];
  if (!t) return null;
  return (
    <img
      className={t.clair ? "ico ico-clair" : "ico"}
      src={`/logos/outils/${t.file}`}
      alt=""
      width={24}
      height={24}
      fetchPriority="low"
      decoding="async"
    />
  );
}

// « HubSpot, Sales Navigator, Waalaxy » : chaque nom avec son logo.
export function ToolList({ names }: { names: string }) {
  return (
    <ul className="tool-list" role="list">
      {names.split(", ").map((n) => (
        <li key={n}>
          <ToolIcon of={n} />
          {n}
        </li>
      ))}
    </ul>
  );
}

// Dans une phrase, le logo se pose devant le nom de l’outil et ne s’en sépare pas.
const NAMES = Object.keys(TOOLS)
  .sort((a, b) => b.length - a.length)
  .map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "[ \\u00a0]"));
const SPLIT = new RegExp(`(?<![\\p{L}\\p{N}])(${NAMES.join("|")})(?![\\p{L}\\p{N}])`, "u");

export function WithIcons({ text }: { text: string }) {
  return text.split(SPLIT).map((part, i) =>
    i % 2 ? (
      <span key={i} className="nobr">
        <ToolIcon of={part} />
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}
