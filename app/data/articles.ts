export type BlogCategory =
  | "AI & ML"
  | "Engineering"
  | "Open Source"
  | "Science & Space"
  | "Design & Product";

export type ArticleSection = {
  heading: string;
  paragraphs: string[];
  quote?: string;
};

export type EditorialArticle = {
  id: string;
  slug: string;
  category: BlogCategory;
  featured?: boolean;
  title: string;
  subtitle: string;
  excerpt: string;
  author: {
    name: string;
    role: string;
    initials: string;
  };
  publishedAt: string;
  readTime: string;
  art: "ai" | "systems" | "opensource" | "space" | "design" | "edge";
  artLabel: string;
  image: string;
  tags: string[];
  takeaways: string[];
  sections: ArticleSection[];
};

export const BLOG_CATEGORIES: ("All" | BlogCategory)[] = [
  "All",
  "AI & ML",
  "Engineering",
  "Open Source",
  "Science & Space",
  "Design & Product",
];

export const EDITORIAL_ARTICLES: EditorialArticle[] = [
  {
    id: "local-models-editorial-shift",
    slug: "why-local-first-ai-is-winning-developer-workflows",
    category: "AI & ML",
    featured: true,
    title: "Why local-first AI workflows are quietly winning engineering teams",
    subtitle: "Latency, predictability, and zero-egress privacy are reshaping how builders ship intelligent tools.",
    excerpt:
      "Teams are moving routine summarization, code triage, and document search onto quantized local models—keeping cloud frontier calls for the hardest 10% of reasoning.",
    author: {
      name: "Siva Veludurthi",
      role: "Corporate Trainer · Founder, StageVerge",
      initials: "SV",
    },
    publishedAt: "Dec 15, 2026",
    readTime: "6 min read",
    art: "ai",
    artLabel: "LOCAL INFERENCE",
    image: "/images/ai-local-workflows.jpg",
    tags: ["Local AI", "Quantization", "Edge AI", "Privacy"],
    takeaways: [
      "Hybrid routing cuts API spend by 60–80% without sacrificing answer quality on structured tasks.",
      "Sub-100ms time-to-first-token on modern laptop GPUs changes how interfaces feel.",
      "Grounded retrieval matters more than raw parameter count for workspace knowledge.",
    ],
    sections: [
      {
        heading: "The quiet shift from cloud-only to hybrid",
        paragraphs: [
          "For two years, building an AI feature meant wiring an SDK to a single remote endpoint and accepting whatever latency, rate limit, or pricing shift came next. That pattern worked for prototypes, but production teams quickly hit friction around sensitive internal docs and unpredictable token bills.",
          "Today, compact open-weight models running over localhost APIs handle classification, draft summaries, and UI assistance directly on developer hardware—leaving heavyweight cloud models for multi-step synthesis.",
        ],
        quote:
          "The fastest network request is the one that never leaves the machine.",
      },
      {
        heading: "Grounding beats raw scale",
        paragraphs: [
          "When paired with tight context windows containing only the relevant headings, specs, or news headlines, smaller models behave with surprising discipline. Instead of asking a model to recall the world, applications hand it verified state right before generation.",
          "That architecture keeps citations inspectable and makes failures easy to reproduce in local tests.",
        ],
      },
    ],
  },
  {
    id: "static-edge-publishing",
    slug: "static-exports-and-live-client-wires",
    category: "Engineering",
    title: "Static shells with live client wires: fast news without server bloat",
    subtitle: "How pre-rendered shells paired with resilient browser fetches stay fast under traffic spikes.",
    excerpt:
      "A pre-exported HTML shell loads instantaneously from any CDN while live news modules hydrate asynchronously with graceful offline fallbacks.",
    author: {
      name: "Siva Veludurthi",
      role: "Training & Systems · Hyderabad",
      initials: "SV",
    },
    publishedAt: "Dec 14, 2026",
    readTime: "5 min read",
    art: "systems",
    artLabel: "EDGE + WIRE",
    image: "/images/static-edge-wires.jpg",
    tags: ["Next.js", "Static Export", "Resilience", "CDN"],
    takeaways: [
      "Pre-rendered shells eliminate cold-start latency for readers arriving from social feeds.",
      "Abortable fetch pipelines with per-source fallbacks prevent one flaky API from blanking the page.",
      "Client-side deduplication keeps multi-source feeds crisp and readable.",
    ],
    sections: [
      {
        heading: "Resilience starts with the shell",
        paragraphs: [
          "News readers are impatient: if a landing page stalls waiting on three upstream feeds before painting a headline, bounce rates climb immediately. Serving a static shell ensures the navigation, featured editorial dispatches, and search controls render on frame one.",
          "Once hydrated, live wire requests race independently with strict abort timeouts and merge cleanly into the timeline as each source resolves.",
        ],
        quote:
          "Never block a reader on the slowest upstream feed you don't control.",
      },
      {
        heading: "Designing honest fallback states",
        paragraphs: [
          "When a browser is offline or behind a restrictive corporate proxy, silent empty boxes erode trust. Clearly labeling fallback digests and offering a one-click retry lets readers know exactly what is live and what is cached.",
        ],
      },
    ],
  },
  {
    id: "open-source-maintainers-2026",
    slug: "the-new-playbook-for-open-source-release-notes",
    category: "Open Source",
    title: "The new playbook for transparent open-source release dispatches",
    subtitle: "Why changelog blogs are becoming the primary trust signal for developer adoption.",
    excerpt:
      "Top maintainers are replacing cryptic version tags with narrative dispatches explaining benchmarks, migration paths, and breaking-change rationale.",
    author: {
      name: "Siva Veludurthi",
      role: "Corporate Trainer · StageVerge",
      initials: "SV",
    },
    publishedAt: "Dec 13, 2026",
    readTime: "4 min read",
    art: "opensource",
    artLabel: "OPEN DISPATCH",
    image: "/images/open-source-dispatch.jpg",
    tags: ["Open Source", "Maintainers", "Changelogs", "Community"],
    takeaways: [
      "Narrative release posts reduce duplicate upgrade issues in community forums.",
      "Reproducible benchmark scripts matter more than headline percentage claims.",
      "Consistent cadence builds stronger contributor retention than one-off viral launches.",
    ],
    sections: [
      {
        heading: "Beyond automated commit logs",
        paragraphs: [
          "Auto-generated PR lists tell you what merged, not why an architectural trade-off was made. Engineering teams evaluating a dependency look for clear upgrade notes, explicit non-goals, and honest caveats.",
          "A concise 500-word dispatch posted alongside every minor release turns passive users into informed contributors.",
        ],
      },
    ],
  },
  {
    id: "orbital-compute-telemetry",
    slug: "real-time-telemetry-from-low-earth-orbit",
    category: "Science & Space",
    title: "How open telemetry feeds are transforming spaceflight journalism",
    subtitle: "Public mission APIs and ground-station networks let independent writers verify orbital events in minutes.",
    excerpt:
      "From launch cadence trackers to deep-space DSN status streams, structured public data has turned space coverage into a real-time discipline.",
    author: {
      name: "Siva Veludurthi",
      role: "Corporate Trainer · StageVerge",
      initials: "SV",
    },
    publishedAt: "Dec 12, 2026",
    readTime: "7 min read",
    art: "space",
    artLabel: "ORBITAL DATA",
    image: "/images/orbital-telemetry.jpg",
    tags: ["Spaceflight", "Telemetry", "Open Data", "Science"],
    takeaways: [
      "Open flight APIs standardize mission metadata across dozens of launch providers.",
      "Cross-referencing press kits with public orbital elements improves reporting accuracy.",
    ],
    sections: [
      {
        heading: "When press releases meet live state",
        paragraphs: [
          "Modern space coverage blends narrative context with live mission logs. Publicly accessible news APIs and orbital catalogs give independent publications the same situational awareness once reserved for large newsrooms.",
        ],
        quote:
          "Open telemetry turns passive spectators into informed analysts.",
      },
    ],
  },
  {
    id: "editorial-dark-interfaces",
    slug: "designing-calm-high-contrast-reading-interfaces",
    category: "Design & Product",
    title: "Designing calm, high-contrast reading surfaces for news fatigue",
    subtitle: "Why restrained accent palettes and generous whitespace outperform noisy portal grids.",
    excerpt:
      "Readers spend longer with dispatches when typography, hairline dividers, and deliberate accent signals replace flashing carousels.",
    author: {
      name: "Siva Veludurthi",
      role: "Corporate Trainer · StageVerge",
      initials: "SV",
    },
    publishedAt: "Dec 10, 2026",
    readTime: "5 min read",
    art: "design",
    artLabel: "CALM UI",
    image: "/images/editorial-dark-ui.jpg",
    tags: ["Typography", "Dark Mode", "Editorial UX", "Accessibility"],
    takeaways: [
      "Warm off-white ink (#f2f1ed) on deep charcoal (#090a0d) reduces halation during long reads.",
      "Single-hue focus rings and keyboard shortcuts make triage effortless for power readers.",
    ],
    sections: [
      {
        heading: "Hierarchy without visual shouting",
        paragraphs: [
          "Most news portals compete for attention by making every card look urgent. When every headline screams in bold uppercase, nothing stands out.",
          "Using subtle 1px hairline borders, disciplined overlines, and one unmistakable accent color lets readers scan twenty headlines in seconds without eye strain.",
        ],
      },
    ],
  },
  {
    id: "verified-news-pipelines",
    slug: "building-client-side-news-aggregators-safely",
    category: "Engineering",
    title: "Sanitizing and ranking multi-source news feeds in the browser",
    subtitle: "URL validation, timestamp normalization, and topic tagging for clean client-side wires.",
    excerpt:
      "Pulling headlines from diverse community APIs requires strict URL checks, resilient date parsing, and transparent source attribution.",
    author: {
      name: "Siva Veludurthi",
      role: "Corporate Trainer · StageVerge",
      initials: "SV",
    },
    publishedAt: "Dec 08, 2026",
    readTime: "6 min read",
    art: "edge",
    artLabel: "CLEAN WIRE",
    image: "/images/sanitized-news-pipelines.jpg",
    tags: ["TypeScript", "Security", "APIs", "Aggregation"],
    takeaways: [
      "Always enforce https:// protocol checks before rendering external article links.",
      "Normalize disparate timestamp formats into UTC epoch milliseconds for reliable sorting.",
    ],
    sections: [
      {
        heading: "Trustworthy links from untrusted feeds",
        paragraphs: [
          "Aggregators combine payloads from multiple third-party endpoints. Validating protocols, stripping tracking noise, and falling back to discussion permalinks when external URLs are missing prevents broken or unsafe links.",
        ],
      },
    ],
  },
];

