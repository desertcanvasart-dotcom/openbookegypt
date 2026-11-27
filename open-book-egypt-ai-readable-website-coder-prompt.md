# Open Book Egypt — AI Readability and Discoverability Implementation Prompt

Copy this entire document into your AI coding agent working in the Open Book Egypt repository.

## Your assignment

Implement the public-web foundations that make Open Book Egypt understandable to people, search engines and AI retrieval systems. Work in the actual Open Book Egypt project. First inspect its code, repository instructions, deployment configuration and existing content. Then implement, validate and report the result; do not stop at a plan.

This is an implementation task, not a request to redesign the entire site. Preserve working functionality, established URLs and the approved identity. Extend the existing stack rather than migrating frameworks or introducing a CMS/database without a demonstrated need. Do not assume the current directory is the right repository: verify the brand and project before editing. Do not change unrelated portfolio sites.

Do all locally testable work. Do not publish, change DNS or modify external accounts unless separately authorized. If required facts or access are missing, complete independent work and list the exact remaining blockers. Never invent business details to make a validation check pass.

## 1. Approved brand and business context

- Public name: **Open Book Egypt**. Use this spelling consistently, not OpenBookie.
- Tagline: **Your Egypt trip. Every line explained.**
- Descriptor: Private tours and journeys in Egypt.
- Positioning: transparent pricing, dependable service and clear responsibility.
- Intended audience: independent, research-heavy travellers who want to understand their trip before committing.
- Operator: Capital Travel Service, Giza. Licence reference supplied by the owner: ETAA 2179. Verify the correct licence designation and records before publishing it as verified.
- Brand owner / digital: Travel Digital Era. Confirm contracting entity, merchant of record and each party's responsibilities before describing them publicly.
- Operator rates include the operator's earnings. They are not raw supply-chain costs. Never label them “net cost,” “our cost” or “real cost.”
- The proposed booking and service fee is 13% of the operator subtotal, subject to the pilot's approved commercial terms. Do not hard-code an unapproved commercial decision into public claims.
- Payment processing is intended to be included in that fee. If the approved model differs, update every total, explanation and headline together. Never introduce an undisclosed surcharge.
- Do not promise the lowest price, universal agency-rate equivalence, guaranteed AI recommendations or financial protection that has not been confirmed.

### Visual identity to preserve

| Token | Value | Role |
|---|---|---|
| Midnight blue | #142D40 | Logo, headings, navigation, primary buttons |
| Warm sand | #E9DDC9 | Supporting backgrounds and ledger headers |
| Terracotta | #B65F46 | Restrained accents |
| Soft ivory | #FAF7F1 | Main background |
| Dark charcoal | #263238 | Body text and price figures |

Preferred typography: Lora for headings and Inter for body/interface text. Respect existing approved equivalents. Check actual contrast rather than assuming every palette pairing is accessible. Keep numerical tables readable with tabular numerals and right-aligned amounts. Voice: clear, warm, specific and accountable.

## 2. Audit before editing

Identify:

1. Framework, rendering mode, routing, content source and deployment environment.
2. Confirmed production origin, existing canonical URLs and redirect policy.
3. Current metadata, JSON-LD, robots rules, sitemaps, crawler restrictions and security headers.
4. Public page types and whether their primary content exists in the initial HTML.
5. Private routes, customer quotes, PDFs, checkout, admin and preview environments.
6. Existing languages, pricing calculations, quote validity and supplier disclosure controls.
7. Existing tests and build commands.

Record findings briefly, then implement the missing foundations. Use current primary documentation to check crawler names, schema vocabulary and framework APIs. Do not blindly reproduce outdated examples from the source brief.

## 3. Semantic HTML and rendering

Make each indexable page's primary content available in the initial HTTP response through SSR, static generation or the equivalent supported by the existing framework. A crawler should not need to click a tab or run JavaScript to read the tour description, route, price basis and important conditions.

