import { cursorResearch } from "./cursor-research.js";
import { cloudflareAgents } from "./cloudflare-agents.js";
import { anthropicEngineering } from "./anthropic-engineering.js";
import { claudeBlog } from "./claude-blog.js";
import { claudeDev } from "./claude-dev.js";
import { openaiDevelopers } from "./openai-developers.js";
import { ampNotes } from "./amp-notes.js";
import { factoryDroid } from "./factory-droid.js";
import { xArticleSources } from "./x-articles.js";

export const sources = [
  anthropicEngineering,
  claudeBlog,
  claudeDev,
  openaiDevelopers,
  cursorResearch,
  cloudflareAgents,
  ampNotes,
  factoryDroid,
  ...xArticleSources,
];
