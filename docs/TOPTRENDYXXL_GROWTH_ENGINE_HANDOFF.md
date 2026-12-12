# TOP TRENDY XXL — Growth Engine extraction / Work + Claude handoff

Status: **PREPARATION ONLY**. No live Shopify changes, social posts, email sending, paid ads, or campaigns authorized. The Christmas campaign remains on hold.

## Proven source code (JPILOT2)
- `lib/marketing/self-marketing-ai.ts`: growth trajectory, hypotheses and audit logging; `generateSocialContent` currently returns a *prompt string*, not an AI-generated post. Its existing target is 500 JobPilot subscribers, NOT webshop traffic.
- `app/api/marketing/ai-agent/route.ts`: API actions for analysis, content prompt, metrics and hypotheses. Must audit authorization/validation before reuse.
- `components/admin/marketing-dashboard-client.tsx` and `app/admin/marketing/page.tsx`: dashboard scaffolding.
- `scripts/005_marketing_system.sql`: proposed schema for campaigns, contacts, posts, A/B tests and metrics; **not proof** tables are deployed or protected in production.
- `docs/TECHNICAL_SPECIFICATION.md`: aspirational feature claims are NOT proof of actual integrations.

## Target
Existing Shopify store: TOP TRENDY XXL, toptrendyxxl.com, PLN, Europe/Warsaw. Organic-growth objective: 1,500–2,000 real site visits/day (aspirational, not guaranteed). Optimize product-page visits, add-to-cart and sales, not newsletter subscriber count. Attribution: UTM by platform and campaign, with consent-aware analytics. `utm_campaign=top_10_xmas_present_2026` for pre-existing Christmas assets, when/if approved.

## Extract, don't clone
1. Read-only adapter for Shopify products, variants, current prices, availability and canonical URLs. No product modifications.
2. Isolated `marketing_core` module with typed interfaces for campaigns, hypotheses, source metrics, content drafts and approval audit. No dependency on JobPilot users, subscription billing or recruitment data.
3. Replace fake 'AI content generation' with a real, testable model provider interface: ChatGPT for research/strategy, Claude for copy/assets only when connected through authorized provider/API. Do not claim cross-model orchestration exists without real keys/integrations.
4. Approval gate: `draft -> reviewed -> approved -> queued -> published`; reject unapproved publication, paid spend and theme/product/price edits.
5. Platform adapters only through authorized APIs / connected accounts; respect platform rules and rate limits. Require dry-run + publish receipt per destination. No fake social traction, spam or unsolicited mass outreach.
6. Metrics: source/medium/campaign, sessions, product views, ATC, purchases, net revenue; distinguish observed results from estimates. No invented KPIs.
7. Price/copy rules: price from Shopify only; clearly disclose mandatory fees/taxes as required by target-market law; no unsupported 'cheapest' claim, deceptive price omission, false discounts or fake urgency.
8. Data safety: keep JobPilot recruitment/contact data isolated from TopTrendy; no transfer of people or credentials. Verify GDPR/consent. Never reuse secrets.
9. Security: review server-side auth for `/api/marketing/ai-agent`, RLS policies and service-role use; avoid plaintext social OAuth tokens in DB; use secret manager/encryption. Source docs contain what appears to be a credential: treat as compromised and rotate if active, never copy into the new system.
10. Start with read-only audit + local tests. Do not deploy until the store's actual hosting/integration route is identified and owner approves.

## Acceptance checks
- Compilation, tests and authorization tests pass; no regression to JobPilot.
- Verified Shopify products are read-only; price/stock are up to date; mandatory charges are not concealed.
- One end-to-end *draft* campaign builds correct links/UTMs with no post or outbound email.
- Metrics pipeline ingests only available consent-permitted data; no fabricated visitor counts.
- Owner can inspect drafts and give per-channel publication approval.
- A rollback plan exists and zero live store/theme mutations occur during preparation.

## Execution boundaries
Current ChatGPT session has located source GitHub repository and connected Shopify store. It has NOT established a Claude account/API connector or run ChatGPT Work, and has NOT built the new webshop service. Work mode should consume this document and implement on a separate nonproduction repository/branch after identifying the deployment target. Do not assume a TopTrendy GitHub repository exists.
