"use client";

import { useEffect, useRef, useState } from "react";
import type { EditorialArticle } from "./data/articles";
import { Icon } from "./icons";

export default function ArticleModal({
  article,
  isSaved,
  onToggleSave,
  onClose,
}: {
  article: EditorialArticle | null;
  isSaved: boolean;
  onToggleSave: (article: EditorialArticle) => void;
  onClose: () => void;
}) {
  const [readProgress, setReadProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const modalRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!article) return;
    setReadProgress(0);
    setCopied(false);

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [article, onClose]);

  if (!article) return null;

  function handleScroll() {
    const el = modalRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setReadProgress(100);
      return;
    }
    setReadProgress(Math.min(100, Math.round((el.scrollTop / maxScroll) * 100)));
  }

  async function handleCopyLink() {
    if (!article) return;
    const shareUrl = `${window.location.origin}${window.location.pathname}#${article.slug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className="article-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <article
        ref={modalRef}
        onScroll={handleScroll}
        className="article-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="article-modal-title"
      >
        <div className="article-modal-progress" aria-hidden="true">
          <span style={{ width: `${readProgress}%` }} />
        </div>

        <div
          className={`article-modal-banner visual-${article.art}`}
          aria-hidden="true"
        >
          <span className="banner-kicker">STAGEVERGE PULSE · PRESS DISPATCH</span>
          <span className="banner-core">{article.artLabel}</span>
          <span className="banner-footer">GLOBAL NEWSROOM · FEATURE REPORT</span>
        </div>

        <button
          className="article-modal-close"
          type="button"
          onClick={onClose}
          aria-label="Close article reader"
        >
          <Icon name="close" size={18} />
        </button>

        <div className="article-modal-body">
          <header className="article-modal-header">
            <div className="article-badges">
              <span className="badge-accent">{article.category}</span>
              <span>{article.publishedAt}</span>
              <span>{article.readTime}</span>
            </div>

            <h2 id="article-modal-title">{article.title}</h2>
            <p className="article-subtitle">{article.subtitle}</p>

            <div className="article-byline-row">
              <div className="article-author">
                <span className="author-avatar">{article.author.initials}</span>
                <div>
                  <strong>{article.author.name}</strong>
                  <span>{article.author.role}</span>
                </div>
              </div>

              <div className="article-toolbar">
                <button
                  type="button"
                  className={`toolbar-btn${isSaved ? " saved" : ""}`}
                  onClick={() => onToggleSave(article)}
                >
                  <Icon
                    name={isSaved ? "bookmarkFilled" : "bookmark"}
                    size={15}
                  />
                  {isSaved ? "Saved" : "Save"}
                </button>
                <button
                  type="button"
                  className="toolbar-btn"
                  onClick={() => void handleCopyLink()}
                >
                  <Icon name={copied ? "check" : "external"} size={15} />
                  {copied ? "Link copied" : "Copy link"}
                </button>
              </div>
            </div>
          </header>

          <div className="article-reader-grid">
            <div className="article-prose">
              {article.sections.map((section) => (
                <section key={section.heading} className="prose-section">
                  <h3>{section.heading}</h3>
                  {section.paragraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                  {section.quote && (
                    <blockquote className="prose-quote">
                      “{section.quote}”
                    </blockquote>
                  )}
                </section>
              ))}
            </div>

            <aside className="article-aside">
              <div className="takeaways-box">
                <p className="sony-kicker">KEY HIGHLIGHTS</p>
                <ul>
                  {article.takeaways.map((point) => (
                    <li key={point}>
                      <span>✓</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="tags-box">
                <p className="sony-kicker">TOPICS</p>
                <div className="tag-cloud">
                  {article.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </article>
    </div>
  );
}
