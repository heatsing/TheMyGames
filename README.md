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

- `main` contains source. Pull requests build and test without publishing. Merges to main run the same checks before updating `hostinger`.
- Connect a Hostinger PHP/HTML website for **themygames.com** to the **hostinger** branch at repository root. That branch contains the contents of `dist/`, including `index.html` and the `games/` and `_astro/` directories. Back up any previous website before the first deployment.
- Use the Git deployment history to verify the deployed commit. To roll back, revert the responsible source change on main and allow the checks to run again. Avoid editing generated files directly.
- No production Node process, API, database or hosting credentials are required by the site. Game saves, preferences, favorites and recent games are local to the browser and origin. A different domain starts with fresh local storage.
- Fonts are bundled with their license in `public/LICENSE`.
