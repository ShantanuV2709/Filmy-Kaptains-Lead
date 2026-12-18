# Filmy Kaptains — Filmmaker Career Assessment

Mobile-first, config-driven career assessment funnel for **Filmy Kaptains** (run by filmmaker Gautam Sharma), built with Vite, React, TypeScript, Tailwind CSS, Framer Motion, and serverless API endpoints.

## Quick Start

```bash
npm install
npm run dev      # Starts Vite dev server + local /api/application & /api/booking middleware
npm test         # Runs Vitest unit & API integration tests
npm run build    # Type-checks and builds production bundle
```

## Environment Variables

Copy `.env.example` to `.env.local` (or configure in Vercel/Netlify):

- `CRM_WEBHOOK_URL` — Neuragg / Make webhook URL for lead & assessment sync (stubbed locally when unset).
- `CRM_WEBHOOK_SECRET` — Shared secret sent in `x-fk-webhook-secret` header.
- `ALERT_WEBHOOK_URL` — Staff alert webhook invoked if CRM sync fails after retries.
- `META_PIXEL_ID` & `META_CAPI_TOKEN` — Server-side Meta Conversions API credentials.
- `VITE_ANALYTICS_DEBUG=true` (or append `?debug_analytics=1` to URL) — Logs Pixel/CAPI events locally.
- `BOOKING_PROVIDER` — Defaults to `calendly_stub`.

## How to Edit Configs

- **Questions, Reveal Cards & Copy:** `src/config/assessment.ts` (`ASSESSMENT_STEPS`, `APP_LINKS`, `VIDEO_CHAPTERS`).
- **Programmes, Proposed Fees & Batches:** `src/config/programmes.ts` (`PROGRAMMES`, `FEE_VERSION`).
- **Scoring Weights & Routing Thresholds (Server-only):** `src/config/scoring.ts` (`SCORING_WEIGHTS`, `ROUTING_THRESHOLDS`, `SCORE_VERSION`).
- **WhatsApp Automation Templates:** `src/config/messages.ts` (`WHATSAPP_TEMPLATES`).

## Switching A/B Variants

Defaults live in `DEFAULT_VARIANT_CONFIG` (`src/config/assessment.ts`). You can also override via URL query parameters for testing:

- `?length=short` — Short variant (6–8 questions, preserves finance & fit checks).
- `?length=detailed` — Detailed variant (10–12 questions, default).
- `?video=60_90` — 60–90 sec founder video variant (vs `90_120` default).
- `?motivation=optional` — Makes Q10 motivation optional.
- `?grant=1` — Enables the Optional Emerging Filmmaker Grant manual-review stub (`S20`).
- `?debug_analytics=1` — Prints analytics events to the browser console.
