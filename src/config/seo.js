// Search engine and link-preview settings. The site's main address is www.coderiseacademy.com
// (Vercel redirects the plain domain there); canonical links always use it, so Google treats
// the plain domain and the old vercel.app address as the same site, not copies.
export const SITE_URL = "https://www.coderiseacademy.com";
export const SITE_NAME = "CodeRise Academy";
export const DEFAULT_DESCRIPTION =
  "CodeRise Academy: learn practical technology skills with free lessons, quizzes, projects, video courses, and full training programs.";
export const DEFAULT_IMAGE = `${SITE_URL}/og-image.jpg`;

// Titles and descriptions for the public pages, by exact path.
const PUBLIC_PAGES = {
  "/": {
    title: "CodeRise Academy | Learn technology. Build your future.",
    description: DEFAULT_DESCRIPTION,
  },
  "/about": {
    title: "About us | CodeRise Academy",
    description: "Who we are and how CodeRise Academy helps beginners become job-ready in technology through practical learning, projects and mentorship.",
  },
  "/programs": {
    title: "Training programs | CodeRise Academy",
    description: "Live training programs in Frontend Development, Web Development, Product Design, Graphic Design and more. Learn with a cohort, build real projects and earn a certificate.",
  },
  "/video-courses": {
    title: "Video courses | CodeRise Academy",
    description: "Self-paced video courses you can watch anytime. Learn practical technology skills at your own speed.",
  },
  "/contact": {
    title: "Contact us | CodeRise Academy",
    description: "Questions about a program, payment or your account? Contact the CodeRise Academy team.",
  },
  "/privacy": {
    title: "Privacy policy | CodeRise Academy",
    description: "How CodeRise Academy collects, uses and protects your personal data.",
  },
  "/tour": {
    title: "Site tour | CodeRise Academy",
    description: "A quick tour of CodeRise Academy: programs, free learning, video courses and the community.",
  },
  "/verify-certificate": {
    title: "Verify a certificate | CodeRise Academy",
    description: "Check that a CodeRise Academy certificate is genuine by entering its certificate number.",
  },
};

// Pages Google should not list: sign-in screens, checkouts and everything behind a login.
const PRIVATE_PREFIXES = [
  "/login", "/register", "/verify-email", "/forgot-password", "/reset-password",
  "/dashboard", "/profile", "/my-", "/notifications", "/free-learning", "/community",
  "/premium", "/account", "/admin", "/apply", "/application-confirmation", "/payments",
];

function isPrivate(pathname) {
  if (/^\/video-courses\/[^/]+\/(checkout|lessons)/.test(pathname)) return true;
  return PRIVATE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(prefix.endsWith("-") ? prefix : `${prefix}/`));
}

// The default meta for a path. Detail pages (one program, one video course) refine it with
// usePageMeta once their data has loaded.
export function getRouteMeta(pathname) {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (PUBLIC_PAGES[path]) return { ...PUBLIC_PAGES[path], path };
  if (isPrivate(path)) return { title: SITE_NAME, description: DEFAULT_DESCRIPTION, path, noindex: true };
  if (path.startsWith("/verify-certificate/")) {
    // A single certificate's result page: useful to open, not to list in search.
    return { ...PUBLIC_PAGES["/verify-certificate"], path, noindex: true };
  }
  if (path.startsWith("/programs/")) return { title: "Training program | CodeRise Academy", description: PUBLIC_PAGES["/programs"].description, path };
  if (path.startsWith("/video-courses/")) return { title: "Video course | CodeRise Academy", description: PUBLIC_PAGES["/video-courses"].description, path };
  return { title: "Page not found | CodeRise Academy", description: DEFAULT_DESCRIPTION, path, noindex: true };
}

// Search engine and link-preview details for one program or video course.
export function courseMeta({ kind, id, title, description, image, price, isFree }) {
  const path = `/${kind}/${encodeURIComponent(id)}`;
  const amount = isFree ? 0 : Number(price) || 0;
  return {
    title: `${title} | ${SITE_NAME}`,
    description,
    path,
    image: /^https:\/\//.test(image || "") ? image : undefined,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Course",
      name: title,
      description: String(description || title).slice(0, 500),
      url: `${SITE_URL}${path}`,
      provider: { "@type": "EducationalOrganization", name: SITE_NAME, sameAs: SITE_URL },
      offers: { "@type": "Offer", price: amount, priceCurrency: "NGN", category: amount > 0 ? "Paid" : "Free" },
    },
  };
}
