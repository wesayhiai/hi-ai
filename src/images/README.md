# Images

Self-hosted images for the site. The build turns each into WebP (see `src/images.js`), so add the best original you
have (JPG or PNG, at least 1200 px wide for photos). Folders:

- `stories/`: "This week" stories, named in `src/data/stories.json`.
- `feed/`: reading list items, named in `src/data/feed.json`.
- `roles/`: one per role, named in `src/data/roles.json` (shown beside the plan's summary).
- `sections/`: the fixed sections of the home page, named in `src/data/section-images.json`.
- `ads/`: direct-sold ads, named in `src/data/ads.json`, at twice the slot size (1456×180, 640×200, 600×500, 600×1200).

Only real photos we have the rights to, or illustrations that are clearly illustrations. No stock or AI-made
pictures passed off as real photos. Every image needs alt text in the JSON; `npm test` checks it and that the file is
here.

## Where each image came from

Keep a line here for every image that isn't ours, so its rights can be checked later. Prefer CC0 or public domain
(no attribution needed, so the credit on the image is a courtesy); anything else needs its licence's credit.

| File | Source | Licence | Added |
| --- | --- | --- | --- |
| `stories/dictionary-credible.jpg` | [StockSnap, "Dictionary Page" by Words as Pictures](https://stocksnap.io/photo/dictionary-page-5XE0W4SL20) (960 px copy; the full size needs StockSnap's download button) | CC0 | 7 Dec 2026 |
| `stories/mallorca-shops.jpg` | [Wikimedia Commons, "Shops Mediterranean Alley Restaurant Mallorca Road" by birgl](https://commons.wikimedia.org/wiki/File:Shops_Mediterranean_Alley_Restaurant_Mallorca_Road.jpg), from [Pixabay](https://pixabay.com/photos/shops-mediterranean-alley-2897328/) (1920 px copy) | CC0 | 7 Dec 2026 |