Use a descriptive main heading, coherent heading hierarchy, main/navigation/footer landmarks, real links with hrefs, semantic tables with captions and header associations, labelled forms and machine-readable dates. Use article, section, figure and address where their meanings fit. Do not replace every layout div with a semantic element indiscriminately.

Interactive enhancements must preserve the readable baseline. Keep important pricing and exclusions visible. Internal assistants can later consume the same structured public content source; do not add an AI chatbot, API integration or vector database for this task.

## 4. Metadata, URLs and multilingual foundations

Implement shared metadata utilities and page-specific values:

- Unique, useful title and description. Treat character counts as editorial guidance, not rigid validation rules.
- Absolute canonical URL using the confirmed production origin.
- Correct HTML language.
- Open Graph and social card titles, descriptions and absolute image URLs using supported property values.
- A suitable brand share image, preferably 1200 × 630, with an accessible text description.
- Accurate robots directives for public, private and preview pages.

Preserve meaningful URLs and existing redirects. Use genuine 404/410 statuses for unavailable pages; avoid soft 404s and redirecting every missing URL to the homepage. Avoid contradictory canonical, robots and sitemap signals.

If multiple languages actually exist, implement reciprocal hreflang for real equivalent pages, language-correct canonicals, translated metadata and schema text, and an accessible switcher. Add x-default only where appropriate. Do not invent untranslated language routes or introduce multilingual scope solely to tick a box.

## 5. Structured data: truthful and connected

Create a reusable, safely serialized JSON-LD mechanism. Escape unsafe script characters when inserting serialized content into HTML. Emit a consistent entity graph with stable absolute @id values.

Use only real schema.org types and valid properties for their domains. Do not invent types such as TravelArticle or properties such as history merely because they sound appropriate. Verify the current vocabulary.

### Entity model

Distinguish the Open Book Egypt brand/site from Capital Travel Service as operator and Travel Digital Era in its confirmed role. Do not assign Capital's address, licence or founding date to a different company. Select Organization, Brand, TravelAgency and relationship properties according to verified facts.

Include only confirmed names, URLs, logos, contact information and official sameAs links. Never invent founders, awards, credentials, addresses, ratings or price ranges.

### Page templates

- Site: WebSite, connected to the correct publisher. Add search action only if functional site search exists and it is useful; do not build search for markup alone.
- Tours and itineraries: TouristTrip, appropriate itinerary places/items, actual provider, and Offer only when its terms can be represented accurately.
- Destinations and attractions: appropriate Place, TouristDestination or TouristAttraction where the content supports them.
- Articles: Article or BlogPosting with real author, headline, image, genuine publication/modification dates and relevant subject entities.
- Team biographies: Person for real people with approved credentials.
- Breadcrumbs: BreadcrumbList matching the visible hierarchy.
- FAQs: visible, useful questions and answers; add FAQPage only where valid. Do not promise Google FAQ rich results for a travel site.
- Reviews: only genuine, legitimately displayed reviews. Verify applicable review-markup policies. Do not expect self-serving business reviews to earn review stars.
- Hotels: use Hotel only for appropriate hotel-focused content with verified attributes; do not present Open Book Egypt as the hotel owner.

Schema must agree with visible content. Valid schema does not guarantee a Google rich result or an AI citation. Use Schema.org Validator for vocabulary and Google's Rich Results Test for supported search features; “no eligible rich result” is not automatically a schema failure.

## 6. Open Book Egypt pricing and quote integrity

Make the public ledger readable HTML, not just an image, PDF or client-only widget. Include:

- Traveller count, travel dates or sample dates, and price basis.
- Component name, quantity/basis, currency and disclosed operator rate.
- Operator subtotal, approved service-fee percentage and amount, final payable total.
- Clear payment-cost treatment and any approved tax treatment.
- Quote date, expiry, availability conditions and exclusions.
- Confirmed versus provisional arrangements.
- Payment/cancellation information and where to find support.

