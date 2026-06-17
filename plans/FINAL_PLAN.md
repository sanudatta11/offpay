# OffPay Rebuild — Final Plan

> Version: 1.0  
> Created: 2026-06-16  
> Status: Approved — implementation in progress

---

## 1. Executive Summary

Rebuild **OffPay** from scratch as a modern, trustworthy offline-UPI Android app with a companion web dashboard. The existing codebase is reference-only. The new product preserves the core mission — **UPI payments without internet via `*99#`** — while adding user accounts, encrypted sync, and a Material 3 interface familiar to Indian users.

---

## 2. Goals & Success Criteria

| Goal | Success Criteria |
|---|---|
| Launch on Google Play Store | App approved and live with Manual mode; Auto mode under appeal |
| Full offline payment UX | Pay, balance check, history work without data/Wi-Fi |
| Trustworthy UI | Looks and feels as familiar as PhonePe/GPay |
| Cross-device dashboard | Web dashboard syncs history/payees when user opts in |
| Open-source | MIT license, public GitHub repo |
| Secure | Biometric lock, SQLCipher, no PIN persistence, no telemetry without opt-in |

---

## 3. Architecture & Tech Stack

### Android App
| Layer | Choice |
|---|---|
| Language | Kotlin |
| UI | Jetpack Compose + Material 3 |
| DI | Hilt |
| Architecture | 4-layer packages: `domain`, `data`, `platform`, `presentation` |
| Local DB | SQLDelight + SQLCipher |
| Preferences | DataStore |
| Camera/QR | CameraX + ML Kit Barcode Scanning |
| Auth | AndroidX Biometric, device-bound tokens |
| Testing | JUnit 5 + Kotest property tests |

### Web Dashboard
| Layer | Choice |
|---|---|
| Framework | Next.js 14+ (App Router) |
| Styling | Tailwind CSS |
| UI Library | shadcn/ui or Radix primitives |
| Hosting | Vercel |
| Custom Domain | `offpay.in` or `offpay.co.in` |
| Auth | Same phone/email OTP flow as Android |

### Backend
| Layer | Choice |
|---|---|
| Runtime | Cloudflare Workers |
| Database | Cloudflare D1 (SQLite-compatible) |
| ORM | Drizzle ORM + D1 adapter |
| Auth | Custom phone/email OTP service |
| SMS | Firebase Auth + MSG91 (hot-swappable via Android config) |
| Email | Resend |
| Reports | Opt-in anonymized USSD quirk/crash reports |

---

## 4. Monorepo Structure

```
offpay/
├── apps/
│   ├── android/                 # Kotlin Android app
│   │   ├── app/src/main/java/com/offpay/app/
│   │   │   ├── domain/          # USSD engine, parsers, validators
│   │   │   ├── data/            # SQLDelight, repositories
│   │   │   ├── platform/        # Accessibility, dialer, overlay, camera
│   │   │   └── presentation/    # Compose UI, ViewModels
│   │   └── app/src/test/        # Kotest + JUnit tests
│   └── web/                     # Next.js dashboard
│       ├── app/
│       ├── components/
│       ├── lib/
│       └── tests/
├── backend/
│   └── worker/                  # Cloudflare Worker
│       ├── src/
│       ├── drizzle/
│       └── wrangler.toml
├── packages/
│   ├── shared-types/            # Zod/Kotlin type contracts
│   └── design-tokens/           # colors, spacing, typography
├── plans/                       # This plan and future RFCs
├── docs/
│   ├── architecture.md
│   ├── playstore-appeal.md
│   ├── privacy-policy.md
│   └── terms-of-use.md
├── .github/
│   └── workflows/
│       ├── android-ci.yml
│       ├── web-ci.yml
│       └── backend-ci.yml
├── README.md
└── CONTRIBUTING.md
```

---

## 5. Detailed Feature List

### Core (Feature Parity)
- [ ] Send money by UPI ID/VPA (`*99*1*3#`)
- [ ] Scan/import UPI QR code
- [ ] Check bank balance (`*99*3#`)
- [ ] Auto mode (Accessibility Service + overlay)
- [ ] Manual mode (prefilled dialer)
- [ ] Encrypted transaction history (200-row cap)
- [ ] Settings, FAQ, Privacy, Terms
- [ ] Carrier detection + Jio fail-fast

### Extras
- [ ] Saved payees / contacts
- [ ] Biometric app lock
- [ ] Multi-language: Hindi, Tamil, Telugu, Bengali, Marathi
- [ ] In-app onboarding walkthrough
- [ ] Per-bank quirk handling + user report flow
- [ ] Crash/debug log capture (opt-in)

