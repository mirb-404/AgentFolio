# Projects

One JSON file per project card. The site lists every file here that isn't
`"hidden": true`, sorted by `"order"` (lowest first).

## Adding or refreshing projects from GitHub

1. GitHub → **Actions** → **Sync projects** → **Run workflow**.
2. `repos`: the repos to add or refresh, comma-separated (`ATS, MindWell`,
   or `owner/name` for repos that aren't yours). Leave it empty to refresh
   every project that already has a `"repo"`.
3. The workflow reads each README, has Groq write the card, downloads a cover
   image, records stars / languages / weekly commits, and opens a pull request
   whose description lists every change field by field.
4. Review the PR. Edit anything in its branch (see below), then merge to
   publish, or close it to discard.

Merge or close a sync PR before running the workflow again: a new run
rebuilds the `automation/projects-sync` branch from `main`, which drops edits
made in that branch.

Setup, once: add the repository secret `GROQ_API_KEY`, and under Settings →
Actions → General tick "Allow GitHub Actions to create and approve pull
requests".

## Editing

| To | Do |
| --- | --- |
| Change wording | Edit `title`, `category`, `description`, `highlights`, `metrics`, `techStack` or `roles` |
| Change the image | Put a file in `images/` (or `src/assets/`) and set `"image"` to its filename |
| Hide a project | `"hidden": true` (or delete the file) |
| Reorder | Change `"order"` |
| Add a live demo or docs link | `"demo"` / `"docs"` |
| Let the sync rewrite a field | Delete the field; the next sync fills it in |

Your edits are kept: `_sync.generated` remembers what the sync last wrote, and
a field is only regenerated while it still matches that. Don't edit `_sync` or
`stats`; the sync owns them.

`roles` must come from the list in `scripts/projects-sync.mjs` (`ROLES`).
`metrics` should only quote numbers the README states: the sync drops any
the model writes that the README doesn't contain.

After editing by hand, `npm run kb` refreshes what the chat and the fit report
know (`npm run dev` and `npm run build` do it too).
