"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { EDITORIAL_ARTICLES } from "./data/articles";
import { AUTHOR_PROFILE } from "./data/author";
import { Icon } from "./icons";
import type { NewsStory } from "./news-sources";

const OLLAMA_ENDPOINTS = ["http://localhost:11434", "http://127.0.0.1:11434"];
const SYSTEM_PROMPT =
  "You are StageVerge AI's executive newsroom analyst. Help readers summarize, connect, and contextualize the supplied live news headlines, StageVerge AI pillars, and editorial dispatches. Ground all claims strictly in the provided context.";

const QUICK_FAQS = [
  {
    question: "How does StageVerge AI work right now?",
    answer:
      "Ask StageVerge AI uses a built-in browser newsroom engine that searches and synthesizes live headlines, editorial dispatches, and Siva Veludurthi's portfolio immediately—no setup required.",
  },
  {
    question: "How do I upgrade to local Ollama streaming (optional)?",
    answer:
      "Install Ollama, run `ollama pull llama3.2`, start Ollama with `OLLAMA_ORIGINS=\"https://stageverge.com\" ollama serve`, and click Check.",
  },
  {
    question: "Where do live headlines come from?",
    answer:
      "StageVerge fetches directly in your browser from Hacker News (Algolia API), DEV Community, and Spaceflight News API every 10 minutes.",
  },
];

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  error?: boolean;
};

