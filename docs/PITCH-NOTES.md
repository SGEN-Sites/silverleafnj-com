# Pitch notes: Silverleaf Dispensary redesign

Preview (noindex): https://sgen-sites.github.io/silverleafnj-com/ · Captured: December 18, 2026

## Kept exactly
- All 79 pages and posts from the live sitemaps, at their addresses, with their words. Headlines on new layouts come from the live copy: "A Dispensary That Cares", "Quality Cannabis You Can Trust", "We're Open When You Need Us", "Order & Pickup Today", "Trusted Names, Exceptional Quality", "Visit us today in Somerset, NJ!".
- The H1 of the home page is the live H1, unchanged.

## New (for Silverleaf's approval)
- Express pickup, delivery, our location, medical patients, first visit, events, reviews, collections and accessibility pages. They use only Silverleaf's facts and its own live answers (ID, payment, delivery status, medical card benefits).
- Short interface copy: section labels, button labels, step descriptions.
- Leadership and history on the About and Journey pages come from the brief: CEO Jessy Vikani, co-owner and Chief Compliance Officer Toral Patel, President Nirmit Patel (pharmacist), licensed in the 2019/2021 medical round, soft opening as a medical dispensary in May 2023, adult-use added later.

## Questions for Silverleaf
1. **Claims on the Somerset page to confirm before they are featured:** "NJ's Only RV-Friendly Dispensary", "10-minute guaranteed service during commute hours", "Somerset Cannabis Academy: free monthly educational workshops", "1000+ Products in Stock", resident, senior, veteran and student discounts (10%, 15%, 20%, 10%), featured strains "Route 27 Rush", "Colonial Classic", "Somerset Sunset", "Patriots Pride", the community events list and the SCBP membership. They are shown as captured on the Somerset and Events pages.
2. **Delivery:** the live answer says delivery is "launching soon" with Franklin Township, Hillsborough and Bridgewater first. Is there a date?
3. **Leadership titles and the women-led line:** confirm names, titles and photos for the About page.
4. **Reviews:** which Google review feed or widget should the reviews block show?
5. **Instagram:** connect the @silverleaf_nj feed (the live plugin renders empty).
6. **Fonts:** the brand face is ITC Avant Garde Gothic Pro. The preview uses TeX Gyre Adventor, an open revival. A web licence for the real face can be dropped in.

## Live-site defects found during capture
- The Education and Cannabis Basics pages say "Methods of using marijuana can be discussed with a **Verilife** representative": another dispensary's name. The redesign reads "a Silverleaf representative".
- The "What Customers Are Saying" block shows no reviews; the Instagram feed renders empty.
- Home page brand logos link to the wrong brands (Simply Herb, Illicit and Wana to Airo; Pete's Farmstand to Hamilton Farms).
- Links to pages that do not exist: `/new-brunswick-nj/`, `/piscataway-nj/`, `/shop-adult-use/`; the nav links `/princeton-nj/` while the page lives at `/princeton-nj-cannabis-dispensary/`.
- Footer links to menu categories that do not exist: `concentrates`, `merchandise`.
- The journey page starts "[name] started with a team of pharmacists".
- The terpene table spells Myrcene "Mycrene".
- Many pages have no meta description (About, Loyalty, Contact, Careers, Education and others) and share the title suffix "Somerset's Best Choice For Premium Cannabis".
- The menu sitemap lists 10,884 adult-use and 1,011 medical product URLs, most of them out of stock, which spends search engines' crawl budget on empty pages.
- The category guides embed a product snapshot with prices that do not link to the products.

## Imagery
- **Client photos, colour-graded only:** store interior and counter, community photo, the Raritan panoramas, and the licensed stock already on the live site share the site's one grade (a warmer white balance where a photo is cooler than the set, a normal exposure restored on the underexposed community shot (its whites were grey), then the same finishing pass as the lifestyle photos). Nothing in them is added, removed or retouched, and no AI touched them. Designed blog banners, product packshots, logos and graphics keep their own colours.
- **Hero panorama, upscaled:** the live hero is 2,076 x 549 px, too small for a full-width hero on retina screens. It is served from a faithful 2x Magnific Precision (ultra-sublime) upscale of the same photograph (4,152 x 1,098), in renditions from 960 to 4,000 px; nothing in the scene was added or changed. It carries `data-ai="upscaled"`.
- **New lifestyle photos:** nine licensed Freepik stock photos (no AI generation). Each was relit in Magnific with light transfer from the client's own Raritan sunset hero, then given one identical finishing pass (forest-green shadows, amber highlights, soft film contrast). They carry `data-ai="graded"`. They are mood only and never stand in for Silverleaf staff, customers or the store.
- **Category objects:** seven generic AI product renders (no brand, label or text; `data-ai="generated"`) and one real product photograph of a cone pre-roll from our image library, cleared for this preview only. **Before launch:** replace the pre-roll with a photo of a Silverleaf pre-roll, or clear its use.

## Measured before publishing
- 362 HTML files (344 pages, 17 forwards, 404): every relative link and image resolves (95,539 references checked), no leaked template values, every page noindex.
- 46 page templates at 360, 390 and 1440 px: no sideways overflow, exactly one H1 each, no script errors, no visible text under 13 px.
- Flow test at 390 px: add to bag, the bag count updates, the cart shows the line, 12 pickup slots, the reservation reaches the confirmation step.

## Limits of this preview
- The menu shows the first page of in-stock products per category (the live menu has more, for example 576 flower products).
- The reserve step and the forms are demos and send nothing.
- Prices and stock are as of December 18, 2026.
