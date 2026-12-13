# Project memory

Read this file and `AGENTS.md` before continuing work. Update this record when
the owner changes direction, makes a decision, or requests new work. Record
decisions and outcomes without credentials or private runtime data.

## Owner requests, 2026-11-05

- Read and understand the entire project before making changes.
- Run the website first so the owner can review it and give visual feedback.
- This is the website for Sri Vari Padalu Academy, a classical dance and music
  academy in West Marredpally, Secunderabad.
- Improve the UI and UX using the installed design and anti-slop skills. The
  owner has authorized implementation, not just a design proposal.
- Use `https://github.com/deekshitvegi/sri-vari-padalu-academy` and push completed
  changes there. Make frequent, focused commits for meaningful improvements.
  Keep the existing history and use normal pushes.
- Maintain this `codex.md` file as conversation memory across context compaction
  and future sessions.
- Follow-up clarification: the owner explicitly wants a fully interactive,
  animated, dynamic site with a visually engaging interface. Do not interpret
  anti-slop as removing motion or producing a static-looking result. Keep the
  calmer visual foundation and add responsive interactions, scroll reveals,
  gallery transitions, and page entrances. Honor reduced-motion preferences.
- The owner supplied these motion/design references and said this is the level
  of interaction expected. Inspect the actual references before deciding the
  next art direction; the current editorial pass is a first iteration.
  - https://x.com/viktoroddy/status/2117959947204092218
  - https://x.com/AldegadWildKim/status/2118284067380834597
  - https://x.com/rosemoni18/status/2118118824625197379
  - https://x.com/spect3ral/status/2118265063790317712
  - https://x.com/I_am_Aiabir/status/2118180756698923263
- The owner specifically loves this navbar and wants its interaction style:
  https://x.com/Matthias_Oel/status/2117997366775288216 . The visible reference
  is a compact dark floating bar with a shared expanding panel, thumbnail rows,
  rounded active items, and smooth changes between menu sections. Adapt the
  morphing mega-menu interaction to the academy rather than copying its labels.

## Owner requests, 2026-11-21

- Open a preview of the project as an artifact. Cloud localhost is not
  reachable by the owner, so full-page desktop (1440px) and phone (390px)
  captures of all nine public pages were published as a private claude.ai
  artifact with a before/after switch.
- Remove em-dashes from the site.
- "Most of the site still looks like AI slop." Remove it. The owner still wants
  the interactive navigation, hero switcher, enquiry drawer and motion.

## Owner requests, 2026-12-02

- "I still don't see crazy scroll animations in the site. Like a professional 3D
  web designer you have to do it to make it look cool too!" The owner wants
  bold, 3D, scroll-driven motion, not just gentle fade-ins.
- Use the pick-model-and-effort skill so usage lasts longer: keep design and
  code on the main model; hand test runs and page sweeps to cheaper helpers.

- Follow-up the same day: "merge it into main" (done: fast-forward of
  `claude/vibrant-wright-wrtnt6` to `main`, d4f101d). Then: "it looks good but
  not cool enough". The owner wants product-site level 3D and transitions (the
  Lando Norris site, Apple AirPods pages) and allowed Blender, Three.js or WebGL.

- Follow-up the same day: "No this doesn't look cool enough", "I don't mind you
  rebuilding the site completely if you can do it in a cool way", and "don't
  change the content while you're at it". Rebuild presentation and motion only:
  keep every word, photo, field and section order as they are.

- Follow-up: "make it more crazier". Pushed motion further, content unchanged.

- Later request (same day), with the kneeling portrait attached: "keep this
  image". The owner allows new site colours, other photos from the academy's
  Google Maps listing, and Higgsfield, Blender or Three.js for 3D. The site must
  be mobile-first and work well on every device, with award-site scroll motion.
  The owner asked for options with examples before a completely different
  direction, wants finished work pushed to `main`, and wants many commits (keep
  them real and focused per `AGENTS.md`; never pad). `main` was fast-forwarded to
  the branch after all checks passed. Four directions were published as live
  demos for the owner to choose from: the current temple night build, a 3D
  temple corridor walk, a bright festival poster with kinetic type, and flowing
  WebGL silk. Wait for the owner's choice before rebuilding in one of them.

- Feedback on the temple option: "I want it to look fully realistic". Shapes
  built in Three.js cannot look real. Four photographic stills (corridor in
  16:9 and 9:16, carved dancer pillar, sanctum with an empty arch niche) were
  made with Higgsfield (`gpt_image_2_6`, high, 2k; 8 credits). Option A in the
  options artifact is now a photographic walk built from them, with the real
  kneeling portrait placed in the sanctum niche. The full build would scrub a
  rendered walk-through video with scroll (about 130 to 160 credits per
  10-second 1080p clip; one laptop and one phone version). The temple is an
  atmospheric setting, not the academy's building; student and teacher photos
  stay real.

- The owner pointed to https://motionsites.ai/ (Viktor Oddy's template library,
  the same designer as the first reference) for better examples. What it shows:
  scroll-animated sites scrub an AI-rendered video (Higgsfield) or its image
  sequence behind editable type, with no text in the video; "3D sites" turn one
  photo into views from several angles, then into a textured GLB with an
  image-to-3D tool, shown in Three.js with tone mapping. Closest references:
  Forge Gate (photoreal fire-lit gate, giant type, numbered chapters) and the
  coin, cookie and creature 3D pages (one realistic object turning with scroll
  over bold type). Use them for technique and level, not to copy designs.
- The option demos now scroll inside their own full-screen panel; before, they
  could stay stuck on the first frame in the preview.

