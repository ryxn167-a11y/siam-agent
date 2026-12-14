# Siam Agent — Thai Travel Rapid-Ops PWA

Thai travel-phrase learning PWA: phrase bank with slot-substitution lab,
tones & Thai script (44 consonants, vowels, numerals, 30s blitz), 5
real-world scenarios with CIA stress mode, blind-listening and 3-speed
shadowing drills. No build step, no backend, no account. Progress
auto-saves locally (`localStorage` key `siam_thai_agent_v1`) with a
1-click Backup/Restore save code (copy code or download/upload `.json`).
Works offline after first visit (UI, progress, built-in Thai TTS);
online natural-voice TTS needs network and falls back to built-in voice.

## Deploy to GitHub Pages (repo: siam-agent)

```bash
git init
git add index.html manifest.json sw.js README.md icons
git commit -m "Deploy Siam Agent PWA"
git branch -M main
git remote add origin https://github.com/USERNAME/siam-agent.git
git push -u origin main
```

Then GitHub repo → Settings → Pages → Deploy from a branch → `main` / (root).
Live at `https://USERNAME.github.io/siam-agent/`.

## Updating

Bump `CACHE_VERSION` in `sw.js` on every release so installed PWAs drop
the old cache. Keep all asset paths relative (`./...`) for subpath hosting.
Do not re-add Firebase/cloud sync; persistence is local-only by design.
Question DOM must render before any `SiamAudioEngine.speak()` call
(wrapped in try/catch) so TTS failure can never block questions.