### Web Dashboard
- [ ] Phone OTP login
- [ ] View synced history (if opt-in sync enabled)
- [ ] Manage payees
- [ ] Add/verify email via OTP
- [ ] Email transaction history as PDF
- [ ] Download Android APK link

---

## 6. Design System

- **Design language:** Material 3 with trustworthy, PhonePe/GPay-like familiarity.
- **Seed color:** OffPay lime `#C5F542` on dark surfaces.
- **Typography:** Roboto / Noto Sans (good Indic language support).
- **Components:** Material 3 cards, buttons, text fields, bottom nav.
- **Icons:** Material Symbols Outlined.
- **Motion:** Subtle, predictable transitions; avoid playful NeoPOP bounces for money actions.

---

## 7. Backend & API Design

### D1 Schema
```sql
users (id, phone, email, emailVerified, createdAt)
devices (id, userId, platform, pushToken, createdAt)
payees (id, userId, name, vpa, createdAt)
transactions (id, userId, amount, vpa, note, status, carrierText, refId, createdAt)
reports (id, deviceId, type, payload, anonymizedCarrierText, createdAt)
otp_sessions (id, phone/email, code, expiresAt, verified)
```

### API Endpoints
| Endpoint | Purpose |
|---|---|
| `POST /auth/phone/send-otp` | Send phone OTP |
| `POST /auth/phone/verify` | Verify phone OTP, return tokens |
| `POST /auth/email/send-otp` | Send email OTP |
| `POST /auth/email/verify` | Verify email, unlock PDF features |
| `POST /sync/payees` | Sync payees |
| `POST /sync/transactions` | Sync transactions |
| `POST /reports/ussd` | Submit anonymized USSD quirk report |
| `POST /reports/crash` | Submit opt-in crash log |
| `POST /export/email` | Email transaction PDF |

---

## 8. Auth & Security

### Android
- UPI PIN stored only in ViewModel RAM; wiped within 500 ms of session end.
- SQLCipher passphrase derived from BiometricPrompt + device binding.
- Accessibility service restricted to known USSD dialog packages.
- `FLAG_SECURE` on payment/balance screens.
- No analytics without explicit opt-in.

### Backend
- Phone OTP via Firebase Auth and MSG91 (hot-swappable via Android config variable).
- Email OTP via Resend.
- JWT with short expiry + refresh tokens.
- D1 queries parameterized via Drizzle.
- Reports anonymized: strip VPAs, phone numbers, PIN mentions.

---

## 9. Testing Strategy

| Layer | Tool |
|---|---|
| Domain unit/property tests | Kotest (`checkAll`) |
| ViewModel tests | JUnit 5 + Turbine + kotlinx-coroutines-test |
| Compose UI tests | Compose UI Test + JUnit 4 |
| Integration (DB, DataStore, QR) | AndroidJUnit + Hilt testing |
| Backend | Vitest / Miniflare |
| E2E web | Playwright |

Key property tests to port from reference:
- `ActionRunner` success/failure/step/terminal matching
- `InputValidator`
- `UpiParser`
- PIN masking/wiping
- Session ID monotonicity
- Frame filtering

---

## 10. CI/CD & DevOps

### GitHub Actions
- `android-ci.yml`: lint → unit tests → assemble debug → upload artifact
- `android-release.yml`: signed release APK/AAB → GitHub Releases
- `web-ci.yml`: type check → build → deploy to Vercel
- `backend-ci.yml`: type check → migrate D1 (dev) → deploy to Cloudflare

### Branching
- `main` → production
- `develop` → integration
- Feature branches → PRs

### Secrets
- `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`
- `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`
- `RESEND_API_KEY`, `SMS_PROVIDER_KEY`
- `VERCEL_TOKEN`

---

## 11. Launch & Distribution

### Pre-launch
- [ ] Final security review
- [ ] Accessibility testing
- [ ] Carrier testing on Airtel, Vi, BSNL, Jio
- [ ] Privacy policy + terms
- [ ] Play Store listing assets (screenshots, feature graphic, short/long desc)
- [ ] Play Store appeal package (video, architecture doc, policy justification)

### Launch Channels
1. **GitHub Releases** — full-featured APK with Auto + Manual
2. **Google Play Store** — Manual mode only initially; appeal for Auto
3. **Vercel website** — landing page + web dashboard

### Post-launch
- Monitor crash reports
- Iterate on carrier regex from user reports
- Localize to more languages
- iOS native app (later)

---

## 12. Skills to Install / Invoke

