"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import ArticleModal from "./article-modal";
import {
  BLOG_CATEGORIES,
  CURATED_SOURCES,
  EDITORIAL_ARTICLES,
  TOPIC_HIGHLIGHTS,
  type BlogCategory,
  type EditorialArticle,
} from "./data/articles";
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
const BOOKMARKS_KEY = "stageverge_pulse_bookmarks_v1";

type SavedBookmark =
  | { kind: "article"; id: string; title: string; meta: string }
  | { kind: "story"; id: string; title: string; meta: string; url: string };

const navLinks = [
  { label: "The Latest", id: "editorial" },
  { label: "Press Wire", id: "wire" },
  { label: "Topics", id: "topics" },
  { label: "Reading List", id: "bookmarks" },
  { label: "Sources", id: "sources" },
];

const worldClockCities = [
  { city: "Local", timeZone: "local" },
  { city: "Tokyo", timeZone: "Asia/Tokyo" },
  { city: "London", timeZone: "Europe/London" },
  { city: "New York", timeZone: "America/New_York" },
  { city: "UTC", timeZone: "UTC" },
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
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [pageProgress, setPageProgress] = useState(0);
  const [today, setToday] = useState("");
  const [worldClockNow, setWorldClockNow] = useState<Date | null>(null);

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

  const featuredArticle = useMemo(
    () =>
      EDITORIAL_ARTICLES.find((a) => a.featured) ?? EDITORIAL_ARTICLES[0],
    [],
  );

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return EDITORIAL_ARTICLES.filter((article) => {
      const matchesCat =
        selectedCategory === "All" || article.category === selectedCategory;
      const matchesSearch =
        !q ||
        `${article.title} ${article.subtitle} ${article.excerpt} ${article.category} ${article.tags.join(" ")} ${article.author.name}`
          .toLowerCase()
          .includes(q);
      return matchesCat && matchesSearch;
    });
  }, [selectedCategory, search]);

  const localTimeZone =
    worldClockNow && Intl.DateTimeFormat().resolvedOptions().timeZone
      ? Intl.DateTimeFormat().resolvedOptions().timeZone
      : "UTC";

  const newsContext = useMemo(() => {
    const headlineLines = stories
      .slice(0, 12)
      .map(
        (s, i) =>
          `${i + 1}. [${s.category} | ${s.provider}] ${s.title} (${s.source})`,
      )
      .join("\n");
    const editorialLines = EDITORIAL_ARTICLES.map(
      (a) => `- [${a.category}] ${a.title}: ${a.excerpt}`,
    ).join("\n");
    return `LIVE WIRE HEADLINES:\n${headlineLines}\n\nEDITORIAL DISPATCHES:\n${editorialLines}`;
  }, [stories]);

  function handleDigestSubmit(event: FormEvent) {
    event.preventDefault();
    if (!digestEmail.trim()) return;
    setDigestSaved(true);
    setDigestEmail("");
  }

  return (
    <div className="sony-shell">
      <div className="scroll-progress-bar" aria-hidden="true">
        <span style={{ width: `${pageProgress}%` }} />
      </div>

      {/* Sony-style Black Global Header */}
      <header className="sony-header">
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

            <a href="#top" className="sony-wordmark">
              STAGEVERGE<span className="wordmark-sub">PULSE</span>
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
                placeholder="Search newsroom..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search newsroom"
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
                  <strong>GLOBAL EDITIONS</strong>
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
              className="sony-ai-trigger"
              onClick={() => setBriefOpen(true)}
            >
              <Icon name="spark" size={14} />
              <span>AI Brief</span>
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="sony-mobile-drawer" aria-label="Mobile navigation">
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      {/* Sony Breadcrumb & Edition Bar */}
      <div className="sony-breadcrumb-bar" id="top">
        <div className="sony-container sony-breadcrumb-inner">
          <div className="sony-breadcrumbs">
            <span>StageVerge Global</span>
            <span aria-hidden="true">›</span>
            <span>Newsroom</span>
            <span aria-hidden="true">›</span>
            <strong>Latest Dispatches &amp; Press Wire</strong>
          </div>
          <div className="sony-edition-meta">
            <span>{today || "Global Edition"}</span>
            <span className={`sony-live-chip${wireLive ? " live" : ""}`}>
              <i />
              {wireLoading
                ? "Syncing Wire"
                : wireLive
                  ? "Live Wire Active"
                  : "Sample Digest"}
            </span>
          </div>
        </div>
      </div>

      {/* Sony Widescreen Dark Hero Showcase */}
      <section className="sony-hero" aria-labelledby="hero-title">
        <div className="sony-container sony-hero-grid">
          <div className="sony-hero-copy">
            <span className="sony-hero-eyebrow">
              FEATURED ANNOUNCEMENT · {featuredArticle.category.toUpperCase()}
            </span>
            <h1 id="hero-title">{featuredArticle.title}</h1>
            <p className="sony-hero-deck">{featuredArticle.subtitle}</p>
            <div className="sony-hero-meta">
              <span>By {featuredArticle.author.name}</span>
              <span>·</span>
              <span>{featuredArticle.publishedAt}</span>
              <span>·</span>
              <span>{featuredArticle.readTime}</span>
            </div>
            <div className="sony-hero-actions">
              <button
                type="button"
                className="sony-btn-primary"
                onClick={() => setSelectedArticle(featuredArticle)}
              >
                Read Feature Dispatch <Icon name="arrow" size={16} />
              </button>
              <button
                type="button"
                className="sony-btn-ghost"
                onClick={() => toggleSaveArticle(featuredArticle)}
              >
                <Icon
                  name={
                    savedIdSet.has(featuredArticle.id)
                      ? "bookmarkFilled"
                      : "bookmark"
                  }
                  size={15}
                />
                {savedIdSet.has(featuredArticle.id) ? "Saved" : "Save Story"}
              </button>
            </div>
          </div>

          {/* Sony-style precision optical hardware lens & acoustic rings */}
          <div className="sony-hero-visual" aria-hidden="true">
            <div className="lens-outer" />
            <div className="lens-mid" />
            <div className="lens-inner">
              <span className="lens-glint" />
              <span className="lens-aperture">{featuredArticle.artLabel}</span>
            </div>
            <span className="hero-spec-badge top">GLOBAL WIRE · LIVE</span>
            <span className="hero-spec-badge bottom">AI · SYSTEMS · SPACE</span>
          </div>
        </div>

        {/* Breaking News Ribbon */}
        <div className="sony-ticker-strip">
          <div className="sony-container sony-ticker-inner">
            <span className="sony-ticker-label">BREAKING WIRE</span>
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

      {/* THE LATEST — Asymmetric Sony Bento Showcase on Crisp White */}
      <section className="sony-section" id="editorial" aria-labelledby="latest-title">
        <div className="sony-container">
          <div className="sony-section-head">
            <div>
              <p className="sony-kicker">EDITORIAL DISPATCHES</p>
              <h2 id="latest-title">The Latest</h2>
            </div>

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
          </div>

          {filteredArticles.length === 0 ? (
            <div className="sony-empty">
              <p>No dispatches match your current search or topic filter.</p>
            </div>
          ) : (
            <div className="sony-bento-grid">
              {filteredArticles.map((article, index) => {
                const isSaved = savedIdSet.has(article.id);
                const isLead = index === 0 && selectedCategory === "All" && !search;
                return (
                  <article
                    key={article.id}
                    className={`sony-card${isLead ? " sony-card-lead" : ""}`}
                  >
                    <div
                      className={`sony-card-media visual-${article.art}`}
                      onClick={() => setSelectedArticle(article)}
                    >
                      <span className="media-pill">{article.category}</span>
                      <span className="media-code">{article.artLabel}</span>
                    </div>

                    <div className="sony-card-body">
                      <div className="sony-card-meta">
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

                      <div className="sony-card-foot">
                        <div className="sony-author-chip">
                          <span>{article.author.initials}</span>
                          <small>{article.author.name}</small>
                        </div>

                        <div className="sony-card-actions">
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
                            Read more <Icon name="arrow" size={14} />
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

      {/* EXPLORE BY DESK — Sony Product-World Style Category Tiles */}
      <section className="sony-section" id="topics" aria-labelledby="topics-title">
        <div className="sony-container">
          <div className="sony-section-head">
            <div>
              <p className="sony-kicker">COVERAGE WORLDS</p>
              <h2 id="topics-title">Explore by Desk</h2>
            </div>
            {selectedCategory !== "All" && (
              <button
                type="button"
                className="sony-btn-outline"
                onClick={() => setSelectedCategory("All")}
              >
                Show All Desks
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
                    {isSelected ? "Active Filter" : "Explore Desk →"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* READING LIST + PRESS SOURCES HUB */}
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
                <p className="sony-kicker">PRESS &amp; ASSET SOURCES</p>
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

      {/* Sony-style Black Global Footer */}
      <footer className="sony-footer">
        <div className="sony-container">
          <div className="sony-footer-top">
            <div className="sony-footer-brand">
              <span className="sony-wordmark">
                STAGEVERGE<span className="wordmark-sub">PULSE</span>
              </span>
              <p>
                High-contrast editorial newsroom and real-time builder wire powered by public developer and science feeds.
              </p>

              <div className="footer-digest-box">
                <p className="footer-digest-label">MORNING BRIEFING PREVIEW</p>
                {digestSaved ? (
                  <p className="footer-digest-done">
                    <Icon name="check" size={15} /> Preview saved locally in this session.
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
                <h3>Newsroom</h3>
                <ul>
                  <li><a href="#editorial">The Latest</a></li>
                  <li><a href="#wire">Press Releases</a></li>
                  <li><a href="#topics">Coverage Desks</a></li>
                  <li><a href="#bookmarks">Reading List</a></li>
                </ul>
              </div>
              <div>
                <h3>Live Sources</h3>
                <ul>
                  <li><a href="https://news.ycombinator.com/" target="_blank" rel="noopener noreferrer">Hacker News</a></li>
                  <li><a href="https://dev.to/" target="_blank" rel="noopener noreferrer">DEV Community</a></li>
                  <li><a href="https://spaceflightnewsapi.net/" target="_blank" rel="noopener noreferrer">Spaceflight News</a></li>
                  <li><a href="https://arxiv.org/list/cs.AI/recent" target="_blank" rel="noopener noreferrer">arXiv CS.AI</a></li>
                </ul>
              </div>
              <div>
                <h3>Companion</h3>
                <ul>
                  <li>
                    <button type="button" onClick={() => setBriefOpen(true)}>
                      Local AI News Brief
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => setRefreshTick((t) => t + 1)}>
                      Sync Live Wire
                    </button>
                  </li>
                  <li><a href="#top">Back to Top</a></li>
                </ul>
              </div>
            </div>
          </div>

          <div className="sony-footer-bottom">
            <span>© 2026 StageVerge Pulse · Global Edition</span>
            <span>Static Next.js Export · Local-First AI &amp; Browser Bookmarks</span>
          </div>
        </div>
      </footer>

      <ArticleModal
        article={selectedArticle}
        isSaved={selectedArticle ? savedIdSet.has(selectedArticle.id) : false}
        onToggleSave={toggleSaveArticle}
        onClose={() => setSelectedArticle(null)}
      />

      <OllamaBrief
        open={briefOpen}
        onOpenChange={setBriefOpen}
        newsContext={newsContext}
      />
    </div>
  );
}
