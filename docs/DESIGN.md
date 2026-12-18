# Design: Golden hour on Route 27

## Sources of every device
| Device | From |
|---|---|
| Golden-hour key light, amber highlights over forest shadows | the live hero: New Brunswick over the Raritan at sunset |
| One colour grade on every photograph (client photos included; banners, packshots and logos keep their colours) | `tools/filmgrade.py`: finish() for all, golden() first for photos shot cooler or darker than the set |
| Slowly turning "living moss" gradients | the moss-wall art inside the Route 27 store |
| Vertical slat texture on cream sections | the store's wood-slat walls |
| Split two-green frame on cards and panels | the frame around the logo wordmark (forest left, leaf right) |
| Leaf-shaped badges, bullets and the unfurl motion | the three-petal leaf in the logo (cropped from the real logo file, not redrawn) |
| Leaf-cut image frames (two large rounded corners, two small) | the logo's petals; the only frame shape on the site (no arch windows) |
| Falling leaves in the hero | the logo's two leaf shapes: the solid almond centre leaf and the outlined side petal |
| Category icons | the live site's own drawings where one fits (leaf, joint, vape pen, jar), new ones in the same line style for edibles, extracts, beverages and accessories |
| Category objects that rise out of their tile on hover | one generic studio render per category on the same warm cream ground and upper-left light, so eight tiles read as one set; the object sits beside the clipped backdrop, so its lift, shadow and glow are never cut |
| Price-guide accordion | a large title at rest over one big, faint line icon that fills the card (no container); on wide screens the hovered card widens and its details come in beside the title (fixed-width columns, so nothing reflows), on touch screens a tap opens it |
| Category tiles carry no icon | the object above the name already says what the category is |

## Rules that run on every page (set on the home page, applied site-wide)
- Card icons have no container: one large faint line drawing behind the text (accordion, guide cards, feature cards, notes, steps, pillars, bento, values). Navigation shows plain line icons.
- No icon that repeats what an image or heading already says.
- Compact sections; a heading beside its copy where both fit.
- Even grids with flush edges; a long list gets a search (towns, glossary, FAQ, longer question lists).
- Every sideways scroller fades at the edge where more waits; nothing scrolls under a hard cut.
- Hover lifts never clipped; overlay cards never on a face; photos share one grade.
- Lockups stay upright (no tilted text or tilted product cards).
- Dark surfaces are deep forest (#16301F, footer #122819), never flat black: every dark band, dark hero and the footer carry soft forest and olive glows in their background, with or without the moving moss layer.

## Color roles
Forest #3D7233 leads immersive sections; leaf #9AB435 is for highlights and active states (on dark grounds only, 6.9:1); CTAs use the brand orange deepened to #B35E1F so white labels pass 4.6:1; cream #F6F2EF and white are the base; brown #5B4834 and charcoal #393430 carry text; silver-sage #C6CFC0 is the one added accent, a nod to the name. Contrast notes sit next to each token in `src/styles/01-base.css`.

## Type
Display: TeX Gyre Adventor (open revival of ITC Avant Garde Gothic), tight tracking. Text: Figtree. Both self-hosted and subset.

## Motion (all off under reduced motion, all content visible without JavaScript)
Word-by-word headline rise, reveal with blur-to-sharp, scroll parallax on depth layers, falling leaves in the hero that drift with the pointer (fewer on phones, paused off screen), tilt cards that follow the pointer, a golden light that tracks the pointer in dark sections, a splash where the leaf unfurls and the two greens part (once per session), marquees for brands and deals, a terpene wheel, count-ups on the big numbers.

## Phones
Section heads centre, CTAs go full width (two share a row, three or more stack), long rows become swipe rails, filters open as a bottom sheet, the pickup bar compacts to Order, Call and Directions.

## Build
`node src/build.mjs --out dist --base /silverleafnj-com/` renders every page from `src/content/*.json` (captured from the live site) with relative links, so the same build serves from a domain root or a subpath. No dependencies.
