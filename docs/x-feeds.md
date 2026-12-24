# X Articles Feeds

Standalone RSS feeds for individual X authors' **X Articles**, powered by the [FxTwitter API](https://docs.fxembed.com/api/introduction/).

- Each author has an independent feed under `feeds/x-<handle>.xml`.
- Only X Articles are included (regular posts and replies are excluded).
- These feeds are refreshed on the same 6-hour GitHub Actions schedule, and are **not** included in `all.xml`.

| Author | X Articles | Feed |
| --- | --- | --- |
| Addy Osmani (`@addyosmani`) | [x.com/addyosmani/articles](https://x.com/addyosmani/articles) | [x-addyosmani.xml](https://what1f.github.io/aiblog-feeds/feeds/x-addyosmani.xml) |

## Add an X author

Add an entry to `xArticleSources` in `src/sources/x-articles.ts` using `createXArticlesSource`:

```ts
createXArticlesSource({
  id: "x-handle",
  handle: "handle",
  userId: "12345678", // optional numeric rest_id; avoids intermittent screen_name lookup 404s
  title: "Author Name (X Articles)",
  description: "X Articles published by Author Name (@handle).",
})
```

You can find an author's numeric `userId` (`author.id`) from any of their status URLs via `https://api.fxtwitter.com/2/thread/<status_id>`.
