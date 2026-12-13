# Project Progress — Redesign, Speed & Content Fixes

Last updated: **13 December 2026**

This file is a running log of the work done on the First Farmer app in this workspace.
It records what changed, why, how it was verified, and what is still open.

---

## 1. Summary

| Area | Status |
| --- | --- |
| UI / design system regeneration | ✅ Done |
| Performance overhaul (lag / response time) | ✅ Done, measured |
| Typography change (remove "generated" look) | ✅ Done |
| Crop images: Cotton, Sugarcane, Groundnut | ✅ Fixed with real photos |
| Mobile navbar overflow + language switch | ✅ Fixed |
| Production build | ✅ Passing |
| Route-level code splitting | ✅ Done |
| API response caching | ✅ Done |

---

## 2. Design & UI regeneration

The whole visual language was rebuilt around a botanical / agri-tech "luxury" direction
while keeping every existing feature, route and interaction:

- **Palette** (`frontend/tailwind.config.js`): original keys kept (`canopy`, `harvest`,
  `terracotta`, `monsoon`, `plum`, `agri`) plus `evergreen`, `jade`, `gold`, `clay`,
  `ink`, `midnight`. Custom shadows (`botanical`, `botanical-lg`, `glow-emerald`,
  `lift`) and keyframes were added.
- **Design system** (`frontend/src/index.css`): glass surfaces, gradient text, grain and
  grid textures, section spacing, focus states, reduced-motion rules.
- **Layout rebuilt**: `Navbar`, `Sidebar`, `Footer`, `AppLayout`, `PageBanner`,
  `AmbientBackdrop`.
- **Pages redesigned**: `LandingPage`, `DashboardPage`, `AuthPages`. All other pages
  (Crops, Crop Detail, Recommendations, Cultivation, Pests, Harvesting, Post-Harvest,
  Weather, Chatbot, Progress, Profile, Admin) inherit the new system through the shared
  `glass-surface` / `glass-card-hover` / `PageBanner` classes.
- **Shaders kept**: `BotanicalShaderCanvas` and `WeatherAtmosphereShader` were upgraded
  visually first, then optimised (section 3).

---

## 3. Performance overhaul

### Problems found (baseline on the landing page, 1910 px wide)

- **6 FPS** steady-state.
- **4 full-viewport WebGL canvases** (~4.5 M pixels redrawn per frame).
- **64 elements with `backdrop-filter`** (14 glass surfaces) — extremely expensive on
  integrated GPUs.
- SVG `feTurbulence` grain regenerated per paint.
- `mix-blend-mode` layered over animating canvases.
- Animated `blur-3xl` orbs.
- `canvas.clientWidth` read inside the animation loop (forced layout every frame).
- No pausing when off-screen or when the tab was hidden.

### Changes made

**Glass / blur**
- Removed `backdrop-filter` from `.glass-surface`, `.glass-card-hover`, `.glass-nav`,
  `.glass-sidebar`, `.btn-glass`, `.chip-dark` — replaced with opaque-enough gradients.
- Removed all `backdrop-blur-*` utilities from TSX (29 occurrences across 28 files).
- Removed `mix-blend-mode` from shader/noise overlays.
- Grain is now a pre-baked 48×48 tiled PNG data URI (no runtime turbulence).

**Ambient background**
- `AmbientBackdrop` is now **CSS-only**: layered radial-gradient aurora on a single
  composited layer (transform-only `animate-aurora-slow`), static dot grid, static grain,
  soft top light. No canvas, no blurred orbs.

**Shader engine** (`BotanicalShaderCanvas`)
- Backing store rendered at `renderScale` 0.5–0.7 instead of full DPR.
- 3-octave fBm (was 5), fewer fBm evaluations, 7 particles.
- 30 fps cap (`fps` prop), `IntersectionObserver` pause, hidden-tab pause.
- Resize only via `ResizeObserver` — the per-frame `clientWidth` read was removed.
- Pointer position uses a cached bounding box (refreshed only on resize/scroll).
- Single static frame when `prefers-reduced-motion: reduce`.

**Weather shader** (`WeatherAtmosphereShader`)
- Same treatment: 3-octave fBm, ~half-resolution backing store, 24 fps cap,
  `IntersectionObserver` pause, `ResizeObserver`-only resizing, static frame for
  reduced motion.

**Data layer**
- `services/api.ts`: added `api.getCached()` — a short-TTL (60 s default) shared promise
  cache for catalogue GETs (`/crops`, `/crops/:id`, `/products`, `/pests-diseases`,
  `/weather`). Concurrent mounts share one request; failures are never cached; any
  POST/PUT/DELETE clears the cache (`api.invalidateCache()`).
- Catalogue pages switched to `getCached` (11 pages). Weather cached for 5 minutes.

**Bundle**
- `App.tsx`: all routes are `React.lazy` + `Suspense` with a branded fallback.

### Results (same machine — Intel HD Graphics 4000, dev mode)

| Metric | Before | After |
| --- | --- | --- |
| Landing FPS | 6 | ~24–30 |
| `backdrop-filter` elements | 64 | 0 |
| WebGL canvases on landing | 4 | 3 |
| Main JS bundle | 852 kB (239 kB gzip) | 314 kB (99 kB gzip) |
| Route chunks | single bundle | 15 lazy chunks |
| Per-frame layout reads in shaders | 1 per canvas | 0 |