### Already Built-in (invoke when needed)
| Skill | When |
|---|---|
| `ui-ux-pro-max` | Design system, Material 3 adaptation |
| `frontend-design` | Next.js dashboard UI |
| `vercel-react-best-practices` | Next.js performance |
| `security-review` | Pre-launch security audit |
| `test-driven-development` | Domain logic implementation |
| `seo-audit` | Website launch |
| `remotion-render` / `remotion-best-practices` | Onboarding video |
| `content-strategy` | Launch content / help center |
| `security-auditor` | Compliance/security audit |

### External Skills to Install
| Skill | Install Command |
|---|---|
| Android development | `npx skills add travisjneuman/.claude@android-development -g -y` |
| Kotlin coroutines | `npx skills add thebushidocollective/han@android-kotlin-coroutines -g -y` |
| Android ninja | `npx skills add drjacky/claude-android-ninja@claude-android-ninja -g -y` |
| Finance expert | `npx skills add personamanagmentlayer/pcl@finance-expert -g -y` |
| Fintech animations | `npx skills add dylantarre/animation-principles@fintech-banking -g -y` |
| Cloudflare D1 | `npx skills add alinaqi/claude-bootstrap@cloudflare-d1 -g -y` |
| Drizzle D1 | `npx skills add ovachiever/droid-tings@drizzle-orm-d1 -g -y` |
| Launch marketing | `npx skills add refoundai/lenny-skills@launch-marketing -g -y` |
| Launch strategy | `npx skills add sickn33/antigravity-awesome-skills@launch-strategy -g -y` |
| Accessibility testing | `npx skills add pedronauck/skills@a11y-testing -g -y` |
| DevOps engineer | `npx skills add jeffallan/claude-skills@devops-engineer -g -y` |
| Vercel CI/CD | `npx skills add vercel/vercel-plugin@deployments-cicd -g -y` |

---

## 13. 12-Week Timeline

| Week | Focus | Deliverables |
|---|---|---|
| 1 | Monorepo, CI/CD, Android scaffolding | Repo, Hilt, SQLDelight, Kotest baseline |
| 2 | Backend auth + D1 schema | Worker, phone/email OTP, user model |
| 3 | Android auth + onboarding | Phone login, onboarding flow, Material 3 theme |
| 4 | Core USSD engine | ActionRunner, UssdEngine, Auto/Manual modes |
| 5 | Pay + Balance + History | Payment flow, balance, SQLDelight history |
| 6 | QR scan + saved payees | CameraX/ML Kit, contacts DB |
| 7 | Biometric lock + security | BiometricPrompt, FLAG_SECURE, PIN wipe |
| 8 | Web dashboard | Next.js auth, history view, payee management |
| 9 | Multi-language + onboarding video | Localization, Remotion video |
| 10 | Reports + quirks + crash logs | Opt-in reporting, user quirk flow |
| 11 | Play Store prep + appeal package | Assets, docs, policy appeal video |
| 12 | Final testing + launch | Closed beta, Play Store submit, website live |

---

## 14. Risks & Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Play Store rejects Accessibility Service | High | Prepare appeal package; launch Manual-only if rejected |
| Carrier USSD wording changes | Medium | User report flow + server-side regex updates |
| SMS/OTP costs | Medium | Use free tiers; Firebase Auth + MSG91 hot-swap |
| Scope creep | High | Lock v1.0 features; defer iOS/landscape/export |
| SQLDelight migration issues | Low | Test migrations early; keep schema simple |
| D1 limits at scale | Low | Free tier generous; migrate to PostgreSQL if needed |

---

## 15. Open Decisions Log

| Date | Decision | Rationale |
|---|---|---|
| 2026-06-16 | Rebuild from scratch | Reference code useful but outdated/not aligned with new vision |
| 2026-06-16 | Material 3 design | User wants PhonePe/GPay-like trustworthy feel |
| 2026-06-16 | Cloudflare Workers + D1 | Free tier, edge-fast, minimal backend |
| 2026-06-16 | Firebase Auth + MSG91 SMS | Hot-swap capability for reliability/cost |
| 2026-06-16 | Resend email | Best deliverability + free tier |
| 2026-06-16 | Core payments offline, sync optional | Preserves original USP |
| 2026-06-16 | Play Store Auto-mode appeal | User wants full Auto mode in store; fallback prepared |

---

## 16. Next Immediate Actions

1. Install Java 17 for Android build.
2. Copy/generate Gradle wrapper.
3. Create Android project files (`build.gradle.kts`, `AndroidManifest.xml`, `MainActivity.kt`).
4. Create Next.js project files.
5. Create Cloudflare Worker project files.
6. Set up CI/CD workflows.
7. Begin Week 1 deliverables.
