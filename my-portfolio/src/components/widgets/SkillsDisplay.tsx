import React, { useState } from 'react';
import type { Project, SkillCategory } from '../../data/portfolioData';
import { projects } from '../../data/projects';

interface SkillsDisplayProps {
    skills: SkillCategory[];
    onProjectSelect?: (project: Project) => void;
}

const words = (s: string) => s.toLowerCase().split(/\s*\/\s*|\s+\(|\)/).map(w => w.trim()).filter(w => w.length > 1);

/** Projects whose stack or write-up names the skill ("RAG / GraphRAG" matches either) */
const projectsUsing = (skill: string): Project[] => {
    const names = words(skill);
    return projects.filter(p => {
        const hay = [...(p.techStack ?? []), ...(p.highlights ?? []), p.description].join(' ').toLowerCase();
        return names.some(n => new RegExp(`(^|[^a-z0-9])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9])`).test(hay));
    });
};

const SkillsDisplay: React.FC<SkillsDisplayProps> = React.memo(({ skills, onProjectSelect }) => {
    const [open, setOpen] = useState<string | null>(null);
    const used = open ? projectsUsing(open) : [];

    return (
        <div className="flex flex-col gap-5 w-full">
            {skills.map((category) => (
                <div key={category.title}>
                    <h4 className="text-sm font-medium text-subtle mb-2.5">{category.title}</h4>
                    <div className="flex flex-wrap gap-1.5">
                        {category.skills.map((skill) => (
                            <button
                                key={skill}
                                onClick={() => setOpen(open === skill ? null : skill)}
                                aria-expanded={open === skill}
                                className={`rounded-full px-3 py-1 text-sm transition-colors ${open === skill ? 'bg-fg text-bg' : 'bg-raised text-fg hover:bg-hover'}`}
                            >
                                {skill}
                            </button>
                        ))}
                    </div>
                    {open && category.skills.includes(open) && (
                        <div className="msg-in mt-2.5 text-sm text-muted">
                            {used.length ? (
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <span>Used in</span>
                                    {used.map(p => (
                                        <button key={p.id} onClick={() => onProjectSelect?.(p)} className="rounded-full border border-line px-2.5 py-0.5 text-fg hover:bg-hover transition-colors">
                                            {p.title}
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <span>Not in a listed project yet. Ask me where I've used it.</span>
                            )}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
});

export default SkillsDisplay;
