# Verification

Verified locally and against `https://pickle.intricate-machines.com` using headless Google Chrome.

- TypeScript: `bun run check` passes.
- Mathematical/core suite: **35 tests, 648 assertions**, passing.
- All fourteen game interfaces: completed a real answer in each and resumed into another game.
- List management: multiline add, edit, delete, create/switch/delete collections, reload persistence.
- Feedback: skip adds no event; manual ranking feedback adds an event; undo removes it.
- Import/export: real browser download and reimport retain the session and arbitrary escaped item text.
- Offline: a controlled service-worker reload works with the browser network disabled, including worker inference and next-game selection.
- Visual review: desktop, mobile (390 × 844), and dark-theme screenshots inspected; no horizontal page overflow.
- Mascot: original generated illustration embedded in a locally loaded Rive `idle` animation; WASM and animation are precached.
- Runtime privacy: management tests observe **no external requests**; application has no analytics or telemetry.
- Production headers: CSP, `nosniff`, frame restrictions, referrer restrictions, and `Cache-Control: no-cache, no-transform`.

Two production-only issues were found and fixed: Cloudflare’s `/index.html` redirect could yield a redirected cached navigation response, so the shell is cached at canonical `/`; automatic Cloudflare beacon injection is prevented using `no-transform`, with CSP as an additional guard.

Run the checks again:

```sh
bun run dev
bun run check
bun test
bun run test:browser
TEST_URL=https://pickle.intricate-machines.com bun run test:browser
```

Screenshots are regenerated under ignored `artifacts/`. Browser tests use isolated temporary browser storage and do not create server data. Mathematical assumptions and approximation limits are documented in `ENGINE.md`.
