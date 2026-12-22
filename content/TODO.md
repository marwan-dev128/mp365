# MP-365 content gaps

Facts the published pages leave out until the client confirms them. Pages are written so nothing reads as missing; add a fact here when it arrives.

## Client decisions needed

- **Redirect plan:** built from the live site in `content/redirects.ts`, for Omar to review in `content/REDIRECT-PLAN.md`. Joe can confirm nothing is missing, especially old URLs that still get traffic but are not in the sitemaps.
- **Engagement models:** Dedicated hours per week (40+ or 15+). `/pricing/` says "Agreed during scoping" for now.
- **Response times:** urgent issues, 4 to 8 hours or 0 to 4 hours. Not stated anywhere.
- **Offers:** discovery calls under 2 hours not billed, and 8 hours at no charge on one problem. Not stated anywhere.
- **Timelines:** the "Typical timeline" row in At a glance is hidden on every service page until figures exist.
- **Microsoft Solutions Partner:** the exact designation names, for About.
- **LinkedIn:** the schema and footer use `linkedin.com/company/mp-365/`. Confirm it, or switch to `modern-partners-365`.
- **Contact details:** the site keeps info@mp-365.com and the phone number. The client asked for no address and no mention of Connecticut anywhere (December 2026). The plan's facts bank lists only a personal email.

## Proof to add

- **Testimonials:** exact wording for Jennifer Teeple (Carlisle Construction) and Brian Schetzel (OTIS Elevator). `/clients/` has no testimonials section until then.
- **State public health agency:** scope and result. The `/clients/` row is generic.
- **Copilot:** no Copilot client result exists yet, so the Copilot pages use the nearest related project.
- **SharePoint supplier and partner portals:** no client story exists, so the page has no proof section.
- **Power Apps and Power Pages:** only anonymous stories are available.
- **Customer Insights, Exchange, OneDrive and both tenant migration pages:** no matching client story exists, so these pages use an anonymous story or have no proof section.
- **Client logos:** the marquee in `store/clients.json` predates the plan and includes Blue Buffalo, Intellinet, Post University and Spyglass MTG. OTIS Elevator and US Department of Transportation have no logo in it.
- **Client names:** the client wants each name once, in the clients section only (the logo strip and the `/clients/` logo wall). Services, solutions, industries and every other section say the industry instead.

## Facts to re-check before launch

- **Product names that may change:** Copilot Cowork, Microsoft 365 Copilot (Microsoft Learn increasingly says "Microsoft Copilot"), Copilot for Sales and the Sales agents.
- **SharePoint 2013 workflow retirement (April 2, 2026):** confirmed through a Message Center mirror, not learn.microsoft.com.
- **Microsoft Migration Orchestrator:** Microsoft does not say whether it is generally available. The copy tells readers to check with Microsoft.
- **Customer Insights rename year (2023):** from a search snippet, not a Learn page.
- **Unverified general statements:** farm solutions in SharePoint Online, Entra B2B guest sign-in, Teams shared channels, Power Automate desktop flows, Power Apps offline, and the Azure destination table on the legacy migration page. These were written from product knowledge.

## Planned later

- Done: the 26 blog posts are imported in `prisma/seed-data/blog-posts/` with their slugs, SEO clean-up, links to the service pages, and no ERP or prices (`npx tsx scripts/check-blog-post.ts --all`).
- Blog images: 4 featured images were dropped because the artwork shows ERP or a price (`dynamics-365-sales-quote-delays-crm-erp-client-fix`, `what-is-microsoft-dynamics-365`, `what-is-dynamics-365-sales-premium`, `microsoft-copilot-for-business-dynamics-365-automation`), and `how-to-use-microsoft-copilot-to-supercharge-your-productivity` never had one. These 5 posts use the site's default card until new artwork is made.
- Blog facts to confirm: statistics kept from the old posts (McKinsey and survey percentages in `ai-sales-tools-guide`, "80 to 95% of AI projects fail" style figures, the "positive return within the first month" claim in `how-to-use-microsoft-copilot-to-supercharge-your-productivity`, the Gartner line in `what-is-dynamics-365-sales-enterprise`).
- How We Work stays in `content/site-data.json` with no route. Add it when the client wants it, and restore its links from each page's `internal_links`.
- **Solutions and Industries proof gaps:** no named client result exists for logistics, energy and utilities, financial services, medical devices, retail or M&A deals. Those pages use anonymized stories or results from another industry, and say so. Real examples would make them stronger.
- **ERP on the service pages:** Solutions and Industries never mention ERP. Service pages, Home and About still mention connecting the CRM to ERP systems, as integration only, following the plan. Confirm with the client whether that wording should stay.
- Two or three more pages the client has mentioned.
