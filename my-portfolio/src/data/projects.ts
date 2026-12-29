import { assetUrl } from '../lib/assets';
import { parseProjects } from '../lib/projectsFile.js';
import type { Project, ProjectStats } from './portfolioData';
import projectsFile from '../../PROJECTS.md?raw';
import stats from './project-stats.json';

// Every project lives in PROJECTS.md (edit it directly; instructions at its
// top). GitHub numbers come from project-stats.json, which the "Sync projects"
// workflow writes.

const statsById = stats as Record<string, ProjectStats>;

export const projects: Project[] = parseProjects(projectsFile).projects
    .filter(p => !p.hidden && p.title)
    .map(p => ({
        ...p,
        category: p.category ?? '',
        description: p.description ?? '',
        image: p.image && assetUrl(p.image, `project ${p.title}`),
        detailImage: p.detailImage && assetUrl(p.detailImage, `project ${p.title}`),
        stats: statsById[p.id],
    }));

export const projectById = (id: string): Project | undefined => projects.find(p => p.id === id);
