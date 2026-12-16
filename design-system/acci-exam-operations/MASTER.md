# ACCI Exam Operations — UI System

**Audience:** Examination-centre staff working with registrations, payments, sessions, candidate results and certificates.
**Interface type:** Internal, role-based operations workspace; not a marketing landing page.
**Design direction:** Calm, precise, trustworthy, bilingual and task-first. The reference search suggested a Swiss-style enterprise dashboard; the rules below adapt that direction to the existing ACCI brand and staff workflow.

## Interaction model

- Organize navigation by staff responsibility and show only the authenticated role's allowed work areas.
- Keep the current task, status, responsible role and next valid action visible together.
- Use one clear primary action per section. Place irreversible actions behind a review/confirmation step.
- Preserve user input when validation fails. Use inline field feedback and a linked summary when several errors occur.
- Keep transaction history, decision rationale and audit context findable without crowding routine work.
- Use responsive tables with visible column labels; on narrow screens allow intentional horizontal scrolling and keep identifiers/actions understandable.
- Present empty, loading, error, stale-data and success states explicitly; color must not be the only status cue.

## Visual system

Use the existing tokens in `prototype/src/css/00-foundation.css` as the source of truth. The local palette is a deliberate brand adaptation of trust navy, accessible blue, restrained green, warm coral and cool neutral surfaces. Do not replace it with generated hex values unless contrast and brand review justify the change.

- Page canvas: cool light neutral; cards: white; navigation: deep navy.
- Primary action: ACCI blue. Green denotes a completed/successful state. Amber denotes waiting or review. Coral/red denotes destructive or failed state.
- Use semantic CSS variables for text, surface, border, action, focus and status colors. Avoid new per-screen hex values.
- Typography uses the operating system stack for speed, privacy and predictable rendering; no remote font request is required.
- Follow the existing 4/8-pixel spacing rhythm, modest corner radius, thin borders and subtle shadows. Avoid decorative 3D elements in dense staff workflows.
- Reserve motion for orientation and state feedback. Respect `prefers-reduced-motion`; avoid layout-shifting hover effects.

## Accessibility baseline

Target **WCAG 2.2 AA**, subject to keyboard, screen-reader, zoom, contrast and assistive-technology verification. Existing code includes visible focus styling, a skip link, live status announcements, responsive breakpoints and reduced-motion rules; these are implemented patterns, not proof of conformance.

- Body text contrast target: at least 4.5:1; large text and essential non-text controls must satisfy the applicable WCAG criterion.
- All tasks must work by keyboard. Focus remains visible and is not hidden by sticky UI or dialogs.
- Controls have labels and meaningful names. Dialogs announce a title, manage focus and return focus to the opener.
- Provide an accessible alternative to any drag, chart-only or color-only interaction.
- Support browser zoom and text enlargement without clipped actions or lost content.
- Verify common viewport widths at 390, 768, 1024 and 1440 CSS pixels; include keyboard and reduced-motion checks.

## Quality gates for new UI

- Reuse shell, form, table, dialog and status components before creating new patterns.
- Keep user-supplied text escaped at HTML boundaries and prefer `textContent` for plain text.
- Do not put business data, credentials or session tokens in browser storage or telemetry.
- Pair every status change with a server response; optimistic UI must roll back on rejection or stale revision.
- Verify Vietnamese and English labels, long names, empty states and narrow screens.
- Do not claim WCAG conformance until an audit records the page, criterion, method, result and date.
