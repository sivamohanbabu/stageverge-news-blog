"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import AiCoreStudio from "./ai-core-studio";
import ArticleModal from "./article-modal";
import AuthorSection from "./author-section";
import {
  BLOG_CATEGORIES,
  CURATED_SOURCES,
  EDITORIAL_ARTICLES,
  TOPIC_HIGHLIGHTS,
  type BlogCategory,
  type EditorialArticle,
} from "./data/articles";
import { AUTHOR_PROFILE } from "./data/author";
import { Icon } from "./icons";
import LiveWire from "./live-wire";
import {
  fetchAllNewsSources,
  formatRelativeTime,
  SAMPLE_NEWS_STORIES,
  type NewsStory,
  type SourceStatus,
} from "./news-sources";
import OllamaBrief from "./ollama-brief";

const AUTO_REFRESH_MS = 10 * 60 * 1000;
const HERO_AUTO_MS = 6500;
const BOOKMARKS_KEY = "stageverge_pulse_bookmarks_v1";
const LIKES_KEY = "stageverge_pulse_likes_v1";

type SavedBookmark =
  | { kind: "article"; id: string; title: string; meta: string }
  | { kind: "story"; id: string; title: string; meta: string; url: string };

const navLinks = [
  { label: "AI Core", id: "ai-studio" },
  { label: "Insights", id: "editorial" },
  { label: "Live Wire", id: "wire" },
  { label: "Capabilities", id: "topics" },
  { label: "Author", id: "author" },
  { label: "Saved", id: "bookmarks" },
];

const worldClockCities = [
  { city: "Local", timeZone: "local" },
  { city: "Hyderabad", timeZone: "Asia/Kolkata" },
  { city: "Tokyo", timeZone: "Asia/Tokyo" },
  { city: "London", timeZone: "Europe/London" },
  { city: "New York", timeZone: "America/New_York" },
];

function formatClock(date: Date | null, timeZone: string) {
  return date
    ? new Intl.DateTimeFormat("en-GB", {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
      }).format(date)
    : "--:--";
}

