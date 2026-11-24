# Implementation Specification: Doctor Portraits & Information Posters

## 1. Goal
Let each doctor optionally carry a cut-out portrait (shown in place of the initials badge on the directory card and profile header) and a 1080×1350 information poster (shown in a new download/share card on the profile page and used as that page's og:image), falling back to today's behaviour when either is missing.

---

## 2. What Was Read
- `AGENTS.md` (workflow, design guardrails, server-by-default rule, 48px tap targets).
- `node_modules/next/dist/docs/01-app/03-api-reference/02-components/image.md`:
  - Next 16 **deprecated `priority`** in favour of `preload`.
  - Next 16 **`images.qualities` defaults to `[75]`**; `quality={80}` is silently coerced to 75 unless `80` is in the allowlist.
- `data/doctors.ts` (`Doctor` interface already has an unused `photoUrl?: string`; no record sets it).
- `components/doctor-card.tsx` (used by `/doctors` directory, home preview grid, and "Other specialists" on profile pages; already has a `photoUrl` circle branch, 56×56 `rounded-full`).
- `app/doctors/[slug]/page.tsx` (header avatar 96px / 128px `rounded-2xl`, sections order, card styling).
- `components/doctor-appointment-card.tsx` (red pill button + WhatsApp icon patterns).
- `lib/seo.ts` (`buildMetadata` already accepts an `image` override; `doctorMetadata` doesn't pass one).
- `lib/schema.ts` (`physicianSchema` — not changed, see §3).
- `next.config.ts`.

---

## 3. Assumptions & Decisions
- **Field names**: replace the unused `photoUrl` with `portraitUrl?: string` and add `posterUrl?: string`. Both optional; no other record changes.
- **File layout** (served from `public/`):
  ```
  public/doctors/<slug>/portrait.png   transparent cut-out
  public/doctors/<slug>/poster.jpg     1080 × 1350
  ```
  Data stores the full public path, e.g. `portraitUrl: "/doctors/dr-ayan-purkayastha-medicine-diabetes-silchar/portrait.png"`.
- **Face focus**: cut-out portraits usually have the face in the upper third, so the avatar uses `object-cover object-top` on a `bg-paper` backing (the transparent PNG sits on the warm surface rather than showing through to the card).
- **Directory avatar shape**: the current initials badge is actually a 56px `rounded-xl` square; the existing photo branch is a 56px circle. Per the request, portraits render as a 56px circle; the initials badge is left exactly as is. Same footprint, so card layout doesn't shift.
- **Profile header**: photo fills the existing 96px / 128px `rounded-2xl` box (same border, same size).
- **`priority` → `preload`**: Next 16 deprecates `priority`; the header portrait uses `preload` (the current equivalent). Not used anywhere else.
- **Quality 80**: add `qualities: [75, 80]` to `next.config.ts` `images` so `quality={80}` actually applies. Existing images (default 75) are unaffected.
- **Download / Share need no JS**: "Download poster" is a same-origin `<a href={posterUrl} download="…">`; "Share on WhatsApp" is `https://wa.me/?text=<encoded message + page URL>` (no number, so the user picks a chat). The poster section stays a **Server Component**.
- **og:image**: posters are 4:5 portrait. Facebook/WhatsApp render them fine; X's `summary_large_image` will centre-crop to ~2:1. Accepted, per the request.
- **Not changed** (out of the "don't touch anything else" boundary, can follow later): adding `image` to the `Physician` JSON-LD, image entries in the sitemap, the home preview grid layout (it reuses `DoctorCard`, so it will show portraits automatically — same component, no extra change).

---

## 4. Files That Will Change
- `data/doctors.ts` [MODIFY]: interface `photoUrl` → `portraitUrl`, add `posterUrl`; set both on the five doctors below.
- `components/doctor-card.tsx` [MODIFY]: portrait branch reads `portraitUrl`, alt text, `quality={80}`, `object-top`.
- `app/doctors/[slug]/page.tsx` [MODIFY]: header portrait branch; insert poster section between "How consultations work" and `<FaqSection>`.
- `components/doctor-poster-card.tsx` [NEW]: server component for the poster section.
- `lib/seo.ts` [MODIFY]: `doctorMetadata` passes the poster as `image` (1080×1350) when present.
- `next.config.ts` [MODIFY]: `images.qualities: [75, 80]`.
- `public/doctors/<slug>/` [NEW folders, user supplies files] for the five doctors.

Doctors wired up in this pass:
| Slug | Name |
|---|---|
| `dr-surajit-kr-sen-neuro-psychiatrist-silchar` | Dr. Surajit Kr. Sen |
| `dr-sauradeep-sarkar-general-laparoscopic-surgeon-silchar` | Dr. Sauradeep Sarkar |
| `dr-ayan-purkayastha-medicine-diabetes-silchar` | Dr. Ayan Purkayastha |
| `dr-bagdatta-paul-ent-surgeon-silchar` | Dr. Bagdatta Paul |
| `dr-siddhartha-k-dutta-medicine-gastroenterology-silchar` | Dr. Siddhartha K. Dutta |

---

## 5. Implementation Requirements

### 5.1 Data (`data/doctors.ts`)
```ts
/** Transparent cut-out PNG at /doctors/<slug>/portrait.png */
portraitUrl?: string;
/** 1080×1350 JPG at /doctors/<slug>/poster.jpg */
posterUrl?: string;
```
Add a shared helper so alt text is built in one place:
```ts
export function getDoctorPortraitAlt(d: Doctor) // "Dr. X, <specialty> at Maruti Diagnostic Centre, Silchar"
export function getDoctorPosterAlt(d: Doctor)   // "Information poster for Dr. X, <specialty>, at Maruti Diagnostic Centre, Silchar"
```

### 5.2 Directory card (`components/doctor-card.tsx`)
- `doctor.portraitUrl ?` → existing 56px circle wrapper (`w-14 h-14 rounded-full overflow-hidden border border-line bg-paper`), `<Image width={56} height={56} quality={80} className="object-cover object-top w-full h-full" alt={getDoctorPortraitAlt(doctor)} />`.
- Else → initials badge unchanged, byte for byte.

### 5.3 Profile header (`app/doctors/[slug]/page.tsx`)
- Same wrapper div as today. Inside, `doctor.portraitUrl ?` → `<Image width={128} height={128} quality={80} preload className="object-cover object-top w-full h-full" alt=… />`, else initials (unchanged).

### 5.4 Poster card (`components/doctor-poster-card.tsx`)
Rendered only when `doctor.posterUrl` exists, between "How consultations work" and the FAQ.
- `<section>` with the same shell as sibling cards: `bg-surface border border-line rounded-2xl p-6 sm:p-8`.
- Header row identical to siblings: lucide icon (`ImageIcon`, `text-red`) + `h2` "Information poster" in `font-display font-medium text-xl sm:text-2xl`, bottom hairline.
- Body: `flex flex-col sm:flex-row gap-6 sm:items-end`.
  - Poster: `<Image src width={1080} height={1350} quality={80} sizes="(max-width: 640px) 100vw, 400px" className="w-full max-w-[400px] h-auto rounded-xl border border-line" alt={getDoctorPosterAlt(doctor)} />` (lazy, no preload).
  - Actions column: one short line of helper copy (`text-sm text-ink-soft`, e.g. "Save it or share it with someone who needs to see Dr. X."), then:
    - **Download poster**: `<a href={posterUrl} download="<slug>-poster.jpg">`, primary red pill (`bg-red hover:bg-red-deep text-white rounded-full min-h-12 px-5`), lucide `Download` icon.
    - **Share on WhatsApp**: `<a href="https://wa.me/?text=…" target="_blank" rel="noopener noreferrer">`, outline pill (`bg-surface border border-line hover:border-ink/30 text-ink rounded-full min-h-12 px-5`), existing `/social-icons/whatsapp.png` icon (same as appointment card).
    - Message: `${doctor.name}, ${doctor.specialty}, sees patients at Maruti Diagnostic Centre, Ghungoor (opp. SMCH), Silchar. Timings and booking: ${absoluteUrl(`/doctors/${slug}`)}`.
- Mobile (<640px): stacked — poster full card width (capped 400px), buttons below, full width.
- ≥640px: poster left at ≤400px, buttons in a column beside it, aligned to the poster's bottom edge.

### 5.5 SEO (`lib/seo.ts`)
```ts
image: doctor.posterUrl
  ? { url: doctor.posterUrl, width: 1080, height: 1350, alt: getDoctorPosterAlt(doctor) }
  : undefined // buildMetadata falls back to SEO.ogImage
```
Both og:image and twitter:image already come from this one `images` array.

### 5.6 `next.config.ts`
Add `qualities: [75, 80]` inside `images`. Nothing else.

---

## 6. UI & Styling Specifications
- Tokens only: `surface`, `line`, `paper`, `ink`, `ink-soft`, `red`, `red-deep`. No new colours.
- Radii: section 16px (`rounded-2xl`, matches siblings), poster image 12px (`rounded-xl`), buttons pill.
- No shadows on the poster card, no hover-lift, no animation, sentence case, no `→` on buttons.
- Tap targets ≥ 48px (`min-h-12`).

## 7. Security & Data Integrity
- All image paths are static strings from `data/doctors.ts`; nothing user-supplied.
- WhatsApp text built with `encodeURIComponent`; external link uses `rel="noopener noreferrer"`.
- No env vars or client components introduced.

## 8. SEO & Structured Data
- Doctors with a poster: `og:image` / `twitter:image` = absolute poster URL, `og:image:width=1080`, `og:image:height=1350`, alt = poster alt.
- Doctors without: unchanged `maruti-og-image.png` (1731×909).
- Real alt text on every new image; the initials fallback stays `aria-hidden`.
- JSON-LD untouched.

## 9. Acceptance Criteria
- [ ] Five doctors show portrait circles on `/doctors`; the other eleven show unchanged initials badges; card heights unchanged.
- [ ] Five profile headers show the portrait in the 96/128px rounded box; others show initials.
- [ ] Poster card appears only for the five, between "How consultations work" and the FAQ.
- [ ] "Download poster" saves `<slug>-poster.jpg`; "Share on WhatsApp" opens wa.me with the message and page URL.
- [ ] At 375px the poster card stacks with buttons below; no horizontal scroll.
- [ ] View-source on a poster doctor shows `og:image` = poster URL, width 1080, height 1350; a non-poster doctor still shows `maruti-og-image.png`.
- [ ] No `priority` prop used; quality 80 served without dev warning.
- [ ] `npm run lint` and `npm run build` pass.

## 10. Checks to Run
```bash
npm run lint
npm run build
```
Then `npm run dev` and check:
- `/doctors` at 375px and 1280px.
- `/doctors/dr-ayan-purkayastha-medicine-diabetes-silchar` (has images) and `/doctors/dr-rajsekhar-chakraborty-physician-silchar` (no images).
- Inspect `<head>` for `og:image` on both.

---

## 11. Changes made during implementation (2026-11-24)
- Supplied assets were **posters only**: five 1092×1440 WebP files (≈3:4, no alpha), not 1080×1350 JPGs, and no cut-out portraits.
- Posters converted to JPG (sharp, q88, 4:4:4) at native size into `public/doctors/<slug>/poster.jpg`.
- Poster dimensions live in one constant, `DOCTOR_POSTER_SIZE = { width: 1092, height: 1440 }`, used by next/image and og:image (instead of the hard-coded 1080×1350).
- `portraitUrl` support is built but set on no doctor yet, so all cards and headers still show initials until cut-outs are supplied.
- Follow-up (same day): portraits are square face crops (384×384 JPG) taken from each poster, saved as `public/doctors/<slug>/portrait.jpg`. Replace with transparent cut-outs later if supplied.
- Follow-up: `suppressHydrationWarning` on `<body>` in `app/layout.tsx` to silence browser-extension attribute injection (Testim's `data-testim-main-word-scripts-loaded`).
- Follow-up: poster card moved from the main column to the sidebar, under "Chamber details", styled like `DoctorAppointmentCard` (full-width poster capped at 360px and centred below `lg`, red download button, green WhatsApp button). Removed the no-op `sticky top-24` from `DoctorAppointmentCard`; with a second card in the column it would have slid over the poster.
- Follow-up: directory cards (`/doctors` only, via `showPoster` prop) get a "Poster" text button next to "Profile and timings" for doctors with a poster. It opens `DoctorPosterLightbox`, a native `<dialog>` (Escape, backdrop click and close button all close it; body scroll locked while open). The poster `<Image>` mounts only while open, so nothing downloads on page load. Panel width `min(85vw, 520px, fit-to-viewport-height)`. Download/WhatsApp buttons extracted to `DoctorPosterActions`, shared with the profile sidebar card.
