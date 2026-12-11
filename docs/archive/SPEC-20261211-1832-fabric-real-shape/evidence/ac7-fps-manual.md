# AC-7 — 3D frame rate on a mid-range Android phone (manual evidence)

- **Measured by:** @aliothbl, 2026-12-11 20:17
- **Device:** Motorola Moto G54, Chrome for Android
- **Build:** branch feat/fabric-real-shape at 61d9935 (production build, `astro preview` on the LAN)
- **Page:** /en/spacetime-fabric/ (3D renderer)
- **Interaction:** orbit drag, Probe and Compress sliders, preset switches, Sun collapse to a black hole
- **Method:** Chrome DevTools remote debugging → Rendering → Frame rendering stats
- **Result:** ~58 fps average, 52 fps minimum; `data-resolution` stayed at 128 (adaptive resolution never stepped down)
- **User's words:** "Moto G54, ~58 fps, mínimo 52, resolution 128"
- **Verdict:** PASS — never below the ≥ 50 fps floor of the criterion, at full mesh resolution.
