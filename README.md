# aiblog-feeds

RSS feeds for AI engineering and developer blogs. GitHub Actions refreshes them every six hours. Each item links to the original article and includes its title, publication date, and a short description when the source provides one.

| Source | Original site | Feed |
| --- | --- | --- |
| Anthropic Engineering | [anthropic.com/engineering](https://www.anthropic.com/engineering) | [anthropic-engineering.xml](https://what1f.github.io/aiblog-feeds/feeds/anthropic-engineering.xml) |
| Claude Blog | [claude.com/blog](https://claude.com/blog) | [claude-blog.xml](https://what1f.github.io/aiblog-feeds/feeds/claude-blog.xml) |
| claude.dev | [claude.dev](https://claude.dev/) | [claude-dev.xml](https://what1f.github.io/aiblog-feeds/feeds/claude-dev.xml) |
| OpenAI Developer Blog | [developers.openai.com/blog](https://developers.openai.com/blog) | [openai-developers.xml](https://what1f.github.io/aiblog-feeds/feeds/openai-developers.xml) |
| Cursor Research | [cursor.com/blog/topic/research](https://cursor.com/blog/topic/research) | [cursor-research.xml](https://what1f.github.io/aiblog-feeds/feeds/cursor-research.xml) |
| Cloudflare Agents | [blog.cloudflare.com/tag/agents](https://blog.cloudflare.com/tag/agents/) | [cloudflare-agents.xml](https://what1f.github.io/aiblog-feeds/feeds/cloudflare-agents.xml) |
| Amp Notes | [ampcode.com/notes](https://ampcode.com/notes) | [amp-notes.xml](https://what1f.github.io/aiblog-feeds/feeds/amp-notes.xml) |
| Factory Droid Research | [Factory Research](https://factory.com/news?category=research) | [factory-droid.xml](https://what1f.github.io/aiblog-feeds/feeds/factory-droid.xml) |
| All sources | — | [all.xml](https://what1f.github.io/aiblog-feeds/feeds/all.xml) |

Cursor includes only English Cursor-hosted posts from the official Research topic, not product/company updates or external cross-posts. Cloudflare uses its official Agents tag RSS, excluding localized aliases. Amp uses its official Notes RSS, separate from product news. Factory uses official RSS metadata for articles marked Research on its news index. All sources in the table above appear in `all.xml`.

Standalone X Articles feeds for individual X authors (excluded from `all.xml`) are listed in [docs/x-feeds.md](docs/x-feeds.md).

## Add a source

Create a `Source` adapter in `src/sources/` and export it from `src/sources/index.ts`. The adapter discovers article titles, canonical URLs, dates, and optional descriptions. The generator handles deduplication, retained history, XML output, and the combined feed. If one adapter fails, its previous articles are retained and the other feeds still update. GitHub Actions reports a warning for each failed source.

## Run locally

```sh
pnpm install
pnpm build
pnpm generate
```

Generated XML is in `feeds/`; retained article metadata is in `data/articles.json`. The scheduled workflow also supports manual runs from GitHub Actions.

These are unofficial feeds. Article content stays on the original websites.
