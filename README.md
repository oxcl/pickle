# Pickle

**Give Pickle a pile of things. Play with them. Discover what matters more.**

A small, private preference-learning game. Vanilla TypeScript, Bun, Motion, Rive, IndexedDB, and a dedicated inference worker. No backend, accounts, analytics, or external runtime requests.

## Run

```sh
nix develop       # optional if Bun and Chrome/Chromium are already available
bun install
bun run dev       # http://localhost:3000
bun run check
bun test
bun run test:browser
bun run deploy    # Wrangler static assets + custom domain
```

`dev` builds once and serves `dist/`; rerun `bun run build` after changing source. Browser tests use Chrome at `/home/user/.nix-profile/bin/google-chrome` by default; set `CHROME_PATH` to your Chromium executable. Set `TEST_URL` to exercise a deployment instead of localhost. Screenshots are written to ignored `artifacts/`.

Cloudflare configuration is in `wrangler.jsonc`. Deployment requires an authorized Wrangler account and access to `intricate-machines.com`.

## What’s here

- **Items:** independent collections, multiline entry, editing, removal, renaming, reset, versioned JSON import/export.
- **Play:** fourteen game interfaces, equal preferences where meaningful, adaptive selection, skips, undo, saved unfinished answers, keyboard controls, optional sound and haptics.
- **Ranking:** always-available estimates, sampled posterior rank ranges, copy, drag/arrow correction as feedback rather than a hard override.
- **Insights:** observed game counts/timing, confidence history, per-game predicted usefulness, uncertainty, and selection explanations.
- **Settings:** light/dark/system appearance, game enabling and preference weights, sound, haptics.
- **Offline:** an installable PWA caches the entire application, worker, fonts, Rive runtime/WASM, mascot, and icons. Browser-local storage is authoritative. Export a session before clearing browser storage.

## Architecture

| Path | Purpose |
| --- | --- |
| `src/engine/` | Pure preference inference, observation likelihoods, linear algebra, active selection |
| `src/worker.ts` | Replays history and selects the next interaction off the main thread |
| `src/storage.ts` | IndexedDB persistence, session validation, versioned import/export |
| `src/app.ts` | Five-page UI, controls, interaction lifecycle |
| `src/style.css`, `src/layout.css` | Responsive tactile visual design and themes |
| `scripts/build.ts` | Bun bundles and content-versioned offline cache generation |
| `scripts/mascot-asset.ts` | Reproducible original Rive image animation generator |
| `scripts/mascot-cutout.ts` | Background removal for the generated mascot illustration |
| `tests/engine.test.ts` | Mathematical, observation, replay, selection, and simulation tests |
| `scripts/*browser.ts` | Headless UI, persistence, offline, mobile, and privacy checks |

The original mascot was created with Codex image generation. Its cutout is embedded in `public/assets/pickle.riv`; the `idle` animation is a gentle bob and tilt. Runtime assets are served locally, not from Rive’s CDN. Font licenses are included alongside the self-hosted fonts.

## The model

See [ENGINE.md](ENGINE.md) for likelihoods, assumptions, acquisition approximations, and confidence interpretation. This is a genuine Bayesian random-utility model, not a game-points ranking. Its estimates are useful beliefs under explicit assumptions, not ground truth or a promise that a complete order is correct.

The application intentionally limits a collection to 250 active items. Dense covariance and replay are appropriate for small collections; the worker preserves responsiveness, but very large histories take longer to reconstruct. There is no automatic stopping threshold.
