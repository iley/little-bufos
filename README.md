# Little Bufos

A mouse-driven browser puzzle game. Assign jobs to guide a flock of Bufos home across seven levels. [Play online](https://bufos.istrukov.com) or open `index.html` locally.

## Deploy

Cloudflare Pages deploys pushes to `main` from the repository root.

Serve `index.html`, `style.css`, all root-level `.js` files, and the complete `assets/` directory together on any static host. Keep their relative paths intact. No build step or backend is required.

## Controls

Choose a job and click a Bufo, even while paused. Select Blocker and click a blocking Bufo again to release it. Use **P** to pause or resume, **F** to cycle speed, and **1**, **2**, **3** to select Builder, Blocker, and Jumper. Cleared levels and best rescue counts are saved in the current browser when local storage is available.

## Tests

Run `node --test tests/game.test.cjs` with a recent Node.js release. The tests play through all seven levels with a simulated clock and require no packages.
