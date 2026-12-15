"use client";

import { useMemo, useState } from "react";
import type { BlogCategory } from "./data/articles";
import { Icon } from "./icons";
import type { NewsStory } from "./news-sources";

type AiPillar = {
  id: string;
  tag: string;
  title: string;
  headline: string;
  description: string;
  image: string;
  capabilities: string[];
  metricLabel: string;
  metricValue: string;
  filterCategory: "All" | BlogCategory;
};

const AI_PILLARS: AiPillar[] = [
  {
    id: "agentic",
    tag: "STAGEVERGE AI CORE · 01",
    title: "Agentic & Local AI",
    headline: "Beyond the pilot: private, source-grounded AI workflows",
    description:
      "Local-first language models via Ollama paired with strict context grounding, low-latency retrieval, and predictable zero-egress execution.",
    image: "/images/ai-local-workflows.jpg",
    capabilities: [
      "Local Ollama streaming chat & briefing",
      "Strict context-grounded citations",
      "Hybrid routing for cost & privacy",
    ],
    metricLabel: "INFERENCE MODE",
    metricValue: "Local-First · Zero Egress",
    filterCategory: "AI & ML",
  },
  {
    id: "explorers",
    tag: "STAGEVERGE AI CORE · 02",
    title: "3D Neural Explorers",
    headline: "Visualizing foundational transformer & vision-language papers",
    description:
      "Interactive browser-based 3D architecture labs turning Transformer, ViT, CLIP, SigLIP, BLIP-2, and LLaVA papers into explorable spatial models.",
    image: "/images/open-source-dispatch.jpg",
    capabilities: [
      "6 interactive 3D paper explorers",
      "Attention & token-flow inspection",
      "YOLO medical vision + XAI serving",
    ],
    metricLabel: "ARCHITECTURES",
    metricValue: "Transformer · ViT · LLaVA",
    filterCategory: "Open Source",
  },
  {
    id: "twins",
    tag: "STAGEVERGE AI CORE · 03",
    title: "Physical AI & Twins",
    headline: "OpenUSD datacenter power & thermal digital twins",
    description:
      "Physics-accurate multi-rack AI supercomputer simulation workflows engineered for NVIDIA DGX Spark and Isaac Sim 6.2.0.",
    image: "/images/author-workspace.jpg",
    capabilities: [
      "Multi-rack DGX Spark thermal modeling",
      "OpenUSD procedural scene pipelines",
      "Isaac Sim telemetry & automation",
    ],
    metricLabel: "SIMULATION STACK",
    metricValue: "OpenUSD · Isaac Sim 6.2",
    filterCategory: "Science & Space",
  },
  {
    id: "wire-ai",
    tag: "STAGEVERGE AI CORE · 04",
    title: "Live AI Intelligence",
    headline: "Real-time multi-source signal extraction in your browser",
    description:
      "Continuous client-side ingestion across Hacker News, DEV Community, and Spaceflight News—sanitized, ranked, and ready for instant AI synthesis.",
    image: "/images/sanitized-news-pipelines.jpg",
    capabilities: [
      "Multi-source deduplication & ranking",
      "Topic classification across 5 desks",
      "Instant executive headline synthesis",
    ],
    metricLabel: "LIVE WIRE",
    metricValue: "10-Min Auto Sync",
    filterCategory: "Engineering",
  },
];

