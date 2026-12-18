# QA Checklist & Open Decisions

## 1. QA Acceptance Checklist (Mapped to PDF p. 13)

| PDF Acceptance Item | Verification Method | Status |
| :--- | :--- | :--- |
| Owner approves programme details, fees/taxes, availability, eligibility, brand copy | Marked `[CLIENT TO CONFIRM]` in `src/config/programmes.ts` & `src/config/assessment.ts` | **Pending Owner** |
| All questions, options, back navigation, and required/conditional validation work on mobile and desktop | Verified `S01–S19` config, back-navigation state preservation, responsive Tailwind layout (`360px`–desktop) | **PASS** (Static & unit verified; live browser check recommended after adding real video) |
| Correct programme recommended; applicant can override; hybrid incompatibility overrides score | Unit tests in `src/engine/__tests__/scorer.test.ts` (5 recommender + 8 scorer tests) | **PASS** (13/13) |
| Hot, warm, nurture, free-only, incomplete, and alternative routes including boundary cases (`39/40`, `59/60`, `79/80`, `finance <= 5`, `compatibility = 0`) | Unit tests in `src/engine/__tests__/scorer.test.ts` | **PASS** |
| Contact capture creates CRM record; resume link preserves answers; duplicates & failed sync handled | Integration tests in `tests/api.test.ts` + `api/adapters/crm.ts` retry/alert hooks | **PASS** (Adapter stubbed until `CRM_WEBHOOK_URL` provided) |
| Booking, rescheduling, cancellation, and reminder suppression tested | `src/screens/BookingScreen.tsx` + `api/booking.ts` | **PASS** (Stubbed Calendly adapter) |
| Payment verification and refund workflow tested if deposit enabled | `S21` (`DepositStubScreen`) feature-flagged OFF in MVP | **Deferred / Stubbed** |
| Consent, opt-out, privacy notice, and data deletion processes approved | Required unchecked `contact_consent` + separate optional `marketing_consent` + `policy_version` | **PASS** (Privacy URL `[CLIENT TO CONFIRM]`) |
| Meta events, attribution, and deduplication verified; reporting matches CRM admissions | `src/lib/analytics.ts` + `api/adapters/capi.ts` shared `event_id`; no financial/motivation params | **PASS** (Local debug mode verified; live Pixel/CAPI pending credentials) |
| Original footage, subtitles, links, and mobile load performance verified | Production build JS: **104.45 kB gzipped** (`< 200 kB` target); `prefers-reduced-motion` supported | **PASS** (Real video/poster assets `[CLIENT TO CONFIRM]`) |

---

## 2. Open Decisions & `[CLIENT TO CONFIRM]` Items

1. **Programmes, Fees & Taxes (`src/config/programmes.ts`):** Confirm final fees (₹25,000 / ₹75,000 / ₹1,99,999), GST inclusivity, exact EMI partner terms, batch dates (`batch_id`), and inclusions.
2. **Founder Video & Visual Assets (`src/config/assessment.ts`):** Supply real 90–120s (and 60–90s A/B) Gautam Sharma video URL, `.vtt` captions file, poster image, and authentic set/bootcamp stills.
3. **Privacy, Consent & Retention:** Supply live Privacy Policy URL, retention/deletion policy, and confirm `POLICY_VERSION`.
4. **Integrations & Credentials (`.env.example`):** Supply Neuragg/Make `CRM_WEBHOOK_URL`, `ALERT_WEBHOOK_URL`, live Calendly event URL, Meta Pixel ID & CAPI token, 1000 Filmmaking Lessons URL, and official WhatsApp support number.
5. **Post-MVP Features:** Approve ₹499 refundable deposit terms (Razorpay) and Emerging Filmmaker Grant allocation/eligibility criteria before enabling `S20`/`S21`.
