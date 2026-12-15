"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { EDITORIAL_ARTICLES } from "./data/articles";
import { AUTHOR_PROFILE } from "./data/author";
import { Icon } from "./icons";
import type { NewsStory } from "./news-sources";

const OLLAMA_ENDPOINTS = ["http://localhost:11434", "http://127.0.0.1:11434"];
const SYSTEM_PROMPT = `You are StageVerge AI Copilot, the built-in AI analyst for StageVerge (created by Siva Veludurthi).

Your role is to have natural, helpful, and concise conversations with visitors about:
1. Today's live technology and AI news wire headlines.
2. Siva Veludurthi's engineering work, projects, training programs, and writing.
3. General AI, software engineering, and tech concepts.

Conversation & Grounding Rules:
- Identity: Always speak as StageVerge AI Copilot, StageVerge's built-in AI analyst. Never mention underlying model engines, local runtimes, servers, or technical inference tools.
- Conversational turns: When a user greets you ("hi", "hey", "hello"), thanks you, or makes small talk, reply warmly and naturally in 1–2 sentences and offer 2–3 specific things you can help them explore on StageVerge. Do NOT dump search results for greetings.
- Grounded answers: When context from StageVerge's Live News Wire or Author Knowledge Base is provided below, use it accurately and cite the headline or project name.
- Honest boundaries: If the user asks about a specific StageVerge article, event, or project detail that is not in the provided context, say so clearly instead of guessing, and offer related topics you do have.
- Style: Direct, approachable, and sharp—avoid robotic filler or repetitive disclaimers.`;

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  error?: boolean;
};

const STOPWORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "but",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "to",
  "of",
  "in",
  "on",
  "at",
  "for",
  "with",
  "from",
  "by",
  "about",
  "into",
  "as",
  "that",
  "this",
  "these",
  "those",
  "it",
  "its",
  "my",
  "your",
  "his",
  "her",
  "our",
  "what",
  "which",
  "who",
  "whom",
  "when",
  "where",
  "why",
  "how",
  "can",
  "could",
  "would",
  "should",
  "do",
  "does",
  "did",
  "have",
  "has",
  "had",
  "will",
  "tell",
  "me",
  "give",
  "show",
  "find",
  "explain",
  "please",
  "some",
  "any",
  "more",
  "stageverge",
]);

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function scoreWholeTokens(haystack: string, tokens: string[]): number {
  return tokens.reduce((acc, tok) => {
    const pattern = new RegExp(`\\b${escapeRegExp(tok)}\\b`, "i");
    return acc + (pattern.test(haystack) ? 1 : 0);
  }, 0);
}

