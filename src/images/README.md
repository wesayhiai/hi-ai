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
| `stories/eu-flags.jpg` | [Flickr, "EU flags" by McraftPix](https://www.flickr.com/photos/87664525@N04/23625004253) (2048 px copy) | CC0 | 7 Dec 2026 |
| `stories/server-rack.jpg` | [Flickr, "Computer Servers" by Open Grid Scheduler / Grid Engine](https://www.flickr.com/photos/29155878@N03/26655728191) (2047 px copy) | CC0 | 7 Dec 2026 |
| `stories/working-at-laptop.jpg` | [StockSnap, "Woman Working" by Kristin Hardwick](https://stocksnap.io/photo/woman-working-GZLDAMHFU4) (960 px copy; the full size needs StockSnap's download button) | CC0 | 7 Dec 2026 |
| `stories/graduation-arena.jpg` | [Flickr, "ASU Graduation Day" by cogdogblog](https://www.flickr.com/photos/37996646802@N01/2477470942) (1600 px copy) | CC0 | 7 Dec 2026 |
| `stories/video-shoot.jpg` | [StockSnap, "Video Production" by Jakob Owens](https://stocksnap.io/photo/video-production-KV0WLH355C) (960 px copy; the full size needs StockSnap's download button) | CC0 | 7 Dec 2026 |
| `stories/team-notes.jpg` | [StockSnap, "Team Meeting" by Startup Stock Photos](https://stocksnap.io/photo/team-meeting-JBW2PXDOL6) (960 px copy; the full size needs StockSnap's download button) | CC0 | 7 Dec 2026 |
| `stories/parliament-square-crowd.jpg` | [Flickr, "Anti-TTIP Protest 11-10-2014 - 01" by garryknight](https://www.flickr.com/photos/8176740@N05/15320847978) (2048 px copy) | CC0 | 7 Dec 2026 |
| `stories/electrician-panel.jpg` | [StockSnap, "Electrician Electricity" by Michal Jarmoluk](https://stocksnap.io/photo/electrician-electricity-3A5FXM89OG) (960 px copy; the full size needs StockSnap's download button) | CC0 | 7 Dec 2026 |
| `stories/espresso-machine.jpg` | [Flickr, "Coffee Shop Cafeteria Restaurant Service Concept" by Rawpixel Ltd](https://www.flickr.com/photos/147875007@N03/32191471803) (2048 px copy) | CC0 | 7 Dec 2026 |
| `stories/red-pen-text.jpg` | [Flickr, "Red Pen and Text" by José Miguel S](https://www.flickr.com/photos/72704623@N02/30420633460) (2048 px copy) | CC0 | 7 Dec 2026 |
| `stories/lecture-hall.jpg` | [Flickr, "Newer Lecture Hall" by cogdogblog](https://www.flickr.com/photos/37996646802@N01/6288997) (2048 px copy) | CC0 | 7 Dec 2026 |
| `stories/hotel-reception.jpg` | [Flickr, "Hotel reception" by deniskostrzewa](https://www.flickr.com/photos/148472223@N04/32964880800) (2047 px copy) | CC0 | 7 Dec 2026 |
| `stories/computer-lab.jpg` | [Flickr, "Classroom" by westernhunan](https://www.flickr.com/photos/99865395@N05/9493920086) (2048 px copy) | CC0 | 7 Dec 2026 |
| `feed/drawing-tablet.jpg` | [StockSnap, "Wacom Computer" by Negative Space](https://stocksnap.io/photo/wacom-computer-LNYEQYRA6G) (960 px copy; the full size needs StockSnap's download button) | CC0 | 7 Dec 2026 |
| `feed/photo-prints.jpg` | [Flickr, "Photography Ideas Creative Occupation Design Studio Concept" by Rawpixel Ltd](https://www.flickr.com/photos/147875007@N03/32625007620) (2048 px copy) | CC0 | 7 Dec 2026 |
| `feed/laptop-camera-desk.jpg` | [Flickr, "black-and-white-coffee-cup-apple" by pixellaphoto](https://www.flickr.com/photos/137643065@N06/23697457474) (2048 px copy) | CC0 | 7 Dec 2026 |
| `feed/typing-sketchbook.jpg` | [StockSnap, "Keyboard Typing" by Messala Ciulla](https://stocksnap.io/photo/keyboard-typing-WTGTEOHQ8X) (960 px copy; the full size needs StockSnap's download button) | CC0 | 7 Dec 2026 |
| `feed/mixing-desk.jpg` | [Flickr, "Closeup of a Hand Adjusting Recording Studio Mixers" by Image Catalog](https://www.flickr.com/photos/132795455@N08/17086822477) (2048 px copy) | CC0 | 7 Dec 2026 |
| `feed/cafe-table-notes.jpg` | [StockSnap, "Work Bag" by Alejandro Escamilla](https://stocksnap.io/photo/work-bag-96E1A8F1CB) (960 px copy; the full size needs StockSnap's download button) | CC0 | 7 Dec 2026 |
| `feed/wireframe-sketches.jpg` | [StockSnap, "Sketch Drawing" by Wilfred Iven](https://stocksnap.io/photo/sketch-drawing-UM62EOZSRC) (960 px copy; the full size needs StockSnap's download button) | CC0 | 7 Dec 2026 |
| `feed/papers-and-laptops.jpg` | [StockSnap, "Writing Papers" by Helloquence](https://stocksnap.io/photo/writing-papers-Y01VDYAX63) (960 px copy; the full size needs StockSnap's download button) | CC0 | 7 Dec 2026 |
| `feed/colour-swatches.jpg` | [StockSnap, "Color Swatches" by Tim Sullivan](https://stocksnap.io/photo/color-swatches-VYSZEM4UWE) (960 px copy; the full size needs StockSnap's download button) | CC0 | 7 Dec 2026 |
