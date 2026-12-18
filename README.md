# Fen View Motors — The Teardown Bay

Static concept. Serve this directory with `python -m http.server 8000` and open the root URL. No build, database, keys or third-party requests needed. Deploy index.html, styles.css, app.js, js/ and fonts/ together. Exclude shots/ (QA only) and this document.

## Evidence and limits

Business facts follow the supplied Fen View Motors research brief, checked 18 December 2026, not a fresh lookup. Recheck listing, rating and seasonal hours before commercial use.

- [Google listing and reviews](https://www.google.com/maps?cid=14333079900022551750): business name, March address, telephone, weekday opening hours, weekend closure, Christmas Eve caveat, accessibility, payment methods, appointments and 4.9 from 105 reviews. The live guide uses Europe/London and normal weekly hours, not a live holiday feed.
- Google reviewers: Jamye Thomas (Skoda Yeti CV boot and engine management light), Jerry Pank (Peugeot Partner DPF), Lee Lambert (repairs for an MOT), Tony Hill (necessary work and servicing), Ashley Green (Steve and older/newer vehicles), Sasha Leney (explanations), stickinsect100 and Julian Shepherd (trust). Quoted fragments retain original wording. The brief cites the DVSA active station list; the site describes repairs only.
- Top Rated Garages, December 2026 entry for Fen View Motors: car repairs, diagnostics and persistent fault-finding. No direct URL supplied.
- The unbranded car, lift, mechanical layout and part descriptions are illustrative, not a specific customer's vehicle, a repair manual or a full workshop service list. The brief mentions brakes but supplies no named brake example. Where no specific job is documented the inspector refers to general repair/diagnostic feedback or invites a call, not a past job.
- Three.js r128 UMD (MIT), supplied locally. Barlow, Barlow Condensed and IBM Plex Mono via Google Fonts, served locally with OFL licences in fonts/.
- `img/favicon.svg` and `img/og.jpg` (a 1200×630 crop of the desktop hero) are the site icon and social share image.

## Checks

Use Chromium with WebGL (headless Playwright may need `--enable-unsafe-swiftshader`). Check at 320×640, 390×844 and 1440×900 with device scale factor 1. Confirm one H1, no horizontal scroll, no console errors, visible credit and call links. Try drawer close, Escape and a navigation link. Drag sideways or focus the canvas and use arrow keys. Tap an assembly in the teardown, check its orange highlight and inspection text. Try all eight systems, the slider with Home/End, and Explode/Reassemble. Repeat with reduced motion: rotation should stop and the toggle should be instant. With WebGL disabled the text inspector remains available. Check London time on a weekday at 08:30 and 17:30 and at weekends. Screenshots in shots/ use reduced motion for repeatable framing.
