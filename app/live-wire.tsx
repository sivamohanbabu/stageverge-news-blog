"use client";

import { useMemo, useState } from "react";
import type { BlogCategory } from "./data/articles";
import { Icon } from "./icons";
import {
  formatRelativeTime,
  type NewsStory,
  type SourceStatus,
} from "./news-sources";

type SortMode = "latest" | "top";

export default function LiveWire({
  stories,
  statuses,
  isLoading,
  isLive,
  fetchedAt,
  selectedCategory,
  searchQuery,
  savedIds,
  onToggleSave,
  onRefresh,
}: {
  stories: NewsStory[];
  statuses: SourceStatus[];
  isLoading: boolean;
  isLive: boolean;
  fetchedAt: number | null;
  selectedCategory: "All" | BlogCategory;
  searchQuery: string;
  savedIds: Set<string>;
  onToggleSave: (story: NewsStory) => void;
  onRefresh: () => void;
}) {
  const [sortMode, setSortMode] = useState<SortMode>("latest");
  const [providerFilter, setProviderFilter] = useState<string>("All");
  const [expanded, setExpanded] = useState(false);

  const providers = useMemo(() => {
    const unique = Array.from(new Set(stories.map((story) => story.provider)));
    return ["All", ...unique];
  }, [stories]);

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = stories.filter((story) => {
      const matchesCat =
        selectedCategory === "All" || story.category === selectedCategory;
      const matchesProvider =
        providerFilter === "All" || story.provider === providerFilter;
      const matchesQuery =
        !q ||
        `${story.title} ${story.summary} ${story.source} ${story.provider} ${story.category}`
          .toLowerCase()
          .includes(q);
      return matchesCat && matchesProvider && matchesQuery;
    });

    const sorted = [...list];
    if (sortMode === "top") {
      sorted.sort((a, b) => (b.points ?? 0) - (a.points ?? 0));
    } else {
      sorted.sort((a, b) => (b.publishedAt ?? 0) - (a.publishedAt ?? 0));
    }
    return sorted;
  }, [stories, selectedCategory, providerFilter, searchQuery, sortMode]);

  const visibleStories = expanded ? filteredStories : filteredStories.slice(0, 8);
  const liveCount = statuses.filter((s) => s.ok).length;

  return (
    <section className="sony-section sony-section-alt" id="wire" aria-labelledby="wire-title">
      <div className="sony-container">
        <div className="sony-section-head">
          <div>
            <p className="sony-kicker">PRESS ROOM &amp; LIVE WIRE</p>
            <h2 id="wire-title">Latest News Releases</h2>
          </div>

          <div className="wire-controls">
            <div className="wire-sort" role="group" aria-label="Sort news">
              <button
                type="button"
                className={sortMode === "latest" ? "active" : ""}
                onClick={() => setSortMode("latest")}
              >
                Latest
              </button>
              <button
                type="button"
                className={sortMode === "top" ? "active" : ""}
                onClick={() => setSortMode("top")}
              >
                Trending
              </button>
            </div>
            <button
              type="button"
              className="sony-btn-outline"
              onClick={onRefresh}
              disabled={isLoading}
            >
              <Icon name="refresh" size={14} />
              {isLoading ? "Syncing…" : "Refresh Wire"}
            </button>
          </div>
        </div>

        <div className="wire-status-bar">
          <span className={`wire-status-pill${isLive ? " is-live" : ""}`}>
            <i />
            {isLoading
              ? "Synchronizing live feeds…"
              : isLive
                ? `Live · ${liveCount}/${statuses.length} news feeds active`
                : "Offline sample digest"}
          </span>

          <div className="wire-source-pills">
            {statuses.map((status) => (
              <span
                key={status.provider}
                className={`source-health${status.ok ? " ok" : " fallback"}`}
                title={status.error ?? `${status.count} stories loaded`}
              >
                {status.provider}: {status.ok ? `${status.count}` : "offline"}
              </span>
            ))}
          </div>

          {fetchedAt && (
            <span className="wire-updated">
              Updated{" "}
              {new Intl.DateTimeFormat("en", {
                hour: "numeric",
                minute: "2-digit",
              }).format(new Date(fetchedAt))}
            </span>
          )}
        </div>

        <div className="wire-provider-filters" role="tablist" aria-label="Filter by source">
          {providers.map((provider) => (
            <button
              key={provider}
              type="button"
              role="tab"
              aria-selected={providerFilter === provider}
              className={`sony-tab${providerFilter === provider ? " active" : ""}`}
              onClick={() => setProviderFilter(provider)}
            >
              {provider}
            </button>
          ))}
        </div>

        {visibleStories.length === 0 ? (
          <div className="sony-empty">
            <p>No news releases match your active category or search filter.</p>
          </div>
        ) : (
          <div className="press-list">
            {visibleStories.map((story) => {
              const isSaved = savedIds.has(story.id);
              return (
                <article key={story.id} className="press-row">
                  <div className="press-date-col">
                    <time
                      dateTime={
                        story.publishedAt
                          ? new Date(story.publishedAt).toISOString()
                          : undefined
                      }
                    >
                      {formatRelativeTime(story.publishedAt)}
                    </time>
                    <span className="press-provider">
                      {story.sample ? "Sample · " : ""}
                      {story.provider}
                    </span>
                  </div>

                  <div className="press-main-col">
                    <div className="press-badges">
                      <span className="press-category">{story.category}</span>
                      <span className="press-domain">{story.source}</span>
                    </div>

                    <a
                      href={story.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="press-title"
                    >
                      {story.title}
                      <span className="press-ext" aria-hidden="true">
                        ↗
                      </span>
                    </a>
                    <p className="press-summary">{story.summary}</p>
                  </div>

                  <div className="press-action-col">
                    {typeof story.points === "number" && story.points > 0 && (
                      <span className="press-points" title="Community score">
                        ▲ {story.points}
                      </span>
                    )}
                    <button
                      type="button"
                      className={`press-save-btn${isSaved ? " saved" : ""}`}
                      onClick={() => onToggleSave(story)}
                      aria-label={isSaved ? "Remove bookmark" : "Save release"}
                    >
                      <Icon
                        name={isSaved ? "bookmarkFilled" : "bookmark"}
                        size={15}
                      />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {filteredStories.length > 8 && (
          <button
            type="button"
            className="sony-expand-btn"
            onClick={() => setExpanded((prev) => !prev)}
          >
            {expanded
              ? "Show fewer releases"
              : `View all ${filteredStories.length} releases`}
            <Icon name="chevron" size={15} />
          </button>
        )}
      </div>
    </section>
  );
}
