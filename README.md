# X-Men Reading Tracker

Open Tracker.html for the bundled offline app, or use Node 22.12+ and run:

    npm ci
    npm run dev

Use the local URL Vite prints. Run npm run build to type-check and build dist, then npm run preview to test the production bundle. Run python3 standalone.py after building to refresh Tracker.html.

## Bring your progress over

Export a JSON backup from the old HTML tracker, then use Import here. Matching issue lists are replaced and checks are merged. Export first if you want a rollback. Each browser and origin stores its own data. Browser handling of file URLs varies. Keep regular JSON backups.

Hold **Shift+Ctrl** (Windows/Linux) or **Shift+Command** (Mac) and click a checkbox to mark that issue and every earlier issue in the current era as read. This includes earlier pages and issues hidden by filters.

Use the bookmark icon to change your current issue independently of checkmarks. The era menu lets you paste a replacement list with one reading entry per line. Bulk actions in that menu affect the entire era, including filtered-out entries.

## Data

src/catalog.json contains a static snapshot derived from [The Ultimate X-Men Reading Order](https://ultimatexmenreadingorder.com/) and the original tracker. Era 13 retains its original keys. The collection includes interludes and the Ultimate universe. Repeated issues and page splits count as separate entries. Era 30 awaits a list. Parsing may omit special entries or reading notes. Follow Reading order for the original annotations. Find comic opens a web search limited to Marvel's catalog. Internet access is needed for those external links.

## Source layout

- `src/main.tsx` loads the styles and mounts `App`.
- `src/App.tsx` owns shared tracker state, persistence, and navigation.
- `src/containers/` assembles the sidebar and main reading view from the UI in `src/components/`.
- `src/issueTable.ts` handles filtering, pagination, and locating the bookmarked page.
- `src/model.ts` handles backups and entry identities. `src/style.css` handles responsive layouts.
