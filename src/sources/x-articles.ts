import { clean, fetchHtml } from "../shared.js";
import type { Article, Source } from "../types.js";

const apiBase = "https://api.fxtwitter.com/2/profile";

interface FxTwitterStatus {
  id?: string;
  url?: string;
  created_at?: string;
  created_timestamp?: number;
  author?: { screen_name?: string };
  article?: {
    id?: string;
    title?: string;
    preview_text?: string;
  };
}

interface FxTwitterArticlesResponse {
  code?: number;
  results?: FxTwitterStatus[];
  cursor?: { bottom?: string | null };
}

export interface XArticlesSourceConfig {
  id: string;
  handle: string;
  /** Numeric X rest_id; bypasses FxTwitter's intermittent ScreenName lookup 404s. */
  userId?: string;
  title: string;
  description: string;
  includeInAll?: boolean;
  maxPages?: number;
}

function parsePublishedAt(status: FxTwitterStatus): string | undefined {
  // FxTwitter's articles list returns epoch 1970-01-01 on status.article.created_at,
  // so derive publication time from the outer status timestamp instead.
  if (typeof status.created_timestamp === "number" && Number.isFinite(status.created_timestamp) && status.created_timestamp > 0) {
    return new Date(status.created_timestamp * 1000).toISOString();
  }
  if (status.created_at) {
    const parsed = new Date(status.created_at);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }
  return undefined;
}

export function parseXArticlesPage(
  json: string,
  handle: string,
  sourceTitle: string,
): { articles: Article[]; nextCursor?: string } {
  let payload: FxTwitterArticlesResponse;
  try {
    payload = JSON.parse(json) as FxTwitterArticlesResponse;
  } catch (error) {
    throw new Error(`${sourceTitle}: invalid JSON response`, { cause: error });
  }
  if (payload.code !== 200 || !Array.isArray(payload.results)) {
    throw new Error(`${sourceTitle}: unexpected FxTwitter response code ${String(payload.code)}`);
  }

  const normalizedHandle = handle.replace(/^@/, "");
  const expectedLower = normalizedHandle.toLowerCase();
  const articles: Article[] = [];

  for (const status of payload.results) {
    if (!status.id || !status.article?.title) continue;
    const authorHandle = status.author?.screen_name?.toLowerCase();
    if (authorHandle && authorHandle !== expectedLower) continue;

    const title = clean(status.article.title);
    if (!title) continue;

    const publishedAt = parsePublishedAt(status);
    if (!publishedAt) throw new Error(`${sourceTitle}: missing date for status ${status.id}`);

    const description = clean(status.article.preview_text ?? "");
    articles.push({
      title,
      url: `https://x.com/${normalizedHandle}/status/${status.id}`,
      publishedAt,
      description: description || undefined,
    });
  }

  const nextCursor = typeof payload.cursor?.bottom === "string" && payload.cursor.bottom.length > 0
    ? payload.cursor.bottom
    : undefined;
  return { articles, nextCursor };
}

export function createXArticlesSource(config: XArticlesSourceConfig): Source {
  const handle = config.handle.replace(/^@/, "");
  const profileKey = config.userId ? `id:${config.userId}` : handle;
  const maxPages = config.maxPages ?? 5;

  return {
    id: config.id,
    title: config.title,
    url: `https://x.com/${handle}/articles`,
    description: config.description,
    includeInAll: config.includeInAll ?? false,
    async discover(previous: Article[]): Promise<Article[]> {
      const known = new Set(previous.map((article) => article.url));
      const discovered = new Map<string, Article>();
      let cursor: string | undefined;

      for (let page = 0; page < maxPages; page++) {
        const endpoint = new URL(`${apiBase}/${profileKey}/articles`);
        if (cursor) endpoint.searchParams.set("cursor", cursor);

        const { articles, nextCursor } = parseXArticlesPage(await fetchHtml(endpoint.toString()), handle, config.title);
        if (!articles.length) break;

        let addedOnPage = 0;
        let allKnownOnPage = known.size > 0;
        for (const article of articles) {
          if (!discovered.has(article.url)) {
            discovered.set(article.url, article);
            addedOnPage++;
          }
          if (!known.has(article.url)) allKnownOnPage = false;
        }

        if (!nextCursor || addedOnPage === 0 || allKnownOnPage) break;
        cursor = nextCursor;
      }

      if (!discovered.size) throw new Error(`${config.title}: no articles found`);
      return [...discovered.values()];
    },
  };
}

export const xArticleSources: Source[] = [
  createXArticlesSource({
    id: "x-addyosmani",
    handle: "addyosmani",
    userId: "35432643",
    title: "Addy Osmani (X Articles)",
    description: "X Articles published by Addy Osmani (@addyosmani).",
  }),
];
