# Images

Self-hosted images for the site. The build turns each into WebP (see `src/images.js`), so add the best original you
have (JPG or PNG, at least 1200 px wide for photos). Folders:

- `stories/`: "This week" stories, named in `src/data/stories.json`.
- `feed/`: reading list items, named in `src/data/feed.json`.
- `roles/`: one per role, named in `src/data/roles.json` (shown beside the plan's summary).
- `sections/`: the fixed sections of the home page, named in `src/data/section-images.json`.
- `ads/`: direct-sold ads, named in `src/data/ads.json`, at twice the slot size (1456×180, 640×200, 600×500, 600×1200).
- `videos/`: each video course's own YouTube thumbnail, named in `src/data/videos.json`. Not added by hand:
  `scripts/video-thumbs.mjs` downloads them every week in the refresh (`docs/refresh.md`, step 6), and the build
  makes 160, 320 and 640 px WebP from them.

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
| `roles/designer-studio-desk.jpg` | [StockSnap, "Designer Art" by Bruce Mars](https://stocksnap.io/photo/designer-art-KMFUUDYLGA) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `roles/street-filming.jpg` | [StockSnap, "Photographer Camera" by Leeroy](https://stocksnap.io/photo/photographer-camera-LWKE5NGA77) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `roles/notebook-and-laptop.jpg` | [StockSnap, "Business Working" by Startup Stock Photos](https://stocksnap.io/photo/business-working-NCESTM3SB0) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `roles/developer-screens.jpg` | [StockSnap, "Woman Developer" by Christina Morillo](https://stocksnap.io/photo/woman-developer-64EKVZ4V2B) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `roles/calculator-and-notes.jpg` | [StockSnap, "Calculator Calendar" by Tevarak](https://stocksnap.io/photo/calculator-calendar-RFVHCUGML3) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `roles/workshop-trainer.jpg` | [StockSnap, "Woman Business" by Direct Media](https://stocksnap.io/photo/woman-business-MX1LRABBQP) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `roles/electrician-ladder-lights.jpg` | [Wikimedia Commons, "Shane Henning, electrician, installing new LED bulbs (52653265115).jpg" by NPS / Jacob W. Frank (Yellowstone National Park)](https://commons.wikimedia.org/wiki/File:Shane_Henning,_electrician,_installing_new_LED_bulbs_(52653265115).jpg) (2048 px copy) | Public domain | 9 Dec 2026 |
| `roles/barista-counter.jpg` | [StockSnap, "People Man" by Zachary Staines](https://stocksnap.io/photo/people-man-V5ZVS5WP3K) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `roles/desk-paperwork.jpg` | [StockSnap, "Laptop Work" by Matt Moloney](https://stocksnap.io/photo/laptop-work-BQLCXMHSHP) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `roles/whiteboard-plan.jpg` | [StockSnap, "Whiteboard Planning" by Startup Stock Photos](https://stocksnap.io/photo/whiteboard-planning-NQQ2PJW1JM) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `roles/contact-centre.jpg` | [Wikimedia Commons, "Ambassador Brink visits Contact Center of the Ministry of Reintegration of the Temporarily Occupied Territories, Feb. 2, 2024 - 53523507038.jpg" by U.S. Embassy Kyiv](https://commons.wikimedia.org/wiki/File:Ambassador_Brink_visits_Contact_Center_of_the_Ministry_of_Reintegration_of_the_Temporarily_Occupied_Territories,_Feb._2,_2024_-_53523507038.jpg) (2048 px copy) | Public domain | 9 Dec 2026 |
| `roles/one-to-one-window.jpg` | [Wikimedia Commons, "Pexels-photo-1181717.jpg" by Christina Morillo](https://commons.wikimedia.org/wiki/File:Pexels-photo-1181717.jpg) (2048 px copy) | CC0 | 9 Dec 2026 |
| `stories/lettering-sketch.jpg` | [StockSnap, "Writing Drawing" by Startup Stock Photos](https://stocksnap.io/photo/writing-drawing-Y2P39NGLLO) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `stories/jewellery-design-sketch.jpg` | [StockSnap, "Sketch Designer" by Bruce Mars](https://stocksnap.io/photo/sketch-designer-4PMI1YMWDY) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `stories/videographer-stairs.jpg` | [StockSnap, "People Man" by Steven Van](https://stocksnap.io/photo/people-man-6O7JXC5DC5) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `stories/cinema-camera-set.jpg` | [StockSnap, "Video Camera" by Jakob Owens](https://stocksnap.io/photo/video-camera-RW5R1EB5RC) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `stories/planner-writing.jpg` | [StockSnap, "Writing Hand" by Kristin Hardwick](https://stocksnap.io/photo/writing-hand-2FRRD2PUVA) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `stories/blog-post-typing.jpg` | [StockSnap, "Blogging Typing" by Negative Space](https://stocksnap.io/photo/blogging-typing-QBMFQAYA0W) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `stories/code-laptop-coffee.jpg` | [StockSnap, "Woman Developer" by Christina Morillo](https://stocksnap.io/photo/woman-developer-HMPNPRBUJ7) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `stories/code-over-shoulder.jpg` | [StockSnap, "Coding Programming" by Tirza van Dijk](https://stocksnap.io/photo/coding-programming-MJZPCHLERD) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `stories/spreadsheet-calculator.jpg` | [StockSnap, "Accounting Finance" by Wilfred Iven](https://stocksnap.io/photo/accounting-finance-JONMP7TPGK) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `stories/calculator-pencils.jpg` | [StockSnap, "Calculator Pencil" by Iryna Tysiak](https://stocksnap.io/photo/calculator-pencil-OQ5FRQT0ZR) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `stories/workshop-presenter.jpg` | [StockSnap, "Business Presenting" by Direct Media](https://stocksnap.io/photo/business-presenting-XDAR6MIG75) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `stories/sticky-note-training.jpg` | [StockSnap, "Woman Business" by Direct Media](https://stocksnap.io/photo/woman-business-GDRASWWKFQ) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `stories/electrician-socket.jpg` | [StockSnap, "Electrician Electricity" by Michal Jarmoluk](https://stocksnap.io/photo/electrician-electricity-QJ55PI34SY) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `stories/builder-tool-belt.jpg` | [StockSnap, "Construction Worker" by Leeroy](https://stocksnap.io/photo/construction-worker-6B70C91911) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `stories/busy-cafe-counter.jpg` | [StockSnap, "Business Establishments" by Rob Bye](https://stocksnap.io/photo/business-establishments-3QX7WQCK52) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `stories/restaurant-kitchen-pass.jpg` | [StockSnap, "Restaurant Kitchen" by Michael Browning](https://stocksnap.io/photo/restaurant-kitchen-0HCMIT272C) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `stories/desk-calendar.jpg` | [StockSnap, "Calendar Display" by Jeff Sheldon](https://stocksnap.io/photo/calendar-display-ZI905NZJY1) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `stories/lever-arch-files.jpg` | [StockSnap, "File folders Business" by Michal Kulesza](https://stocksnap.io/photo/filefolders-business-6RHKEELJ8F) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `stories/whiteboard-flowchart.jpg` | [StockSnap, "Flowchart Whiteboard" by Startup Stock Photos](https://stocksnap.io/photo/flowchart-whiteboard-CDC8HFPYWR) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `stories/operator-headset.jpg` | [Wikimedia Commons, "FEMA - 7976 - Photograph by Mark Wolfe taken on 05-14-2003 in Tennessee.jpg" by Mark Wolfe / FEMA](https://commons.wikimedia.org/wiki/File:FEMA_-_7976_-_Photograph_by_Mark_Wolfe_taken_on_05-14-2003_in_Tennessee.jpg) (2048 px copy) | Public domain | 9 Dec 2026 |
| `stories/call-team-cubicles.jpg` | [Wikimedia Commons, "FEMA - 37641 - FEMA operations center, TRO, in Louisiana.jpg" by Jacinta Quesada / FEMA](https://commons.wikimedia.org/wiki/File:FEMA_-_37641_-_FEMA_operations_center,_TRO,_in_Louisiana.jpg) (2048 px copy) | Public domain | 9 Dec 2026 |
| `stories/team-briefing.jpg` | [StockSnap, "Business Team" by Direct Media](https://stocksnap.io/photo/business-team-W6PNBNYHM6) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |
| `stories/team-table-meeting.jpg` | [StockSnap, "Team Meeting" by Startup Stock Photos](https://stocksnap.io/photo/team-meeting-VQXYE2ZEHC) (960 px copy; the full size needs StockSnap's download button) | CC0 | 9 Dec 2026 |

| `stories/creative-studio-loft.jpg` | [StockSnap, "Decor Design" by Bench Accounting](https://stocksnap.io/photo/decor-design-60RZGXHD06) (960 px copy; the full size needs StockSnap's download button) | CC0 | 11 Dec 2026 |
| `stories/film-clapperboard.jpg` | [StockSnap, "Film Production" by Jakob Owens](https://stocksnap.io/photo/film-production-1AZJAEK56X) (960 px copy; the full size needs StockSnap's download button) | CC0 | 11 Dec 2026 |
| `stories/laptops-side-by-side.jpg` | [StockSnap, "Coworker Working" by Burst](https://stocksnap.io/photo/coworker-working-QEUHCFGQNP) (960 px copy; the full size needs StockSnap's download button) | CC0 | 11 Dec 2026 |
| `stories/graduate-smiling.jpg` | [StockSnap, "Education Graduation" by Candace McDaniel](https://stocksnap.io/photo/education-graduation-XAL3MIM3OC) (960 px copy; the full size needs StockSnap's download button) | CC0 | 11 Dec 2026 |
| `stories/chalkboard-abc.jpg` | [StockSnap, "School Books" by Krzysztof Puszczyński](https://stocksnap.io/photo/school-books-S059QDGBOG) (960 px copy; the full size needs StockSnap's download button) | CC0 | 11 Dec 2026 |
| `stories/maths-workbook.jpg` | [StockSnap, "Math Equation" by Snufkin](https://stocksnap.io/photo/math-equation-GQ1ZPF01BL) (960 px copy; the full size needs StockSnap's download button) | CC0 | 11 Dec 2026 |
| `stories/builder-new-house.jpg` | [StockSnap, "Construction Builder" by Michal Jarmoluk](https://stocksnap.io/photo/construction-builder-A5Q1BUP3OF) (960 px copy; the full size needs StockSnap's download button) | CC0 | 11 Dec 2026 |
| `stories/calipers-wood.jpg` | [StockSnap, "Calipers Carpenter" by James Frid](https://stocksnap.io/photo/calipers-carpenter-GWIDWSKJJJ) (960 px copy; the full size needs StockSnap's download button) | CC0 | 11 Dec 2026 |
| `stories/housekeeping-trolley.jpg` | [Flickr, "Housekeeping" by Daquella manera](https://www.flickr.com/photos/62518311@N00/17814447566) (2048 px copy) | CC0 | 11 Dec 2026 |
| `stories/hotel-sign.jpg` | [StockSnap, "Hotel Sign" by Ryan McGuire](https://stocksnap.io/photo/hotel-sign-1FDAA51CC0) (960 px copy; the full size needs StockSnap's download button) | CC0 | 11 Dec 2026 |
| `stories/palma-cathedral.jpg` | [Flickr, "Palma Cathedral" by puffin11uk](https://www.flickr.com/photos/48125931@N00/38117151092) (2048 px copy) | CC0 | 11 Dec 2026 |
| `stories/site-plans-hi-vis.jpg` | [StockSnap, "Construction Blueprint" by Burst](https://stocksnap.io/photo/construction-blueprint-BZ4FJO6KZE) (960 px copy; the full size needs StockSnap's download button) | CC0 | 11 Dec 2026 |
| `stories/phone-call-waiting.jpg` | [StockSnap, "Phone Call" by Direct Media](https://stocksnap.io/photo/phone-call-6WFSVFZQ9F) (960 px copy; the full size needs StockSnap's download button) | CC0 | 11 Dec 2026 |
| `stories/trip-planning-map.jpg` | [StockSnap, "Background Travel" by Chatree Petjan](https://stocksnap.io/photo/background-travel-HJGIY622S1) (960 px copy; the full size needs StockSnap's download button) | CC0 | 11 Dec 2026 |
| `stories/desk-handshake.jpg` | [StockSnap, "Work Business" by Kristin Hardwick](https://stocksnap.io/photo/work-business-J5LXKNDREC) (960 px copy; the full size needs StockSnap's download button) | CC0 | 11 Dec 2026 |

### Video thumbnails (`videos/`)

These aren't CC0: each is the channel's own thumbnail for the video its playlist opens with, shown only on that
course's card, next to a link to the playlist on YouTube, the way YouTube shows it. They're saved here rather than
loaded from YouTube so no visitor's address reaches Google, refreshed every week and deleted after 30 days without a
refresh, per YouTube's developer policies. Each card's credit names the channel; the footer of the videos section says
the thumbnails are YouTube's.

| File | Source | Fetched |
| --- | --- | --- |
| `videos/google-ai-essentials.jpg` | Grow with Google, first video of [Google AI Essentials](https://www.youtube.com/playlist?list=PLTZYG7bZ1u6odEjsbShM_-zrzrgiBlm7I) | weekly, see `thumb.fetched` |
| `videos/openai-academy.jpg` | OpenAI, first video of [OpenAI Academy](https://www.youtube.com/playlist?list=PLOXw6I10VTv-b--yfoyxalr34VJ1ouY6_) | weekly, see `thumb.fetched` |
| `videos/ai-fluency-framework-and-foundations.jpg` | Anthropic, first video of [AI Fluency](https://www.youtube.com/playlist?list=PLf2m23nhTg1NjL3-jL3s0qZCYzO07ZQPv) | weekly, see `thumb.fetched` |
| `videos/microsoft-365-copilot-training.jpg` | Microsoft Support, first video of [Microsoft 365 Copilot Training](https://www.youtube.com/playlist?list=PLOMhzCoazpNFjJ7HL_vQLdo_mLzuc90Z2) | weekly, see `thumb.fetched` |
| `videos/make-ai-work-for-you.jpg` | Grow with Google, first video of [Make AI Work for You](https://www.youtube.com/playlist?list=PLTZYG7bZ1u6pjtxBt4IQxPTYVH7J2dwOo) | weekly, see `thumb.fetched` |
