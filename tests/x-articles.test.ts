import assert from "node:assert/strict";
import { test } from "node:test";
import { createXArticlesSource, parseXArticlesPage } from "../src/sources/x-articles.js";

const status = (id: string, title: string, timestamp: number, extra: Record<string, unknown> = {}) => ({
  id,
  url: `https://x.com/addyosmani/status/${id}`,
  created_timestamp: timestamp,
  author: { screen_name: "addyosmani" },
  article: {
    id: `article-${id}`,
    created_at: "1970-01-01T00:00:00.000Z",
    title,
    preview_text: "  First line.\nSecond line.  ",
  },
  ...extra,
});

test("parseXArticlesPage extracts X Articles using status timestamp and filters non-articles or other authors", () => {
  const payload = JSON.stringify({
    code: 200,
    results: [
      status("2133821323004760171", "Testing for coding agents ", 1797577622),
      { id: "111", created_timestamp: 1797577600, author: { screen_name: "addyosmani" }, text: "Plain post" },
      status("222", "Someone else's article", 1797577500, { author: { screen_name: "otheruser" } }),
    ],
    cursor: { top: "TOP", bottom: "NEXT_CURSOR" },
  });

  const parsed = parseXArticlesPage(payload, "addyosmani", "Addy Osmani (X Articles)");
  assert.deepEqual(parsed, {
    articles: [{
      title: "Testing for coding agents",
      url: "https://x.com/addyosmani/status/2133821323004760171",
      publishedAt: new Date(1797577622 * 1000).toISOString(),
      description: "First line. Second line.",
    }],
    nextCursor: "NEXT_CURSOR",
  });

  assert.throws(() => parseXArticlesPage("not json", "addyosmani", "Test"), /invalid JSON/);
  assert.throws(() => parseXArticlesPage(JSON.stringify({ code: 404, results: [] }), "addyosmani", "Test"), /unexpected FxTwitter response/);
});

test("createXArticlesSource paginates via id:userId and stops early once a page is already known", async () => {
  const originalFetch = globalThis.fetch;
  const requested: string[] = [];
  const source = createXArticlesSource({
    id: "x-addyosmani",
    handle: "addyosmani",
    userId: "35432643",
    title: "Addy Osmani (X Articles)",
    description: "X Articles published by Addy Osmani (@addyosmani).",
  });

  try {
    globalThis.fetch = async (url) => {
      const address = String(url);
      requested.push(address);
      if (!address.includes("cursor=")) {
        return new Response(JSON.stringify({
          code: 200,
          results: [status("2", "Newest", 1797600000)],
          cursor: { bottom: "PAGE2" },
        }));
      }
      if (address.includes("cursor=PAGE2")) {
        return new Response(JSON.stringify({
          code: 200,
          results: [status("1", "Older", 1797500000)],
          cursor: { bottom: "PAGE3" },
        }));
      }
      return new Response(JSON.stringify({ code: 200, results: [], cursor: { bottom: "ENDLESS" } }));
    };

    assert.equal(source.includeInAll, false);

    // Initial backfill walks until an empty page.
    const initial = await source.discover([]);
    assert.deepEqual(initial.map((a) => a.title), ["Newest", "Older"]);
    assert.equal(requested.length, 3);
    assert.ok(requested[0].startsWith("https://api.fxtwitter.com/2/profile/id:35432643/articles"));

    // Incremental refresh stops after page 1 when all items are already known.
    requested.length = 0;
    const incremental = await source.discover(initial);
    assert.deepEqual(incremental.map((a) => a.title), ["Newest"]);
    assert.equal(requested.length, 1);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