export const TOPIC_HIGHLIGHTS = [
  {
    name: "AI & ML",
    description: "Local inference, model benchmarks, retrieval systems, and open weights.",
    accent: "lime" as const,
  },
  {
    name: "Engineering",
    description: "Web architecture, distributed systems, compilers, and production postmortems.",
    accent: "violet" as const,
  },
  {
    name: "Open Source",
    description: "Maintainer dispatches, licensing shifts, and breakout community repositories.",
    accent: "mint" as const,
  },
  {
    name: "Science & Space",
    description: "Orbital launches, climate sensors, physics breakthroughs, and research papers.",
    accent: "amber" as const,
  },
  {
    name: "Design & Product",
    description: "Editorial interfaces, typography systems, accessibility, and product craft.",
    accent: "lime" as const,
  },
];

export const CURATED_SOURCES = [
  {
    name: "Hacker News Wire",
    badge: "LIVE API",
    description: "Real-time developer, AI, and startup front-page & latest story stream via Algolia.",
    url: "https://news.ycombinator.com/",
  },
  {
    name: "DEV Community",
    badge: "LIVE API",
    description: "Fresh engineering tutorials, deep dives, and architecture write-ups from builders.",
    url: "https://dev.to/",
  },
  {
    name: "Spaceflight News API",
    badge: "LIVE API",
    description: "Curated aerospace, orbital mission, and space science dispatches updated continuously.",
    url: "https://spaceflightnewsapi.net/",
  },
  {
    name: "arXiv Computer Science",
    badge: "RESEARCH",
    description: "Preprints in AI, computation and language, and distributed systems.",
    url: "https://arxiv.org/list/cs.AI/recent",
  },
  {
    name: "Hugging Face Blog",
    badge: "OPEN AI",
    description: "Open-model releases, evaluation harnesses, and multimodal engineering notes.",
    url: "https://huggingface.co/blog",
  },
  {
    name: "GitHub Trending",
    badge: "REPOS",
    description: "Fast-moving open-source tools and libraries gaining developer momentum.",
    url: "https://github.com/trending",
  },
];
