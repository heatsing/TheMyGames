# TheMyGames

Nine original browser games for [themygames.com](https://themygames.com/). The home page and each game have their own static HTML documents. Opening a game loads its JavaScript on demand. Rendering uses Canvas, WebGL and Three.js where appropriate, with Web Audio for sound.

## Develop

Use Node 24 and the committed npm lockfile.

```sh
npm ci
npm run dev
```

Run `npm run check` to build the complete static site and run the test suite. Use `npm run preview` to inspect the build. The web root is `dist/`. Serve the site from the root of a domain.

## Add a game

1. Add `src/games/<entry>/main.js` and import game-specific styles, rendering, logic and sound from the same folder. Keep rules independent of the DOM for testing. The two driving games share the city and renderer under `ride/`.
2. Add a record in `src/catalog.mjs`. Position controls card order. Give the game a new permanent numeric ID and a unique slug. Insert its ID into the next-game loop by updating the previous game's `nextId`. Keep old IDs and URLs stable. The existing battery URL is `/games/charge-me/`.
3. Provide `public/<id>.webp` and a test in `tests/`. Keep the card to a title, thumbnail and small player count. The description is searchable. Counts are simulated and disclosed as such. Set the base and interval in seconds on the catalog record.
4. For a new fullscreen canvas game, choose `arcade` and mount inside the stage viewport. The shell handles fullscreen, back, next, favorites, and local play history. Support touch and mouse directly in the game. Start audio after input, pause on visibility changes and clean up resources on page exit.
5. Run `npm run check`. Verify a direct link, opening from the lobby, returning, replay and touch controls before merging. Static routes, navigation and the sitemap are generated from the catalog.

## Hosting

- `main` contains the source and a generated `site/` directory. The root `.htaccess` serves only the static site on Hostinger PHP/HTML hosting. Use the existing Git connection at the repository root.
- Pull requests run all checks. For a source push to main, GitHub Actions also updates `site/` and the standalone `hostinger` branch with the same release. Generated-only pushes do not retrigger the build.
- `version.txt` identifies the tested source commit. The live check requests that revision, the game catalog, each game page and shared assets from the production domain.
- To roll back, revert the source change on main and allow the checks to publish again. Leave generated files under `site/` untouched.
- No production Node process, API, database or hosting credentials are required by the site. Game saves, preferences, favorites and recent games are local to the browser and origin. A different domain starts with fresh local storage.
- Fonts are bundled with their license in `public/LICENSE`.
