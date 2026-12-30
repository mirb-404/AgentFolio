// Reads and writes PROJECTS.md, the one file that lists every project.
// Shared by the site (src/data/projects.ts), the chat knowledge build and the
// GitHub sync (scripts/), so all three read the file the same way.
//
// A project:
//
//   ## Title
//   repo: owner/name        (or just name for mirb-404)
//   category: What it is
//   image: file.png         (filename or path in project-images/ or src/assets/, or any URL)
//   new: yes                hidden: yes      link / docs / demo: URLs
//
//   Description paragraph.
//
//   ### What I built
//   - one line each
//
//   ### Results
//   - one line each
//
//   ### Tech
//   Python, FastAPI, Docker

const KEYS = ['repo', 'category', 'link', 'docs', 'demo', 'image', 'detail-image', 'new', 'hidden'];
const SECTIONS = [
    { field: 'highlights', title: 'What I built', match: /^(what i built|built|highlights)$/i },
    { field: 'metrics', title: 'Results', match: /^(results|metrics)$/i },
    { field: 'techStack', title: 'Tech', match: /^(tech|tech stack|stack)$/i },
];
export const DEFAULT_OWNER = 'mirb-404';

const yes = (v) => /^(yes|true|y|1)$/i.test(v.trim());

/** "name" → "mirb-404/name"; full GitHub URLs are accepted too */
export const fullRepo = (repo) => {
    const r = repo.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/+$/, '').replace(/\.git$/, '');
    return r.includes('/') ? r : `${DEFAULT_OWNER}/${r}`;
};

export const slug = (s) => s.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase() || 'project';

const items = (text) => {
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
    const bullets = lines.filter(l => /^[-*]\s+/.test(l)).map(l => l.replace(/^[-*]\s+/, '').trim());
    return bullets.length ? bullets : [];
};

/** { intro, projects }: intro is everything before the first project, kept as written */
export function parseProjects(markdown) {
    const text = markdown.replace(/\r\n/g, '\n');
    const parts = text.split(/^## /m);
    const intro = parts.shift() ?? '';
    const projects = parts.map((part) => {
        const [heading, ...rest] = part.replace(/<!--[\s\S]*?-->/g, '').split('\n');
        const p = { title: heading.trim() };
        const lines = [...rest];
        // key: value lines directly under the heading
        while (lines.length) {
            const line = lines[0].trim();
            const m = line.match(/^([a-z-]+)\s*:\s*(.*)$/i);
            if (line === '') { lines.shift(); if (Object.keys(p).length > 1) break; continue; }
            if (!m || !KEYS.includes(m[1].toLowerCase())) break;
            lines.shift();
            const [, key, value] = m;
            const k = key.toLowerCase();
            if (!value.trim()) continue;
            if (k === 'new') p.isNew = yes(value);
            else if (k === 'hidden') p.hidden = yes(value);
            else if (k === 'detail-image') p.detailImage = value.trim();
            else if (k === 'repo') p.repo = fullRepo(value);
            else p[k] = value.trim();
        }
        const [description, ...subs] = lines.join('\n').split(/^### /m);
        if (description.trim()) p.description = description.trim().replace(/\s*\n\s*/g, ' ');
        for (const sub of subs) {
            const [name, ...body] = sub.split('\n');
            const section = SECTIONS.find(s => s.match.test(name.trim()));
            if (!section) continue;
            const bodyText = body.join('\n');
            const list = section.field === 'techStack' && !items(bodyText).length
                ? bodyText.split(/[,\n]/).map(s => s.trim()).filter(Boolean)
                : items(bodyText);
            if (list.length) p[section.field] = list;
        }
        p.id = slug(p.repo ? p.repo.split('/')[1] : p.title);
        p.link = p.link || (p.repo ? `https://github.com/${p.repo}` : '');
        return p;
    });
    // Two projects can't share an id: later ones get a number
    const seen = new Map();
    for (const p of projects) {
        const n = seen.get(p.id) ?? 0;
        seen.set(p.id, n + 1);
        if (n) p.id = `${p.id}-${n + 1}`;
    }
    return { intro, projects };
}

/** Writes projects back in the same format, after `intro` unchanged */
export function formatProjects(intro, projects) {
    const blocks = projects.map((p) => {
        const meta = [
            p.repo && `repo: ${p.repo.startsWith(`${DEFAULT_OWNER}/`) ? p.repo.slice(DEFAULT_OWNER.length + 1) : p.repo}`,
            p.category && `category: ${p.category}`,
            p.link && p.link !== (p.repo ? `https://github.com/${p.repo}` : '') && `link: ${p.link}`,
            p.docs && `docs: ${p.docs}`,
            p.demo && `demo: ${p.demo}`,
            p.image && `image: ${p.image}`,
            p.detailImage && `detail-image: ${p.detailImage}`,
            p.isNew && 'new: yes',
            p.hidden && 'hidden: yes',
        ].filter(Boolean);
        const out = [`## ${p.title ?? ''}`.trimEnd(), ...meta];
        if (p.description) out.push('', p.description);
        for (const s of SECTIONS) {
            const list = p[s.field];
            if (!list?.length) continue;
            out.push('', `### ${s.title}`, s.field === 'techStack' ? list.join(', ') : list.map(x => `- ${x}`).join('\n'));
        }
        return out.join('\n');
    });
    return `${intro.trimEnd()}\n\n${blocks.join('\n\n')}\n`;
}
