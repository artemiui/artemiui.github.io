const getSiteUrl = () => {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "https://artemiui.vercel.app";
};

const siteUrl = getSiteUrl();

export const siteConfig = {
  title: "artemiui",
  siteName: "artemiui",
  author: "Artemio Arcega",
  // The bionote under every article (components/AuthorBio.tsx)
  authorBio:
    "I study statistics at UP Diliman, after a year in philosophy. I write about the philosophy of language, AI and explainability, and the places where the liberal arts and technical work meet.",
  authorImage: "/images/alticon.png",
  url: siteUrl,
  description: "a collection of ideas and pixels.",
  ogImage: `${siteUrl}/share/blog.jpg`,
  ogImageAlt:
    "artemiui Blog — writing and research in a paper collage",
  quote: "",
  navLinks: [
    { label: "Blog", href: "/" },
    { label: "Projects", href: "/projects" },
    { label: "About", href: "/about" },
    { label: "Artboxd", href: "/media" },
    { label: "Recs", href: "/recommendations" },
    { label: "♡", href: "/gf" },
  ],
  features: {
    enableScreensaver: true,
  },
};

export type SiteConfig = typeof siteConfig;