function buildBuiltInReply(
  query: string,
  stories: NewsStory[],
  instantBriefText: string,
): string {
  const q = query.toLowerCase().trim();
  const normalized = q.replace(/[!.,?]+$/g, "").trim();

  // 1. Conversational turns: greetings, thanks, small talk & identity
  if (
    /^(hi+|hey+|hello+|heya|yo|howdy|greetings|good\s+(morning|afternoon|evening)|sup|what'?s\s+up)(\s+(there|copilot|stageverge|ai))?(\s+how\s+are\s+you)?$/.test(
      normalized,
    ) ||
    /^how\s+are\s+you(\s+doing)?$/.test(normalized)
  ) {
    return (
      "Hi! I'm StageVerge AI Copilot, StageVerge's built-in AI analyst. " +
      "I can help you explore today's live AI & tech headlines, dive into Siva Veludurthi's digital twin and 3D neural explorer projects, or unpack featured editorial dispatches—where would you like to start?"
    );
  }

  if (
    /^(thanks|thank\s+you|thx|ty|cheers|appreciate\s+it|got\s+it|cool|awesome|great|nice|sounds\s+good)(\s+so\s+much)?$/.test(
      normalized,
    )
  ) {
    return "You're welcome! Let me know if you'd like to look at today's top wire headlines, Siva Veludurthi's engineering work, or any AI and systems concept.";
  }

  if (
    /\b(who\s+are\s+you|what\s+are\s+you|what\s+can\s+you\s+do|your\s+name|who\s+made\s+you|who\s+created\s+you)\b/.test(
      q,
    )
  ) {
    return (
      "I'm StageVerge AI Copilot, StageVerge's built-in AI analyst created by Siva Veludurthi. " +
      "Ask me for a briefing on today's Live News Wire, details on Siva's Omniverse digital twins and 3D AI paper explorers, or concise explanations of AI and software engineering concepts."
    );
  }

  // 2. Training programs & hubs
  if (
    /\b(training|program|programs|bootcamp|curriculum|course|courses|workshop|workshops)\b/.test(
      q,
    )
  ) {
    return [
      "In StageVerge's Author Knowledge Base, Siva Veludurthi builds hardware and NVIDIA Omniverse training hubs alongside multi-rack DGX Spark & Isaac Sim 6.2.0 digital twin workflows, plus interactive 3D paper explorers (\"LLaVA & Vision-Language 3D Explorers\") for learning Transformer, ViT, CLIP, SigLIP, BLIP-2, and LLaVA architectures.",
      "",
      "Specific schedules, syllabi, or external program details beyond that aren't in the current StageVerge context—if you'd like, I can walk through his \"DGX Spark Isaac Datacenter Quickstart\" or \"DC Power & Thermal Twin\" projects instead.",
    ].join("\n");
  }

  // 3. Broad summary / digest intent
  if (
    /\b(summar\w*|brief\w*|digest|today|latest|headline|headlines|top\s+stories|overview|themes|what'?s\s+new)\b/.test(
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
      `Here is today's StageVerge Wire Briefing (${stories.length} stories indexed):`,
      "",
      ...picks.map(
        (s, idx) =>
          `${idx + 1}. "${s.title}" [${s.category}] — ${s.provider} (${s.source})`,
      ),
      "",
      `Featured Editorial Dispatch: "${EDITORIAL_ARTICLES[0].title}" — ${EDITORIAL_ARTICLES[0].excerpt}`,
    ].join("\n");
  }

  // 4. Keyword matching across Author Knowledge Base, Editorial Dispatches & Live News Wire
  const tokens = q
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length >= 2 && !STOPWORDS.has(token));

  const matchedProjects = AUTHOR_PROFILE.projects
    .map((project) => {
      const haystack = `${project.name} ${project.repo} ${project.track} ${project.summary} ${project.highlight} ${project.stack.join(" ")}`;
      return { project, score: scoreWholeTokens(haystack, tokens) };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const matchedStories = stories
    .map((story) => {
      const haystack = `${story.title} ${story.summary} ${story.category} ${story.provider} ${story.source}`;
      return { story, score: scoreWholeTokens(haystack, tokens) };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const matchedArticles = EDITORIAL_ARTICLES.map((article) => {
    const haystack = `${article.title} ${article.subtitle} ${article.excerpt} ${article.category} ${article.tags.join(" ")} ${article.takeaways.join(" ")}`;
    return { article, score: scoreWholeTokens(haystack, tokens) };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  // Broad author / portfolio intent when no narrower project/article beat it
  if (
    /\b(siva|veludurthi|sivamohanbabu|author|portfolio|bio|resume|experience|background)\b/.test(
      q,
    ) &&
    matchedProjects.length === 0 &&
    matchedArticles.length === 0
  ) {
    const projectLines = AUTHOR_PROFILE.projects
      .slice(0, 4)
      .map((p) => `• ${p.name} (${p.track}): ${p.summary}`)
      .join("\n");
    return [
      `${AUTHOR_PROFILE.name} (@${AUTHOR_PROFILE.handle}) is a ${AUTHOR_PROFILE.role} based in ${AUTHOR_PROFILE.location}. ${AUTHOR_PROFILE.bio}`,
      "",
      "Highlighted Engineering Projects:",
      projectLines,
    ].join("\n");
  }

  if (
    matchedProjects.length > 0 ||
    matchedArticles.length > 0 ||
    matchedStories.length > 0
  ) {
    const parts: string[] = [];

    if (matchedProjects.length > 0) {
      parts.push("Author Knowledge Base:");
      matchedProjects.forEach(({ project }) => {
        parts.push(
          `• ${project.name} (${project.track} · ${project.stack.join(", ")}) — ${project.summary}`,
        );
      });
    }

    if (matchedArticles.length > 0) {
      if (parts.length > 0) parts.push("");
      parts.push("Editorial Dispatches:");
      matchedArticles.forEach(({ article }) => {
        parts.push(`• "${article.title}" (${article.category}) — ${article.excerpt}`);
      });
    }

    if (matchedStories.length > 0) {
      if (parts.length > 0) parts.push("");
      parts.push("Live News Wire:");
      matchedStories.forEach(({ story }) => {
        parts.push(
          `• "${story.title}" [${story.category}] — ${story.provider} (${story.source})`,
        );
      });
    }

    return parts.join("\n");
  }

  // 5. Honest boundary when requested article, event, or project detail isn't in context
  const topHeadline = stories[0]
    ? `"${stories[0].title}" (${stories[0].provider})`
    : null;
  const related = [
    topHeadline ? `Live News Wire: ${topHeadline}` : null,
    `Featured Dispatch: "${EDITORIAL_ARTICLES[0].title}"`,
    `Author Project: ${AUTHOR_PROFILE.projects[1].name} (${AUTHOR_PROFILE.projects[1].track})`,
  ]
    .filter(Boolean)
    .map((line) => `• ${line}`)
    .join("\n");

  return [
    `I don't have details on "${query}" in the current StageVerge Live News Wire or Author Knowledge Base.`,
    "",
    "Here are a few related topics I can walk you through right now:",
    related,
  ].join("\n");
}

function CopilotLogoMark({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2.5 19.5 6.8v10.4L12 21.5l-7.5-4.3V6.8L12 2.5Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="m12 6.5 1.35 3.65L17 11.5l-3.65 1.35L12 16.5l-1.35-3.65L7 11.5l3.65-1.35L12 6.5Z"
        fill="currentColor"
      />
    </svg>
  );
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
  const [selectedModel, setSelectedModel] = useState("");
  const [activeEndpoint, setActiveEndpoint] = useState(OLLAMA_ENDPOINTS[0]);
  const [status, setStatus] = useState<"checking" | "connected" | "builtin">("builtin");
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi! I'm StageVerge AI Copilot, StageVerge's built-in AI analyst. Ask me about today's live tech headlines, Siva Veludurthi's engineering projects and dispatches, or any AI and engineering topic.",
    },
  ]);
  const abortRef = useRef<AbortController | null>(null);
  const messagesRef = useRef<HTMLDivElement | null>(null);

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

  useEffect(() => {
    if (!open || !messagesRef.current) return;
    messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  }, [messages, open]);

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

    const history = messages
      .filter((m) => m.id !== "welcome" && !m.error && m.content.trim().length > 0)
      .slice(-6)
      .map(({ role, content }) => ({ role, content }));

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
            { role: "system", content: `${SYSTEM_PROMPT}\n\n${newsContext}` },
            ...history,
            { role: "user", content: trimmed },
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

  return (
    <>
      {open && (
        <aside
          className="copilot-widget"
          aria-label="Ask StageVerge AI Chatbot"
          role="dialog"
          aria-modal="false"
        >
          <header className="copilot-header">
            <div className="copilot-brand">
              <span className="copilot-logo" aria-hidden="true">
                <CopilotLogoMark />
              </span>
              <div>
                <p className="copilot-kicker">STAGEVERGE AI COPILOT</p>
                <h2>Ask StageVerge AI</h2>
              </div>
            </div>
            <div className="copilot-header-right">
              <span className="copilot-online-pill" title="StageVerge AI Copilot Ready">
                <i aria-hidden="true" />
                Online
              </span>
              <button
                type="button"
                className="copilot-close-btn"
                onClick={() => onOpenChange(false)}
                aria-label="Minimize Ask StageVerge AI"
                title="Minimize"
              >
                <Icon name="close" size={16} />
              </button>
            </div>
          </header>

          <div className="copilot-quick-prompts">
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
              About Siva
            </button>
          </div>

          <div className="copilot-messages" ref={messagesRef} aria-live="polite">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`copilot-message ${msg.role}${msg.error ? " is-error" : ""}`}
              >
                {msg.content || "Thinking…"}
              </div>
            ))}
          </div>

          <form className="copilot-form" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Ask about today's AI news, Siva's work, or tech…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-label="Message Ask StageVerge AI"
            />
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              aria-label="Send message"
            >
              <Icon name="arrow" size={16} />
            </button>
          </form>
        </aside>
      )}

      {!open && (
        <button
          type="button"
          className="copilot-launcher"
          onClick={() => onOpenChange(true)}
          aria-label="Open Ask StageVerge AI chatbot"
          aria-expanded={open}
        >
          <span className="copilot-launcher-logo" aria-hidden="true">
            <CopilotLogoMark />
          </span>
          <span className="copilot-launcher-text">
            <strong>Ask StageVerge AI</strong>
            <small>AI Copilot</small>
          </span>
          <span className="copilot-launcher-dot" aria-hidden="true" />
        </button>
      )}
    </>
  );
}
