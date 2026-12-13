# Sri Vari Padalu Academy website

Multipage academy website with a durable content CMS, responsive visual page builder, D1 content storage, and R2 media storage.

## Local development

```bash
npm ci
npm run dev
```

Open:

- Website: `http://localhost:3000/`
- Content admin: `http://localhost:3000/admin`
- Owner-only full design mode: `http://localhost:3000/fullyeditmode`

Use the Local URL printed by the development server if port 3000 is occupied.

Localhost automatically uses the local administrator identity, so no password is needed locally.

## Deployed admin login

1. Content editors visit `/admin` after the deployed domain.
2. The site redirects anonymous visitors to **Sign in with ChatGPT**.
3. After sign-in, it returns to the requested editor.

Restrict content-editor access with `ADMIN_EMAILS`. Keep unrestricted design access separate with `OWNER_EMAILS`:

```env
ADMIN_EMAILS=owner@example.com,manager@example.com
OWNER_EMAILS=owner@example.com
```

Do not leave this empty for a public production site: an empty allowlist permits any authenticated site user to edit.

## Editing model

- `/admin` is the safe day-to-day content editor. Its five areas cover academy details, home and page copy, programs, faculty, the founder, class schedules, events, stories, gallery images, admissions FAQs, contact text, calls to action, and uploaded media.
- `/fullyeditmode` is owner-only and is not linked anywhere in `/admin`. It can create/delete pages, publish/draft pages, switch built-in pages to a builder layout, add/reorder/hide/duplicate/delete sections, manage card and button collections, and add/reorder/hide/delete header links. Signed-in non-owners who manually enter this URL are returned to `/admin`.
- Use the standard layout for the handcrafted academy pages. Switch a built-in page to the builder layout only when you want to redesign it.
- Changes are drafts in the browser until **Save changes** or **Publish changes** is pressed.
- Image uploads are stored in R2. Website content and page layouts are stored in D1.

## Validation

```bash
npm run lint
npx tsc --noEmit
npm test
```

The UI supports phone, tablet, laptop, desktop, reduced-motion, touch, and fine-pointer use.

## Interactive visitor experience

One wordmark and the Programs, Academy, and Explore controls share the floating
navigation. Those controls remain visible on phones; there is no separate logo
card or hamburger-only version. It responds to hover, click, tap, Arrow Down and Escape.
Navigation labels, destinations and class thumbnails come from saved content.

The homepage is a sequence of scroll scenes built from saved content and real
academy photographs:

1. **Opening.** The kneeling dancer, cut out of the owner's selected Maps
   portrait, stands in front of the academy's name in giant letters, revealed
   by sliding bars. A link for each discipline moves down to its chapter;
   **Find a class**, the single main action, opens the enquiry drawer.
2. **What we teach.** One pinned chapter per program, each with its own
   textured 3D object (a ghungroo for Bharatanatyam, the brass Tarangam plate
   and pot for Kuchipudi, a tanpura for Sangeetham), drawn in WebGL over a pool
   of warm light, with the program's description, a line of highlights,
   class-time link and numbered steps; the program's name links to its page
   (`app/components/discipline-chapters.tsx`). The first
   object drops in while the section scrolls into view.
3. **Procession.** Academy dancers cut out of their stage photographs walk
   toward the viewer as the page scrolls, ending with the last dancer in front.
4. **Gallery globe.** The gallery photographs tile a turning WebGL globe that
   unrolls into a wall; each photograph then opens in a preview
   (`app/components/globe-stage.tsx`, `app/components/photo-preview.tsx`).
5. **Watch.** A video screen for the academy's YouTube channel
   (`app/components/watch-stage.tsx`), described under YouTube below.
6. **Founder.** On the jasmine paper after Watch: Dr. Nalla Rama Devi's words
   side by side in English and Telugu at the same weight, a hairline between
   them that draws in as the section arrives, then her name and role beside a
   short story and a link to her own page, `/founder`. That page opens with
   her name, story and portrait, then her words, then her whole story in
   numbered chapters from her biography (`app/components/founder-feature.tsx`,
   `app/founder/page.tsx`). Edit both in **Learning → Founder**; the quote there
   is a placeholder until she sends her exact words.
   **International performances** follow: an index of the places she has
   performed abroad and the international festivals in India that honoured
   her, each with its event and honour (`app/components/international-list.tsx`).
   The same list ends her page and appears on the Gallery page. Edit it under
   **Learning → Founder**.
7. **Our Gurus.** Arched portrait cards form a deck; scrolling swings each card
   away to bring the next guru forward with their details. All three are shown,
   with the founder's Faculty entry always first.
8. **Class times and the closing invitation.**

On a first visit, a loader counts to 100 in a ring and the dancer forms out of
tens of thousands of light particles (`app/hologram.ts`) before the curtain lifts. The
particles start once the scroll scenes are built, and the 3D chapters and globe
wait until the curtain has lifted (`afterLoader` in `app/motion.ts`), so nothing
heavy competes with the loader; their photographs show until then. Moving between pages plays a curtain transition
(`app/components/route-curtain.tsx`); enquiry links still open the enquiry
drawer.

Scrolling is animated with GSAP ScrollTrigger and Lenis smooth scrolling
(`app/components/site-motion.tsx`, styles in `app/home.css`, `app/stage.css`
and `app/scroll.css`). It pins each scene and shares its progress with the
WebGL scenes through `scenes` in `app/motion.ts`. Headings use `SplitWords` so
each word or letter can move on its own. Avoid CSS transitions on `transform`
or `opacity` for elements these scenes animate. Every WebGL scene keeps a
photograph or flat layout in the page as its fallback. With reduced motion, the
footer's **Pause animations** control (remembered per visitor) or no WebGL,
there are no pinned scenes and all content shows immediately; the system
reduced-motion preference takes priority.