- "Try some other approach, look into more motionsites.ai and give me more
  ideas." Seven further directions were published on an ideas page in the
  options artifact, each tied to a motionsites reference: 1 lighting the lamp
  (Lumen & Wick), 2 a bronze dancer turning (Crimson Rite), 3 a ghungroo macro
  film (Solvane), 4 a globe of the 25 real gallery photos (Photo Globe, Card
  Story; live demo), 5 the portrait drawn in kolam dots (Noa, Kai Linh; live
  demo), 6 an endless zoom ending on the real portrait (Infinity Zoom), 7 an
  ensemble procession cut from real photos (Runway Walk). Concept stills for
  1 to 3 cost 6 credits; the ghungroo cut-out 2. Total Higgsfield spend so far
  about 16 credits. Wait for the owner's pick.

- The owner liked a sheet of eight motionsites references and picked all eight:
  Mons (cut-out dancer in front of a giant word), Noa (portrait made of dots
  with a count to 100), Orvel (liquid melt into a 3D product), Photo Globe,
  Runway Walk, Sanctum Gate, Solvane macro and Sphere Gallery. A combined,
  scrollable homepage preview (`preview-mix.html` in the options artifact) uses
  real content throughout: Higgsfield background removal cut out the kneeling
  portrait and six single-dancer gallery photos (14, 17, 18, 20, 21, 24); a
  textured 3D ghungroo came from Meshy v7 image-to-3D (38 credits, about 42,000
  triangles; textures re-encoded to 1024px JPEG, served as embedded glTF JSON
  because artifacts do not serve .glb). The model's back was invented from one
  photo, so it sways around its front. Higgsfield spend so far about 54 credits.

- "Build it into the real site and push to main." The eight references are now
  the real homepage (see the eight-scene checkpoint below).

- "The hologram thing doesn't look like the one from motionsites.ai, and the
  globe images thing too." The loader's flat dot grid became a dense particle
  hologram that streams out of a counting ring (as in Noa), and the gallery's
  flat CSS cards became a solid WebGL sphere of curved photo tiles (as in
  Photo Globe). Both rebuilt before the first push.

- Reviewing the scrollable preview: "what's with these black lines?" Every
  second opening bar stayed over the hero after the page was resized across
  900px (the scroll scenes rebuild, and GSAP read the bars' CSS offset as a
  pixel x); fixed by resetting x. The owner did not like the portrait melt
  into the ghungroo, so the ghungroo now drops in from above into warm light
  instead, with no portrait in that scene.

## Owner requests, 2026-12-03

Reviewing the preview with five screenshots, the owner asked for:

- No blank space after the opening; start the next scene earlier. The sections
  after it, up to "Our students on stage" (about over bells, temple chapters),
  were not liked. The three discipline buttons in the opening did nothing.
- The procession went blank after the last student.
- The gallery should start as the globe, then become the photo grid, and each
  photo should open in a preview that closes with a close button or a click
  anywhere else.
- "Is there any better or cool way" to show the teachers.
- More 3D models were allowed, to separate Bharatanatyam, Kuchipudi and
  Sangeetham.
- An opinion on the colours ("the maroon color and the light yellow part").
- "A part of the page where youtube videos or live streams can be played live
  in the browser."

## Implementation checkpoint

### Chapters, teacher deck and Watch, 2026-12-03 (sixth pass)

Supersedes the ghungroo, about-over-bells and temple notes in the fifth pass.
Homepage order: opening, What we teach (chapters), procession, gallery globe,
Watch, teachers, class times, red closing.

- Opening: the discipline tabs are links to `#learn-<slug>`. A document click
  handler in `site-motion.tsx` scrolls (Lenis when present) to the point in the
  pinned chapters where that chapter is fully shown (`chapterTarget`), and a
  hash landing uses the same target.
- Chapters (`discipline-chapters.tsx`): one pinned chapter per program, 100%
  scroll each, with its own Meshy model (`OBJECTS` by slug: ghungroo, the
  Kuchipudi brass plate and pot, the tanpura; poses `bells`/`plate`/`upright`).
  The first model drops in while the section scrolls into view (`scenes.enter`),
  so there is no blank gap. Leaving objects spin away and shrink; copy
  crossfades one after another. A program without a model shows its photo.
  Long names: the copy headings are sized to their column (Bharatanatyam is
  about 6.2em wide in Anton). The name is the link to its program page (the
  owner chose this over a separate "Program details" link), and what students
  learn is one plain line of small text with gold dots between the points (the
  owner chose this over rounded boxes). Each dot is a character joined to the
  words beside it, so a wrapped line never starts or ends with a dot.
- Procession: pin length follows the number of dancers and ends as the last
  one arrives.
- Gallery globe: starts as a formed sphere, flattens to the wall between 50% and
  82% of the pin (`GLOBE_FLAT` in `motion.ts`); invisible buttons sit over the
  WebGL wall (`--wall-*` variables, `data-flat`) and open `PhotoPreview`
  (`photo-preview.tsx`, also used by the Gallery page). A click outside the
  visible picture, the close button or Escape closes it; arrows step.
- Teachers: a deck of arched portraits. Pinned, each teacher gets one unit of
  scroll (a pause, then the swap): the front card is thrown off the side the
  deck sits nearer, the rest move up, and the details and large outlined number
  crossfade. Phones put the deck above the details; wide and short landscape
  screens put the details on the left. Static: three arched cards in a row.
- Watch (`watch-stage.tsx`, `watch.css`, also the Gallery page's Videos): see
  the README. Live status is not detected (scraping YouTube's live page was
  unreliable and the Data API needs a key), so the Academy livestream item
  embeds `live_stream?channel=` and its note says what YouTube shows when the
  channel is offline. Feed entries with 0 views (scheduled or offline streams)
  are left out. The academy's channel is the default; an empty saved value is
  upgraded to it through `legacy-copy.ts`.
- This cloud container's Workers emulator cannot reach YouTube (its outbound
  TLS does not trust the proxy), so `/api/youtube-feed` and thumbnails are empty
  in local checks here; browser checks feed real channel data through
  Playwright routes instead. The preview artifact's CSP blocks YouTube frames,
  so the preview shows real titles and thumbnails and explains that videos play
  on the real site.