export default function AiCoreStudio({
  stories,
  isLive,
  onOpenAiBrief,
  onFilterCategory,
}: {
  stories: NewsStory[];
  isLive: boolean;
  onOpenAiBrief: () => void;
  onFilterCategory: (category: "All" | BlogCategory) => void;
}) {
  const [activeId, setActiveId] = useState<string>("agentic");
  const [synthOpen, setSynthOpen] = useState<boolean>(true);

  const activePillar =
    AI_PILLARS.find((p) => p.id === activeId) ?? AI_PILLARS[0];

  const liveSynthesis = useMemo(() => {
    const byCat = new Map<BlogCategory, NewsStory[]>();
    for (const story of stories) {
      const list = byCat.get(story.category) ?? [];
      list.push(story);
      byCat.set(story.category, list);
    }

    const aiCount = byCat.get("AI & ML")?.length ?? 0;
    const engCount = byCat.get("Engineering")?.length ?? 0;
    const spaceCount = byCat.get("Science & Space")?.length ?? 0;
    const topHeadlines = stories.slice(0, 3);

    return {
      aiCount,
      engCount,
      spaceCount,
      topHeadlines,
    };
  }, [stories]);

  return (
    <section className="infosys-ai-section" id="ai-studio" aria-labelledby="ai-core-title">
      <div className="sony-container">
        <div className="infosys-ai-header">
          <div>
            <span className="infosys-eyebrow">
              STAGEVERGE AI CORE · NAVIGATE YOUR NEXT
            </span>
            <h2 id="ai-core-title">
              An AI-first studio connecting research, infrastructure &amp; live intelligence
            </h2>
          </div>

          <div className="infosys-ai-actions">
            <button
              type="button"
              className="infosys-btn-primary"
              onClick={onOpenAiBrief}
            >
              <Icon name="spark" size={15} />
              Ask StageVerge AI
            </button>
            <button
              type="button"
              className="infosys-btn-secondary"
              onClick={() => setSynthOpen((prev) => !prev)}
            >
              {synthOpen ? "Hide Live Brief" : "Show Live Brief"}
            </button>
          </div>
        </div>

        {/* 4 Infosys-Style Pillar Tabs */}
        <div className="ai-pillar-tabs" role="tablist" aria-label="AI Core capabilities">
          {AI_PILLARS.map((pillar) => {
            const active = pillar.id === activeId;
            return (
              <button
                key={pillar.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`ai-pillar-tab${active ? " active" : ""}`}
                onClick={() => setActiveId(pillar.id)}
              >
                <span className="pillar-tab-tag">{pillar.tag}</span>
                <strong>{pillar.title}</strong>
              </button>
            );
          })}
        </div>

        {/* Interactive Showcase Panel */}
        <div className="ai-showcase-panel">
          <div className="ai-showcase-visual">
            <img
              src={activePillar.image}
              alt={activePillar.title}
              className="ai-showcase-img"
            />
            <div className="ai-showcase-scrim" aria-hidden="true" />
            <div className="ai-showcase-metric">
              <span>{activePillar.metricLabel}</span>
              <strong>{activePillar.metricValue}</strong>
            </div>
          </div>

          <div className="ai-showcase-copy">
            <span className="ai-panel-kicker">{activePillar.tag}</span>
            <h3>{activePillar.headline}</h3>
            <p>{activePillar.description}</p>

            <ul className="ai-capability-list">
              {activePillar.capabilities.map((item) => (
                <li key={item}>
                  <Icon name="check" size={15} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="ai-showcase-buttons">
              <button
                type="button"
                className="infosys-btn-primary"
                onClick={() => {
                  onFilterCategory(activePillar.filterCategory);
                  document
                    .getElementById("editorial")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                Know More in {activePillar.filterCategory}
                <Icon name="arrow" size={15} />
              </button>
              <button
                type="button"
                className="infosys-btn-ghost"
                onClick={onOpenAiBrief}
              >
                Analyze with AI Brief
              </button>
            </div>
          </div>
        </div>

        {/* Instant Live AI Wire Synthesizer */}
        {synthOpen && (
          <div className="ai-synth-strip" aria-label="Instant AI Wire Synthesis">
            <div className="ai-synth-meta">
              <span className={`ai-synth-badge${isLive ? " live" : ""}`}>
                <i />
                {isLive ? "LIVE AI RADAR" : "SAMPLE AI RADAR"}
              </span>
              <strong>
                {stories.length} stories indexed · {liveSynthesis.aiCount} AI &amp; ML ·{" "}
                {liveSynthesis.engCount} Engineering · {liveSynthesis.spaceCount} Science
              </strong>
              <button
                type="button"
                className="ai-synth-cta"
                onClick={onOpenAiBrief}
              >
                Open Interactive AI Copilot →
              </button>
            </div>

            <div className="ai-synth-cards">
              {liveSynthesis.topHeadlines.map((story, idx) => (
                <a
                  key={story.id}
                  href={story.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ai-synth-card"
                >
                  <span>SIGNAL 0{idx + 1} · {story.category}</span>
                  <strong>{story.title}</strong>
                  <small>{story.provider} · {story.source} ↗</small>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
