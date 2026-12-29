import React from 'react';
import { useAnimatedClose } from '../../lib/hooks';
import FadeImg from '../ui/FadeImg';
import { X, ArrowUpRight, BookOpen, Globe, Star } from 'lucide-react';
import type { Project, ProjectStats } from '../../data/portfolioData';

interface ProjectDetailModalProps {
    project: Project;
    onClose: () => void;
}

const secondary = 'inline-flex items-center justify-center gap-2 rounded-full border border-line px-4 py-2.5 text-sm font-medium text-fg hover:bg-hover transition-colors';
const heading = 'text-sm font-medium text-subtle mb-2.5';

// GitHub's own language colours, for the few languages these repos use
const LANG_COLOR: Record<string, string> = {
    Python: '#3572A5', TypeScript: '#3178c6', JavaScript: '#f1e05a', 'Jupyter Notebook': '#DA5B0B', 'C++': '#f34b7d',
    C: '#555555', Rust: '#dea584', Kotlin: '#A97BFF', Java: '#b07219', Go: '#00ADD8', HTML: '#e34c26', CSS: '#663399',
    Shell: '#89e051', Dockerfile: '#384d54', Swift: '#F05138', Dart: '#00B4AB',
};
const langColor = (name: string) => LANG_COLOR[name] ?? 'var(--color-subtle)';

const monthYear = (iso: string) => new Date(iso).toLocaleDateString('en', { month: 'short', year: 'numeric' });

/** Weekly commits as bars, so a recruiter sees the project was really worked on */
const Activity: React.FC<{ weeks: number[] }> = ({ weeks }) => {
    const max = Math.max(1, ...weeks);
    const total = weeks.reduce((a, b) => a + b, 0);
    const w = 4, gap = 2, h = 32;
    return (
        <div>
            <div className="flex items-baseline justify-between">
                <h4 className={heading}>Commit activity</h4>
                <span className="text-xs text-subtle tabular-nums">{total} commits in the last {weeks.length} weeks</span>
            </div>
            <svg viewBox={`0 0 ${weeks.length * (w + gap)} ${h}`} preserveAspectRatio="none" className="w-full h-8 text-fg" role="img" aria-label={`${total} commits in the last ${weeks.length} weeks`}>
                {weeks.map((n, i) => {
                    const bh = n ? Math.max(2, (n / max) * h) : 1;
                    return <rect key={i} x={i * (w + gap)} y={h - bh} width={w} height={bh} rx={1} fill="currentColor" opacity={n ? 0.75 : 0.15} />;
                })}
            </svg>
        </div>
    );
};

const LanguageBar: React.FC<{ languages: ProjectStats['languages'] }> = ({ languages }) => (
    <div>
        <h4 className={heading}>Languages</h4>
        <div className="flex h-2 overflow-hidden rounded-full bg-raised" aria-hidden>
            {languages.map(l => <div key={l.name} style={{ width: `${l.pct}%`, background: langColor(l.name) }} />)}
        </div>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
            {languages.map(l => (
                <li key={l.name} className="flex items-center gap-1.5">
                    <span className="size-2 rounded-full" style={{ background: langColor(l.name) }} />
                    {l.name} <span className="text-subtle tabular-nums">{l.pct}%</span>
                </li>
            ))}
        </ul>
    </div>
);

const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({ project, onClose }) => {
    const [closing, close] = useAnimatedClose(onClose);

    const image = project.detailImage || project.image;
    const { stats } = project;
    const activity = stats?.activity?.some(n => n > 0) ? stats.activity : undefined;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6" role="dialog" aria-modal aria-label={project.title}>
            <div className={`${closing ? 'fade-out' : 'fade-in'} absolute inset-0 bg-black/50`} onClick={close} />

            <div className={`${closing ? 'pop-out' : 'pop-in'} relative w-full max-w-2xl max-h-[90dvh] flex flex-col overflow-hidden rounded-3xl bg-elevated border border-line shadow-[0_24px_60px_rgba(0,0,0,0.25)]`}>
                <button
                    onClick={close}
                    className="absolute top-3 right-3 z-10 size-9 grid place-items-center rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors"
                    aria-label="Close"
                >
                    <X size={18} />
                </button>

                <div className="overflow-y-auto">
                    {image && (
                        <div className="aspect-[16/8] w-full bg-raised overflow-hidden">
                            <FadeImg src={image} alt="" className="w-full h-full object-cover" />
                        </div>
                    )}

                    <div className="p-6 sm:p-7 flex flex-col gap-6">
                        <div>
                            <div className="flex flex-wrap items-center gap-x-2 text-sm text-subtle mb-1">
                                <span>{project.category}</span>
                                {stats && (
                                    <>
                                        <span aria-hidden>·</span>
                                        <span className="inline-flex items-center gap-1 tabular-nums"><Star size={13} /> {stats.stars}</span>
                                        <span aria-hidden>·</span>
                                        <span>Updated {monthYear(stats.pushedAt)}</span>
                                    </>
                                )}
                            </div>
                            <h2 className="text-2xl font-semibold tracking-[-0.01em] text-fg mb-3">{project.title}</h2>
                            <p className="text-[15px] leading-7 text-muted">{project.description}</p>
                        </div>

                        {project.metrics && project.metrics.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {project.metrics.map(m => (
                                    <div key={m} className="rounded-xl bg-raised px-3.5 py-2.5 text-sm font-medium text-fg">{m}</div>
                                ))}
                            </div>
                        )}

                        {project.highlights && project.highlights.length > 0 && (
                            <div>
                                <h4 className={heading}>What I built</h4>
                                <ul className="list-disc pl-5 space-y-1.5 text-[15px] leading-6 text-fg marker:text-subtle">
                                    {project.highlights.map(h => <li key={h} className="pl-1">{h}</li>)}
                                </ul>
                            </div>
                        )}

                        {project.techStack && project.techStack.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                                {project.techStack.map((tag) => (
                                    <span key={tag} className="rounded-full bg-raised px-3 py-1 text-sm text-fg">{tag}</span>
                                ))}
                            </div>
                        )}

                        {stats && stats.languages.length > 0 && <LanguageBar languages={stats.languages} />}
                        {activity && <Activity weeks={activity} />}

                        <div className="flex flex-wrap gap-2">
                            <a
                                href={project.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-2 rounded-full bg-fg text-bg px-4 py-2.5 text-sm font-medium hover:opacity-85 transition-opacity"
                            >
                                Visit project <ArrowUpRight size={16} />
                            </a>
                            {project.demo && (
                                <a href={project.demo} target="_blank" rel="noopener noreferrer" className={secondary}>
                                    <Globe size={16} /> Live demo
                                </a>
                            )}
                            {project.docs && (
                                <a href={project.docs} target="_blank" rel="noopener noreferrer" className={secondary}>
                                    <BookOpen size={16} /> Docs
                                </a>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProjectDetailModal;
