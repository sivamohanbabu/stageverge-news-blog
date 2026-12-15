import type { BlogCategory } from "./data/articles";

export type NewsProvider = "Hacker News" | "DEV Community" | "Spaceflight News" | "Editorial Sample";

export type NewsStory = {
  id: string;
  title: string;
  summary: string;
  url: string;
  source: string;
  provider: NewsProvider;
  category: BlogCategory;
  publishedAt: number | null; // epoch ms
  points?: number;
  commentsCount?: number;
  sample: boolean;
};

export type SourceStatus = {
  provider: NewsProvider;
  ok: boolean;
  count: number;
  error?: string;
};

export type NewsFeedResult = {
  stories: NewsStory[];
  statuses: SourceStatus[];
  isLive: boolean;
  fetchedAt: number;
};

const HN_LATEST_URL =
  "https://hn.algolia.com/api/v1/search_by_date?tags=story&hitsPerPage=14";
const HN_AI_URL =
  "https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=10";
const DEVTO_URL = "https://dev.to/api/articles?per_page=10&top=1";
const SPACEFLIGHT_URL =
  "https://api.spaceflightnewsapi.net/v4/articles/?limit=8";

export const SAMPLE_NEWS_STORIES: NewsStory[] = [
  {
    id: "sample-hn-local-llm",
    title: "Running quantized open-weight models smoothly on consumer laptops",
    summary:
      "Benchmarks and memory-bandwidth trade-offs across 4-bit and 6-bit GGUF checkpoints for local developer assistants.",
    url: "https://huggingface.co/blog",
    source: "huggingface.co",
    provider: "Editorial Sample",
    category: "AI & ML",
    publishedAt: null,
    points: 248,
    sample: true,
  },
  {
    id: "sample-dev-static-react",
    title: "Patterns for resilient client-side data fetching in static React apps",
    summary:
      "How abortable parallel requests, stale-while-revalidate caches, and honest fallback UIs keep static sites fast.",
    url: "https://dev.to/",
    source: "dev.to",
    provider: "Editorial Sample",
    category: "Engineering",
    publishedAt: null,
    points: 184,
    sample: true,
  },
  {
    id: "sample-oss-eval",
    title: "Open evaluation suites for retrieval-augmented generation pipelines",
    summary:
      "Reproducible citation checks and latency profiling tools maintained by the open-source community.",
    url: "https://github.com/topics/llm-evaluation",
    source: "github.com",
    provider: "Editorial Sample",
    category: "Open Source",
    publishedAt: null,
    points: 162,
    sample: true,
  },
  {
    id: "sample-space-telemetry",
    title: "Next-generation orbital relay constellations expand continuous telemetry",
    summary:
      "Optical inter-satellite links cut downlink delays for earth-observation and climate research missions.",
    url: "https://www.spaceflightnewsapi.net/",
    source: "spaceflightnewsapi.net",
    provider: "Editorial Sample",
    category: "Science & Space",
    publishedAt: null,
    points: 139,
    sample: true,
  },
  {
    id: "sample-design-typography",
    title: "High-contrast dark-mode typography scales for long-form newsrooms",
    summary:
      "Balancing optical sizing, line length, and hairline dividers for comfortable extended reading.",
    url: "https://arxiv.org/list/cs.HC/recent",
    source: "arxiv.org",
    provider: "Editorial Sample",
    category: "Design & Product",
    publishedAt: null,
    points: 118,
    sample: true,
  },
];

