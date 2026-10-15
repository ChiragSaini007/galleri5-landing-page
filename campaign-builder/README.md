# Galleri5 campaign builder

Guided creator-marketing campaign builder (prototype, mock data, no backend).
Styled with the Galleri5 dashboard tokens (`../dashboard/assets/dash.css`).

- `npm run dev` · `npm test` · `npm run build`
- Flow: choose a type → Basics → Offer → Content & terms → Creators → Tracking → Review.
  `lib/flows.ts` holds the per-type step lists and the stage grouping.
- Jargon definitions live in `GLOSSARY` in `lib/copy.ts` and show as "i" popovers.
