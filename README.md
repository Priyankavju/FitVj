# FitJourney – Weight-Loss Companion (PWA)

Classic-styled, offline mobile app: Indian food calorie tracker, fruits/veg/drinks, water, animated home workouts with timer & motivation, weight trend + BMI. All data stays on your phone (localStorage).

## Install via GitHub (free)
1. Create a GitHub account → **New repository** → name it `fitjourney` → Public → Create.
2. **Add file → Upload files** → drag ALL files/folders from this zip (index.html, app.js, data.js, sw.js, manifest.json, icon-192.png, icon-512.png) → Commit.
3. **Settings → Pages** → Source: *Deploy from a branch* → Branch `main` / `(root)` → Save.
4. Wait ~1 min. Your app is at `https://<username>.github.io/fitjourney/`
5. On your phone open that link:
   - **Android (Chrome):** ⋮ menu → *Install app* / *Add to Home screen*
   - **iPhone (Safari):** Share → *Add to Home Screen*
It now opens full-screen like a native app and works offline.

## Customise
- Add foods: edit `data.js` (`["Name","serving",kcal,"Category"]`) or use *Add Custom Food* in the app.
- Calorie values are typical approximations; home-cooked portions vary.
