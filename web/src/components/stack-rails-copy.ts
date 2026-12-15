// Stack rails copy, resolved on the server so the island gets only the strings for its language.
import type { KmerLocale } from '@kmerhosting/i18n'

// What each technology is good at, shown on hover or keyboard focus.
const strengths: Record<string, { en: string; fr: string }> = {
  php: { en: "Runs most of the web, from WordPress to Laravel, on any shared host.", fr: "Fait tourner l’essentiel du web, de WordPress à Laravel, sur tout hébergement mutualisé." },
  javascript: { en: "The language of the browser, and with Node.js of the server too.", fr: "Le langage du navigateur, et avec Node.js celui du serveur." },
  typescript: { en: "JavaScript with types: catches bugs before they ship.", fr: "JavaScript typé : repère les bugs avant la mise en ligne." },
  python: { en: "Readable and versatile: web apps, APIs, data and automation.", fr: "Lisible et polyvalent : web, API, données et automatisation." },
  nodejs: { en: "Fast, event-driven JavaScript for APIs and real-time apps.", fr: "JavaScript rapide et événementiel pour API et temps réel." },
  go: { en: "Compiles to one fast binary, great for APIs and services.", fr: "Compile en un seul binaire rapide, idéal pour les API." },
  ruby: { en: "Elegant and productive, the home of Ruby on Rails.", fr: "Élégant et productif, le langage de Ruby on Rails." },
  java: { en: "Battle-tested and scalable for large business systems.", fr: "Éprouvé et évolutif pour les grands systèmes d’entreprise." },
  rust: { en: "Memory-safe speed with no garbage collector.", fr: "Rapide et sûr en mémoire, sans ramasse-miettes." },
  csharp: { en: "Modern, typed and fast on .NET, across Linux and Windows.", fr: "Moderne, typé et rapide sur .NET, sous Linux comme Windows." },
  kotlin: { en: "Concise, null-safe JVM language for backends and Android.", fr: "Concis et sûr face au null, pour backends et Android." },
  dart: { en: "Powers Flutter: one codebase for web, mobile and desktop.", fr: "Moteur de Flutter : un seul code pour web, mobile et desktop." },
  html5: { en: "The structure of every web page.", fr: "La structure de chaque page web." },
  css3: { en: "Layout, colour and motion for the web.", fr: "Mise en page, couleurs et animations du web." },
  mysql: { en: "The most widely hosted relational database.", fr: "La base relationnelle la plus hébergée au monde." },
  postgresql: { en: "Advanced, standards-compliant SQL with rich data types.", fr: "SQL avancé et conforme aux standards, aux types riches." },
  wordpress: { en: "Powers over 40% of websites, with thousands of plugins.", fr: "Propulse plus de 40 % des sites, avec des milliers d’extensions." },
  laravel: { en: "Expressive PHP framework with auth, queues and ORM built in.", fr: "Framework PHP expressif : auth, files d’attente et ORM inclus." },
  react: { en: "Component-based UI library used by much of the modern web.", fr: "Bibliothèque d’interfaces par composants, partout sur le web moderne." },
  nextjs: { en: "React with server rendering, routing and static export.", fr: "React avec rendu serveur, routage et export statique." },
  vuejs: { en: "Approachable, progressive framework for interactive UIs.", fr: "Framework progressif et accessible pour interfaces interactives." },
  angular: { en: "Full framework for large, structured web applications.", fr: "Framework complet pour grandes applications structurées." },
  django: { en: "Batteries-included Python framework with an admin out of the box.", fr: "Framework Python « tout inclus », avec administration intégrée." },
  flask: { en: "Lightweight Python micro-framework for APIs and small apps.", fr: "Micro-framework Python léger pour API et petites apps." },
  express: { en: "Minimal, flexible web framework for Node.js.", fr: "Framework web minimal et flexible pour Node.js." },
  symfony: { en: "PHP components and framework for long-lived apps.", fr: "Composants et framework PHP pour apps durables." },
  nuxtjs: { en: "Vue with server rendering and file-based routing.", fr: "Vue avec rendu serveur et routage par fichiers." },
  svelte: { en: "Compiles away the framework for tiny, fast pages.", fr: "Compile le framework pour des pages légères et rapides." },
  docker: { en: "Package an app with everything it needs and run it anywhere.", fr: "Emballe une app avec tout le nécessaire, pour l’exécuter partout." },
  nginx: { en: "High-performance web server and reverse proxy.", fr: "Serveur web et reverse proxy très performant." },
  redis: { en: "In-memory store for caching, sessions and queues.", fr: "Stockage en mémoire pour cache, sessions et files." },
  ubuntu: { en: "The most popular Linux server OS, with long-term support releases.", fr: "Le système Linux serveur le plus utilisé, avec des versions LTS." },
  debian: { en: "Rock-solid, community-driven Linux known for stability.", fr: "Linux communautaire réputé pour sa grande stabilité." },
  almalinux: { en: "Free RHEL-compatible Linux for production servers.", fr: "Linux gratuit compatible RHEL pour serveurs de production." },
  rockylinux: { en: "Enterprise-grade, RHEL-compatible Linux maintained by its community.", fr: "Linux de niveau entreprise compatible RHEL, porté par sa communauté." },
  centos: { en: "CentOS Stream: the upstream preview of Red Hat Enterprise Linux.", fr: "CentOS Stream : l’aperçu en amont de Red Hat Enterprise Linux." },
  opensuse: { en: "Versatile Linux with strong admin tooling such as YaST.", fr: "Linux polyvalent avec de bons outils d’administration comme YaST." },
  freebsd: { en: "Fast, secure Unix-like OS trusted for networking workloads.", fr: "Système de type Unix rapide et sûr, apprécié pour le réseau." },
  cpanel: { en: "The best-known hosting control panel: sites, email, DNS and backups in one place.", fr: "Le panneau d’hébergement le plus connu : sites, e-mail, DNS et sauvegardes au même endroit." },
  directadmin: { en: "Lightweight, fast hosting control panel that is simple to use.", fr: "Panneau d’hébergement léger, rapide et simple à utiliser." },
  mongodb: { en: "Flexible document database for JSON-shaped data.", fr: "Base orientée documents, flexible pour les données JSON." },
}

const labels: Partial<Record<KmerLocale, string>> & { en: string } = {
  en: 'Languages and frameworks you can host',
  fr: 'Langages et frameworks que vous pouvez héberger',
}

const localStrengths = import.meta.glob<{ default: Record<string, string> }>('../lib/i18n/stack-strengths/*.json', { eager: true })

export type StackRailsCopy = { label: string; strengths: Record<string, string> }

/** Label and one line per technology, in the visitor's language (English when missing). */
export function stackRailsCopy(locale: KmerLocale): StackRailsCopy {
  const local = locale === 'en' || locale === 'fr' ? null : localStrengths[`../lib/i18n/stack-strengths/${locale}.json`]?.default ?? null
  const out: Record<string, string> = {}
  for (const [key, text] of Object.entries(strengths)) {
    out[key] = locale === 'fr' ? text.fr : local?.[key] ?? text.en
  }
  return { label: labels[locale] ?? labels.en, strengths: out }
}