export default function BlogShell() {
  const [selectedCategory, setSelectedCategory] = useState<"All" | BlogCategory>("All");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"bento" | "compact">("bento");
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [pageProgress, setPageProgress] = useState(0);
  const [today, setToday] = useState("");
  const [worldClockNow, setWorldClockNow] = useState<Date | null>(null);

  const heroSlides = useMemo(() => EDITORIAL_ARTICLES.slice(0, 3), []);
  const [heroIdx, setHeroIdx] = useState(0);
  const [heroAutoPlay, setHeroAutoPlay] = useState(true);

  const [stories, setStories] = useState<NewsStory[]>(SAMPLE_NEWS_STORIES);
  const [statuses, setStatuses] = useState<SourceStatus[]>([
    { provider: "Hacker News", ok: false, count: 0 },
    { provider: "DEV Community", ok: false, count: 0 },
    { provider: "Spaceflight News", ok: false, count: 0 },
  ]);
  const [wireLoading, setWireLoading] = useState(true);
  const [wireLive, setWireLive] = useState(false);
  const [fetchedAt, setFetchedAt] = useState<number | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const [selectedArticle, setSelectedArticle] = useState<EditorialArticle | null>(null);
  const [briefOpen, setBriefOpen] = useState(false);
  const [bookmarks, setBookmarks] = useState<SavedBookmark[]>([]);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [digestEmail, setDigestEmail] = useState("");
  const [digestSaved, setDigestSaved] = useState(false);

  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(BOOKMARKS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedBookmark[];
        if (Array.isArray(parsed)) setBookmarks(parsed);
      }
      const rawLikes = window.localStorage.getItem(LIKES_KEY);
      if (rawLikes) {
        const parsedLikes = JSON.parse(rawLikes) as string[];
        if (Array.isArray(parsedLikes)) setLikedIds(parsedLikes);
      }
    } catch {
      // ignore storage errors
    }

    const now = new Date();
    setWorldClockNow(now);
    setToday(
      new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(now),
    );

    const clockTimer = window.setInterval(() => setWorldClockNow(new Date()), 30_000);
    return () => window.clearInterval(clockTimer);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore storage errors
    }
  }, [bookmarks]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LIKES_KEY, JSON.stringify(likedIds));
    } catch {
      // ignore storage errors
    }
  }, [likedIds]);

  useEffect(() => {
    if (!heroAutoPlay) return;
    const timer = window.setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % heroSlides.length);
    }, HERO_AUTO_MS);
    return () => window.clearInterval(timer);
  }, [heroAutoPlay, heroSlides.length]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setWireLoading(true);
      try {
        const result = await fetchAllNewsSources(controller.signal);
        if (!active || controller.signal.aborted) return;
        setStories(result.stories);
        setStatuses(result.statuses);
        setWireLive(result.isLive);
        setFetchedAt(result.fetchedAt);
      } catch {
        if (!active || controller.signal.aborted) return;
        setStories(SAMPLE_NEWS_STORIES);
        setWireLive(false);
      } finally {
        if (active && !controller.signal.aborted) setWireLoading(false);
      }
    }

    void load();
    const timer = window.setTimeout(
      () => setRefreshTick((tick) => tick + 1),
      AUTO_REFRESH_MS,
    );

    return () => {
      active = false;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [refreshTick]);

  useEffect(() => {
    function onScroll() {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) {
        setPageProgress(0);
        return;
      }
      setPageProgress(
        Math.min(100, Math.round((window.scrollY / maxScroll) * 100)),
      );
    }

    function onKeyDown(event: KeyboardEvent) {
      if (
        event.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const savedIdSet = useMemo(
    () => new Set(bookmarks.map((item) => item.id)),
    [bookmarks],
  );

  const likedIdSet = useMemo(() => new Set(likedIds), [likedIds]);

  const toggleLikeArticle = useCallback((articleId: string) => {
    setLikedIds((prev) =>
      prev.includes(articleId)
        ? prev.filter((id) => id !== articleId)
        : [...prev, articleId],
    );
  }, []);

  function getLikesCount(articleId: string, idx: number) {
    const base = 28 - idx * 3;
    return base + (likedIdSet.has(articleId) ? 1 : 0);
  }

  const toggleSaveArticle = useCallback((article: EditorialArticle) => {
    setBookmarks((prev) => {
      if (prev.some((b) => b.id === article.id)) {
        return prev.filter((b) => b.id !== article.id);
      }
      return [
        {
          kind: "article",
          id: article.id,
          title: article.title,
          meta: `${article.category} · ${article.readTime}`,
        },
        ...prev,
      ];
    });
  }, []);

  const toggleSaveStory = useCallback((story: NewsStory) => {
    setBookmarks((prev) => {
      if (prev.some((b) => b.id === story.id)) {
        return prev.filter((b) => b.id !== story.id);
      }
      return [
        {
          kind: "story",
          id: story.id,
          title: story.title,
          meta: `${story.provider} · ${story.source}`,
          url: story.url,
        },
        ...prev,
      ];
    });
  }, []);

  const activeHeroArticle = heroSlides[heroIdx] ?? EDITORIAL_ARTICLES[0];

  const allTags = useMemo(() => {
    const counts = new Map<string, number>();
    EDITORIAL_ARTICLES.forEach((a) => {
      a.tags.forEach((tag) => counts.set(tag, (counts.get(tag) ?? 0) + 1));
    });
    return Array.from(counts.keys()).slice(0, 8);
  }, []);

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return EDITORIAL_ARTICLES.filter((article) => {
      const matchesCat =
        selectedCategory === "All" || article.category === selectedCategory;
      const matchesTag = !selectedTag || article.tags.includes(selectedTag);
      const matchesSearch =
        !q ||
        `${article.title} ${article.subtitle} ${article.excerpt} ${article.category} ${article.tags.join(" ")} ${article.author.name}`
          .toLowerCase()
          .includes(q);
      return matchesCat && matchesTag && matchesSearch;
    });
  }, [selectedCategory, selectedTag, search]);

  const localTimeZone =
    worldClockNow && Intl.DateTimeFormat().resolvedOptions().timeZone
      ? Intl.DateTimeFormat().resolvedOptions().timeZone
      : "UTC";

  const newsContext = useMemo(() => {
    const headlineLines = stories
      .slice(0, 15)
      .map(
        (s, i) =>
          `${i + 1}. [${s.category} | ${s.provider}] ${s.title} (${s.source}) — ${s.summary}`,
      )
      .join("\n");
    const editorialLines = EDITORIAL_ARTICLES.map(
      (a) =>
        `- [${a.category}] "${a.title}" (${a.publishedAt}, ${a.readTime}): ${a.excerpt} Key takeaways: ${a.takeaways.join(" | ")}`,
    ).join("\n");
    const experienceLines = AUTHOR_PROFILE.experienceHighlights
      .map((item) => `- ${item.period} — ${item.title}: ${item.detail}`)
      .join("\n");
    const projectLines = AUTHOR_PROFILE.projects
      .map(
        (p) =>
          `- ${p.name} [${p.track} · ${p.highlight}] (${p.stack.join(", ")}): ${p.summary} (${p.url})`,
      )
      .join("\n");
    const authorLines = [
      `Creator: ${AUTHOR_PROFILE.name} (@${AUTHOR_PROFILE.handle}) — ${AUTHOR_PROFILE.role} in ${AUTHOR_PROFILE.location}.`,
      `Bio: ${AUTHOR_PROFILE.bio}`,
      `Core Stack: ${AUTHOR_PROFILE.skills.join(", ")}.`,
      `Sites: ${AUTHOR_PROFILE.stagevergeUrl}, ${AUTHOR_PROFILE.website}, ${AUTHOR_PROFILE.githubUrl}.`,
      `Experience & Training Highlights:\n${experienceLines}`,
      `Featured Projects:\n${projectLines}`,
    ].join("\n");

    return `STAGEVERGE LIVE NEWS WIRE:\n${headlineLines}\n\nSTAGEVERGE EDITORIAL DISPATCHES:\n${editorialLines}\n\nAUTHOR KNOWLEDGE BASE:\n${authorLines}`;
  }, [stories]);

  const instantBriefText = useMemo(() => {
    const first = stories[0];
    const second = stories[1];
    if (!first) {
      return `StageVerge's featured dispatch "${EDITORIAL_ARTICLES[0].title}" is ready below alongside ${EDITORIAL_ARTICLES.length} technical dispatches.`;
    }
    const secondText = second ? ` and "${second.title}" (${second.provider})` : "";
    return (
      `Today's ${wireLive ? "Live Wire" : "Wire Digest"} (${stories.length} stories) leads with "${first.title}" (${first.provider})${secondText}. ` +
      `On the editorial desk, "${EDITORIAL_ARTICLES[0].title}" breaks down local-first developer workflows.`
    );
  }, [stories, wireLive]);

  function handleDigestSubmit(event: FormEvent) {
    event.preventDefault();
    if (!digestEmail.trim()) return;
    setDigestSaved(true);
    setDigestEmail("");
  }

  function jumpToAuthor() {
    document.getElementById("author")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="sony-shell infosys-shell">
      <div className="scroll-progress-bar" aria-hidden="true">
        <span style={{ width: `${pageProgress}%` }} />
      </div>

      {/* Infosys-style Top Enterprise Utility & AI Bar */}
      <header className="sony-header infosys-header">
        <div className="sony-header-inner">
          <div className="sony-header-left">
            <button
              type="button"
              className="sony-mobile-trigger"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
            >
              <Icon name={menuOpen ? "close" : "menu"} size={20} />
            </button>

            <a href="#top" className="infosys-brand-lockup">
              <span className="sony-wordmark">
                STAGEVERGE<span className="wordmark-sub">AI</span>
              </span>
              <span className="infosys-tagline">Navigate your AI next</span>
            </a>

            <nav className="sony-nav" aria-label="Global navigation">
              {navLinks.map((link) => (
                <a key={link.id} href={`#${link.id}`} className="sony-nav-link">
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="sony-header-right">
            <label className="sony-search">
              <Icon name="search" size={15} />
              <input
                ref={searchRef}
                type="search"
                placeholder="Search AI & news..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search AI insights and news"
              />
              <kbd>/</kbd>
            </label>

            <a
              href="#bookmarks"
              className="sony-header-icon"
              aria-label="Saved reading list"
              title="Reading List"
            >
              <Icon name="bookmark" size={17} />
              {bookmarks.length > 0 && (
                <span className="sony-badge">{bookmarks.length}</span>
              )}
            </a>

            <details className="world-clock">
              <summary aria-label="Open world clock">
                <Icon name="clock" size={14} />
                <time>{formatClock(worldClockNow, localTimeZone)}</time>
              </summary>
              <div className="world-clock-popover">
                <div className="world-clock-heading">
                  <strong>GLOBAL CENTERS</strong>
                  <span>{worldClockNow ? localTimeZone : "Local time"}</span>
                </div>
                <div className="world-clock-list">
                  {worldClockCities.map((clock) => {
                    const tz =
                      clock.timeZone === "local" ? localTimeZone : clock.timeZone;
                    return (
                      <div className="world-clock-row" key={clock.city}>
                        <span>
                          <strong>{clock.city}</strong>
                          <small>{tz}</small>
                        </span>
                        <time dateTime={worldClockNow?.toISOString()}>
                          {formatClock(worldClockNow, tz)}
                        </time>
                      </div>
                    );
                  })}
                </div>
              </div>
            </details>

            <button
              type="button"
              className="sony-ai-trigger infosys-ai-pill"
              onClick={() => setBriefOpen(true)}
            >
              <Icon name="spark" size={14} />
              <span>Ask StageVerge AI</span>
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="sony-mobile-drawer" aria-label="Mobile navigation">
            <label className="mobile-drawer-search">
              <Icon name="search" size={15} />
              <input
                type="search"
                placeholder="Search AI dispatches & live wire..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search AI insights and news"
              />
            </label>
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              className="mobile-drawer-ai-btn"
              onClick={() => {
                setMenuOpen(false);
                setBriefOpen(true);
              }}
            >
              <Icon name="spark" size={15} />
              Ask StageVerge AI Copilot
            </button>
          </nav>
        )}
      </header>

      {/* Enterprise Breadcrumb & Status Ribbon */}
      <div className="sony-breadcrumb-bar" id="top">
        <div className="sony-container sony-breadcrumb-inner">
          <div className="sony-breadcrumbs">
            <span>stageverge.com</span>
            <span aria-hidden="true">›</span>
            <span>AI-First Newsroom</span>
            <span aria-hidden="true">›</span>
            <strong>Insights, Live Intelligence &amp; Engineering</strong>
          </div>
          <div className="sony-edition-meta">
            <span>{today || "Global Edition"}</span>
            <span className={`sony-live-chip${wireLive ? " live" : ""}`}>
              <i />
              {wireLoading
                ? "Syncing AI Wire"
                : wireLive
                  ? "Live AI Wire Active"
                  : "Sample Digest"}
            </span>
          </div>
        </div>
      </div>

      {/* Infosys-Style AI-First Hero Showcase */}
      <section className="sony-hero infosys-hero" aria-labelledby="hero-title">
        <div className="sony-container sony-hero-grid">
          <div className="sony-hero-copy" key={activeHeroArticle.id}>
            <span className="sony-hero-eyebrow">
              STAGEVERGE AI · FEATURED 0{heroIdx + 1} / 0{heroSlides.length} ·{" "}
              {activeHeroArticle.category.toUpperCase()}
            </span>
            <h1 id="hero-title">{activeHeroArticle.title}</h1>
            <p className="sony-hero-deck">{activeHeroArticle.subtitle}</p>
            <div className="sony-hero-meta">
              <button
                type="button"
                className="hero-author-link"
                onClick={jumpToAuthor}
              >
                By {activeHeroArticle.author.name}
              </button>
              <span>·</span>
              <span>{activeHeroArticle.publishedAt}</span>
              <span>·</span>
              <span>{activeHeroArticle.readTime}</span>
            </div>
            <div className="sony-hero-actions">
              <button
                type="button"
                className="sony-btn-primary"
                onClick={() => setSelectedArticle(activeHeroArticle)}
              >
                Know More <Icon name="arrow" size={16} />
              </button>
              <a href="#ai-studio" className="sony-btn-ghost">
                <Icon name="spark" size={15} />
                Explore AI Core
              </a>
              <button
                type="button"
                className="sony-btn-ghost"
                onClick={() => toggleSaveArticle(activeHeroArticle)}
              >
                <Icon
                  name={
                    savedIdSet.has(activeHeroArticle.id)
                      ? "bookmarkFilled"
                      : "bookmark"
                  }
                  size={15}
                />
                {savedIdSet.has(activeHeroArticle.id) ? "Saved" : "Save"}
              </button>
            </div>

            <div className="hero-carousel-bar" role="group" aria-label="Featured dispatch switcher">
              <button
                type="button"
                className="carousel-step-btn"
                onClick={() =>
                  setHeroIdx(
                    (prev) => (prev - 1 + heroSlides.length) % heroSlides.length,
                  )
                }
                aria-label="Previous featured dispatch"
              >
                ←
              </button>
              <div className="carousel-dots">
                {heroSlides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    className={`carousel-dot${heroIdx === idx ? " active" : ""}`}
                    onClick={() => setHeroIdx(idx)}
                    aria-label={`Slide ${idx + 1}: ${slide.title}`}
                  >
                    0{idx + 1}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="carousel-step-btn"
                onClick={() =>
                  setHeroIdx((prev) => (prev + 1) % heroSlides.length)
                }
                aria-label="Next featured dispatch"
              >
                →
              </button>
              <button
                type="button"
                className="carousel-autoplay-btn"
                onClick={() => setHeroAutoPlay((prev) => !prev)}
              >
                {heroAutoPlay ? "Pause" : "Auto"}
              </button>
            </div>
          </div>

          <div
            className="sony-hero-visual"
            onClick={() => setSelectedArticle(activeHeroArticle)}
            title="Click to read featured dispatch"
          >
            <img
              src={activeHeroArticle.image}
              alt={activeHeroArticle.title}
              className="hero-visual-img"
            />
            <div className="hero-visual-scrim" aria-hidden="true" />
            <span className="hero-spec-badge top">STAGEVERGE.COM · {activeHeroArticle.artLabel}</span>
            <span className="hero-spec-badge bottom">KNOW MORE ↗</span>
          </div>
        </div>

        {/* Breaking News Ribbon */}
        <div className="sony-ticker-strip">
          <div className="sony-container sony-ticker-inner">
            <span className="sony-ticker-label">LIVE AI WIRE</span>
            <div className="sony-ticker-scroll">
              {stories.slice(0, 4).map((story) => (
                <a
                  key={story.id}
                  href={story.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sony-ticker-item"
                >
                  <span className="ticker-source">{story.provider}</span>
                  <span>{story.title}</span>
                  <small>{formatRelativeTime(story.publishedAt)}</small>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* INFOSYS TOPAZ-INSPIRED INTERACTIVE AI CORE STUDIO */}
      <AiCoreStudio
        stories={stories}
        isLive={wireLive}
        onOpenAiBrief={() => setBriefOpen(true)}
        onFilterCategory={(cat) => setSelectedCategory(cat)}
      />

      {/* INSIGHTS & PERSPECTIVES — Bento Showcase with AI Images */}
      <section className="sony-section" id="editorial" aria-labelledby="latest-title">
        <div className="sony-container">
          <div className="sony-section-head">
            <div>
              <p className="sony-kicker">INSIGHTS &amp; PERSPECTIVES</p>
              <h2 id="latest-title">Latest AI &amp; Tech Dispatches</h2>
            </div>

            <div className="editorial-toolbar-group">
              <div className="sony-tabs" role="tablist" aria-label="Filter by topic">
                {BLOG_CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={selectedCategory === category}
                    className={`sony-tab${selectedCategory === category ? " active" : ""}`}
                    onClick={() => setSelectedCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <div className="view-toggle" role="group" aria-label="Layout view">
                <button
                  type="button"
                  className={viewMode === "bento" ? "active" : ""}
                  onClick={() => setViewMode("bento")}
                >
                  Showcase
                </button>
                <button
                  type="button"
                  className={viewMode === "compact" ? "active" : ""}
                  onClick={() => setViewMode("compact")}
                >
                  Compact
                </button>
              </div>
            </div>
          </div>

          <div className="tag-filter-strip" aria-label="Filter by tag">
            <span className="tag-filter-label">TOPICS:</span>
            {allTags.map((tag) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  className={`tag-filter-chip${active ? " active" : ""}`}
                  onClick={() => setSelectedTag(active ? null : tag)}
                >
                  #{tag}
                </button>
              );
            })}
            {selectedTag && (
              <button
                type="button"
                className="tag-clear-link"
                onClick={() => setSelectedTag(null)}
              >
                Reset tag
              </button>
            )}
          </div>

          {filteredArticles.length === 0 ? (
            <div className="sony-empty">
              <p>No dispatches match your current search, topic, or tag filter.</p>
            </div>
          ) : (
            <div
              className={
                viewMode === "bento" ? "sony-bento-grid" : "sony-compact-list"
              }
            >
              {filteredArticles.map((article, index) => {
                const isSaved = savedIdSet.has(article.id);
                const isLiked = likedIdSet.has(article.id);
                const likesCount = getLikesCount(article.id, index);
                const isLead =
                  viewMode === "bento" &&
                  index === 0 &&
                  selectedCategory === "All" &&
                  !selectedTag &&
                  !search;

                return (
                  <article
                    key={article.id}
                    className={`sony-card${isLead ? " sony-card-lead" : ""}${viewMode === "compact" ? " sony-card-compact" : ""}`}
                  >
                    {viewMode === "bento" && (
                      <div
                        className={`sony-card-media visual-${article.art}`}
                        onClick={() => setSelectedArticle(article)}
                      >
                        <img
                          src={article.image}
                          alt={article.title}
                          className="card-media-img"
                          loading="lazy"
                        />
                        <div className="card-media-scrim" aria-hidden="true" />
                        <span className="media-pill">{article.category}</span>
                        <span className="media-code">{article.artLabel}</span>
                      </div>
                    )}

                    <div className="sony-card-body">
                      <div className="sony-card-meta">
                        {viewMode === "compact" && (
                          <span className="compact-cat">{article.category}</span>
                        )}
                        <time>{article.publishedAt}</time>
                        <span>·</span>
                        <span>{article.readTime}</span>
                      </div>

                      <h3>
                        <button
                          type="button"
                          className="sony-card-title-btn"
                          onClick={() => setSelectedArticle(article)}
                        >
                          {article.title}
                        </button>
                      </h3>

                      <p>{article.excerpt}</p>

                      <div className="card-inline-tags">
                        {article.tags.slice(0, 3).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            className={`inline-tag-btn${selectedTag === tag ? " active" : ""}`}
                            onClick={() =>
                              setSelectedTag(selectedTag === tag ? null : tag)
                            }
                          >
                            #{tag}
                          </button>
                        ))}
                      </div>

                      <div className="sony-card-foot">
                        <button
                          type="button"
                          className="sony-author-chip"
                          onClick={jumpToAuthor}
                          title="Jump to About Author"
                        >
                          <span>{article.author.initials}</span>
                          <small>{article.author.name}</small>
                        </button>

                        <div className="sony-card-actions">
                          <button
                            type="button"
                            className={`sony-like-btn${isLiked ? " liked" : ""}`}
                            onClick={() => toggleLikeArticle(article.id)}
                            aria-label="Applaud dispatch"
                          >
                            <span>{isLiked ? "♥" : "♡"}</span>
                            <span>{likesCount}</span>
                          </button>
                          <button
                            type="button"
                            className={`sony-save-icon${isSaved ? " saved" : ""}`}
                            onClick={() => toggleSaveArticle(article)}
                            aria-label={isSaved ? "Remove bookmark" : "Save dispatch"}
                          >
                            <Icon
                              name={isSaved ? "bookmarkFilled" : "bookmark"}
                              size={15}
                            />
                          </button>
                          <button
                            type="button"
                            className="sony-read-link"
                            onClick={() => setSelectedArticle(article)}
                          >
                            Know more <Icon name="arrow" size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* PRESS ROOM & LIVE MULTI-SOURCE WIRE */}
      <LiveWire
        stories={stories}
        statuses={statuses}
        isLoading={wireLoading}
        isLive={wireLive}
        fetchedAt={fetchedAt}
        selectedCategory={selectedCategory}
        searchQuery={search}
        savedIds={savedIdSet}
        onToggleSave={toggleSaveStory}
        onRefresh={() => setRefreshTick((t) => t + 1)}
      />

      {/* CAPABILITIES & COVERAGE DESKS */}
      <section className="sony-section" id="topics" aria-labelledby="topics-title">
        <div className="sony-container">
          <div className="sony-section-head">
            <div>
              <p className="sony-kicker">STRATEGIC CAPABILITIES</p>
              <h2 id="topics-title">Explore by Domain</h2>
            </div>
            {selectedCategory !== "All" && (
              <button
                type="button"
                className="sony-btn-outline"
                onClick={() => setSelectedCategory("All")}
              >
                Show All Domains
              </button>
            )}
          </div>

          <div className="sony-desk-grid">
            {TOPIC_HIGHLIGHTS.map((topic, idx) => {
              const isSelected = selectedCategory === topic.name;
              return (
                <button
                  key={topic.name}
                  type="button"
                  className={`sony-desk-tile${isSelected ? " active" : ""}`}
                  onClick={() => {
                    setSelectedCategory(
                      isSelected ? "All" : (topic.name as BlogCategory),
                    );
                    document
                      .getElementById("editorial")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  <span className="desk-index">0{idx + 1}</span>
                  <strong>{topic.name}</strong>
                  <p>{topic.description}</p>
                  <span className="desk-cta">
                    {isSelected ? "Active Filter" : "Explore Domain →"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ABOUT THE AUTHOR & ENGINEERING EXPERIENCE */}
      <AuthorSection />

      {/* READING LIST + CONNECTED INTELLIGENCE SOURCES */}
      <section className="sony-section sony-section-alt" id="bookmarks" aria-labelledby="bookmarks-title">
        <div className="sony-container sony-split-hub">
          <div>
            <div className="sony-section-head">
              <div>
                <p className="sony-kicker">SAVED IN BROWSER</p>
                <h2 id="bookmarks-title">Your Reading List</h2>
              </div>
              {bookmarks.length > 0 && (
                <button
                  type="button"
                  className="sony-btn-outline"
                  onClick={() => setBookmarks([])}
                >
                  Clear All
                </button>
              )}
            </div>

            {bookmarks.length === 0 ? (
              <div className="sony-empty">
                <p>
                  Bookmark any editorial feature or live press release to keep it in your personal reading queue.
                </p>
              </div>
            ) : (
              <div className="bookmarks-list">
                {bookmarks.map((item) => (
                  <div key={item.id} className="bookmark-row">
                    <div className="bookmark-copy">
                      <span className="bookmark-kind">
                        {item.kind === "article" ? "DISPATCH" : "PRESS WIRE"}
                      </span>
                      {item.kind === "article" ? (
                        <button
                          type="button"
                          className="bookmark-link-btn"
                          onClick={() => {
                            const found = EDITORIAL_ARTICLES.find(
                              (a) => a.id === item.id,
                            );
                            if (found) setSelectedArticle(found);
                          }}
                        >
                          {item.title}
                        </button>
                      ) : (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bookmark-link-btn"
                        >
                          {item.title} ↗
                        </a>
                      )}
                      <small>{item.meta}</small>
                    </div>
                    <button
                      type="button"
                      className="bookmark-remove-btn"
                      onClick={() =>
                        setBookmarks((prev) =>
                          prev.filter((b) => b.id !== item.id),
                        )
                      }
                      aria-label="Remove bookmark"
                    >
                      <Icon name="close" size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div id="sources">
            <div className="sony-section-head">
              <div>
                <p className="sony-kicker">OPEN DATA &amp; PRESS SOURCES</p>
                <h2>Connected Feeds</h2>
              </div>
            </div>

            <div className="sony-sources-grid">
              {CURATED_SOURCES.map((src) => (
                <a
                  key={src.name}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sony-source-card"
                >
                  <div className="source-top">
                    <strong>{src.name}</strong>
                    <span>{src.badge}</span>
                  </div>
                  <p>{src.description}</p>
                  <span className="source-go">Visit Source ↗</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Infosys-Style Deep Navy Corporate Footer */}
      <footer className="sony-footer infosys-footer">
        <div className="sony-container">
          <div className="sony-footer-top">
            <div className="sony-footer-brand">
              <span className="sony-wordmark">
                STAGEVERGE<span className="wordmark-sub">AI</span>
              </span>
              <p>
                Navigate your AI next — global tech newsroom, AI insights, and engineering portfolio by Siva Veludurthi on stageverge.com.
              </p>

              <div className="footer-digest-box">
                <p className="footer-digest-label">EXECUTIVE BRIEFING PREVIEW</p>
                {digestSaved ? (
                  <p className="footer-digest-done">
                    <Icon name="check" size={15} /> Preference saved locally in this browser.
                  </p>
                ) : (
                  <form className="footer-digest-form" onSubmit={handleDigestSubmit}>
                    <input
                      type="email"
                      required
                      placeholder="Enter email for briefing preview"
                      value={digestEmail}
                      onChange={(e) => setDigestEmail(e.target.value)}
                      aria-label="Email for briefing preview"
                    />
                    <button type="submit">Preview</button>
                  </form>
                )}
              </div>
            </div>

            <div className="sony-footer-cols">
              <div>
                <h3>AI &amp; Insights</h3>
                <ul>
                  <li><a href="#ai-studio">StageVerge AI Core</a></li>
                  <li><a href="#editorial">Latest Dispatches</a></li>
                  <li><a href="#wire">Live Press Wire</a></li>
                  <li><a href="#topics">Capabilities</a></li>
                </ul>
              </div>
              <div>
                <h3>Author &amp; Links</h3>
                <ul>
                  <li><a href="#author">Siva Veludurthi</a></li>
                  <li><a href="https://github.com/sivamohanbabu" target="_blank" rel="noopener noreferrer">GitHub (@sivamohanbabu)</a></li>
                  <li><a href="https://sattjiva.com" target="_blank" rel="noopener noreferrer">sattjiva.com</a></li>
                  <li><a href="https://stageverge.com" target="_blank" rel="noopener noreferrer">stageverge.com</a></li>
                </ul>
              </div>
              <div>
                <h3>Copilot &amp; Tools</h3>
                <ul>
                  <li>
                    <button type="button" onClick={() => setBriefOpen(true)}>
                      Ask StageVerge AI
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => setRefreshTick((t) => t + 1)}>
                      Sync Live Wire
                    </button>
                  </li>
                  <li><a href="#bookmarks">Reading List</a></li>
                </ul>
              </div>
            </div>
          </div>

          <div className="sony-footer-bottom">
            <span>© 2026 StageVerge (stageverge.com) · Navigate Your AI Next</span>
            <span>Static Next.js Export · Local-First AI Copilot &amp; Browser Preferences</span>
          </div>
        </div>
      </footer>

      <ArticleModal
        article={selectedArticle}
        isSaved={selectedArticle ? savedIdSet.has(selectedArticle.id) : false}
        likesCount={
          selectedArticle
            ? getLikesCount(
                selectedArticle.id,
                EDITORIAL_ARTICLES.findIndex((a) => a.id === selectedArticle.id),
              )
            : 0
        }
        isLiked={selectedArticle ? likedIdSet.has(selectedArticle.id) : false}
        onToggleLike={toggleLikeArticle}
        onToggleSave={toggleSaveArticle}
        onJumpToAuthor={jumpToAuthor}
        onClose={() => setSelectedArticle(null)}
      />

      <OllamaBrief
        open={briefOpen}
        onOpenChange={setBriefOpen}
        newsContext={newsContext}
        instantBriefText={instantBriefText}
        stories={stories}
      />
    </div>
  );
}
