# AgentFolio

Mirang Bhandari's portfolio, presented as a chat app. Visitors ask questions;
common ones are answered instantly from local data with rich widgets
(projects, experience, résumé…), and anything else goes to an LLM (Groq,
`openai/gpt-oss-20b`) through a metered server-side proxy.

![Screenshot](docs/screenshot.png)

React 19 · TypeScript · Vite · Tailwind CSS 4 · Vercel (static site + serverless functions)

## Getting started

```bash
npm install
cp .env.example .env   # then fill in GROQ_API_KEY at minimum
npm run dev
```

`npm run dev` also serves everything in `api/` (see `vite.config.ts`), so the
chat, GitHub widgets and token quota work locally exactly as in production.

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server with the API routes |
| `npm run build` | Typecheck + production build to `dist/` |
| `npm run lint` | ESLint |
| `npm run resume:sync` | Pull the latest résumé PDF from Google Drive and re-render previews |
| `npm run kb` | Recompile `knowledge/*.md` and the project cards into what the chat retrieves from (dev and build do this automatically) |
| `npm run projects:sync` | Write project cards from GitHub READMEs locally (normally run by the **Sync projects** GitHub Action, instructions at the top of `PROJECTS.md`) |
| `npm run questions` | Show what visitors asked the AI (needs the Upstash vars in `.env`) |

## How a message is answered

1. **Commands** — `clear`, `matrix` (`ChatInterface.processCommand`).
2. **Canned answers** — keyword rules in `src/lib/cannedAnswers.ts` return text
   with `{{TAGS}}` such as `{{PROJECTS}}`; `ChatMessage.tsx` swaps each tag for
   its widget. No tokens are spent.
3. **Fit report** — a pasted job posting (`isJobPosting` in `api/_lib/roleFit.js`) is sent
   with `mode: "report"`; `api/chat.js` returns JSON that `widgets/FitReport.tsx` renders:
   each requirement met / partly met / a gap, with evidence and linked projects.
   Prompt and validation: `api/_lib/fitReport.js`.
4. **The model** — everything else is streamed from `POST /api/chat`, which first adds the
   few sections of `knowledge/profile.md` that match the question (keyword retrieval, ~500 tokens). The
   system prompt is in `src/lib/systemPrompt.ts`; the model can call one tool,
   `fetch_github_activity` (`src/lib/githubTool.ts` → `GET /api/github`).

## Project structure

```
api/                     Vercel serverless functions (each file = one route)
  chat.js                Groq proxy + per-IP token quota (GET = quota, POST = stream)
  github.js              Recent GitHub activity (JSON for the model's tool)
  github-stats.js        GitHub profile numbers for the widget
  github-summary.js      Model-written activity summary, CDN-cached 6h
  _lib/github.js         Shared GitHub fetching (the "_" keeps it from becoming a route)
  _lib/knowledge.js      Picks the profile sections relevant to each question (keyword/BM25)
  _lib/knowledge-data.js GENERATED from knowledge/ and the project cards — don't edit
  _lib/fitReport.js      Fit report prompt + validator
  _lib/roleFit.js        Job-posting / role-fit detection (shared with the browser)

src/
  App.tsx                Layout shell: sidebar, header, chat, blog overlay
  index.css              Theme tokens (light/dark), keyframes, global styles
  components/
    chat/                The conversation: ChatInterface (state + streaming),
                         ChatMessage (markdown + widget tags), Composer,
                         UsageRing, Thinking indicator, ModelPicker, MatrixEffect
    widgets/             Rich answers rendered inside messages (projects,
                         experience, skills, résumé, GitHub, contact form…)
    blog/                Full-screen blog: list, post reader, section switcher
    layout/              Sidebar
    ui/                  Small generic pieces: Collapse, FadeImg
  lib/                   Non-visual logic, no JSX
    cannedAnswers.ts     Keyword → canned reply rules
    systemPrompt.ts      LLM system prompt;  tone.ts: answer-tone variants
    githubTool.ts        Tool definition + client for the model's GitHub tool
    quota.ts             Token-quota types and formatting
    blogMarkdown.ts      Markdown → blog block parser
    resume.ts            Résumé asset URLs + idle preloading
    theme.ts             Light/dark theme hook with circular reveal
    motion.ts            GSAP setup + motion tier (full / lite / reduced)
    viewTransition.ts    View Transition API wrapper
    dom.ts, hooks.ts     Shared browser helpers and React hooks
  data/
    portfolioData.ts     Portfolio content + its types (projects come from PROJECTS.md)
    projects.ts          Loads PROJECTS.md + project-stats.json (GitHub numbers, generated)
    blogData.ts          Loads posts from src/content/blog
  content/blog/          Blog posts as Markdown (see its README)
  assets/                Images (any file here can be referenced from blog posts by name)

PROJECTS.md              Every project card, one file (how-to at its top)
project-images/          Project images (subfolders ok), referenced by filename or path from PROJECTS.md
knowledge/profile.md     What the AI knows about Mirang — public-safe, one topic per "## " section
public/                  Served as-is: favicons, fonts, profile photo
scripts/resume-sync.mjs  Résumé sync script
scripts/projects-sync.mjs  GitHub README → project cards (run by .github/workflows/projects-sync.yml)
```

## Common edits

- **Portfolio content** (bio, experience, skills…) → `src/data/portfolioData.ts`
- **Projects** → `PROJECTS.md` (images in `project-images/`); new repos get filled in by the **Sync projects** action
- **Blog post** → add a `.md` file to `src/content/blog/` (guide in that folder's README)
- **Canned answers / keywords** → `src/lib/cannedAnswers.ts`
- **What the model knows** → `knowledge/profile.md` (facts; only relevant sections are sent per question)
- **How the model talks** → `src/lib/systemPrompt.ts`, `src/lib/tone.ts`
- **Colours** → the tokens at the top of `src/index.css`

## Environment variables

See `.env.example`. On Vercel:

- `GROQ_API_KEY` — server-only; never prefix it with `VITE_` (those are bundled into the browser).
- `KV_REST_API_URL` / `KV_REST_API_TOKEN` — Upstash Redis, set automatically by the Vercel
  Upstash integration. Required for the per-visitor token limit to hold across serverless instances.
- `CHAT_*` — optional quota tuning (limits, window, salt).
- `VITE_GITHUB_TOKEN` — optional, raises the GitHub API rate limit for the `api/github*` routes.
- `VITE_EMAILJS_*` — contact form.
