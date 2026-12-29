import React, { useState } from 'react';
import { CircleCheck, CircleDot, CircleMinus, Languages, Copy, Check, Mail } from 'lucide-react';
import FadeImg from '../ui/FadeImg';
import { projectById } from '../../data/projects';
import type { Project } from '../../data/portfolioData';
import { countFit, reportToText, statusText, type FitReport as Report, type FitRequirement, type FitStatus } from '../../lib/fitReport';

interface FitReportProps {
    report: Report;
    onProjectSelect?: (project: Project) => void;
    onContact?: () => void;
}

const STATUS: Record<FitStatus, { Icon: typeof CircleCheck; icon: string; bar: string }> = {
    strong: { Icon: CircleCheck, icon: 'text-emerald-600 dark:text-emerald-400', bar: 'bg-emerald-500/80' },
    partial: { Icon: CircleDot, icon: 'text-amber-600 dark:text-amber-400', bar: 'bg-amber-500/80' },
    gap: { Icon: CircleMinus, icon: 'text-rose-600 dark:text-rose-400', bar: 'bg-rose-500/70' },
};

const VERDICT: Record<Report['verdict'], string> = { strong: 'Strong fit', partial: 'Partial fit', weak: 'Weak fit' };

const chip = 'rounded-full bg-raised px-2.5 py-0.5 text-xs text-fg hover:bg-hover transition-colors';
const titleOf = (id: string) => projectById(id)?.title ?? id;

/** One bar segment per requirement, met first, so the share reads at a glance */
const Meter: React.FC<{ label: string; reqs: FitRequirement[] }> = ({ label, reqs }) => {
    if (!reqs.length) return null;
    const c = countFit(reqs);
    const order: FitStatus[] = ['strong', 'partial', 'gap'];
    const parts = [`${c.strong} of ${c.total} met`, c.partial && `${c.partial} partly`, c.gap && `${c.gap} ${c.gap === 1 ? 'gap' : 'gaps'}`];
    return (
        <div>
            <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="text-muted">{label}</span>
                <span className="text-fg tabular-nums">{parts.filter(Boolean).join(' · ')}</span>
            </div>
            <div className="mt-1.5 flex gap-1" aria-hidden>
                {order.flatMap(s => reqs.filter(r => r.status === s)).map((r, i) => (
                    <div key={i} className={`h-1.5 flex-1 rounded-full ${STATUS[r.status].bar}`} />
                ))}
            </div>
        </div>
    );
};

const FitReport: React.FC<FitReportProps> = ({ report, onProjectSelect, onContact }) => {
    const [copied, setCopied] = useState(false);
    const must = report.requirements.filter(r => r.kind === 'must');
    const nice = report.requirements.filter(r => r.kind === 'nice');
    const top = report.topProjects.map(t => ({ ...t, project: projectById(t.id) })).filter(t => t.project);
    const open = (id: string) => { const p = projectById(id); if (p) onProjectSelect?.(p); };

    const copy = () => {
        navigator.clipboard?.writeText(reportToText(report, titleOf)).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        });
    };

    return (
        <section className="my-4 rounded-2xl border border-line overflow-hidden" aria-label="Fit report" lang={report.language}>
            {/* Verdict and the must-have / nice-to-have split */}
            <div className="p-5 flex flex-col gap-4">
                <div>
                    <div className="text-xs text-subtle truncate">
                        Fit report{report.role && ` · ${report.role}`}{report.company && ` · ${report.company}`}
                    </div>
                    <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                        <span className="shrink-0 rounded-full bg-fg text-bg px-2.5 py-0.5 text-xs font-medium">{VERDICT[report.verdict]}</span>
                        <p className="text-[15px] leading-6 text-fg">{report.headline}</p>
                    </div>
                </div>
                <Meter label="Must-haves" reqs={must} />
                <Meter label="Nice to have" reqs={nice} />
            </div>

            {/* Requirement by requirement, with the evidence for each */}
            <ul className="border-t border-line divide-y divide-line">
                {report.requirements.map((r, i) => {
                    const { Icon, icon } = STATUS[r.status];
                    return (
                        <li key={i} className="px-5 py-3.5 flex gap-3">
                            <Icon size={17} className={`mt-[3px] shrink-0 ${icon}`} aria-label={statusText(r.status)} />
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-baseline gap-x-2">
                                    <span className="text-[15px] font-medium text-fg">{r.text}</span>
                                    {r.kind === 'nice' && <span className="text-xs text-subtle">nice to have</span>}
                                </div>
                                {r.evidence && <p className="mt-0.5 text-sm leading-6 text-muted">{r.evidence}</p>}
                                {r.projects.length > 0 && (
                                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                                        {r.projects.map(id => (
                                            <button key={id} onClick={() => open(id)} className={chip}>{titleOf(id)}</button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </li>
                    );
                })}
            </ul>

            {report.languageNote && (
                <div className="border-t border-line px-5 py-3.5 flex gap-3 text-sm leading-6 text-muted">
                    <Languages size={17} className="mt-[3px] shrink-0 text-subtle" />
                    <p>{report.languageNote}</p>
                </div>
            )}

            {top.length > 0 && (
                <div className="border-t border-line p-5">
                    <h4 className="text-sm font-medium text-subtle mb-3">Most relevant work</h4>
                    <div className="flex flex-col gap-2">
                        {top.map(({ id, why, project }) => (
                            <button
                                key={id}
                                onClick={() => onProjectSelect?.(project!)}
                                className="group flex items-center gap-3 rounded-xl p-2 -m-2 text-left hover:bg-hover transition-colors"
                            >
                                <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-raised">
                                    {project!.image && <FadeImg src={project!.image} alt="" loading="lazy" className="w-full h-full object-cover" />}
                                </div>
                                <div className="min-w-0">
                                    <div className="text-[15px] font-medium text-fg">{project!.title}</div>
                                    <p className="text-sm leading-5 text-muted line-clamp-2">{why}</p>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <div className="border-t border-line px-5 py-4 flex flex-wrap items-center gap-3">
                {report.nextStep && <p className="basis-full text-sm leading-6 text-muted">{report.nextStep}</p>}
                <button
                    onClick={onContact}
                    className="inline-flex items-center gap-2 rounded-full bg-fg text-bg px-4 py-2 text-sm font-medium hover:opacity-85 transition-opacity"
                >
                    <Mail size={15} /> Contact Mirang
                </button>
                <button
                    onClick={copy}
                    className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-medium text-fg hover:bg-hover transition-colors"
                >
                    {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? 'Copied' : 'Copy summary'}
                </button>
            </div>
        </section>
    );
};

export default FitReport;