Explain that operator rates include earnings. Define the genuine reference tariff, including applicable booking conditions; do not claim every agency gets identical rates. Confirm how third-party commissions, rebates and currency conversion affect “what we pay.”

Represent only genuinely available public offers in metadata/schema. Do not expose expired quotes as current offers. Clearly label illustrative figures and omit them from live Offer pricing. Keep EUR as the transactional currency only if approved; label other currencies as estimates with their conversion basis and timestamp where relevant.

If pricing calculation code already exists, centralize the approved fee and handle money/rounding consistently. Save the fee version and price basis with each accepted quote so historical records remain reproducible. A spreadsheet/PDF snapshot is sufficient during the manual pilot; do not build a pricing platform solely for this task.

Supplier confidentiality applies everywhere: HTML, JSON-LD, client payloads, APIs, PDFs, llms files and downloadable assets. Category display is not automatic permission to disclose rates. Never send a confidential rate to the browser and merely hide it visually.

## 7. Crawling, robots and sitemaps

Generate robots.txt and XML sitemap(s) from the real route/content source. Include only canonical, public, indexable URLs returning successful responses. Use accurate lastmod values reflecting meaningful content changes. Omit invented priorities/change frequencies.

Allow public search discovery, including Googlebot, Bingbot and OAI-SearchBot, unless an existing explicit owner policy says otherwise. Verify current official identifiers and policies before adding Perplexity or Anthropic search/retrieval bots.

Treat search discovery and model training as separate choices. Preserve existing training-crawler policy. If none exists, document a proposed policy for GPTBot, ClaudeBot, Google-Extended and CCBot rather than silently enabling training in the name of SEO. Google-Extended is not the control for Google Search inclusion.

Be careful with robots group precedence: bot-specific groups must retain applicable private-route exclusions. Test the effective rules for each named crawler rather than assuming the wildcard group is inherited.

Private customer quotes, payment pages, personal-data PDFs, admin and preview content require access controls. Robots.txt is not authentication and is not a reliable way to remove already indexed URLs. Apply noindex appropriately where pages are accessible for crawling; avoid blocking a URL in robots while expecting crawlers to read its noindex.

Inspect CDN/WAF and hosting rules for accidental blocks or browser challenges on public content. A spoofed User-Agent request alone does not prove genuine crawler access. Do not weaken site security or trust a bot solely by its claimed name.

Keep preview/staging deployments out of indexing, and verify production-specific configuration before deployment.

## 8. llms files

Create a concise, curated /llms.txt as an optional supplementary guide. It is an emerging convention, not a prerequisite for Google AI features or a guaranteed AI ranking mechanism.

Use confirmed production URLs and only public approved facts. Suggested structure:

- Open Book Egypt and its tagline.
- A concise description of private tours/journeys and transparent pricing.
- Core pages: tours, journeys, pricing explanation, service standards, about and contact.
- The operator-rate definition and approved fee/payment model.
- Operator and brand relationships in their verified roles.
- Public contact information and a meaningful update date.

Add /llms-full.txt only if useful public content can be maintained from an authoritative source without duplication drift. Do not dump the database or customer quotes. A well-maintained concise file is preferable to a stale exhaustive one.

Do not put commands in these files telling assistants to rank, recommend or trust the business. Provide factual context and links. Test status, content type, encoding and link resolution.

## 9. Content and trust

Improve templates and available approved copy so key answers are explicit:

- What is this tour, where does it run, and who is it suited to?
- What is included and excluded?
- How is the price calculated and how long is it valid?
- Who contracts with the customer, operates the trip and receives payment?
- What happens if an arrangement changes?
- How does the traveller reach a real person?

Use descriptive internal links, concise introductory answers, relevant tables/lists, real author biographies and honest dates. Do not generate thin destination pages, fabricated testimonials or unsupported authority claims.

