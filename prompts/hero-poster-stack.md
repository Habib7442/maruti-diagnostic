# Hero Doctor Poster Stack

## Goal
Replace the hero's stock clinic photo with an auto-rotating, clickable stack of doctor posters, keeping every other hero element unchanged.

## What was read
`AGENTS.md`, `DESIGN.md` §8 (motion), `components/hero.tsx`, `data/doctors.ts`, `prompts/doctor-images.md`, Next 16 `image.md` (`preload` replaces `priority`).

## Decisions
- **Design-rule exception:** DESIGN.md §8 limits automatic motion to a single hero reveal. This carousel was explicitly requested by the owner, so it is a deliberate exception, kept to one slow (4s), non-bouncy loop that respects reduced motion.
- **Scope:** only the photo block inside the hero card is replaced. The card frame, the "Services and chambers" chips and the location card are untouched.
- **Pool:** doctors with a `posterUrl`, in display order, capped at 6 (currently 5).
- **Shuffle vs SSR:** the first three cards are fixed (display order) so server HTML and the preloaded front poster match the client. Every later step is random, never repeating a poster still in the visible stack.
- **Loading:** 3 posters load with the page (front one preloaded). The 4th mounts 800ms after `load`, then one more per rotation.
- **Sizes:** front card 300px (≥1280px), 260px (768–1279px), 220px (<768px). Posters are 1092×1440 (3:4), not 4:5.
- **Mobile:** kept, not hidden. Below `lg` the text column comes first, so the stack sits under "Book a test" and cannot push it down.
- **Pause:** hover, keyboard focus inside the stack, stack out of viewport, browser tab hidden.
- **Accessibility:** every card is a `<Link>`. Only the front one is focusable and labelled ("View profile of …"); the others are `aria-hidden` and `tabIndex=-1`. One persistent `aria-live="polite"` strip holds the front doctor's name and specialty.
- **Reduced motion:** CSS hides all but the front card, removes transforms, and turns changes into a 400ms crossfade.

## Files
- `components/doctor-poster-stack.tsx` [NEW]: client component.
- `components/hero.tsx` [MODIFY]: photo block replaced with the stack; unused `Image` import removed.
- `app/globals.css` [MODIFY]: `.poster-stack-card` slot styles and the reduced-motion override.

## Verified (headless Chrome, production build)
- Rotates every 4s; pauses on hover and offscreen; resumes after.
- Clicking the front card opens that doctor's profile.
- 4th poster differs across reloads.
- Reduced motion: front card only, no transforms, still crossfades.
- No console errors.
- Hero height at 1366px: 817 → 963px. "Book a test" stays above the fold at 1366×768 and 1024×768, and its mobile position is unchanged (y=459 at 375×812).

## Follow-up (owner feedback)
- Removed the card box and clay background around the stack; the stack sits directly on the page.
- Services chips and the location card moved out of the right column into a full-width strip under the hero grid: chips in one horizontal swipeable row (left), location card (right, 380px) on desktop; stacked on mobile. The "Services and chambers" heading and "View all" link were dropped. Chips use `bg-surface` so they show against the paper background.
- Hero height at 1366px is now 847px (original 817px; 963px with the boxed stack).
