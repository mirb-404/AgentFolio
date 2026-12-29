import { assetUrl } from '../lib/assets';
import type { Project } from './portfolioData';

// Projects live as one JSON file each in src/content/projects/ (guide in its
// README.md). The "Sync projects" GitHub Action writes them from each repo's
// README; anything you edit by hand there is kept on later syncs.

const files = import.meta.glob<Project & { _sync?: unknown }>('../content/projects/*.json', {
    import: 'default',
    eager: true,
});

export const projects: Project[] = Object.values(files)
    .filter(p => !p.hidden)
    .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || a.title.localeCompare(b.title))
    .map(({ _sync, ...p }) => ({
        ...p,
        image: p.image && assetUrl(p.image, `project ${p.id}`),
        detailImage: p.detailImage && assetUrl(p.detailImage, `project ${p.id}`),
    }));

export const projectById = (id: string): Project | undefined => projects.find(p => p.id === id);
