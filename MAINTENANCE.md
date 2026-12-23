# MATRIX profile maintenance

The public [README](README.md) and [offline profile](profile.html) are generated. Make lasting changes in the source and configuration files below. No database, paid renderer, web host, external fonts or third-party npm packages are required.

## Install and preview

Use Node.js 24 with its bundled npm, Python 3.10 or newer and Git. The Python checks use the standard library. On Windows, make sure `python` is on PATH. On Linux, use `python3` and expose `python` for the npm validation command if needed. From the directory containing package.json, run

```powershell
node --version
npm --version
python --version
npm run check
npm run preview
```

No dependency installation is necessary. Open [the full profile](http://127.0.0.1:4173/) and stop the server with Ctrl+C. The server listens only on loopback and only serves named preview pages and generated SVGs. Opening profile.html directly also works. Separate screens are available for [identity](http://127.0.0.1:4173/preview.html), [statistics](http://127.0.0.1:4173/statistics.html) and [contributions](http://127.0.0.1:4173/intelligence.html).

| Command | Effect |
|---|---|
| `npm run dev` | Rebuild locally and start the preview |
| `npm run build` or `npm run generate` | Regenerate all sections and both profile documents from local inputs |
| `npm run render:directory` | Regenerate the project cards, arsenal, timeline, achievements, footer, README and full preview |
| `npm run render:stats` | Redraw account, tower and repository panels from cache |
| `npm run render:intelligence` | Redraw calendar, isometric grid, languages and activity from cache |
| `npm run stats:dry` | Request public data and compare it with the cache. Changed candidates are rendered and checked in temporary storage only |
| `npm run stats` | Refresh data and install validated material changes locally. No Git operations |
| `npm run validate` | Parse SVGs and check size, dimensions, palette and safety |
| `npm test` | Run offline Node tests and Python validation |
| `npm run check` | Build and test in sequence |
| `npm run links` | Check only the five approved HTTPS destinations with public HEAD requests |

The build reads data/statistics.json. Keep this validated snapshot in version control for offline builds. If absent, restore the last known good copy with its data SVGs or obtain a valid snapshot using `npm run stats`. Never populate missing fields with invented examples. Windows PowerShell users can use `npm.cmd` if their execution policy blocks npm.ps1.

## Change content

- **Identity** — edit config/profile.json, then run the full build. src/svg/terminal.mjs controls line wrapping. The hero uses custom vector glyphs in src/svg/hero.mjs. A different name may need more glyphs, a different scale and revised timing. src/motion/keyframes.mjs controls the reveal. Keep the cycle consistent with config/theme.json.
- **Theme and skills** — config/theme.json owns the palette and typeface. config/arsenal.json defines skill categories and supplied-only markers. Add corresponding original vector marks to src/svg/arsenal.mjs before adding names. Maintain the distinction between personal statements and repository evidence.
- **Journey and links** — src/svg/journey.mjs contains the approved milestones, terminal copy and motto. Use verifiable dates, clearly mark future dates and never equate an initial commit with completion. src/directory.mjs owns the layout, footer links and descriptive text. src/render-directory.mjs writes README.md and the local preview.
- **Projects** — the current four entries and their order are fixed. Only after the owner explicitly changes the selection, verify each new public URL and project evidence, edit config/projects.json and the independent approved tuples in src/directory.mjs together, and draw the new illustration in src/svg/projects.mjs. Update the renderer dispatch, preview route, privacy tests, expected links and XML file list. A change in count also requires modifying the two row slices and reviewing the layout. Run `npm run check` and `npm run links`. Statistics refreshes never select featured projects or rewrite this configuration.
- **Presentation** — inspect a 375 px layout and a wide layout. Check any Windows, Linux and macOS fonts for clipping. Project images are 364 px wide and wrap into one column when space is limited. The main panels select compact variants through 719 px and full-width sources above that. The isometric grid and repository recap are optional disclosures. Keep links outside SVGs, scripts outside the README and essential information readable with motion disabled.

## Data contract and privacy

The owner login is fixed in src/github/client.mjs. The [REST repository API](https://docs.github.com/en/rest/repos/repos#list-repository-languages) provides public inventory, language bytes and star counts. Language percentages describe repository contents. Public non-forks other than the username repository contribute to aggregates. The only names retained for push activity come from the approved directory.

The reporting window spans 365 GitHub calendar dates ending on the UTC collection date. [GraphQL contributionsCollection](https://docs.github.com/en/graphql/reference/users) supplies visible contribution totals, daily values and category counts. Current streak can end yesterday when today is empty. Longest streak is limited to the window. Never describe calendar totals as lifetime commits.

Local anonymous collection uses the public calendar HTML and complete public REST search results. That fallback has no verified commit count. GitHub can change its HTML. The validator rejects missing or duplicate dates, inconsistent totals, incomplete search results, invalid numbers and unapproved activity names. A failure in an authenticated section blocks installation even if a fallback returned values. An anonymous run cannot downgrade an existing authenticated snapshot.

The update logic compares exact account facts, language bytes, approved pushes, dated positive activity, streaks, PR and issue counts, verified commit availability and source. A different clock time, language ordering or empty window padding alone is ignored. The displayed date is the last installed snapshot. The calendar may retain an earlier period while nothing material changes. The Actions run history records attempted checks. An API error leaves the prior graphics and cache unchanged and reports a failed run. There are no empty heartbeat commits.

## GitHub Actions setup for a later authorized release

1. The intended public repository is `anubhavkashyap12354-maker/anubhavkashyap12354-maker`. Profile display requires a nonempty root README in the username repository. See [profile README requirements](https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme).
2. Review the files before any future publication. Include .github/workflows/refresh.yml, .gitattributes, .gitignore, package.json, config, src, test, data/statistics.json, assets/generated, the four HTML previews, README.md and this guide. Earlier local planning and phase reports are ignored. Keep private notes, personal credentials, unapproved project information and environment files out of the repository.
3. Enable Actions and allow the pinned GitHub checkout and setup-node actions. Use standard GitHub-hosted Ubuntu runners. No third-party service or personal token is required. Ensure repository policy allows the workflow to write the default branch. Do not bypass protection rules. If direct bot pushes are prohibited, the update will fail until an authorized review-based publication process is configured.
4. The workflow is eligible only in the exact public repository on its default branch. The [schedule](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) runs at 00:17, 06:17, 12:17 and 18:17 UTC. A run may be delayed. Public schedules can be disabled after 60 days without repository activity. Re-enable through Actions if necessary.
5. Actions → Refresh Matrix intelligence → Run workflow starts the same pipeline on the default branch. **Manual dispatch can publish changes.** Use `npm run stats:dry` for a non-writing local rehearsal.
6. Inspect the collection log and, when data changes, confirm the publish job only stages data/statistics.json plus 14 data-dependent graphics. Review the profile in light and dark themes and with reduced motion. A non-fast-forward rejection is safe. Re-run from the latest default branch after resolving any conflict.

## Permissions and credentials

The workflow uses the built-in [GITHUB_TOKEN](https://docs.github.com/en/actions/concepts/security/github_token). No repository secret needs to be created. The collector has only `contents: read`. A separate publishing job receives `contents: write` for the validated update. Other configurable permissions are omitted. Checkout does not persist credentials. Only the public snapshot passes between jobs, encoded for transport. Encoding provides no secrecy. No raw API responses or tokens are included. The final Git step exposes the same built-in token to the GitHub CLI as GH_TOKEN for that step alone.

Local preview, build and tests require no authentication. For optional authenticated local statistics use an existing secure environment provisioned with GITHUB_TOKEN or GH_TOKEN for read-only public data. GITHUB_TOKEN takes precedence. Do not grant private repository access. Do not store credentials in files, shell examples, chat, reports or logs. Remove unused credentials from the environment. If public GraphQL access is denied, inspect the workflow error and permission policy before changing credentials.

## Recovery and maintenance

| Symptom | What to check |
|---|---|
| Stale date after a successful run | A no-op preserves the last meaningful snapshot. Compare the displayed window with the workflow history. |
| Rate limit, 403 or 429 | The client respects short retry delays and defers long waits. Wait for the next run or the indicated reset. [GitHub REST limits](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api) |
| Malformed or incomplete calendar | Keep the known-good cache. Check authentication, query fields, UTC coverage and the fallback parser. Test repairs offline. |
| Missing image or broken link | Run the full build and tests. Check case-sensitive relative paths, the preview route list and the approved URL checker. Do not substitute another project. |
| Busy port or new SVG returns 404 | Stop and restart the preview after changing its route list. To use an alternate port in PowerShell, run `$env:MATRIX_PREVIEW_PORT = '4174'` before `npm run preview`. |
| Invalid cache or interrupted local file write | Restore the cache and matching graphics from one known-good revision. Run the offline build and tests. Local file promotion uses one rename per file. GitHub publication uses one commit. |
| Workflow skipped | Check the repository owner, name, visibility, branch, pending concurrency group and whether the snapshot materially changed. |
| Workflow cannot push | Check branch rules, write permission, default branch updates and Actions restrictions. Never force-push automated changes. |
| Motion unavailable | Inspect static and reduced-motion views. Some clients do not animate embedded images. Do not use JavaScript as a README workaround. |

Review action pins against official upstream releases before updates. After modifying renderers, run the offline build and commit the reviewed outputs only when authorized. Data automation intentionally does not publish unrelated source, README or design changes. Review the project allowlist and public information before any release.
