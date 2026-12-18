# What this redesign changed

Concept: **Golden hour on Route 27.** The live site's own hero, the New Brunswick skyline over the Raritan at sunset, is the key light for the whole site. The store's living moss walls and wood slats, the logo's split two-green frame and its three-petal leaf are the brand devices. Shopping is built in: every category and Shop button lands on a page with real products, prices and a working bag.

Preview (noindex): https://sgen-sites.github.io/silverleafnj-com/

## Kept
- The real logo files (color and white), the brand palette (leaf #9AB435, forest #3D7233, burnt orange #C56824, olive #A09F57, heading olive #808000, brown #5B4834, charcoal #393430, cream #F6F2EF), and an open Avant Garde revival standing in for ITC Avant Garde Gothic Pro.
- Every page and post in the live sitemaps (56 pages, 23 posts) at the same address, with its own words, titles and meta descriptions. Empty descriptions were filled from the page's own first paragraph.
- The live menu's addresses: `/menu/rec/`, `/menu/med/`, `/menu/{rec,med}/categories/<category>/`, `/menu/{rec,med}/brands/<brand>/` and `/menu/{rec,med}/<brand>/<product>/`.
- Hours, phone, address, email, licence number, Instagram, the Google review link, the pharmacist consultation form link, the loyalty points link and the Leafwell medical-card offer.
- Real client photos (store interior, counter, community, the Raritan panoramas) and the licensed stock already on the live site carry the same colour grade as every other photo here: a warmer white balance where a photo is cooler than the set, a normal exposure restored on the one underexposed interior shot (the community photo), then the shared finishing pass (forest shadows, amber highlights, soft film contrast). Colour and exposure only: nothing added, removed or retouched, and no AI on them, with one exception: the hero panorama (only 2,076 px wide on the live site) is served from a faithful 2x Magnific Precision upscale of the same photograph, so it stays sharp on large and retina screens. Nothing in the scene was added or changed; the image carries `data-ai="upscaled"`.

## Fixed
- **Shop buttons that went to an empty menu shell.** 185 in-stock products (165 adult-use, 20 medical) now have their own pages with price, sale price, potency, terpenes, effects and an add-to-bag button. Category, brand, offer and product links all land on pages with products.
- **A bag and checkout.** Add from any card or product page, adjust quantities in a slide-out bag, then reserve a pickup time on `/cart/`. Adult-use and medical bags stay separate. In this preview the final step shows a confirmation and sends nothing.
- **Brand logos linking to the wrong brand.** On the live home page Simply Herb, Illicit and Wana all link to Airo, and Pete's Farmstand links to Hamilton Farms. Each logo now goes to its own brand.
- **Dead links.** `/new-brunswick-nj/`, `/piscataway-nj/`, `/princeton-nj/`, `/shop-adult-use/`, `/menu/rec/categories/concentrates` and `/menu/rec/categories/merchandise` now forward to the real pages. A protocol-relative link in the hybrid strains post is repaired.
- **Empty blocks.** The live "What Customers Are Saying" block and the Instagram feed render nothing. Both now lead to Google reviews and the Instagram profile. No reviews were invented.
- **Copy slips.** The journey page reads "[name] started with a team of pharmacists"; it now reads "Silverleaf". "Mycrene" in the terpene table is shown as "Myrcene". The education copy (and the first-visit card that quotes it) says "discussed with a Verilife representative", another dispensary's name; it reads "a Silverleaf representative".
- **Stale product snapshots** on the category guides (`/flower/`, `/pre-rolls/` and so on) are replaced by the live catalog grid. The guide copy is unchanged.
- **Deals as one long list.** The 78 deals are now cards with brand logos, filterable by category, grouped by Bundle Deals, 35%, Limited Time, 30% and 25%.

## Added
- Product pages (185), menu category, offer and brand pages, search across products and pages, filters and sort.
- New page types: express pickup, delivery (states the live site's own position: pickup now, delivery launching soon in Franklin Township, Hillsborough and Bridgewater), our location, medical patients, first visit, events, reviews, curated collections, accessibility, HTML sitemap and 404.
- A 21+ gate with a medical (18+ with card) option that also points every Order button at the right menu, live open/closed status in store time, a sticky express-pickup bar, a terpene explorer, an hours week view and a map that loads on request.
- **Category tiles with generic product images.** Each of the eight categories (home page and both menus) shows one generic product with no brand, label or text, in place of the photos of single branded products the tiles used before. Seven are AI renders and carry `data-ai="generated"`: a bud, a cartridge, a kraft pouch with gummies, rosin in a glass dish, a balm tin with a dropper bottle, a sage-green seltzer can and a grinder with a glass pipe. Pre-Rolls is a real product photograph of a single cone pre-roll from our image library, cleared for this preview only: swap in Silverleaf's own pre-roll photo before launch. On hover the object rises out of its tile; nothing around it clips it, its shadow or its glow. The tiles carry no icon: the object already names the category.
- **A town finder.** On the home page and the Areas Served page the 33 towns sit in an even three-column grid under a "Find your town" search: it filters as you type, Enter opens the first match, and phones start with ten towns and a "Show all" button. Without JavaScript the full list shows.
- **One design language on every page.** The rules set on the home page now run site-wide: card icons are one large faint line drawing behind the text (no tinted leaf tiles), the mega menu shows plain line icons, the menu rows drop icons that only repeat their heading, every sideways scroller fades at its edge instead of cutting a card, the glossary, the FAQ and the longer question lists get a search, the Delivery page gets the town finder, rail-only sections are compact, and the Deals hero uses the same upright "35 % OFF!" lockup as the home page.
- **The price guide as an accordion.** The live site's four "Featured Products" cards now show a large icon and title; the description, featured products, price range and Order Now link open on hover (a tap on touch screens) and stay readable by keyboard and screen reader. Without JavaScript every card shows everything.

## Addresses
| Live | Preview |
|---|---|
| every page and post | same address |
| `/menu/rec`, `/menu/med` and their category, brand and product URLs | same address (first page of in-stock products per category) |
| `/our-location/` (linked from the live footer, no page) | new page |
| `/new-brunswick-nj/`, `/piscataway-nj/`, `/princeton-nj/`, `/shop-adult-use/` | forward to the real page |
| `/category/<slug>/` blog archives | forward to `/blog/` |

## Going live
Products and prices were read from the live menu on December 18, 2026. A launch build connects the menu feed and hands the reserve step to the menu provider's checkout, points the forms at the store's inbox, connects the Google reviews and Instagram feeds, and swaps in the licensed ITC Avant Garde Gothic Pro web font. See `docs/PITCH-NOTES.md` for the questions to settle first.
