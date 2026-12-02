# Outside Components (prototype)

```bash
python3 -m http.server 4317 --bind 127.0.0.1
```

- `index.html`: commerce components split into **Live** (Product Strip, Content Card, At a Glance) and **Proposed**.
- `explore/*.html`: each component in the article grid and standalone. Width buttons: 380 / 768 / 1024 / 1400.
- Article grid (`.o-article` in `components.css`) mirrors the live `body-content` (Dense):

| Container width | Columns | Wrap padding | Text | Wide modules | Rail |
|---|---|---|---|---|---|
| < 600 | 4 | 16px | full | full | none |
| 600–999 | 8 | 0 32px | full | full | none |
| 1000–1279 | 12 | 24px | 2 / span 10 | 2 / span 10 | 350px |
| ≥ 1280 | 12 | 16px | 3 / span 8 | 2 / span 10 | 350px |

- Shop by Category is shown on a collection page (`.o-collection`, from /outdoor-gear/: centered sub-header, 1260px container, 3-up `c-card` grid), not in an article.
- Edge bleed: horizontal scrollers run to the screen edge on small screens via `--bleed` (the page gutter); the first item stays aligned with the text.
- Character limits: each component page lists its editable fields with a suggested max and the longest sample on the page (red if over). Limits are a starting point for editors to confirm.
- Cards (`.o-card`, from the HP26 prototype): the image is the card's top edge (flush, clipped by the 12px card radius); only the body is padded (12px, 4px between lines); no strokes or shadows. White cards sit on a grey `.o-card-group` for separation. Used by Product Strip, GearCard Grid, Pick Card Grid, Head-to-Head, Shop by Category tiles, and deal tiles. Content Card stays as it is live.
- Superlatives (Figma 6342:12107): icons in `assets/img/icons/`; on cards they act as the kicker under the image.
- Placement classes: none = text column, `.is-wide` = product strip, ads, grids, tables, `.is-full` = header-level.
- `tokens.css`: names and values from the article `:root`. Fonts use `--font-fallback-sans`. Yellow is used only for retailer buy buttons.

Photos are hotlinked from Unsplash (Unsplash License); photographers are credited on the index. Products, prices, and copy are placeholders.
