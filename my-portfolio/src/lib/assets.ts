// Images referenced by filename from content files (blog posts, project JSON).
// Every image in src/assets/ and src/content/projects/images/ is bundled and
// looked up by its name, with or without the extension.

const files = import.meta.glob<string>(
    ['../assets/**/*.{png,jpg,jpeg,gif,webp,avif,svg}', '../content/projects/images/*.{png,jpg,jpeg,gif,webp,avif,svg}'],
    { import: 'default', eager: true },
);

const byName = new Map<string, string>();
for (const [path, url] of Object.entries(files)) {
    const file = path.split('/').pop();
    if (!file) continue;
    byName.set(file, url);
    byName.set(file.replace(/\.[^.]+$/, ''), url);
}

const isUrl = (src: string) => /^(?:https?:)?\/\//.test(src) || src.startsWith('/') || src.startsWith('data:');

/** Bundled URL for a filename, or `src` unchanged when it is already a URL or unknown */
export function assetUrl(src: string, owner = 'asset'): string {
    if (isUrl(src)) return src;
    const file = src.split('/').pop() ?? src;
    const url = byName.get(file) ?? byName.get(file.replace(/\.[^.]+$/, ''));
    if (url) return url;
    if (import.meta.env.DEV) console.warn(`[${owner}] no image found for "${src}" in src/assets or src/content/projects/images`);
    return src;
}
