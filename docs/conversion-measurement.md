# Conversion measurement plan

Measure the public marketing funnel using aggregate, privacy-conscious events. Do not add third-party tracking to authenticated restaurant applications, employee pages, checkout or support pages.

| Event | Meaning | Allowed dimensions |
| --- | --- | --- |
| demo_click | Visitor selects the live demo | placement |
| demo_request_click | Visitor opens the demo email link | placement |
| setup_click | Visitor chooses a setup option | package |
| resume_setup_click | Visitor selects resume | placement |
| setup_submitted | Setup is submitted | package, aggregate date |
| paid_signup | Verified first payment for a restaurant | package, aggregate date |

Do not count a checkout redirect, receipt page view, or repeated webhook as a paid conversion. Use the verified billing record and deduplicate by restaurant or subscription internally. Do not export identifiers to a marketing provider.

Never include names, email addresses, restaurant IDs, raw URLs with query parameters, session identifiers, IP addresses in analytics payloads, payment information, menu content or employee data. Do not use fingerprinting or cross-site user identification.

## Reporting
Weekly: public site visits, demo clicks, package selection counts, submitted setups, unique verified paid signups, and monthly recurring revenue from active paid subscriptions. Calculate rates only when denominators refer to compatible time periods and populations; clicks are not unique visitors.

## Activation checklist
1. Verify the current public website deployment and its privacy notice.
2. Choose an aggregate analytics provider and review data processing, retention, consent requirements and geographic scope.
3. Implement an allowlisted event schema and avoid sending events on authenticated routes.
4. Validate events with fictional setup accounts and Stripe test mode, with no live charges.
5. Verify deduplication and establish a documented reporting baseline.
6. Publish any required privacy disclosures before enabling collection.

No analytics scripts or collection are enabled by this plan.
