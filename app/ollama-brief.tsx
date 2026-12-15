"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "./icons";

const OLLAMA_URL = "http://localhost:11434";
const SYSTEM_PROMPT =
  "You are StageVerge AI's executive newsroom analyst. Help readers summarize, connect, and contextualize the supplied live news headlines, StageVerge AI pillars, and editorial dispatches. Ground all claims strictly in the provided context.";

const QUICK_FAQS = [
  {
    question: "Where do live headlines come from?",
    answer:
      "StageVerge fetches directly in your browser from Hacker News (Algolia API), DEV Community, and Spaceflight News API, refreshing automatically every 10 minutes.",
  },
  {
    question: "How does StageVerge AI work without a backend?",
    answer:
      "You can generate an instant built-in executive brief from the loaded headlines anytime, or connect your local Ollama at http://localhost:11434 for full conversational AI streaming.",
  },
  {
    question: "Who builds StageVerge?",
    answer:
      "StageVerge is engineered by Siva Veludurthi (@sivamohanbabu), focusing on AI 3D explorers, NVIDIA DGX / OpenUSD digital twins, and modern web platforms.",
  },
];

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  error?: boolean;
};

export default function OllamaBrief({
  open,
  onOpenChange,
  newsContext,
  instantBriefText,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  newsContext: string;
  instantBriefText: string;
}) {
  const [models, setModels] = useState<string[]>([]);
  const [selectedModel, setSelectedModel] = useState("");
  const [status, setStatus] = useState<"checking" | "connected" | "offline">("checking");
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Welcome to StageVerge AI Copilot. Click 'Instant Wire Digest' for an immediate local summary, or connect Ollama for custom conversational Q&A.",
    },
  ]);
  const abortRef = useRef<AbortController | null>(null);

  const checkOllama = useCallback(async () => {
    setStatus("checking");
    try {
      const res = await fetch(`${OLLAMA_URL}/api/tags`, { cache: "no-store" });
      if (!res.ok) throw new Error("Ollama unavailable");
      const data = (await res.json()) as { models?: { name?: string }[] };
      const names = (data.models ?? [])
        .map((m) => m.name)
        .filter((n): n is string => Boolean(n));
      setModels(names);
      if (names.length > 0 && !names.includes(selectedModel)) {
        setSelectedModel(names[0]);
      }
      setStatus(names.length > 0 ? "connected" : "offline");
    } catch {
      setModels([]);
      setStatus("offline");
    }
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
      if (!selectedModel) {
        throw new Error(
          "No local Ollama model detected. Use 'Instant Wire Digest' above, or start Ollama (`ollama serve`) and retry.",
        );
      }

      const res = await fetch(`${OLLAMA_URL}/api/chat`, {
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
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Could not reach local Ollama at localhost:11434.";
      setMessages((prev) =>
        prev.map((m) =>
          m.id === replyId ? { ...m, content: msg, error: true } : m,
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
          <span className={`brief-status-dot ${status}`} />
          <span>
            {status === "checking"
              ? "Checking localhost:11434…"
              : status === "connected"
                ? `Ollama Connected (${models.length} model${models.length === 1 ? "" : "s"})`
                : "Instant Brief ready · Ollama offline"}
          </span>
          <button
            type="button"
            className="brief-retry-btn"
            onClick={() => void checkOllama()}
          >
            Retry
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
            <Icon name="spark" size={13} /> Instant Wire Digest
          </button>
          <button
            type="button"
            onClick={() =>
              void sendPrompt("Summarize today's top 3 stories and AI themes.")
            }
            disabled={isSending || status !== "connected"}
          >
            <Icon name="news" size={13} /> Ollama Summary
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
          <summary>AI &amp; Newsroom FAQs</summary>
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
            placeholder={
              status === "connected"
                ? "Ask StageVerge AI about today's news…"
                : "Click 'Instant Wire Digest' or start Ollama…"
            }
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
