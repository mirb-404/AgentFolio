export interface ParsedProject {
    id: string;
    title: string;
    category?: string;
    description?: string;
    link: string;
    docs?: string;
    demo?: string;
    image?: string;
    detailImage?: string;
    repo?: string;
    isNew?: boolean;
    hidden?: boolean;
    highlights?: string[];
    metrics?: string[];
    techStack?: string[];
}

export const DEFAULT_OWNER: string;
export function fullRepo(repo: string): string;
export function slug(s: string): string;
export function parseProjects(markdown: string): { intro: string; projects: ParsedProject[] };
export function formatProjects(intro: string, projects: ParsedProject[]): string;