> Note: the remaining ~30 fps ceiling is the integrated GPU compositing a 1920×935
> window. Toggling CSS animations, the grain overlay and the canvases changed nothing,
> which confirms the shaders are no longer the bottleneck.

---

## 4. Typography

The previous Fraunces + Inter + Plus Jakarta Sans stack was replaced to remove the
"template generated" feel:

- **Headings:** `Newsreader` (serif, optical sizing on).
- **Body/UI:** `Karla`.
- Localised scripts still fall back to `Mukta` and `Noto Sans Tamil`.

Changed in:
- `frontend/index.html` (Google Fonts link)
- `frontend/tailwind.config.js` (`fontFamily`, tighter tracking)
- `frontend/src/index.css` (`.font-display` letter-spacing)

Verified: body computes to **Karla**, page headings to **Newsreader** — including
"Explore Crop Library" and every crop card title.

---

## 5. Crop images

Some cards rendered blank because their Unsplash photo IDs return **404**.

| Crop | Before | Now |
| --- | --- | --- |
| Cotton | Unsplash image (looked like a coding screenshot) | `/crops/cotton.jpg` — mature cotton boll, Raichur (CC BY-SA 4.0) |
| Sugarcane | Unsplash `1596706979685…` → 404 | `/crops/sugarcane.jpg` — sugarcane field, Kachirapalayam (CC BY-SA 4.0) |
| Groundnut | Unsplash `1567892787550…` → 404 | `/crops/groundnut.jpg` — groundnut field, Chittoor (CC BY-SA 3.0) |

- Files live in `frontend/public/crops/`, resized to 1280 px wide.
- Database updated directly **and** `backend/seed.py` updated, so a re-seed keeps them.
- `frontend/public/crops/ATTRIBUTION.md` lists photographer, source and licence.
- `CropDetailPage.tsx` has a `CROP_IMAGE_CREDITS` map, so each local photo shows a small
  credit caption (required by CC BY-SA).
- All 10 crop cards now load a real image; the other 7 Unsplash URLs were checked and
  return 200.
- Card images use `loading="lazy"` + `decoding="async"`.

---

## 6. Mobile fixes (390 px)

- The navbar overflowed by ~49 px (logout button was cut off). Fixed with a compact
  phone layout: 40 px logo, `1rem` brand text, `min-w-0` guards, tighter gaps.
- Language switcher moved into the mobile drawer (`EN / தமிழ் / हिन्दी` pills); the
  navbar `<select>` is now `hidden sm:flex`. Switching languages from the drawer was
  tested (Tamil labels apply, `localStorage` language key updates).
- Result: **0 px horizontal overflow**, full brand name visible.

---

## 7. Verification performed

- All routes checked at 1910 px and 390 px: no horizontal overflow, no console errors.
- Landing, Crop Library, Crop Detail (Cotton / Sugarcane / Groundnut), Dashboard and
  Auth pages render correctly; charts and shaders draw.
- Protected dashboard works with the real backend login
  (`student@firstfarmer.org` / `Student@123`).
- `npm.cmd run build` passes (tsc + Vite) — 2546 modules, no errors.

### How the app is run here

```powershell
# backend (fastapi)
cd First-Farmer\backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000

# frontend (vite dev server)
cd First-Farmer\frontend
npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Backend CORS allows only `http://127.0.0.1:5173`.

> PowerShell blocks `npm.ps1` — always use `npm.cmd`.

---

## 8. Key files touched

**Config / shell**
- `frontend/index.html`, `frontend/tailwind.config.js`, `frontend/src/index.css`
- `frontend/src/App.tsx`, `frontend/src/services/api.ts`

**Components**
- `src/components/ui/AmbientBackdrop.tsx` (rewritten, CSS-only)
- `src/components/ui/PageBanner.tsx`
- `src/components/layout/{AppLayout,Navbar,Sidebar,Footer}.tsx`
- `src/components/shaders/{BotanicalShaderCanvas,WeatherAtmosphereShader}.tsx`

**Pages**
- `src/pages/{LandingPage,DashboardPage,AuthPages,CropDetailPage,CropLibraryPage, …}.tsx`
- all catalogue pages switched to `api.getCached`

**Assets / backend**
- `frontend/public/crops/{cotton,sugarcane,groundnut}.jpg`
- `frontend/public/crops/ATTRIBUTION.md`
- `backend/seed.py` (image paths), `backend/first_farmer.db` (data update)

---

## 9. Known gaps / possible next steps

- Dashboard chunk is still large (371 kB, 107 kB gzip) because of Recharts — could be
  split further or swapped for a lighter chart on low-end devices.
- Idle FPS on very weak integrated GPUs sits near 30; further savings would require
  dropping one of the landing page's shader canvases or rendering it once as a static
  image.
- Crop card images from Unsplash are still remote; moving them local would remove a
  network dependency (and possible future 404s) — same pattern as the three local
  photos.
- A few sidebar/label strings have no Tamil/Hindi translation keys yet (they fall back
  to English).
- `src/App.css` is an unused Vite leftover; only `index.css` is imported.
