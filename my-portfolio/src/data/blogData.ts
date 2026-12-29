import { parseBlogPost } from '../lib/blogMarkdown';
import type { AssetResolver, BlogPost } from '../lib/blogMarkdown';
import { assetUrl } from '../lib/assets';

// ─── Adding a post ──────────────────────────────────────────────────────────
// Drop a new .md file into src/content/blog/ — the filename (minus .md) is the
// post id used in URLs. Nothing here needs editing. See content/blog/README.md.

// README.md is the authoring guide, and a leading _ marks an unpublished draft.
const postFiles = import.meta.glob<string>(
  ['../content/blog/*.md', '!../content/blog/README.md', '!../content/blog/_*.md'],
  { query: '?raw', import: 'default', eager: true },
);

// Markdown only ever needs to say ![alt](q-hack.jpg "caption"): see lib/assets.ts
const resolveAsset: AssetResolver = (src) => assetUrl(src, 'blog');

const idFromPath = (path: string) => (path.split('/').pop() ?? path).replace(/\.md$/, '');

export const blogPosts: BlogPost[] = Object.entries(postFiles)
  .map(([path, raw]) => parseBlogPost(idFromPath(path), raw, resolveAsset))
  .sort((a, b) => b.date.localeCompare(a.date)); // newest first

export const getBlogById = (id: string): BlogPost | undefined =>
  blogPosts.find(post => post.id === id);

export const getCategories = (): string[] =>
  [...new Set(blogPosts.map(post => post.category))];