function buildBuiltInReply(
  query: string,
  stories: NewsStory[],
  instantBriefText: string,
): string {
  const q = query.toLowerCase().trim();

  // Author / portfolio intent
  if (
    /\b(siva|author|who|experience|portfolio|resume|project|projects|omniverse|dgx|twin|veludurthi|sivamohanbabu)\b/.test(
      q,
    )
  ) {
    const projectLines = AUTHOR_PROFILE.projects
      .slice(0, 4)
      .map((p) => `• ${p.name} (${p.track}): ${p.summary}`)
      .join("\n");
    return [
      `${AUTHOR_PROFILE.name} (@${AUTHOR_PROFILE.handle}) — ${AUTHOR_PROFILE.role} based in ${AUTHOR_PROFILE.location}.`,
      "",
      AUTHOR_PROFILE.bio,
      "",
      "Highlighted Engineering Work:",
      projectLines,
    ].join("\n");
  }

  // Broad summary / digest intent
  if (
    /\b(summar|brief|digest|today|latest|headline|top|overview|trends|what'?s new)\b/.test(
      q,
    )
  ) {
    const aiStories = stories.filter((s) => s.category === "AI & ML").slice(0, 2);
    const otherStories = stories
      .filter((s) => s.category !== "AI & ML")
      .slice(0, 2);
    const picks = [...aiStories, ...otherStories];
    if (picks.length === 0) return instantBriefText;

    return [
      `StageVerge AI Briefing (${stories.length} live & curated stories indexed):`,
      "",
      ...picks.map(
        (s, idx) =>
          `${idx + 1}. [${s.category}] ${s.title}\n   Source: ${s.provider} (${s.source})`,
      ),
      "",
      `Featured Dispatch: "${EDITORIAL_ARTICLES[0].title}" — ${EDITORIAL_ARTICLES[0].excerpt}`,
    ].join("\n");
  }

  // Keyword matching across live stories, editorial dispatches & author projects
  const tokens = q
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length >= 2);

  const matchedStories = stories
    .map((story) => {
      const haystack =
        `${story.title} ${story.summary} ${story.category} ${story.provider} ${story.source}`.toLowerCase();
      const score = tokens.reduce(
        (acc, tok) => acc + (haystack.includes(tok) ? 1 : 0),
        0,
      );
      return { story, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  const matchedArticles = EDITORIAL_ARTICLES.map((article) => {
    const haystack =
      `${article.title} ${article.subtitle} ${article.excerpt} ${article.category} ${article.tags.join(" ")}`.toLowerCase();
    const score = tokens.reduce(
      (acc, tok) => acc + (haystack.includes(tok) ? 1 : 0),
      0,
    );
    return { article, score };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  if (matchedStories.length > 0 || matchedArticles.length > 0) {
    const parts: string[] = [`Here is what matches "${query}" on StageVerge:`];

    if (matchedArticles.length > 0) {
      parts.push("", "Editorial Dispatches:");
      matchedArticles.forEach(({ article }) => {
        parts.push(`• ${article.title} (${article.category}) — ${article.excerpt}`);
      });
    }

    if (matchedStories.length > 0) {
      parts.push("", "Live News Wire:");
      matchedStories.forEach(({ story }) => {
        parts.push(
          `• [${story.category}] ${story.title} — ${story.provider} (${story.source})`,
        );
      });
    }

    return parts.join("\n");
  }

  return [
    `No exact keyword match for "${query}" in the current feed, so here is today's top briefing instead:`,
    "",
    instantBriefText,
  ].join("\n");
}

export default function OllamaBrief({
  open,
  onOpenChange,
  newsContext,
  instantBriefText,
  stories,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  newsContext: string;
  instantBriefText: string;
  stories: NewsStory[];
}) {
  const [models, setModels] = useState<string[]>([]);
  const [selectedModel, setSelectedModel] = useState("");
  const [activeEndpoint, setActiveEndpoint] = useState(OLLAMA_ENDPOINTS[0]);
  const [status, setStatus] = useState<"checking" | "connected" | "builtin">("checking");
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Welcome to StageVerge AI Copilot. Ask anything about today's live headlines, AI dispatches, or Siva Veludurthi's engineering work.",
    },
  ]);
  const abortRef = useRef<AbortController | null>(null);

  const checkOllama = useCallback(async () => {
    setStatus("checking");
    for (const endpoint of OLLAMA_ENDPOINTS) {
      try {
        const res = await fetch(`${endpoint}/api/tags`, { cache: "no-store" });
        if (!res.ok) continue;
        const data = (await res.json()) as { models?: { name?: string }[] };
        const names = (data.models ?? [])
          .map((m) => m.name)
          .filter((n): n is string => Boolean(n));
        if (names.length > 0) {
          setActiveEndpoint(endpoint);
          setModels(names);
          if (!names.includes(selectedModel)) {
            setSelectedModel(names[0]);
          }
          setStatus("connected");
          return;
        }
      } catch {
        // try next endpoint or use built-in engine
      }
    }
    setModels([]);
    setStatus("builtin");
  }, [selectedModel]);

  useEffect(() => {
    if (open) void checkOllama();
  }, [open, checkOllama]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onOpenChange(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  function handleInstantDigest() {
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", content: "Generate Instant Wire Digest" },
      { id: `a-${Date.now()}`, role: "assistant", content: instantBriefText },
    ]);
  }

  async function sendPrompt(promptText: string) {
    const trimmed = promptText.trim();
    if (!trimmed || isSending) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    const replyId = `a-${Date.now()}`;

    // Always work seamlessly via built-in AI analyst when local Ollama isn't active
    if (status !== "connected" || !selectedModel) {
      const builtInReply = buildBuiltInReply(trimmed, stories, instantBriefText);
      setMessages((prev) => [
        ...prev,
        userMsg,
        { id: replyId, role: "assistant", content: builtInReply },
      ]);
      setInput("");
      return;
    }

    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: replyId, role: "assistant", content: "" },
    ]);
    setInput("");
    setIsSending(true);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch(`${activeEndpoint}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          model: selectedModel,
          stream: true,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            {
              role: "user",
              content: `Current newsroom context:\n${newsContext}\n\nReader question: ${trimmed}`,
            },
          ],
        }),
      });

      if (!res.ok || !res.body) {
        throw new Error(`Ollama returned HTTP ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let accumulated = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const parsed = JSON.parse(line) as { message?: { content?: string } };
            if (parsed.message?.content) {
              accumulated += parsed.message.content;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === replyId ? { ...m, content: accumulated } : m,
                ),
              );
            }
          } catch {
            // ignore partial chunk
          }
        }
      }
    } catch {
      // Graceful fallback to built-in AI response instead of throwing an error
      const fallback = buildBuiltInReply(trimmed, stories, instantBriefText);
      setStatus("builtin");
      setMessages((prev) =>
        prev.map((m) =>
          m.id === replyId ? { ...m, content: fallback } : m,
        ),
      );
    } finally {
      setIsSending(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void sendPrompt(input);
  }

  if (!open) return null;

  return (
    <div
      className="brief-drawer-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
    >
      <aside className="brief-drawer" aria-label="StageVerge AI Copilot">
        <div className="brief-drawer-header">
          <div>
            <p className="sony-kicker">STAGEVERGE AI COPILOT</p>
            <h2>Ask StageVerge AI</h2>
          </div>
          <button
            type="button"
            className="brief-close-btn"
            onClick={() => onOpenChange(false)}
            aria-label="Close StageVerge AI"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="brief-status-row">
          <span
            className={`brief-status-dot ${
              status === "connected" ? "connected" : status === "builtin" ? "connected" : ""
            }`}
          />
          <span>
            {status === "checking"
              ? "Checking local Ollama…"
              : status === "connected"
                ? `Local Ollama (${selectedModel})`
                : "Built-in AI Analyst · Ready"}
          </span>
          <button
            type="button"
            className="brief-retry-btn"
            onClick={() => void checkOllama()}
            title="Check for local Ollama"
          >
            Check Ollama
          </button>
        </div>

        {models.length > 0 && (
          <label className="brief-model-select">
            <span>Model</span>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
            >
              {models.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        )}

        <div className="brief-quick-prompts">
          <button type="button" onClick={handleInstantDigest}>
            <Icon name="spark" size={13} /> Wire Digest
          </button>
          <button
            type="button"
            onClick={() =>
              void sendPrompt("Summarize today's top AI & engineering themes.")
            }
            disabled={isSending}
          >
            <Icon name="news" size={13} /> AI Themes
          </button>
          <button
            type="button"
            onClick={() =>
              void sendPrompt("Tell me about Siva Veludurthi's experience.")
            }
            disabled={isSending}
          >
            About Author
          </button>
        </div>

        <div className="brief-messages">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`brief-message ${msg.role}${msg.error ? " is-error" : ""}`}
            >
              {msg.content || "Thinking…"}
            </div>
          ))}
        </div>

        <details className="brief-faqs">
          <summary>AI &amp; Local Ollama Setup (Optional)</summary>
          <div className="brief-faq-list">
            {QUICK_FAQS.map((faq) => (
              <div key={faq.question} className="brief-faq-item">
                <strong>{faq.question}</strong>
                <p>{faq.answer}</p>
              </div>
            ))}
          </div>
        </details>

        <form className="brief-form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Ask about today's AI news, topics, or Siva's work…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" disabled={isSending || !input.trim()}>
            <Icon name="arrow" size={16} />
          </button>
        </form>
      </aside>
    </div>
  );
}
