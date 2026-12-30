// Images referenced from content files (blog posts, PROJECTS.md).
// Every image in src/assets/ and project-images/ (subfolders included) is
// bundled. A reference can be a path, like "omnic/cover.png",
// "project-images/omnic/cover.png" or "src/assets/hero.png", or just a
// filename, with or without the extension.

const files = import.meta.glob<string>(
    ['../assets/**/*.{png,jpg,jpeg,gif,webp,avif,svg}', '../../project-images/**/*.{png,jpg,jpeg,gif,webp,avif,svg}'],
    { import: 'default', eager: true },
);

// "../assets/x.png" → "/assets/x.png", "../../project-images/a/b.png" → "/project-images/a/b.png"
// Shallower files first, so a bare "cover.png" means the top-level one
const images = Object.entries(files)
    .map(([path, url]) => ({ path: `/${path.replace(/^(\.\.\/)+/, '')}`, url }))
    .sort((a, b) => a.path.split('/').length - b.path.split('/').length);

const noExt = (s: string) => s.replace(/\.[^./]+$/, '');

const isUrl = (src: string) => /^(?:https?:)?\/\//.test(src) || src.startsWith('/') || src.startsWith('data:');

/** Bundled URL for a path or filename, or `src` unchanged when it is already a URL or unknown */
export function assetUrl(src: string, owner = 'asset'): string {
    if (isUrl(src)) return src;
    const want = `/${src.trim().replace(/\\/g, '/').replace(/^\.?\//, '').replace(/^(my-portfolio\/)?(src\/)?/, '')}`;
    const file = `/${want.split('/').pop()}`;
    // Exact path first, then the filename alone
    const hit = images.find(i => i.path.endsWith(want) || noExt(i.path).endsWith(want))
        ?? images.find(i => i.path.endsWith(file) || noExt(i.path).endsWith(file));
    if (hit) return hit.url;
    if (import.meta.env.DEV) console.warn(`[${owner}] no image found for "${src}" in src/assets or project-images`);
    return src;
}
