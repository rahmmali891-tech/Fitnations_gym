# Project memory

## Product intent & audience

- FitNation: comprehensive gym management system (member tracking, accounting, HRM, marketing, QR code check-ins, AI chatbot).
- Built as a Vite + React app; HTML/CSS/JS heritage noted in project title.
- Some UI copy and user interaction is in Somali; audience likely includes Somali-speaking gym staff/members.

## Brand personality & voice

- Energetic, modern fitness brand; imagery emphasizes real gym environments and active people.

## Visual design & UX direction

- Pexels stock photography used for key visuals: login hero (modern gym interior), dashboard banner (person working out), membership plan cards (distinct images per plan: equipment, treadmill, yoga, kettlebell), trainer profiles (real trainer photos).
- Plans and trainers use unique imagery per item — avoid repeating the same photo across cards.
- Login screen uses a full hero image treatment.
- Stack conventions: JSX + Tailwind CSS, lucide-react icons, `@/` path alias (per `.bolt/prompt`).

## Decisions, constraints & rationale

- Images sourced from Pexels (high-quality, free license) rather than local assets.
- Build & typecheck verified passing after image additions.

## Open questions & assumptions

- Assumed dark/energetic fitness aesthetic; no explicit brand palette confirmed yet.
- Whether imagery should be localized (Somali gyms) vs. generic stock is unresolved.
- Auth flow exists (login screen); credentials must be kept in secure storage, never in memory or code.