The timetable filters by program and day, and selecting a class passes that exact
batch into the enquiry drawer.

**Enquire** in the header, the homepage **Find a class** button and the footer's enquiry
link open a native dialog with discipline, class-time and visitor-detail steps, followed by a review.
Program and timetable links can start at the relevant step. Listed times come
from saved content, excluding independent practice. The final action opens an
email draft for the visitor to send. It does not send mail or confirm a booking.
Visitor details stay in React memory and are not saved to browser storage or D1.

At `/programs#schedule`, visitors can filter the saved timetable by discipline
and day. Program enquiries open the same drawer with the discipline selected.
The standalone `/contact` form remains available, including program preselection
through its query string. It also prepares an email draft.

The photo gallery has animated orientation filters, result counts and a native
lightbox with focus containment, arrow-key navigation, Escape and focus return.
Group photographs marked **wide** in the admin are shown uncropped in a strip
above the grid (they count as landscape in the filters) and are left off the
homepage globe. Each photograph can be tagged with one of the founder's
international performances (**International performance** on its gallery card):
it then appears as a thumbnail beside that performance, and an **International**
filter appears in the gallery.

Public copy avoids em-dashes. Public pages rewrite any dashes found in saved
content (`app/plain-dashes.ts`), so time ranges read "4:30 to 5:30 PM". Saved
text that still matches an earlier default is upgraded to the current default
wording when content is read (`app/legacy-copy.ts`); text written in the editor
and all image choices are kept. When default wording changes again, add the old
value to that list.

Anton (giant display words), Spectral (headings) and Hind (text) are self-hosted through `@fontsource`
packages imported in `app/layout.tsx`. Colours are tokens at the top of
`app/public.css`.

`app/globals.css` imports `app/public.css`, `app/navigation.css`, `app/stage.css`,
`app/enquiry.css`, `app/interactive.css`, `app/responsive.css` and `app/editors.css`. Public design
changes can therefore be made without restyling the content and design editors.
`codex.md` records owner preferences, design references, implementation decisions
and verification results for future sessions.

Responsive verification covers 25 homepage viewport sizes from 320 to 2560 pixels
wide, including 621/701/961-pixel breakpoint boundaries and 667×375 / 844×390 phone
landscape. All eight interior public routes were also checked at 320, 621, 768,
960, 1024 and 844 pixels wide. Check text clipping, photo-frame stability, open
navigation, enquiry scrolling and keyboard focus as well as page overflow.
These are browser viewport checks, not certification on every physical device.

## YouTube performances and livestreams

The homepage **Watch** section and the Gallery page's **Videos** section share one
player (`app/components/watch-stage.tsx`). Its list holds, in order:

1. Published **Livestream** entries from the admin, featured first.
2. **Academy livestream**, which embeds the channel's current live broadcast
   (`embed/live_stream?channel=…`). While nothing is being broadcast, YouTube's
   player says the video is unavailable; the note under the screen explains this.
3. Published **Performance** entries from the admin.
4. Up to eight recent uploads from the channel's public feed, read by the site at
   `/api/youtube-feed` (no API key, kept for 15 minutes). Entries with no views
   yet, such as scheduled or offline livestreams, are left out, as are uploads
   hidden in the admin (by default, a silk shop's commercial on the channel).
5. **All channel uploads**, the channel's uploads playlist.

The first video is shown with its thumbnail and plays when pressed; choosing an
item in the list plays it straight away. Nothing is loaded from YouTube until a
visitor presses play: thumbnails come through `/api/youtube-thumbnail`, and the
player is the privacy-enhanced `youtube-nocookie.com` embed. A **Watch on YouTube**
link is always shown. YouTube privacy, age, regional and embedding restrictions
still apply.

The academy's channel (`UCBgI1D0nn4HRUgV7CIjFOqQ`, youtube.com/@nallaramadevissrivaripadal418)
is connected by default. To use another channel, choose **Media → YouTube videos**
in `/admin` and use **Connect academy YouTube channel** or paste its `UC…` channel ID;
clearing the field and saving returns to the academy's channel. To feature a
performance or a scheduled broadcast, choose **Add YouTube video**, paste its HTTPS
YouTube link (Watch, Share, Shorts or live-event links), give it a title, choose
Performance or Livestream, set Visibility to Published and **Save changes**. Create
or schedule broadcasts on YouTube first and enable embedding. The site does not
start broadcasts. Move up/down changes the order, and Delete removes the website
entry without deleting anything from YouTube. Under **Channel videos on the
website**, untick an upload to leave it out of the Watch list, or paste the link
of an older one to hide it; **Show again** brings a hidden video back. Hidden
videos stay on YouTube and in the channel's uploads playlist, which YouTube
controls. The Watch section's eyebrow, title and text are in the admin's
homepage fields.

Local note: the Workers emulator used by `npm run dev` makes its own outbound
requests. Where it cannot reach YouTube (for example behind a corporate proxy), the
feed and thumbnails stay empty locally while the livestream and playlist items
still work in the browser.

With the local development server running, `node tests/video-api-smoke.mjs`
checks video persistence, draft privacy, automatic playlist configuration, both
save APIs, and authentication. It uses temporary local records and restores the
original content afterward. It defaults to port 3000. For another local port,
set `SMOKE_BASE_URL` to the printed development-server URL. The script rejects
non-local targets.
