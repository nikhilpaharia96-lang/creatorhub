/**
 * Database seed — DEMO CONTENT + optional admin bootstrap.
 *
 *   npm run seed
 *
 * - Creates/updates 14 demo products (one per storefront category) so a
 *   fresh install isn't an empty shop. Safe to re-run: products are upserted
 *   by slug. Replace or delete them from the admin panel for real content.
 *   Demo products point at placeholder file keys (demo/<slug>.zip); upload
 *   real files to your bucket under those keys, or edit the product, before
 *   expecting downloads to work.
 * - If SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD are set, creates that user
 *   as ADMIN (or promotes the existing account). No default credentials are
 *   ever created.
 */
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is not set. Add it to backend/.env and retry.");
  process.exit(1);
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

type Badge = "BESTSELLER" | "POPULAR" | "NEW" | "TRENDING";

interface DemoProduct {
  slug: string;
  title: string;
  category: string;
  description: string;
  tagline: string;
  /** paise */
  priceAmount: number;
  compareAtAmount?: number;
  badge?: Badge;
  version: string;
  ratingAverage: number;
  ratingCount: number;
  unlimitedDownloads?: boolean;
  fileSizeMb: number;
}

const PRODUCTS: DemoProduct[] = [
  {
    slug: "saasland-nextjs-template", title: "SaaSLand – Next.js Template", category: "Website Templates",
    description: "A production-ready SaaS landing and dashboard template built with Next.js, Tailwind CSS and TypeScript. Includes pricing, auth screens and a responsive admin dashboard.",
    tagline: "Next.js • Tailwind • TypeScript", priceAmount: 149900, compareAtAmount: 299900, badge: "BESTSELLER",
    version: "2.1.0", ratingAverage: 4.9, ratingCount: 128, fileSizeMb: 42,
  },
  {
    slug: "n8n-automation-bundle", title: "n8n Automation Bundle", category: "n8n Workflows",
    description: "50+ ready-to-import n8n workflows for lead capture, social posting, invoicing and notifications. Each workflow ships as JSON with setup notes.",
    tagline: "50+ Workflows • JSON", priceAmount: 99900, compareAtAmount: 199900, badge: "POPULAR",
    version: "1.3.2", ratingAverage: 4.8, ratingCount: 96, fileSizeMb: 6,
  },
  {
    slug: "cinematic-luts-pack", title: "Cinematic LUTs Pack", category: "LUTs & Presets",
    description: "20 premium cinematic LUTs for Premiere Pro, DaVinci Resolve and Final Cut. Tested on log footage from major cinema cameras.",
    tagline: "20 Premium LUTs", priceAmount: 49900, compareAtAmount: 99900, badge: "NEW",
    version: "1.0.0", ratingAverage: 4.9, ratingCount: 72, unlimitedDownloads: true, fileSizeMb: 120,
  },
  {
    slug: "ai-prompt-mega-pack", title: "AI Prompt Mega Pack", category: "AI Prompts",
    description: "Over 10,000 organised prompts for writing, marketing, coding and design, with usage notes for the major AI assistants.",
    tagline: "10,000+ Prompts", priceAmount: 39900, compareAtAmount: 99900, badge: "TRENDING",
    version: "2.0.1", ratingAverage: 4.8, ratingCount: 212, unlimitedDownloads: true, fileSizeMb: 9,
  },
  {
    slug: "filmmaker-bundle-2024", title: "Filmmaker Bundle 2024", category: "Filmmaker Bundle",
    description: "1,000+ filmmaking assets: overlays, sound design hits, transitions, title templates and colour presets in one bundle.",
    tagline: "1,000+ Assets", priceAmount: 199900, compareAtAmount: 399900,
    version: "1.2.0", ratingAverage: 4.7, ratingCount: 54, fileSizeMb: 860,
  },
  {
    slug: "fullstack-saas-starter", title: "Full-Stack SaaS Starter Kit", category: "Source Code",
    description: "A complete React + Node.js + PostgreSQL starter with auth, billing hooks, role-based access and Docker setup.",
    tagline: "Node.js • React • PostgreSQL", priceAmount: 129900,
    version: "1.4.0", ratingAverage: 4.6, ratingCount: 41, fileSizeMb: 18,
  },
  {
    slug: "ai-support-agent-kit", title: "AI Support Agent Kit", category: "AI Automation",
    description: "Workflow templates and prompt chains for building an AI support agent that triages, answers and escalates customer messages.",
    tagline: "LLM agents • Workflows", priceAmount: 89900, compareAtAmount: 149900,
    version: "1.1.0", ratingAverage: 4.5, ratingCount: 33, fileSizeMb: 12,
  },
  {
    slug: "lofi-music-loops", title: "Lo-fi Music Loops", category: "Audio Assets",
    description: "200 royalty-free lo-fi loops in WAV and stems, tempo-labelled and ready for video, streams and podcasts.",
    tagline: "200 royalty-free loops", priceAmount: 29900,
    version: "1.0.0", ratingAverage: 4.7, ratingCount: 65, unlimitedDownloads: true, fileSizeMb: 540,
  },
  {
    slug: "react-masterclass-course", title: "React Masterclass", category: "Courses",
    description: "A project-based React course: 12 hours of video, source code for every lesson and four portfolio-ready builds.",
    tagline: "12 hours • Projects", priceAmount: 79900, compareAtAmount: 129900,
    version: "1.0.0", ratingAverage: 4.8, ratingCount: 88, fileSizeMb: 2400,
  },
  {
    slug: "premiere-pro-pack", title: "Premiere Pro Edit Pack", category: "Video Editing Assets",
    description: "Transitions, titles, lower thirds and adjustment-layer presets for fast, polished edits in Premiere Pro.",
    tagline: "Transitions • Titles", priceAmount: 59900,
    version: "1.2.1", ratingAverage: 4.6, ratingCount: 47, fileSizeMb: 310,
  },
  {
    slug: "motion-titles-pack", title: "Motion Titles Pack", category: "Motion Graphics",
    description: "150 animated title and lower-third templates for After Effects with simple text and colour controls.",
    tagline: "After Effects • 150 titles", priceAmount: 49900, compareAtAmount: 79900,
    version: "1.0.0", ratingAverage: 4.5, ratingCount: 29, fileSizeMb: 450,
  },
  {
    slug: "youtube-script-templates", title: "YouTube Script Templates", category: "Scripts & Templates",
    description: "40 proven video script structures for tutorials, reviews, storytelling and shorts, with hook and CTA formulas.",
    tagline: "40 proven formats", priceAmount: 19900,
    version: "1.0.0", ratingAverage: 4.4, ratingCount: 38, fileSizeMb: 3,
  },
  {
    slug: "ui-icon-pack-pro", title: "UI Icon Pack Pro", category: "Design Assets",
    description: "1,500 consistent outline icons in SVG and Figma components, with multiple stroke weights.",
    tagline: "1,500 icons • SVG • Figma", priceAmount: 24900,
    version: "3.0.0", ratingAverage: 4.8, ratingCount: 77, fileSizeMb: 14,
  },
  {
    slug: "saas-founder-handbook", title: "SaaS Founder Handbook", category: "Ebooks & PDFs",
    description: "A 180-page practical guide to validating, building and launching a SaaS product, with checklists and templates.",
    tagline: "PDF • 180 pages", priceAmount: 14900, compareAtAmount: 29900,
    version: "1.0.0", ratingAverage: 4.6, ratingCount: 52, fileSizeMb: 8,
  },
];