- Colours: the owner approved keeping maroon and gold with two refinements.
  `--night` moved from #12040a to #1c0710 so the dark run (chapters, globe,
  Watch, interior page heroes) stays maroon rather than black, and `--jasmine`
  moved from #efe7dd to the warmer ivory #f6eddc (opening, teachers, class
  times). Text contrast stays at 5.6:1 or more on both.
- The owner asked to hide "Kanchipuram Mangala gowri silks commercial ad"
  (jSfLCgxTmL8) from the channel list. `hiddenChannelVideos` holds hidden video
  IDs; content saved before it existed gets the default list containing that
  ad. The admin's **Channel videos on the website** list shows each recent
  upload with a tick box and the same status the Watch list uses. YouTube's
  uploads playlist cannot be filtered, so the ad remains inside it.

Verification: lint, TypeScript and 15 tests; `tests/video-api-smoke.mjs`
against the dev server; 28 interaction checks at 1440x900 and 390x844; the
scroll-scene checks (chapters one at a time, procession, globe in WebGL to the
wall, teacher deck in turn, Watch screen settles, four scenes pinned on phones,
pause removes WebGL and shows every chapter); no overflow or clipped headings
or buttons in 45 route and size checks; jump links and photo previews on
desktop, phone and reduced motion. YouTube playback was seen loading on
desktop Chromium; headless mobile emulation was refused by YouTube, and real
phones were not tested.

### Eight-scene homepage, 2026-12-02 (fifth pass)

Supersedes the opening, programs, stage-photo and loader notes in the third and
fourth passes below. Content fields are unchanged; `hero-webgl.tsx` and
`title-window.ts` were removed.

- Order: opening (Mons), ghungroo (Orvel), about over bells (Solvane), temple
  chapters (Sanctum Gate), procession (Runway Walk), gallery globe (Photo Globe
  and Sphere Gallery), then teachers, class times and the red closing. The
  first-visit loader is the Noa reference.
- Opening (`discipline-stage.tsx`, `stage.css`): `home.sculptureImage` (falls
  back to the real portrait) is the cut-out, `object-fit: contain` passed as a
  style prop because `<Image fill>` sets cover inline. Pointer parallax writes
  `--px`/`--py`; it is applied with the CSS `translate` property on elements GSAP
  never animates (`.stage-word-drift`, the dancer `img`, stripe `::before`),
  because GSAP sets inline `translate: none` on what it animates. Centre with
  margins for the same reason.
- Pinned scenes: `site-motion.tsx` sets `data-live` on a section when it pins
  it, and CSS switches from the stacked static layout to the pinned one. WebGL
  components read progress from `scenes` in `app/motion.ts` and set
  `data-gl="on"` on their first frame; CSS then hides the DOM fallback.
- Ghungroo (`ghungroo-stage.tsx`): the Meshy GLB drops in from above the
  frame, swings to rest and lights up over a CSS glow (`.ghungroo-glow`). The
  portrait melt was removed at the owner's request.
  Labels spread on wide screens with three or fewer programs, otherwise they
  stack and take turns. Fallback: `public/academy/3d/ghungroo.webp`.
- Temple: chapters crossfade (pin length 90% per chapter). Corridor has a
  separate 9:16 still for phones (`.is-phone`/`.is-wide`). The real kneeling
  portrait sits in the sanctum niche on the last chapter. Phones under 760px
  tall hide the chapter photo card. `--header-clear` (96px, 132px at 620px and
  below) keeps headings clear of the fixed header.
- Procession: six cut-outs (`public/academy/procession/*.webp`) placed by
  scroll progress (x, y, scale, z-index).
- Gallery globe (`globe-stage.tsx`): one BufferGeometry of 4x4-patch tiles in
  nine latitude bands to +-76 degrees, all photos in one 256px-cell atlas. The
  vertex shader blends scatter -> sphere (spin with scroll and pointer) -> 5-
  column wall; repeat tiles collapse as the wall forms. Back faces drawn at 35%.
  The `<Image>` cards stay for alt text and are the fallback.
- Loader (`app/hologram.ts`, `route-curtain.tsx`): raw WebGL, additive points.
  Points are sampled from the portrait by brightness and edges (about 20,000 on
  phones, 46,000 wide), orbit the count ring while it fills, then fly into the
  portrait over 1.25 s before the curtain lifts. The hologram owns its canvas
  so React StrictMode's double effect cannot lose a context React still holds.
  The motion fallback in `site-motion.tsx` waits 5 s for it.
- Workers types override `Element.prepend`; use `insertBefore`.

Verification: lint, TypeScript and 14 tests pass. Browser checks (headless
Chromium with SwiftShader WebGL): 30 interaction checks at 1440x900 and
390x844; the scroll-scene checks (loader once per session, ghungroo labels,
chapters one at a time, procession walking, globe drawn in WebGL from globe to
wall, all four scenes pinned on phones without sideways scroll); no overflow or
clipped headings/buttons in 45 route and size checks.

### Crazier pass, 2026-12-02 (fourth pass)

- Opening exit: instead of the arch opening out, the photo bursts into gold
  dust (a `THREE.Points` grid over the arch, about 36,000 grains on desktop and
  11,500 on phones, coloured from the current photo in the vertex shader). Grains
  leave at staggered moments, spiral out, rise and rush toward the camera; the
  plane fades as they take over. Driven by `heroScroll.exit` while pinned, or by
  the scroll-out on narrow screens. The ghungroo flies off the top.
