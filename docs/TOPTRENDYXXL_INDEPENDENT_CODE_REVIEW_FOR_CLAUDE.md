# Independent engineering review — Claude handoff (2026-12-12)

## Scope and evidence
Read source files (not deployment/runtime validation): `lib/marketing/self-marketing-ai.ts`, `app/api/marketing/ai-agent/route.ts`, `app/admin/marketing/page.tsx`, `components/admin/marketing-dashboard-client.tsx`, `scripts/005_marketing_system.sql`, `middleware.ts`, `package.json`, `docs/TECHNICAL_SPECIFICATION.md`.

## Findings (prioritized)
**P0 — authorization:** `app/admin/marketing/page.tsx` validates an admin user, but the separately callable `app/api/marketing/ai-agent/route.ts` has no explicit authz checks before POST commands or GET reads. RLS may mitigate some DB actions depending on deployed policy, but this is not an adequate authorization design. Block internet exposure until endpoint is protected by verified server-side admin role, CSRF/origin protection as appropriate and request throttling.

**P0 — secrets and tenant isolation:** `scripts/005_marketing_system.sql` defines `social_accounts.access_token` and `refresh_token` as unencrypted TEXT; production token handling must use encryption/vault and strict operator-only access. `docs/TECHNICAL_SPECIFICATION.md` appears to publish an owner secret: if ever used, rotate/revoke and purge history where possible. Do not copy users/emails/secrets between JobPilot and TopTrendy.

**P1 — phantom capabilities:** `generateSocialContent` returns the text 'Generate ...' (prompt template), NOT a generated social post. Dashboard announces 24/7 live optimization but no actual recurring worker/publishing evidence established. Remove these claims until deployment and events prove execution.

**P1 — measurement defect:** `recordDailyMetrics` writes `new_subscribers: trajectory.weeklyGrowth` and `net_growth: trajectory.weeklyGrowth`, inflating daily performance by using a weekly measure. `daysRemaining` stays constant at targetMonths*30, not a calendar deadline. Correct metrics first, then test against fixtures.

**P1 — incomplete validation:** API `POST` destructures unchecked JSON, then trusts unvalidated action/platform/topic; unknown platform throws. Validate with Zod, strict enums, bounded string lengths, explicit 4xx responses and idempotent writes.

**P1 — Shopify integration missing:** No verified TopTrendy product/price read or Shopify checkout attribution in JPILOT2. Implement read-only Shopify adapter with typed product snapshots and cache invalidation; no price overrides and no claimed stock/discount absent verified source.

**P1 — no publication proof:** SQL declares social accounts/posts and documentation describes multi-platform publishing, but no verified authorized API adapters, refresh-token handling, publish receipts, scheduler health or retries. Draft/schedule UIs are not proof content is live.

**P2 — schema migration risks:** SQL assumes `posts`, `analytics`, `campaigns`, `profiles` exist, and uses policy `CREATE POLICY` statements not idempotent. Validate on a disposable DB snapshot; no production migration without rollback.

**P2 — vulnerable metrics and consent:** visitor goal 1,500–2,000/day is aspirational. Distinguish visitors from sessions, bots, orders, sales, returns; honor ePrivacy consent and GDPR. Avoid unsupported engagement claims.

## Proposed upgrade architecture
`Shopify read adapter -> Normalized catalog -> Research briefs (ChatGPT) -> Creative draft provider (Claude, only after connection verified) -> Policy and factual verifier -> human approval gate -> platform adapters -> publication receipts -> first-party analytics -> experimentation + weekly review`.

Approval gate must be server-enforced with states DRAFT/IN_REVIEW/APPROVED/QUEUED/PUBLISHED/FAILED and immutable approval audit (identity/time/content hash/channel). Zero ads and zero store mutations unless separately authorized. No autonomous release.

## Reliability acceptance tests
1. API endpoints deny unauthenticated/unauthorized requests regardless of dashboard UI route protections.
2. Model-generated copy cannot invent prices, savings, inventory, reviews, guarantees or lowest-price claims; tested with adversarial inputs.
3. Shopify snapshot matches live product variant and canonical product URL; missing/changed data fails closed.
4. An approved draft for platform A cannot be published to platform B without its approval.
5. Every publish has idempotency key and verified receipt; retries cannot duplicate.
6. Simulated failures (Shopify 429, platform 401, lost connection, model timeout) produce bounded retry/backoff, no false 'published'.
7. Day/week metrics reconcile to raw events. Bot traffic excluded where verifiable; attribution limitations reported.
8. No JobPilot candidate PII, marketing addresses, tokens or passwords imported.
9. Review backfills and rollbacks before deployment; Shopify theme/products remain untouched.
10. Claude to independently review this document, challenge false positives, propose testable patches, and report PASS/FAIL with evidence from code/tests.

## Claude review request
Act as an independent principal engineer reviewing the pull request against the above findings. Do NOT assume all issues are confirmed in production. For each issue: source proof, severity, exploitable path/impact, minimal patch, regression test, residual risk. Produce implementation on a separate draft branch, no merging/deployment/publishing without explicit owner approval. Prioritize security, honest tracking and verified Shopify read-only integration before growth optimization.