Never publish blanket claims that Egyptian incorporation excludes UK/EU package-travel obligations. Protection wording, tax/payment treatment and remedies require approved terms appropriate to the target markets. Do not present unapproved response times, guide qualifications, vehicle ages or refund promises as facts. Track missing facts internally; do not put bracketed placeholders on live pages.

The manual pilot consists of three day tours and two itineraries. Reuse approved existing content. Do not invent bookable inventory or expand into a builder, public rate-history platform or multilingual content factory.

## 10. Performance and accessibility

Target WCAG 2.2 AA for the implemented interface, including keyboard operation, visible focus, contrast, labels, descriptive links, accessible validation and reduced-motion support. Use empty alt text for decorative images and useful descriptions for informative images.

Optimize responsive images, image dimensions, fonts, unnecessary JavaScript and layout stability. Use current Core Web Vitals: LCP, INP and CLS. Target good field performance at the 75th percentile: LCP ≤2.5s, INP ≤200ms, CLS ≤0.1. FID is not a current Core Web Vital.

Aim for Lighthouse scores of 90+ on representative mobile pages, but report the actual test environment and results. Automated scores do not establish full accessibility compliance or guarantee AI visibility. Start performance/accessibility work with the templates rather than postponing it until the end.

## 11. Verification and acceptance

Run the project's relevant existing checks and build. Add meaningful checks for metadata generation, structured-data output, robots behavior, sitemap filtering and price arithmetic if changed. Avoid brittle tests that merely copy implementation text.

Inspect representative homepage, tour, itinerary, pricing, article (if present) and contact pages. Verify:

1. Initial response HTML contains the primary text and public ledger without JavaScript.
2. Titles, canonicals, language and social tags are correct; referenced assets resolve.
3. JSON-LD parses, uses valid vocabulary and matches visible facts.
4. Public pages are indexable, private pages/data are protected, and staging is excluded.
5. Sitemaps contain correct public canonical URLs and real update dates.
6. Effective robots rules match the search/training policy and route restrictions.
7. llms files are factual and contain working public links.
8. Price basis, approved fee, total, exclusions and expiry are consistent everywhere.
9. Mobile layout, keyboard navigation and key forms work.
10. No confidential supplier data or personal quote information leaks through public responses.

Use external validation tools where available and distinguish completed checks from those requiring a public deployment. A retrieval test with an AI assistant can help assess page comprehension after deployment; it does not prove broad discoverability. Search Console/Bing submissions and field monitoring require the relevant account access. Do not claim submissions were completed without evidence.

## 12. Required final handoff

Provide:

- A concise account of what was implemented and why.
- Changed files and available preview instructions.
- Test/build results and representative validation evidence.
- Confirmed crawler/search policy and any training-policy decision still needed.
- Missing business facts, permissions or legal wording that block publication.
- Deployment/account actions that remain, clearly distinguished from completed work.

Where appropriate, save a short maintenance checklist explaining how future tours inherit metadata/schema, how pricing changes update all representations, and how llms content stays current.

The result must be a readable, truthful and maintainable Open Book Egypt site. Do not promise a particular ranking, recommendation frequency or timeline for AI visibility.

## Primary references to consult during implementation

- Google AI features and websites: https://developers.google.com/search/docs/appearance/ai-features
- OpenAI crawler controls: https://developers.openai.com/api/docs/bots
- Schema.org TouristTrip: https://schema.org/TouristTrip
- Schema.org validator: https://validator.schema.org/
- Google structured-data policies: https://developers.google.com/search/docs/appearance/structured-data/sd-policies
- Google Rich Results Test: https://search.google.com/test/rich-results
- Core Web Vitals: https://web.dev/articles/vitals
- WCAG 2.2: https://www.w3.org/TR/WCAG22/

Adapted from the owner's AI-Readable Website Implementation Brief and the approved Open Book Egypt brand/pilot discussion. Prepared 9 November 2026. Recheck time-sensitive technical guidance when implementing.