- `SplitWords` has a `chars` mode (letters in `aria-hidden` spans plus one
  `.sr-only` copy of the text). Section headings, the statement, teachers,
  closing and footer headings use it; `site-motion.tsx` assembles the letters
  out of a random 3D scatter, scrubbed from "top 98%" to "clamp(top 50%)".
- `--scroll-shift` on `<html>` (set from scroll velocity, settles to 0) splits
  display type into red and cyan text-shadow fringes.
- `cursor.tsx` also draws falling gold dust from pointer movement on a fixed
  canvas (`.cursor-dust`), mouse only.
- Program panels play a short `band-punch` keyframe when they open; the
  stage-photo cut-out rotates slightly as it zooms.

### Cinematic rebuild, 2026-12-02 (third pass)

Content, photos and section order are unchanged; wrappers and styles changed.

- Opening (`hero-webgl.tsx`, `stage.css`): giant light-weight Spectral title
  beside a temple-arch window (`.discipline-photo-frame` is the arch shape and
  the fallback). WebGL draws the arch with a gold outline; the photo first
  appears as a bronze relief (brightness used as height, lit by a moving lamp),
  then comes to life from the feet up behind a gold edge. The pointer leaves
  water ripples; clicks and discipline changes send bigger ones. On wide screens
  with WebGL the stage is pinned for 110% of the viewport: the headline words
  fly past the camera and the arch opens to fill the screen. `heroScroll` in
  `app/motion.ts` passes that scroll progress to WebGL. The ghungroo sits at the
  arch's foot.
- Programs (`home-experiences.tsx`, `home.css`): photo panels form an accordion
  beside the heading and details. On wide, tall screens (900px+, 700px+ high)
  the section is pinned and scroll opens each program; choosing a panel scrolls
  to its place (`PROGRAM_SCROLL_EVENT`, `PROGRAM_PICK_EVENT`).
- Stage photo (`app/title-window.ts`): a canvas cuts the archive title out of a
  dark panel and zooms through the thickest stroke near the middle until the
  photo fills the screen; then the real heading and links arrive.
- Chapters: `.home-night` (statement, closing invitation) and `.home-light`
  (teachers and class times, a rounded card over the stage photo). Over a
  teacher row, that teacher's portrait follows the pointer (`.faculty-float`).
- Inner pages (`pages.css`): full-height openings with giant titles; on wide
  screens the photo folds into a temple arch while pinned for 60%.
- Global: first-visit loader (the temple-border curtain counts up while the
  opening loads, `data-loader` set before paint in `layout.tsx`, once per
  session); `CURTAIN_LIFT_EVENT` starts the opening; a pointer ring with
  magnetic buttons (`cursor.tsx`, mouse only). Everything is off for reduced
  motion and Pause animations.

### WebGL opening and page curtain, 2026-12-02

`app/components/hero-webgl.tsx` draws the opening photo with Three.js. A noise
dissolve with a burning gold edge changes photos between disciplines; the photo
bends and splits colour under the pointer, swings in tilted on load, and waves
and tips back as the opening scrolls away. A procedural 3D ghungroo (gold bells
on a maroon velvet band with red ties) drops in over the photo's top-right
corner (bottom-right on phones), turns with the pointer, spins on each
discipline change, and flies at the camera on scroll. The real photo stays in
the page for screen readers, layout and as the fallback; `data-webgl` on
`.discipline-stage` hides it only while WebGL shows it ("loading", "on"), and
"fallback" shows it again if loading takes over 2.5 seconds. Reduced motion,
Pause animations, missing WebGL 2 or any load error leave the plain photo. The
component finds the stage and frame through the DOM because the parent's refs
are not attached when its layout effect runs. `webglHeroEnabled()` in
`app/motion.ts` tells `site-motion.tsx` to leave the photo's reveal, tilt and
exit to WebGL. The render loop stops when the opening is off screen or the tab
is hidden.

`app/components/route-curtain.tsx` adds page transitions: a maroon curtain
edged with temple borders rises, the next page loads underneath, and it lifts
away while the new title flips in (`data-curtain` on `<html>` delays the
opening). It cancels internal link clicks in the capture phase so a Link's own
click handler (closing menus) still runs. Enquiry links (`data-enquiry`), new
tabs, modified clicks, same-page links, editor routes and reduced motion
navigate normally.

To review WebGL headlessly, launch Chromium with `--use-angle=swiftshader
--enable-unsafe-swiftshader`. Software rendering is slow, so judge timing with
a slowed clock (scale `performance.now`, `requestAnimationFrame` timestamps and
`setTimeout`), not with real-time video.

### 3D scroll scenes, 2026-12-02

`app/components/site-motion.tsx` now drives GSAP ScrollTrigger scenes and Lenis
smooth wheel scrolling (mouse and trackpad only; dialogs and the header keep
native scrolling). Scenes: the opening photo wipes up and the headline flips in
word by word; leaving the opening tips the photo back in 3D and fades the copy;
the photo follows the pointer; section headings flip up word by word; the
manifesto and About quote light up word by word while scrolling; the three
program cards fan in from a 3D arc; the stage photo opens from a small frame to
full screen (pinned on screens 900px and wider); teacher rows hinge down;
photos wipe open and drift in their frames; the closing panel swings up; cards
rise in batches; gallery tiles flip up; fast scrolling bends photo cards; the
gopuram border slides sideways. Interior page heroes zoom out and their titles
flip in.

