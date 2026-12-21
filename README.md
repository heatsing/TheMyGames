# TheMyGames

Original browser games for [themygames.com](https://themygames.com/). The home page and each game have their own static HTML documents. Opening a game loads its JavaScript on demand. Rendering uses Canvas, WebGL and Three.js where appropriate, with Web Audio for sound.

## Develop

Use Node 24 and the committed npm lockfile. Install PHP 8 CLI to run the private feedback integration test locally. It is required in release checks.

```sh
npm ci
npm run dev
```

Run `npm run check` to build the complete static site and run the test suite. Use `npm run preview` to inspect the build. The web root is `dist/`. Serve the site from the root of a domain.

## Add a game

1. Add `src/games/<entry>/main.js` and import game-specific styles, rendering, logic and sound from the same folder. Keep rules independent of the DOM for testing. The two driving games share the city and renderer under `ride/`.
2. Add a record in `src/catalog.mjs`. Position controls card order. Give the game a new permanent numeric ID and a unique slug. Insert its ID into the next-game loop by updating the previous game's `nextId`. Keep old IDs and URLs stable. Never reuse retired ID 4. The existing battery URL is `/games/charge-me/`.
3. Provide `public/<id>.webp` and a test in `tests/`. Keep the card to a title, thumbnail and small play count. The description is searchable. Call `window.markPlayed?.()` when the game accepts a play action. Opening a page, changing options or using the toolbar should not trigger it.
4. For a new fullscreen canvas game, choose `arcade` and mount inside the stage viewport. The shell handles fullscreen, back, next, favorites, and local play history. Support touch and mouse directly in the game. Start audio after input, pause on visibility changes and clean up resources on page exit.
5. Run `npm run check`. Verify a direct link, opening from the lobby, returning, replay and touch controls before merging. Static routes, navigation and the sitemap are generated from the catalog.

## Hosting

- `main` contains the source and a generated `site/` directory. The root `.htaccess` serves the built site on Hostinger PHP/HTML hosting. Use the existing Git connection at the repository root.
- Pull requests run all checks. For a source push to main, GitHub Actions also updates `site/` and the standalone `hostinger` branch with the same release. Generated-only pushes do not retrigger the build.
- `version.txt` identifies the tested source commit. The live check requests that revision, the game catalog, each game page and shared assets from the production domain.
- To roll back, revert the source change on main and allow the checks to publish again. Leave generated files under `site/` untouched.
- No production Node process or database is needed. Feedback and shared play counts require PHP 8 on the host. Game saves, preferences, favorites and recent games are local to the browser and origin. A different domain starts with fresh local storage.
- Fonts are bundled with their license in `public/LICENSE`.

## Play counts

Each game starts with 1,000 virtual plays plus its existing server total. Every card click, Surprise Me selection or Next game selection adds one play, including repeat visits from the same browser. The lobby counts the launch immediately. A standalone page opened from a site link counts on navigation. Direct visits without a site referrer count on the first accepted game action. Game controls never add a second play for the same launch. Recent games and personal sorting use the same launch events.

The catalog generates `player-games.json`. The lobby reads `/players.php` on page show and return. Each launch posts the game ID and a fresh random token. A retry reuses that token so a lost response cannot add another play. Keep the append-only `players-*.log` digests and `player-rate.key` in the existing private directory outside the document root. Back up the logs separately from deployments. The PHP endpoint uses the existing store lock and short-lived rate limits. Games can run even if counting is unavailable.

## Player feedback

Players can choose Feedback in the lobby, the footer or the game bar. The form posts to the same site's `/feedback.php`. The site asks for no email or login. Treat all submissions as untrusted and potentially private. No external service or outgoing mail is used.

Open [the private inbox](https://themygames.com/feedback-inbox.php) and use Hostinger File Manager to open the domain folder one level above `public_html`. On first use the server creates `themygames-private/inbox-key.txt` there. Copy the key into the password field, keep it private and sign out when finished. The inbox supports filters and four statuses. A session lasts eight hours. To rotate the key, remove just that key file in the private folder and reopen the inbox to generate another. Existing tickets remain, and the previous sessions stop working.

Keep the private folder outside the document root and outside Git. Never put the key in JavaScript or the repository. Ensure the PHP process can create and write the folder. Back it up separately from releases. For permanent removal of a spam ticket or a privacy request, remove only the corresponding TM-… JSON file through File Manager. Rate counters use temporary keyed digests and are pruned on new attempts. New submissions are limited to five per network address per ten minutes, 300 globally per ten minutes and 10,000 total stored tickets. When at capacity, archive old tickets privately before removing them from the working folder.

The PHP tests start an isolated local server with test data and credentials in a temporary folder. The normal Astro preview serves static assets only. The production endpoints accept browser POSTs from the production origins only. If the store is unavailable, no success receipt is issued.

## Pocket Sun

Open `/games/pocket-sun/` or pick Pocket Sun in the lobby. Use the mouse wheel or pinch to zoom. On a touchscreen the magnifier shows the detail under your finger from a clear spot nearby. With the canvas focused use the arrows to aim and Space to apply light.

- **Burn** — Reach 70% to earn a check. Nine thin objects hide enamel charms. Follow the glint and swipe through the ash or press B at the glint to collect one. Choose a question mark in Objects to go to its hiding place.
- **Trace** — Choose any of the 16 pattern previews. A score of at least 85% unlocks a clean PNG export.
- **Draw** — Sketch freely and save a picture. In both Draw and Trace, use the undo and redo buttons, Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z to edit recent strokes. Each board keeps up to 24 recent strokes within a 192 KiB budget for typed arrays.

Reset affects only the current object and mode. Collected charms, checks, best scores and sound preferences persist in the browser. Surfaces and stroke history stay in memory only until leaving the game.

The object picker uses an atlas and a separate high-resolution maple leaf. Keep their indices stable in `src/games/sun/items.js`. Fire and char are game effects. The private feedback form pauses input. CI runs the browser test in Chrome with Playwright Core 1.57.0 in a temporary folder, without adding a dependency to the published game.
