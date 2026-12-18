# Fen View Motors — The Teardown Bay

Static concept. Serve this directory with `python -m http.server 8000` and open the root URL. No build, database, keys or third-party requests needed. Deploy index.html, styles.css, app.js, js/, img/ and fonts/ together. Exclude shots/ (QA only) and this document.

## Evidence and limits

Business facts follow the supplied Fen View Motors research brief, checked 18 December 2026, not a fresh lookup. Recheck listing, rating and seasonal hours before commercial use.

- [Google listing and reviews](https://www.google.com/maps?cid=14333079900022551750): business name, March address, telephone, weekday opening hours, weekend closure, Christmas Eve caveat, accessibility, payment methods, appointments and 4.9 from 105 reviews. The live guide uses Europe/London and normal weekly hours, not a live holiday feed.
- Google reviewers: Jamye Thomas (Skoda Yeti CV boot and engine management light), Jerry Pank (Peugeot Partner DPF), Lee Lambert (repairs for an MOT), Tony Hill (necessary work and servicing), Ashley Green (Steve and older/newer vehicles), Sasha Leney (explanations), stickinsect100 and Julian Shepherd (trust). Quoted fragments retain original wording. The brief cites the DVSA active station list; the site describes repairs only.
- Top Rated Garages, December 2026 entry for Fen View Motors: car repairs, diagnostics and persistent fault-finding. No direct URL supplied.
- The unbranded car, lift, mechanical layout and part descriptions are illustrative, not a specific customer's vehicle, a repair manual or a full workshop service list. The brief mentions brakes but supplies no named brake example. Where no specific job is documented the inspector refers to general repair/diagnostic feedback or invites a call, not a past job.
- Three.js r128 UMD (MIT), supplied locally. Barlow, Barlow Condensed and IBM Plex Mono via Google Fonts, served locally with OFL licences in fonts/.
- `img/favicon.svg` and `img/og.jpg` (a 1200×630 crop of the desktop hero) are the site icon and social share image.

## Teardown Bay interactions

- “What's it doing?” maps six symptoms to named assemblies, not whole systems. The system buttons indicate the areas involved. Notes use the supplied sources above; the starting checklist is general guidance, not a customer story. MOT time refers only to repairs.
- The eight-step tour runs from Engine to Cabin at 3.5 seconds per stop. Back/Next restart the interval if playing. Pause holds the current stop. Done, Escape or orbiting ends the tour with the current inspection retained; manual selection takes over. Moving the slider or using the toggle drops an active guided focus.
- Under reduced motion the tour is manual, transitions are instant and highlighting is steady. Otherwise highlights breathe twice over 2.5 seconds.

## V3 — five-door inspection model

- `js/car3d.js` builds curved body skins and wheel wells, four separate side doors, a glazed lifting hatch, profiled tyres, split spokes, projector lights and hydraulic runways. Smooth indexed skins are baked into one vertex-coloured buffer per moving assembly. A per-vertex finish controls reflections from six locally drawn 128 × 128 studio cards. No model files, network textures or new dependencies.
- The yellow focus pill names the active system(s), or MOT time for the four-system checklist. Selected parts render ahead of obstructions with a bright edge; other geometry switches to slate. Clear restores the original shared material and reassembles. The focus effect is illustrative, not an indication of fault severity. Arrow keys and horizontal drags orbit; vertical touch remains available for scrolling.
- At the initial angle (−0.68 radians, assembled, reduced motion), Playwright Chromium with SwiftShader reported **50 calls / 107,118 triangles per visible stage**, previously **48 / 41,670**. Measured by wrapping the local Three.js renderer in the test browser only, reading `renderer.info.render` after the real render. The extra calls are the second pair of doors. Offscreen views suspend rendering. Counts are not a physical-phone frame-rate benchmark.
- `index.html` has AutoRepair structured data based on the supplied business facts, plus the Services link, review-backed job sheet, MOT repair limitation and telephone checklist. Keep the public URL in the structured data and canonical metadata in sync if the concept moves.
- `shots/v3/` contains viewport-only QA captures: hero, Engine light and tour on desktop and phone, desktop exploded and a 320px Engine light view. The existing social share image predates this model.

## Checks

V3 QA: Playwright Chromium, DPR 1, normal and reduced motion at all three sizes below. Checked the six symptom part lists, eight systems, eight tour stops, material restoration, menu, slider, orbit, keyboard, projected brake-disc tap and fallback. Reviewed the full focus sequence at 390px and 1440px. A simulated vertical touch over the hero scrolled the page. For repeatable raycasts, target a visible solid disc in the exploded view; a tyre’s bounding-box centre can fall between spokes.

Use Chromium with WebGL (headless Playwright may need `--enable-unsafe-swiftshader`). Check at 320×640, 390×844 and 1440×900 with device scale factor 1. Confirm one H1, no horizontal scroll, no console errors, visible credit and call links. Try drawer close, Escape and a navigation link. Drag sideways or focus the canvas and use arrow keys. Tap an assembly in the teardown, check its yellow highlight and inspection text. Try all eight systems, the slider with Home/End, and Explode/Reassemble. Repeat with reduced motion: rotation should stop and the toggle should be instant. With WebGL disabled the text inspector remains available. Check London time on a weekday at 08:30 and 17:30 and at weekends. Screenshots in shots/ use reduced motion for repeatable framing.