async function seedProducts() {
  for (const p of PRODUCTS) {
    const data = {
      title: p.title,
      description: p.description,
      category: p.category,
      priceAmount: p.priceAmount,
      compareAtAmount: p.compareAtAmount ?? null,
      thumbnailUrl: `/seed/${p.slug}.svg`,
      fileStorageKey: `demo/${p.slug}.zip`,
      fileSizeBytes: p.fileSizeMb * 1024 * 1024,
      isPublished: true,
      tagline: p.tagline,
      badge: p.badge ?? null,
      version: p.version,
      ratingAverage: p.ratingAverage,
      ratingCount: p.ratingCount,
      unlimitedDownloads: p.unlimitedDownloads ?? false,
    };
    await prisma.product.upsert({
      where: { slug: p.slug },
      create: { slug: p.slug, ...data },
      update: data,
    });
  }
  console.log(`Seeded ${PRODUCTS.length} demo products.`);
}

async function seedAdmin() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password) {
    console.log("SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD not set — skipping admin user.");
    return;
  }
  if (password.length < 8) {
    throw new Error("SEED_ADMIN_PASSWORD must be at least 8 characters.");
  }
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.upsert({
    where: { email },
    create: { email, passwordHash, name: "Admin", role: "ADMIN" },
    update: { role: "ADMIN" },
  });
  console.log(`Admin user ready: ${email}`);
}

async function main() {
  await seedProducts();
  await seedAdmin();
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
