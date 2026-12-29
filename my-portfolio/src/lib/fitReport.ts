// Shape of the fit report api/chat.js returns for a pasted job posting
// (validated server-side by api/_lib/fitReport.js).

export type FitStatus = 'strong' | 'partial' | 'gap';

export interface FitRequirement {
    text: string;
    kind: 'must' | 'nice';
    status: FitStatus;
    evidence: string;
    /** Project ids (see src/lib/projectsFile.js) */
    projects: string[];
}

export interface FitReport {
    role: string;
    company: string;
    language: string;
    verdict: 'strong' | 'partial' | 'weak';
    headline: string;
    requirements: FitRequirement[];
    topProjects: { id: string; why: string }[];
    languageNote: string;
    nextStep: string;
}

export type FitCounts = Record<FitStatus, number> & { total: number };

/** How many of `reqs` are met, partly met, or missing */
export function countFit(reqs: FitRequirement[]): FitCounts {
    return {
        total: reqs.length,
        strong: reqs.filter(r => r.status === 'strong').length,
        partial: reqs.filter(r => r.status === 'partial').length,
        gap: reqs.filter(r => r.status === 'gap').length,
    };
}

const STATUS_TEXT: Record<FitStatus, string> = { strong: 'Met', partial: 'Partly met', gap: 'Gap' };
export const statusText = (s: FitStatus) => STATUS_TEXT[s];

/**
 * Plain-text version: what "Copy summary" puts on the clipboard, and what the
 * model sees of the report in later turns of the conversation.
 */
export function reportToText(report: FitReport, titleOf: (id: string) => string = id => id): string {
    const must = countFit(report.requirements.filter(r => r.kind === 'must'));
    const head = [
        `Fit report: ${[report.role, report.company].filter(Boolean).join(' at ') || 'this role'}`,
        `Verdict: ${report.verdict} fit. ${report.headline}`,
        must.total ? `Must-haves: ${must.strong} of ${must.total} met, ${must.partial} partly, ${must.gap} gaps.` : '',
    ].filter(Boolean).join('\n');
    const reqs = report.requirements
        .map(r => `- [${statusText(r.status)}${r.kind === 'nice' ? ', nice to have' : ''}] ${r.text}: ${r.evidence}`)
        .join('\n');
    const work = report.topProjects.length
        ? `Most relevant work: ${report.topProjects.map(p => `${titleOf(p.id)} (${p.why})`).join('; ')}`
        : '';
    return [head, reqs, work, report.languageNote].filter(Boolean).join('\n\n');
}
