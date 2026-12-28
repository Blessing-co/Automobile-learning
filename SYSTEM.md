# SYSTEM — AutoLab Automobile Engineering Academy

Read this repository's root `AGENTS.md`, `ARCHITECTURE.md`, `UI_UX.md`, `SECURITY.md` and this `SYSTEM.md` before editing. Apply the following project-specific constraints.

- Purpose: mobile-first automobile engineering learning app using Kia Sportage as a reference vehicle.
- Stack: React 19, Vite, Tailwind CSS 4, localStorage progress, PWA assets/service worker, Sketchfab 3D embeds.
- Architecture: `src/App.jsx` coordinates views; `src/data.js` owns learning content; `src/models.js` maps 3D assets; viewer/simulation components own visualization.
- Engineering accuracy: vehicle fitment and procedures vary by VIN, engine code, drivetrain and market. Never invent torque specs, service intervals or repair steps. Label illustrative content and require vehicle verification for workshop procedures.
- Keep progress local unless account sync is explicitly approved. Provide text/2D alternatives for heavy 3D content and explain network requirements.
- Preserve mobile performance and accessibility. Lazy-load models and avoid loading every 3D asset at startup.
- Do not add a remote database/account system without approval.
- Tests: production build, navigation, progress persistence, narrow-screen layout, external model failures and factual review.
