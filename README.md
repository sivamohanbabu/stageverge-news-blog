# StageVerge Pulse — News & Editorial Blog

StageVerge Pulse is a news & editorial blog website inspired by the design language and static-export Next.js architecture of [stageverge-website](https://github.com/sivamohanbabu/stageverge-website).

## Features

- **Multi-source Live News Wire**: Aggregates real-time stories in the browser from Hacker News (Algolia API), Dev.to, and Spaceflight News API with automatic 10-minute refresh, topic filters, and clearly labeled offline sample fallbacks.
- **Editorial Dispatches**: Long-form blog articles with a full reader modal, reading progress tracker, key takeaways, and pull quotes.
- **Search & Topic Filtering**: Instant search (`/` shortcut) across both editorial posts and live wire headlines.
- **Bookmarks & Reading List**: Save both editorial essays and external news stories to a `localStorage`-persisted reading list.
- **World Clock & Local Ollama Brief**: Topbar multi-timezone clock and a local-first AI news brief drawer powered by Ollama (`http://localhost:11434`), plus built-in FAQs that work without Ollama.

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the site. Run `npm run build` to generate the static export in `out/`.