Rules that keep it safe: `SplitWords` (`app/components/split-words.tsx`) renders
word spans in React, so animation code never rewrites React-owned text. Do not
put CSS `transition` on `transform` or `opacity` for animated elements (it made
the program cards stick); selectors such as `h1 span` must use `>` because
headings now contain word spans. An inline guard in `app/layout.tsx` hides only
the opening until scripts start and always clears after 2.5 seconds. Reduced
motion and the footer's Pause animations remove every scene and show all
content. Styles for this live in `app/scroll.css`.

### Plain copy and temple silk identity, 2026-11-21

Work is on branch `claude/vibrant-wright-wrtnt6` (the cloud session's branch),
not `main`.

- Em-dashes: time ranges now read "4:30 to 5:30 PM"; the enquiry email subject
  is "Kuchipudi class enquiry". `app/plain-dashes.ts` rewrites any em/en
  dashes in saved content on public reads (ranges become "to", asides become
  commas). Zero dashes render on any public page or /admin.
- Copy: slogan headings ("Tradition is a living language.", "Experience,
  passed forward.", "Grace. Rhythm. Devotion."), dot-separated triads
  ("Raga · Tala · Voice") and journey language were replaced with plain facts
  about programs, teachers, times and how to join. No new claims, fees,
  reviews or events were added. Nav label "Stories" is now "How we teach",
  because that page has no student stories.
- Saved content: `app/legacy-copy.ts` lists every earlier default value from
  git history (87 text fields). Saved text matching one is upgraded to the
  current default; owner-written text and all image fields are untouched.
- Removed templated patterns: 01/02/03 counters (admissions keeps real step
  numbers), a label above every heading, the slogan CTA block at the bottom of
  every inner page (homepage keeps one; the footer has one enquiry link), the
  giant footer heading, Scroll cues, the scroll progress bar, the floating
  "Find your class" pill (it covered content; header Enquire opens the same
  drawer), the stat card on the schedule photo and decorative icons.
- Visual identity: near-white paper, maroon and zari gold, kumkum red buttons;
  self-hosted Spectral headings and Hind text; smaller headings with normal
  tracking; one ornament, a stepped gopuram temple border under the homepage
  opening and at the top of the footer. Layout, navigation behaviour, photos
  and animations are unchanged.

Verification: lint, TypeScript, production build and 14 tests pass (new tests
cover the dash rewriter, legacy copy upgrade and day lists). Thirty browser
interaction checks pass at 1440×900 and 390×844 (nav panels and Escape, hero
tabs, Find a class into the class-time step, chosen batch carried into the
email draft, program explorer, teacher rows, schedule day filter, footer and
admissions enquiry links, gallery lightbox, no console errors). No horizontal
overflow or clipped headings/buttons on all nine routes at 320, 390, 621,
768, 1024, 1440 and 844×390.

### Remove hero letterboxing, 2026-11-07

The owner rejected the large blank bands in all three hero photographs and
supplied screenshots of the portrait, Kuchipudi ensemble and Sangeetham group.
This supersedes the contained-photo treatment below. The hero now uses one 16:9
frame and object-fit cover for every slide. Removed the portrait aspect ratio
and fixed phone/landscape frame heights that caused empty bands. The opening
portrait uses object-position 50% 30% to keep the face and raised hands visible;
the group images use a centered crop. No source photos or saved content changed.

All three crops were inspected in the browser. The group performers remain
visible and the portrait now shows an upper-body crop. Twenty-four slide/viewport
checks across 320px phone, tablet, desktop and short landscape sizes confirmed
the images fill their frames without page overflow. Click selection still
updates the caption and program-aware class enquiry. Lint, build, TypeScript
and all eight tests pass.

### Responsive layout and hero simplification, 2026-11-07

The owner said the site looked bad at some device ratios. While the audit was
running, the owner supplied a screenshot of the hero and explicitly said it was
congested with too many buttons. They also objected to inconsistent pictures:
the first photo appeared on the right while the next disciplines filled the
background. This latest feedback supersedes the automatic preview toolbar
described in the November 6 checkpoint.

The hero now has three text tabs and one main Find a class action. Removed its
pause/play toolbar, progress bar, drag hint, arrow buttons, second action, counter
and repeated large program title. There is no automatic rotation. All three
photographs use one stable frame with object-fit contain, preserving their
composition and position while switching. Click/tap, keyboard arrows/Home/End,
native horizontal drag/swipe, photo transitions and program-aware enquiries
remain. Phones stack the photo above the copy; wider layouts use two columns.
The floating enquiry launcher is hidden on the homepage, whose fixed header
already provides Enquire. Other photos and saved content were not replaced.

The responsive audit reproduced clipped program labels at 621–768 pixels and
an unnecessarily tall 820–928px hero in short phone landscape. The shared
`app/responsive.css` now supplies fluid gutters/spacing, safe-area insets,
content-sized grid tracks, earlier stacking of program/faculty/contact/schedule
layouts, readable full-width program cards on narrow screens, and compact
landscape enquiry/navigation controls. Inputs retain 16px text to avoid iOS
focus zoom. Short drawers scroll their body while the close and phone controls
remain visible. The hero's short-landscape height is now about 477px at 844×390,
with no overlapping copy or image.

Verification: 25 homepage viewports from 320×568 through 2560×1440, including
620/621, 700/701 and 960/961 boundary pairs, plus 667×375 and 844×390 landscape.
All eight interior routes were also checked at six sizes each (48 route/size
checks). These checks found no horizontal overflow, clipped tested containers,
or content beyond the viewport. The final observations are in ignored
`.codex-local/responsive-audit-2026-11-07.json`. Screenshots were inspected inline.
These viewport checks do not imply physical-device testing on every browser.

Native browser interactions confirmed Kuchipudi and Sangeetham preserve the
exact same 560×680 desktop frame; End selects Sangeetham and the class action
opens its enquiry. A native mouse drag changed the photo to Kuchipudi. At
667×375 the enquiry body scrolls within a 560×375 drawer, and the expanded
navigation stays within the screen with its list scrollable. Escape closes both.
No browser console errors were reported. Lint, production build, TypeScript and
all eight tests pass. Hero simplification is commit `4ea91a3`; responsive layout
fixes are `093e262`. Both were pushed normally to main. Keep the development
server available at localhost:3000.

### Further interaction revision, 2026-11-06

The owner again said the site did not feel interactive. Do not treat the earlier
discipline switcher and scroll entrances as acceptance of the overall result.
The work now gives each main homepage section an explicit action and visible
state change, while retaining the same supporting photography and saved content.

- `EnquiryProvider` supplies a native modal drawer on public routes. Header
  Enquire and the persistent Find your class action open it. Choose a discipline,
  a saved class time (or ask for help), then visitor details and an enquiry review.
  The final action opens an email draft; it never claims to send or book a class.
  No enquiry details are stored in localStorage, D1 or an external service.
- Class-option helpers filter by program/day and exclude independent practice
  from attendable class choices. Tests cover cross-program filtering, stable
  session IDs, missing schedules and safe email-draft encoding.
- The homepage program cards switch their description, training highlights,
  class count and enquiry in place. Faculty rows expand/collapse biographies.
  The original archive photo opens in a full-size native dialog. The schedule
  now filters by discipline/day; each time opens an enquiry with that exact batch.
- The hero choices are beside the introduction rather than at the bottom of a
  tall stage. It cycles every six seconds with visible pause/play and progress.
  Manual tab, arrow, swipe or keyboard choices stop cycling. Keyboard focus and
  modal focus stop it; leaving the viewport or hiding the tab suspends its timer.
  Reduced motion and the persistent global pause disable the preview controls.
  The selected Maps portrait remains the opening photo; no supporting photo
  defaults or saved database fields were changed in this revision.
- At 390×844, hero choices finish at about 526px and playback controls at 588px.
  The enquiry drawer fits the phone width and keeps its body independently
  scrollable. A mobile faculty selector clash was caught and fixed.

Verified with real browser clicks: program panel switch, teacher disclosure,
exact Kuchipudi batch carried into enquiry details, empty-name validation,
review and encoded email draft, archive photo open/close, Escape and focus return.
The hero advanced from Kuchipudi to Sangeetham after six seconds; pausing held
its selection. End selected Sangeetham and Arrow Right wrapped to Bharatanatyam.
Global Pause animations disabled the hero preview and showed Motion is paused.
Desktop 1440×900, tablet 768×1024 and phone 390×844 have no horizontal overflow.
All eight interior public routes were rechecked at phone width, with one enquiry
launcher per page and no overflow. No console errors were reported. Lint,
TypeScript, production build and eight tests pass. The enquiry, homepage and hero
commits are `42da6d8`, `71684e2` and `b3e6a14`. The first two were published by
normal Git push. Repeated local DNS failures blocked the last two pushes, so the
connected GitHub service published their trees and commits with normal
fast-forward ref updates and an expected-head check. Published tree hashes match
the tested files. The unpublished local commit versions are retained on
`codex/interactive-local-snapshot`; main is synchronized to the equivalent
published history using imported commit objects verified against GitHub's hashes.
No force push, remote change, or working-file reset was used.
The Chrome DevTools browser was used for this pass because the installed in-app
browser skill file was missing. Screenshots were inspected inline; that tool
denied file output paths, so no new saved screenshot files are claimed.

### Owner revision after the first UI pass

The owner rejected the large ivory brand card and said the result still felt
static. The owner also explicitly questioned showing both "Sri Vari Padalu"
and "SVP Academy". Show one full academy name in the header, without a repeated
monogram, subtitle, logo tile or separate brand card. The earlier visual pass
was not approved simply because its checks passed.

The narrow preview had hidden the morphing navigation behind a hamburger.
Replace that split layout with one unified expanding header at every width.
On phones the name and enquiry link occupy the first row; the three expanding
navigation controls stay visible on the second row. On desktop it is one row.
Click/tap must visibly open and close panels, with keyboard access retained.

The homepage revision added an explicit, visible program selector that
changes the image, program details and class links. The user should not have
to discover a subtle hover effect before the page feels interactive.

The owner supplied four Maps photographs as alternatives for the top image on
the homepage. Scope clarification: ONLY the opening hero picture should
change. Do not replace the archive, schedule, faculty or gallery photographs.
Two supporting images were temporarily replaced during exploration and were
restored immediately after the owner corrected the scope, in both code and the
local content database. Their unused public image files were removed.

Selected hero: the kneeling red-and-gold performance portrait from
https://maps.app.goo.gl/Vgq4BH88wBHeqqTm8 , saved unchanged as
`public/academy/hero/academy-maps-portrait.jpg`. Keep it editable through the
home editor's Opening stage portrait field. The user's other hero alternatives:

- https://maps.app.goo.gl/uW9rgZPdrFN17KQ79
- https://maps.app.goo.gl/EXw86c9Zv7CtqPiN7
- https://maps.app.goo.gl/EZuH5EvWz44xKBef6

The limited Maps viewer ignored photo IDs and displayed its default gallery
image for every link. That first candidate was wrong and is not used. Retrieve
the specific image URL encoded after `!6s` in each resolved Maps share URL and
visually verify the download. Only the hero photo is retained in public assets.
Home archive and schedule remain `/academy/gallery/gallery-13.webp` and
`/academy/hero/story-portrait.webp` respectively. The original local values
were restored from `.codex-local/content-before-maps-photo-set.json`.

Revision verification: lint, TypeScript, production build and all six existing
tests pass. In the browser, choosing Kuchipudi changed the active image and
program link; End selected Sangeetham; Next wrapped to Bharatanatyam; a real
mouse drag changed the program. At 390×844 the tabs end at 836px and the page
has no horizontal overflow. Desktop was inspected at 1440×900. The header has
one full name and its three menu controls remain visible at phone width.
A deep comparison with the pre-photo content backup found exactly one saved
content change: `home.realDancerImage`. The supporting photographs are restored.
Fresh screenshots are in `.codex-local/qa/revision`, and the design evidence
record passed the local checker. The revised header and interactive stage were
pushed as `0be8c6c` and `7c778b3`; the final photo/credit update follows them.

### Previous UI pass

The completed UI pass includes ten implementation/setup commits through
`2a2a444`, followed by a documentation and validation commit. Both the original
four local commits and the newer GitHub history are preserved. The finished
work is published by normal fast-forward push to `main`; `codex/ui-polish`
retains the working history. No hosting deployment is part of this request.

Implemented so far: editorial public styles separate from editor/builder styles;
new header/footer; real-photo dancer reveal with no idle animation loop; native
scroll entrances and limited desktop parallax; animated gallery filters and a
native keyboard-accessible lightbox; live timetable filters; program-aware
contact drafts; a persistent pause-animation control; and the reference-inspired
morphing mega navigation with class thumbnails, smooth panel resizing, hover,
click, Arrow Down and Escape. Local preview content
was refreshed only where saved values matched the previous defaults, with an
original-content backup in ignored `.codex-local/content-before-ui-refresh.json`.

Checks passed: lint, production builds and six existing tests; the existing
YouTube persistence/privacy/auth smoke check against localhost with restoration;
browser class filters including zero results; program preselection; email draft
generation without sending; portrait gallery filter, arrow keys, Escape and focus
restoration; mobile menu Tab containment/Escape; animation pause/resume.
Phone (390x844), tablet (768x1024) and desktop (1440x900) layouts were inspected.
All eight inner public routes have no horizontal overflow at phone and tablet
widths. Both editors were also loaded successfully on phone. The browser
reported no console errors during the final visitor/editor check. Current
screenshots and the local design evidence record are in ignored `.codex-local/qa`.

Fixed pre-existing TypeScript errors in the full editor's response JSON and
optional Worker image-binding callbacks. `npx tsc --noEmit` now passes.
Empty enquiry submissions were blocked by native validation, and generating
an email draft did not send a message. The local smoke check restores the
original content after exercising both save APIs and rejects non-local targets.

Reference posts were inspected in the in-app browser. Their text and poster
frames were available, but embedded X videos reported playback unavailable.
Do not claim frame-by-frame video analysis. The concrete navbar reference was
identified as a floating Morphing Mega Menu and adapted independently.

## Repository and local preview

- The actual Git root is the nested `Dance school site` directory inside the
  selected workspace. Run npm and Git commands from that inner directory.
- The starting local checkout had four commits and no Git remote. The GitHub
  repository has a separate history and newer YouTube features.
- Connected `origin` to the owner's repository and reconciled both histories,
  selecting the newer GitHub content where the same file differed. Preserve the
  YouTube performance, livestream, upload playlist, and draft privacy features.
- Finished working branch: `codex/ui-polish`; continue from the published `main`
  unless a later task explicitly chooses another branch.
- Local preview: `http://localhost:3000/`. The server must remain available for
  owner review. On this Windows PowerShell/npm combination the original command
  `npm run dev -- --port 9999` dropped `--port` and used Vite's default 3000.
  Use the tested default `npm run dev` and verify its printed Local URL.
- Never deploy the hosted Sites project merely because a GitHub push succeeds.
  This conversation currently asks for a local preview and GitHub changes.

## What the project contains

- React 19 and TypeScript with Next App Router conventions, running through
  Vinext/Vite on Cloudflare Workers. Tailwind 4 is installed. `app/globals.css`
  imports `app/public.css` and the retained editor/builder rules in `app/editors.css`.
- Public pages: home, about, programs, faculty, gallery, events, student stories
  at `/testimonials`, contact, and admissions. Custom pages use `app/[slug]`.
- Programs: Bharatanatyam, Kuchipudi, and Sangeetham/Carnatic music.
- `app/data.ts` defines content types and defaults. `app/content-store.ts`
  reads/writes the D1 `site_content` record and merges saved content with defaults.
  Public reads remove unpublished videos.
- `/admin` edits content and media. `/fullyeditmode` is the separate owner-only
  page builder. Localhost supplies local admin/owner identities. Production
  relies on trusted Sites authentication headers and email allowlists.
- D1 binding `DB` stores content and media metadata; R2 binding `MEDIA` stores
  uploaded images. Local state is under ignored `.wrangler` files.
- Contact prepares a `mailto:` message; the website does not send email itself.
- YouTube players load on demand. Video links and channel IDs are validated.
  The site does not start broadcasts or detect live status automatically.
- Shared frame: `app/components/site-frame.tsx`. Interactive program hero:
  `app/components/discipline-stage.tsx` (replaces the old lineage-growth file).
  Header styles are in `app/navigation.css` and hero styles in `app/stage.css`.
  Gallery and reusable page sections have
  their own components. `site-motion.tsx` builds the GSAP ScrollTrigger scroll
  scenes and Lenis smooth scrolling (see "3D scroll scenes" above); small
  component-level transitions still use native Web Animations. `app/motion.ts`
  shares the reduced-motion and paused gate.
- Existing photography and generated design experiments are already bundled.
  Keep source credits in `design-assets/SOURCE-CREDITS.md`.

## UI direction and work plan

The first review found oversized, tightly tracked uppercase headings, glass
surfaces on nearly every section, strong decorative effects, and vague calls to
action. Preserve the academy identity (now maroon and gold, see 2026-11-21), dancer reveal,
real academy photographs, content editing, and all public routes.

The approved implementation request supports a warm editorial direction:
readable serif display type, calm paper surfaces, direct class information,
restrained burgundy accents, and clearer ways to explore classes or enquire.
Keep motion purposeful and respect reduced motion. Do not invent academy
claims, fees, reviews, events, or credentials.

Completed separate changes cover repository reconciliation, persistent memory,
style separation, the public visual system, homepage composition, gallery and
scroll motion, class filtering, enquiries, motion preferences, the selected
navbar interaction, type errors and documentation. Future iterations should
continue the same checked, focused commit-and-push workflow.

Applied design/editing guidance includes Unslop by Damir Sokolovsky
(https://heydamir.design/unslop, CC BY 4.0), ECC frontend design direction,
interface details and accessibility, plus anti-slop, anti-ai-slop-writing,
deslop and unslop-writing. Motion guidance was consulted while retaining native
browser animation rather than adding another framework.

## Loader smoothness, 2026-12-03

The owner found the first-visit loader "lagging a lot" while the dancer formed.
Measured on the production build with the CPU slowed 4x (software WebGL):
4 fps and 5.4 s of main-thread blocking before, because three.js, the chapter
models, the globe textures and the scroll-scene setup all ran during the
particle animation. Now the 3D scenes wait for the curtain (`afterLoader`),
the particles start after the scroll scenes are built, particle homes are
sampled in one pass and the counter ring is measured only on resize. A fewer
dots version (18,000) was tried and rejected by the owner, who noticed the
sparser dancer; the original density (46,000, 20,000 on phones, resolution up
to 2x) is kept. With it the particle phase ran at about 28 fps on desktop and
37 on a phone viewport under the same slowdown and software graphics, with the
worst frame near 67 ms (from 1.6 s). Change only what the owner names: a
request about one element is not permission to restyle its neighbours.

## Founder, Gurus and group photographs, 2026-12-10

The owner's clients asked for the founder to be highlighted rather than shown
as one of the teachers, for "Gurus" instead of "teachers" on the home page,
and for the academy's group photographs. Done:

- `founder` content (`app/data.ts`, sanitised in `app/content-store.ts`,
  edited in Learning → Founder) drives a home section before the Gurus and her
  page at `/founder`, linked from the Academy menu. Every fact comes from her
  biography; her date of birth and her children's names are left out.
- Her name is "Dr. Nalla Rama Devi" everywhere; saved copy that still had the
  old "Guru Smt. Nalla Rama Devi" defaults is upgraded by `app/legacy-copy.ts`.
- The quote (English and Telugu) is a placeholder written from what the owner
  remembered ("dance is not only for kids and young adults; any age can do
  it"). Replace it with her exact words when they arrive.
- Telugu uses Noto Serif Telugu (Telugu subset only, `app/layout.tsx`).
- The home section heading and link say "Our Gurus". The menu description of
  `/faculty` ("The academy's three teachers") was not changed: the request was
  for the home page only.
- The 11th anniversary group photographs (`gallery-26` to `gallery-28`) are
  screenshots the owner sent, at about 1250 pixels wide. Replace them with the
  originals when the academy sends them. Her portrait (`rama-devi.webp`,
  714×578) is also soft at the size the founder section shows it.
- The owner said the first founder section "looks like AI slop" (a dark stage,
  giant capitals, a big quote mark with a gold rule, counting figures, a gold
  pill). It is now a plain pull quote on the paper before the Gurus, with her
  name, role and story beneath, and her portrait is left to the Gurus deck
  right after it. Her page opens the same quiet way. The figures were removed
  from the content model and the admin.
- The owner then said the quote section "can be a lot better": on wide screens
  it left half the width empty and the Telugu read as a subtitle. Her words now
  stand side by side in English and Telugu at the same weight, with a hairline
  between them that continues through the signature row (name and role under
  the English, story and link under the Telugu). Both languages light up word
  by word, and the lines draw in on wide screens. Her page uses the same pair,
  without the signature under her name.
- The owner still did not like the side-by-side quote, so three layouts were
  mocked up on the real page (her photo beside her words; her name as a
  heading with photo, story and quote; a centred quote under a small round
  photo) and the owner chose the second. The home section now has "Our
  founder" and her name as a heading in the same style as "International
  performances" below it, her photograph (cropped from the bottom so the
  banner text above her does not show) beside her role, story, quote and link.
  The photo wipes open and the quote lights up word by word. Her own page is
  unchanged (checked pixel for pixel); its quote keeps the side-by-side pair.
- The owner asked for her international performances to be easy to find, with
  the photographs (on the academy's Facebook) in the gallery. `international`
  content (`app/data.ts`, sanitised in `app/content-store.ts`) lists the eight
  places and festivals from her biography. It shows on the home page after her
  quote, as the last chapter of her page (replacing the "Performances abroad"
  chapter) and on the Gallery page. The two international festival awards in
  India moved there from the awards chapter so her page does not repeat them.
- No photographs are tagged yet: none from these performances were supplied.
  Once uploaded in the admin gallery, choosing the performance on each one shows
  it beside that performance and under the gallery's International filter.

## Verification so far

- The initial local site and all nine public routes responded with HTTP 200.
  Both editors and their read APIs also returned successfully on localhost.
- Initial lint passed. After importing the newer GitHub source, the production
  build and all six existing tests passed.
- The initial homepage had no browser console errors and no horizontal
  overflow at the first desktop review. The mobile menu opens and contains the
  public routes and admissions link.
- Existing tests include source/asset assertions and YouTube input validation.
  The redesigned layouts and interactions also passed the browser checks above.