function safeHttpsHost(rawUrl: string | null | undefined): { url: string; host: string } | null {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed.startsWith("https://")) return null;
  const match = trimmed.match(/^https:\/\/([^/?#]+)/i);
  if (!match?.[1]) return null;
  return { url: trimmed, host: match[1].replace(/^www\./i, "") };
}

function classifyCategory(text: string, fallback: BlogCategory = "Engineering"): BlogCategory {
  const lower = text.toLowerCase();
  if (
    /\b(ai|llm|gpt|gemini|claude|ollama|model|neural|rag|inference|transformer|ml|machine learning|embedding)\b/.test(
      lower,
    )
  ) {
    return "AI & ML";
  }
  if (
    /\b(space|orbit|nasa|esa|rocket|satellite|launch|mars|astronomy|quantum|physics|climate|fusion)\b/.test(
      lower,
    )
  ) {
    return "Science & Space";
  }
  if (
    /\b(open[- ]source|github|linux|mit license|apache|maintainer|foss|rust|cargo|release v)\b/.test(
      lower,
    )
  ) {
    return "Open Source";
  }
  if (
    /\b(design|css|ui|ux|typography|figma|accessibility|product|onboarding|layout)\b/.test(
      lower,
    )
  ) {
    return "Design & Product";
  }
  return fallback;
}

type HNHit = {
  objectID?: string;
  title?: string;
  url?: string | null;
  created_at_i?: number;
  points?: number | null;
  num_comments?: number | null;
};

async function fetchHackerNews(signal: AbortSignal): Promise<NewsStory[]> {
  const [latestRes, frontRes] = await Promise.all([
    fetch(HN_LATEST_URL, { signal, cache: "no-store" }),
    fetch(HN_AI_URL, { signal, cache: "no-store" }),
  ]);

  if (!latestRes.ok && !frontRes.ok) {
    throw new Error(`HTTP ${latestRes.status}`);
  }

  const hits: HNHit[] = [];
  if (frontRes.ok) {
    const frontData = (await frontRes.json()) as { hits?: HNHit[] };
    hits.push(...(frontData.hits ?? []));
  }
  if (latestRes.ok) {
    const latestData = (await latestRes.json()) as { hits?: HNHit[] };
    hits.push(...(latestData.hits ?? []));
  }

  const stories: NewsStory[] = [];
  for (const hit of hits) {
    if (!hit.objectID || !hit.title?.trim()) continue;
    const discussionUrl = `https://news.ycombinator.com/item?id=${encodeURIComponent(hit.objectID)}`;
    const safeTarget = safeHttpsHost(hit.url) ?? safeHttpsHost(discussionUrl);
    if (!safeTarget) continue;

    const title = hit.title.trim();
    stories.push({
      id: `hn-${hit.objectID}`,
      title,
      summary: `Hacker News discussion · ${hit.points ?? 0} points · ${hit.num_comments ?? 0} comments`,
      url: safeTarget.url,
      source: safeTarget.host,
      provider: "Hacker News",
      category: classifyCategory(title, "Engineering"),
      publishedAt:
        typeof hit.created_at_i === "number" && Number.isFinite(hit.created_at_i)
          ? hit.created_at_i * 1000
          : null,
      points: typeof hit.points === "number" ? hit.points : undefined,
      commentsCount: typeof hit.num_comments === "number" ? hit.num_comments : undefined,
      sample: false,
    });
  }

  return stories;
}

type DevToArticle = {
  id?: number;
  title?: string;
  description?: string;
  url?: string;
  published_timestamp?: string;
  positive_reactions_count?: number;
  comments_count?: number;
  tag_list?: string[];
};

async function fetchDevTo(signal: AbortSignal): Promise<NewsStory[]> {
  const res = await fetch(DEVTO_URL, { signal, cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const items = (await res.json()) as DevToArticle[];
  const stories: NewsStory[] = [];

  for (const item of items) {
    if (!item.id || !item.title?.trim()) continue;
    const safeTarget = safeHttpsHost(item.url);
    if (!safeTarget) continue;

    const tagText = Array.isArray(item.tag_list) ? item.tag_list.join(" ") : "";
    const parsedTime = item.published_timestamp ? Date.parse(item.published_timestamp) : NaN;

    stories.push({
      id: `devto-${item.id}`,
      title: item.title.trim(),
      summary:
        item.description?.trim() ||
        "Developer dispatch and practical engineering breakdown on DEV.",
      url: safeTarget.url,
      source: safeTarget.host,
      provider: "DEV Community",
      category: classifyCategory(`${item.title} ${tagText}`, "Engineering"),
      publishedAt: Number.isFinite(parsedTime) ? parsedTime : null,
      points:
        typeof item.positive_reactions_count === "number"
          ? item.positive_reactions_count
          : undefined,
      commentsCount:
        typeof item.comments_count === "number" ? item.comments_count : undefined,
      sample: false,
    });
  }

  return stories;
}

type SpaceflightArticle = {
  id?: number;
  title?: string;
  summary?: string;
  url?: string;
  news_site?: string;
  published_at?: string;
};

async function fetchSpaceflightNews(signal: AbortSignal): Promise<NewsStory[]> {
  const res = await fetch(SPACEFLIGHT_URL, { signal, cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const payload = (await res.json()) as { results?: SpaceflightArticle[] };
  const stories: NewsStory[] = [];

  for (const item of payload.results ?? []) {
    if (!item.id || !item.title?.trim()) continue;
    const safeTarget = safeHttpsHost(item.url);
    if (!safeTarget) continue;

    const parsedTime = item.published_at ? Date.parse(item.published_at) : NaN;
    stories.push({
      id: `snapi-${item.id}`,
      title: item.title.trim(),
      summary: item.summary?.trim() || "Latest aerospace and orbital science report.",
      url: safeTarget.url,
      source: item.news_site?.trim() || safeTarget.host,
      provider: "Spaceflight News",
      category: "Science & Space",
      publishedAt: Number.isFinite(parsedTime) ? parsedTime : null,
      sample: false,
    });
  }

  return stories;
}

export async function fetchAllNewsSources(signal: AbortSignal): Promise<NewsFeedResult> {
  const tasks: { provider: NewsProvider; run: () => Promise<NewsStory[]> }[] = [
    { provider: "Hacker News", run: () => fetchHackerNews(signal) },
    { provider: "DEV Community", run: () => fetchDevTo(signal) },
    { provider: "Spaceflight News", run: () => fetchSpaceflightNews(signal) },
  ];

  const settled = await Promise.allSettled(tasks.map((task) => task.run()));

  const seenUrls = new Set<string>();
  const seenTitles = new Set<string>();
  const collected: NewsStory[] = [];
  const statuses: SourceStatus[] = [];

  settled.forEach((result, index) => {
    const provider = tasks[index].provider;
    if (result.status === "fulfilled") {
      let added = 0;
      for (const story of result.value) {
        const normTitle = story.title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
        if (seenUrls.has(story.url) || seenTitles.has(normTitle)) continue;
        seenUrls.add(story.url);
        seenTitles.add(normTitle);
        collected.push(story);
        added += 1;
      }
      statuses.push({ provider, ok: added > 0, count: added });
    } else {
      const reason =
        result.reason instanceof Error ? result.reason.message : "Request failed";
      statuses.push({ provider, ok: false, count: 0, error: reason });
    }
  });

  collected.sort((a, b) => (b.publishedAt ?? 0) - (a.publishedAt ?? 0));

  const isLive = collected.length > 0;
  return {
    stories: isLive ? collected : SAMPLE_NEWS_STORIES,
    statuses,
    isLive,
    fetchedAt: Date.now(),
  };
}

export function formatRelativeTime(timestampMs: number | null): string {
  if (timestampMs === null) return "Sample digest";
  const diffSec = Math.max(0, Math.floor((Date.now() - timestampMs) / 1000));
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(new Date(timestampMs));
}
