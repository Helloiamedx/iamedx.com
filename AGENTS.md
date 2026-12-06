<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# iamedx.com — agent working agreement

Consolidated from the 20 `.cursor/rules/*.mdc` files (kept in place, unchanged) so the
same constraints apply in any harness. **If this file and `.cursor/rules/` ever
disagree, `.cursor/rules/` wins — say so instead of guessing.**

---

## 1. What this is

Personal site for **iamedx** (Edward Xu) — China sourcing / manufacturing partner.
Markets Projects, Services, About, Thoughts, Collections, Pricing, FAQ.

- **Stack:** Next.js **16.3.0** (App Router) · React 19.2 · TypeScript (strict) · Tailwind 4 · GSAP · Lenis · `motion/react` · Radix Accordion
- **Deploy:** Vercel project `kindlucky/iamedx-com`, production = `main`, domains `iamedx.com` → `www.iamedx.com`
- **Repo:** `Helloiamedx/iamedx.com` (public)
- **Static media:** Cloudflare R2 behind `https://assets.iamedx.com` — **not** in the repo
- **Contact:** `hello@iamedx.com`

---

## 2. Working agreement (read first)

### 2.1 Main-only workflow

`main` is the **only** working and deployment branch. Intended path:
**edit → `main` → GitHub → Vercel Production**.

1. Before any change: `git branch --show-current` + `git status`.
2. On a `cursor/*` or other non-`main` branch → switch to `main` first. Preserve work
   safely (commit / stash / cherry-pick). **Never delete or overwrite** existing work.
3. Make changes directly on `main`.
4. When asked to ship / 推送 / deploy: commit **on `main`**, then **`git push origin main`** only.
5. Stay on `main` unless the user explicitly asks otherwise.

Never (unless explicitly asked): create feature branches, push to preview branches,
set up a separate Preview-only deploy, or stop at a feature-branch push when the user
asked to ship. Production = `main`; do not invent a `production` branch.
Goal: **one Production deploy per change.**

### 2.2 Do not self-verify — 不要自行验证

The user verifies results personally. **After changing code, report and stop.**

Do **not**:
- open/drive a browser (navigate, screenshot, CDP, click, scroll)
- probe pages via CDP/DevTools (computed styles, synthetic events, measurements, profiling)
- dispatch synthetic `wheel` / `pointer` / `touch` events to simulate gestures
- start a dev server, curl pages, or run e2e / unit tests "to confirm it worked"
- present verification tables, screenshots, or `tsc` / `eslint` output as the deliverable
- re-run builds repeatedly as a self-check

Do:
1. Land the change on `main` as requested.
2. State **what changed, in which file, and why**.
3. Explain trade-offs in prose when unsure and leave the call to the user.
4. Stop and wait for feedback.

**Exception:** only when the user explicitly asks ("去验证 / 跑一下 / 截图给我看").
One authorization = one request; it does not extend to later changes.

### 2.3 Commands

```bash
npm run dev      # next dev --webpack --hostname 0.0.0.0 (LAN phone preview)
npm run build    # next build --webpack
npm start
npm run lint     # eslint
npm run check:insight-tags   # exit 1 = blocking (unknown tags / untagged articles)
```

`npm run build` succeeds in this checkout (68 pages: 32 project slugs, 16 service
topics, 5 thoughts, 4 collections).

### 2.4 Environment notes (this machine)

- Node lives at `/usr/local/bin/node`, but the agent shell's `PATH` may be minimal —
  `export PATH=/usr/local/bin:$PATH` before npm/node commands.
- `~/.npm` contains **root-owned files** from an earlier `sudo npm`, so plain `npx`/`npm
  install` fails with `EPERM`. Workaround: `npm_config_cache=/tmp/dsh-npm-cache npx …`,
  or fix permanently with `sudo chown -R 501:20 ~/.npm`.
- Dev asset proxy: `asset()` returns same-origin `/__assets/*` (rewritten to R2) in
  development so a phone on the LAN only talks to this Mac. Set
  `NEXT_PUBLIC_DEV_ASSET_PROXY=0` to force direct CDN URLs (when the Next process
  itself cannot resolve `assets.iamedx.com`).
- No `.env*` files exist. No secrets in the repo.

---

## 3. Architecture map

### Routes

| Route | Notes |
|---|---|
| `/` | Home — `force-dynamic` (random project/insight picks per request) |
| `/projects`, `/projects/[slug]` | Index + case detail (32 projects) |
| `/thoughts`, `/thoughts/[slug]` | "Insights" in copy, **route is `/thoughts`** (5 posts) |
| `/services`, `/services/topics/[slug]` | 16 topics |
| `/collections/[slug]` | banner · messenger-bag · wooden-box · packaging (gated by `COLLECTIONS_DETAIL_LIVE`) |
| `/about`, `/faq`, `/pricing` | |
| `/dev/headline-motion` | Dev-only lab, `noindex`, not in sitemap |
| `robots.txt`, `sitemap.xml`, `icon.svg` | Generated |

`next.config.ts` permanently redirects `/client`, `/clients`, `/contact` → `/`.

### Layers

```
app/          18 files — routes + globals.css (~15k lines, the design system)
components/   66 files — 55 client, 11 server (see §6)
content/      24 files — the data layer (see §4)
lib/          15 files — engines: motion, video queue, insights loader, assets
scripts/      check-insight-tags.cjs
backups/      archived C-series card motion (NOT wired)
```

Data flow: `content/*.ts` (typed consts) → server components/route files → client
components. Insights are the exception: `.mdx` read from disk at build time by
`lib/insights.ts`. There is no CMS and no database.

### Core libs

| File | Role |
|---|---|
| `lib/assets.ts` | `asset()` / `cdnAsset()` / `sameOriginAsset()` for R2 |
| `lib/videoLoadQueue.ts` | Hero-unlock gate + ≤2 concurrent near-viewport clips |
| `lib/insights.ts` | Reads `content/insights/*.mdx`, parses frontmatter, tag normalization |
| `lib/headlineMotion.ts` + `components/HeadlineMotion.tsx` | 7 headline effects (see §5.1) |
| `lib/appleCardReveal.ts` + `components/CardRevealGroup.tsx` | The **only** card entrance (see §5.2) |
| `lib/heroMedia.ts`, `lib/videoPlayback.ts`, `lib/snapCarousel.ts`, `lib/useSwipeNav.ts` | Media / carousel helpers |
| `lib/projectsIndexLayout.ts`, `lib/projectsListRestore.ts`, `lib/related-project-rotation.ts` | Index layout, See-more persistence, Related rotation |

---

## 4. Content authoring

### 4.1 Projects — `content/projects.ts` (5,394 lines, 32 records)

```ts
Project = {
  slug        // MUST equal projectSlugFromName(title)
  title, materials: Material[], country: "usa"|"global", ips: string[]  // lowercase slugs
  tags        // MUST come from involvementTags(involvement)
  summary, tagline?, headline?, studySub?
  role: string[]                    // service ids from content/services.ts
  involvement: "end-to-end" | "contribution" | "specialized"
  coverImage                        // from projectCoverFromName()
  cardCoverImage?, coverVideo?, coverHoverStills?: [string,string,string]
  coverWidth, coverHeight, galleryLeadImage?, galleryLeadRatio?
  heroImage?, heroVideo?, heroVideoStart?, heroVideoEnd?
  heroYoutubeId?/Start?/End?, heroVimeoId?, heroVimeoHash?
  overview?, challengesHeadline?/challengesBody?, executionHeadline?/executionBody?,
  impactHeadline?/impactBody?       // → Background / Challenge / What I did / Outcome
  specialThanks?: SpecialThanksEntry[], collaborators?: CollaboratorCredits
  gallery?: string[]
  afterCoverStills?/afterCoverExtraRows?/afterCoverVideo?/afterCoverVideoFirst?/
  afterCoverVideos?/afterCoverStillVideoPair?/afterCoverStillVideoBeforeExtraRows?/
  afterCoverVideoPair?/afterVideoStills?/afterVideoRow?/beforeEndRow?/afterEndRow?/
  endVideoPair?/afterEndVideoPairRow?/endVideo?/endYoutubeId?/endYoutubeTitle?
  year, client?, featured: boolean, challenge, result
}
```

Invariants:
- **CDN path is derived from the title:** `/images/projects/{encodeURIComponent(title)}/{encodeURIComponent(fileName)}`
  — the R2 folder must match the title **exactly**. Replacing a same-named CDN object
  needs a `?v=` cache-bust bump.
- Index `coverImage` must **not** be reused as `galleryLeadImage` / detail hero (§6.3).
- `collections.ts` derives entry slugs the same way; `getCollectionProjects` **silently
  drops** entries whose slug resolves to nothing.
- Only 1 project has `featured: true` (drives `getFeaturedProjects`).
- Featured **leads** are fixed, see §7.2.

### 4.2 Thoughts / insights — `content/insights/*.mdx`

Frontmatter parsed by `lib/insights.ts` (line-based `key: value`): `title`, `date`,
`excerpt`, `coverImage`, `tags`. `tags` accepts `[a, b]`, a comma string, or `- item`.

- Filename minus `.mdx` = URL `/thoughts/<slug>`. **Every `.mdx` in the dir is
  published** — there is no draft flag.
- `date` is compared as a **plain string** descending → always zero-padded `YYYY-MM-DD`.
- `coverImage` optional → deterministic placeholder from `INSIGHT_PLACEHOLDER_COVERS`
  (temporary Pentagram covers). `.mp4` covers are valid. Frame **3000 × 1687**.
- Featured index lead is hardcoded: `INSIGHTS_FEATURED_LEAD_SLUG` in `lib/insights.ts`.

### 4.3 Insight tags — single source of truth

Edit **`content/insight-tags.json` only** (currently one group,
`manufacturing-market-insights` / "Manufacturing & Market", 5 labels). Never keep a
parallel tag list. It feeds the mega menu (`content/nav.ts` → `insightTags`), the
Thoughts filter (`InsightFilter`), and MDX tag normalization.

Adding a tag: add the label to `groups[].tags` → use that **exact** label in the MDX
frontmatter → run `npm run check:insight-tags`. Menu + filter update automatically.

Removing/renaming: update the JSON → run the check → **warn the user** if it reports
articles with no valid tag or articles still using the old label → fix those `.mdx`
(remap) or restore the catalog entry before finishing.

Unknown tags are **silently dropped** by `normalizeTags` — a typo makes a post
untagged without error, which is why the check script exists. Prefer **one** tag per
article. Do not hardcode tags in JSX.

### 4.4 Services — `content/servicePackages.ts` is the source of truth

For anything about the Services page — which stages exist, fees, tools, deliverables —
**read `content/servicePackages.ts` first** (from the China Sourcing & Manufacturing
Service Packages sheet). Do not invent an alternate stage list.

- **3 phases:** P1 Pre-Production (≈35 days, $1,200, items P1.1–P1.5) ·
  P2 Production Management ($1,250, P2.1–P2.2) · P3 Quality & Delivery ($250, P3.1–P3.2)
- **Total project investment: $2,700**
- Five core fields per line item: 服务事项 → `title` (+`code`) · 描述 → `description` ·
  工具 → `assistance` (software, networks, industry knowledge — not only apps) ·
  可交付成果 → `deliverables` · 费用标签 → `fee.label` / `fee.amountUsd`
- Keep `timeline`, `notes` (footnote ids), `sampleLinks` when present.
- `fee.label` is the display string; `amountUsd` is `null` for Free/N/A.
- `workflowSteps` right-column media kinds (`media` / `mediaWall` / `mediaCut` /
  `keywords` / `judgment`+`checks` / demo flags) — use one at a time.

Layout direction (current demo): hero starts at the browser top under the transparent
nav → 3 phase bands, left = name → description → time → fee, right = vertical strips
(code / title / short description) + a 2×2 tag grid (Description · Deliverables · Fee ·
Timeline) for the active strip; clicking a strip swaps the 2×2. Structure first,
polish later.

### 4.5 Word → site copy

The user may supply project or insight copy as a **Word `.docx`**. Read it and map
*meaning* into content — do not paste Word casing blindly.

Expected per-project layout: project name → `title`; description → tagline; project
type → involvement id. 项目详情 body always Background → Challenge → What I did →
Outcome (English when both languages are present).

**Mandatory display casing:**
- **Titles:** Title Case (`Mass Effect Tali Companion Bundle`). Never leave
  all-lowercase; never force `text-transform: uppercase` on project titles.
- **Taglines / short descriptions:** Sentence case.
- **Involvement / article type chips:** CSS `text-transform: uppercase`.
- Brand / character names keep correct proper nouns (Mass Effect, Tali, …).

---

## 5. Motion protocols

Two **independent** protocols. Never mix them, never change their parameters.

### 5.1 Headlines — `01`–`07`

Implementation: `lib/headlineMotion.ts` (engine) + `components/HeadlineMotion.tsx` (React).

| # | 中文名 | English ID |
|---|---|---|
| 01 | 轻移渐显 | `fade-up` |
| 02 | 逐行揭幕 | `line-reveal` |
| 03 | 模糊聚焦 | `blur-focus` |
| 04 | 缩放落定 | `scale-in` |
| 05 | 逐字浮现 | `char-reveal` |
| 06 | 光感扫入 | `light-sweep` |
| 07 | 逐行轻移渐显 | `line-fade-up` |

「这个标题用 03」means blur-focus. Prefer the component:

```tsx
<HeadlineMotion as="h2" effect="03" lineHeight={1.08}>What makes me stand out.</HeadlineMotion>
<HeadlineMotion as="h2" effect="02">{["Tailored to", "Your Business"]}</HeadlineMotion>
```

`effect` accepts the number, the Chinese name, or the English ID. Options: `trigger`
(`view` default · `immediate` · `manual`), `speed`, `as`, `lineHeight`, plus pass-through
`id`/`className`/`style`.

**Currently wired to 01** (leave alone unless asked to change the effect):
home hero headline and subtitle (`HeroHeadline.tsx`, `trigger="manual"` + `play={` gate —
headline waits for the hero video; subtitle fires `TITLE_TO_SUBTITLE_MS` = 300ms later);
home section titles (`HomeSectionIntro`, `SupportStack`, `HomeRecognitionBand`,
`HomeMyApproach`, `trigger="view"`); services phase + item titles (`ServicesFlowStory`);
workflow dialog step titles + `Coming Soon` (`ServiceWorkflowDialog`); footer
`Let's Make Something Iconic.` (`Footer`, `trigger="view"`).

Hard constraints:
- **Plain text and `<br>` only.** The engine rejects headings containing links, `<em>`,
  `<span>`, etc. (`children` is `string | string[]`). It needs real line widths to split.
- **Line breaks follow real browser width**, never hardcoded per character; recomputed on
  resize and after font load (re-split only, no replay).
- **No vertical padding on lines** (`.hm-line` / `.hm-inner` are `padding: 0`); line
  spacing comes from the heading's own `line-height`.
- Keep the heading's own font, color, size, layout. Ink stays `#0a0a0a`.
- **Effect 06 is a clip reveal + opacity fade** — no glow, gradient, or light band.
- Plays once on entering the viewport; respects `prefers-reduced-motion` (shows, no animation).
- **Never let React and the engine both mutate the heading's inner nodes.** The component
  keys on `children`; do not add a parent key on top of it.
- `destroy()` on unmount/route change restores the original nodes.

Choosing: multi-line long titles → **07**; stronger entrance → **02**; soft → **03**.
**05 is for short titles only** (dozens of blurred animated nodes on a long title).

### 5.2 Cards — Apple reveal is the only live system

`lib/appleCardReveal.ts` — a faithful port of the user's Apple page script.
**Parameters are the author's; do not change them:** stagger `150ms` · rise `30px` ·
move `700ms` · fade `900ms` · trigger "card top reaches `85%` of viewport height" ·
easing `easeInOutQuad`.

```tsx
import { useAppleCardReveal } from "@/lib/appleCardReveal";
useAppleCardReveal(sectionRef, ".my-card");                              // move + fade
useAppleCardReveal(sectionRef, ".home-recognition__card", { fade: false });
```

- Writes inline `opacity` / `transform` / `will-change` per frame via
  `requestAnimationFrame`; records original inline values on mount and **returns them
  verbatim** on settle/destroy.
- Adds `data-apple-reveal` to the root and `data-reveal-item` to cards while mounted;
  `.is-revealing [data-reveal-item] { transition: none !important }` in `app/globals.css`
  suppresses the cards' own transitions (otherwise every frame is interpolated and the
  movement goes sticky).
- **Trigger is per card**, not per group. A group trigger fired the whole list the moment
  its first row entered the viewport, so lower rows animated unseen. Only cards **sharing
  a row** stagger (left → right 0/150/300ms); rows are read from actual layout
  (`getBoundingClientRect`) so 1- and 2-column reflows stay correct. Single-row rails
  (Recognition, My approach) are unchanged: five cards, one row, same cascade.
- Cards appended **after** mount are picked up (MutationObserver + re-collect in a layout
  effect) — this is the path for "See more projects" and filter swaps. `selector` is
  passed into the engine for this; removing it stops new cards from entering.
- `fade: false` for cards whose opacity CSS owns.
- `will-change` is taken when a card starts moving and released on settle (a "See more"
  expansion used to promote a batch of tall image cards to their own layers at once).

Currently wired: home Recognition (`.home-recognition__card`, `fade: false`) · home
`What makes me stand out.` (`.home-different__feature`) · home `My approach.`
(`.home-someone__slide`, vertical move only — don't disturb carousel measurement) ·
home Products/Thoughts cards (`.project-showcase__item` / `.insight-showcase__item`) ·
`/projects` grid (incl. See-more additions) · `/thoughts` grid (replays after a tag swap).

All except the three carousels go through `components/CardRevealGroup.tsx` — it scopes
the reveal to a given page so it does not leak into the shared `ProjectMasonry` /
`InsightMasonry`. **Recognition uses `fade: false`** because the carousel presses
non-current cards to `opacity: .55`; fading uniformly to 1 would snap back on release.

**C series (archived, NOT wired):** C01–C06 live verbatim in
`backups/card-motion/card-entrance.js` (+ README). `lib/cardMotion.ts` was deleted at
the user's request — **do not import it**. To revive C01–C06, re-port from the backup
using the documented parameter table and do not alter parameters:

| # | Name | Parameters |
|---|---|---|
| C01 | 整组轻升 | all rise 28px · 1000ms (no stagger) |
| C02 | 错峰上浮 | 36px · 1000ms · 120ms interval (default) |
| C03 | 缩放落定 | `scale(.94) translateY(12px)` → 0 · 1150ms · 100ms |
| C04 | 横向滑入 | `translateX(56px)` → 0 · 1050ms · 130ms |
| C05 | 微倾归位 | `translateY(30px) rotateX(7deg) scale(.98)` → 0 · 1200ms · 120ms |
| C06 | 卡片先行 | card 24px/900ms; content +220ms (14px/800ms); art +300ms (blur 7→0/1000ms) |

Shared: base delay `140ms`, easing `cubic-bezier(.22,1,.36,1)`, `fill: 'both'`,
`speed` 0.5×–1.5× applied to both duration and delay, honours `prefers-reduced-motion`.
C series judges the viewport **per card** (default `amount: 0.3`), not the section —
the hero fills the first screen, so section-level triggers fire the whole band while
it is still off-screen. Porting also requires stripping the ChatGPT Apps SDK bits
(`window.openai.setWidgetState`, `globalThis.Tweak`), renaming
`#card-motion`/`.cm-*` classes, and cancelling all animations on unmount.

Never mix C-numbers with the headline `01`–`07`.

### 5.3 Workflow keyword burst — canonical, do not regress

`components/WorkflowKeywordBurst.tsx` is the ChatGPT-optimized fly-through field for
Supplier Identification step **01 — Break Down the Product**. The current file is the
source of truth. Keep: scale-based perspective projection
(`720 / (720 - lerp(-420, 520, t))`, no live `translateZ`), fixed `ORIGINS` + staggered
`PHASES` (9 slots), a single compositor transform
(`translate3d(x,y,0) translate(-50%,-50%) scale(s)`), continuous `filter: blur(...)`
(no on/off raster switch at the sharp phase), edge fade before large words clip the
window, shuffled pool with process + material labels mixed (never in list order), no
simultaneous duplicate words on recycle, ResizeObserver + IntersectionObserver +
visibility/reduced-motion pause, and a font wait (`document.fonts`) before measuring.
CSS: `#f5f5f7` plate, **Grtsk-Medium**, `top/left: 0` (position driven in JS),
`container-type: inline-size`, `isolation: isolate`.

Do not revert to the zone-sampling + DOM `translateZ` particle loop, mix CSS
`perspective`/`translateZ` with the scale projection, drop edge fade / blur continuity /
the pause observers, or change the keyword list or step wiring (the list lives on
`keywords` in `content/servicePackages.ts`).

---

## 6. Component conventions

66 components; **55 `"use client"`, 11 server**
(`CollectionDetailBody`, `AboutExpertise`, `AboutPageHero`, `FaqPageHero`,
`HomeSectionIntro`, `InsightBody`, `InsightMasonry`, `InsightsHero`, `ProjectCardTags`,
`ProjectsPageIntro`, `SupportBento`).

Heavy deps: `motion/react` (14 files), `lenis/react` (5), `gsap` (3:
`FactoryRiskCompareDemo`, `FactoryVisitPrepDemo`, `MobileBubbleNav`),
`@radix-ui/react-accordion` (1), `lucide-react` (1).

### 6.1 Global CTA — `OriginButton`

**Every** site CTA (hero, footer, All projects / All thoughts, About the project, forms,
pricing, services) uses `components/ui/origin-button.tsx`. Change that file +
`.origin-button` in `app/globals.css` and every CTA updates. Index links may go through
`FrostIndexLink`, which renders `OriginButton`.

- Rest: **square corners** (`var(--button-radius)` / `0`, same as index cards),
  **uppercase** label, transparent fill, white border + type with
  `mix-blend-mode: difference` (adaptive contrast).
- Hover: solid fill — black bg + white type on light surfaces, white bg + black type on
  dark bands (hero, footer, home-someone / photo bands, case hero, mobile About sheet)
  — **instant cut** (`transition: none`), `mix-blend-mode: normal`. Font Grtsk Light
  (`--font-sans`, weight 300).

Do not: wrap CTAs in ClickSpark, invent a new fill / glare wipe / frosted pill /
`SpecularButton`, restyle one instance with local CSS fighting `OriginButton` (no
`background` / `color` / `border-radius` overrides on the button), put `GlareHover` on
CTAs, or use `InteractiveHoverButton` for new work (legacy only).

Exceptions (not `OriginButton`): header/nav chrome (logo, primary nav, Menu/Close),
filter pills, FAQ tabs, WeChat QR trigger/backdrop, panel Close, mobile menu list.

### 6.2 Video / media stack

Use `ProjectFallbackVideo` + `ProtectedVideo` — do not invent a one-off player.
All case-page gallery videos (pairs under the gallery, process clips) follow this stack.
Playback on the working source: **muted, autoplay, loop, no download**.

Sources: **primary (原链接) first** — if the user gives a TikTok/external original URL,
wire it as `primary`. **Fallback (备用) only when they provide a CDN/direct mp4** — do
not invent or scrape one. Until then leave `fallback` omitted; the player stays on the
primary and shows loading (or fails honestly) rather than silently swapping to
unrelated media.

Loading / reveal:
- **No per-video mark loaders** (`VideoLoadingCover`, site-mark stroke-fill) on case
  hero, gallery clips, cover cards, YouTube, or footer. The homepage fullscreen intro
  (`SiteIntroLoader` / `edx-loading`) has been removed.
- **Site-bg plate while waiting:** media shells keep `var(--site-bg)` (`#eaeae1`) until
  the clip/still paints. YouTube uses a plain `.youtube-background__veil` in the same
  beige until PLAYING is stable. Home intro / footer dark stages stay black.
- **Hero first, then visibility + concurrency** (`lib/videoLoadQueue.ts`): the page hero
  is absolutely first (nothing else attaches during first load). Unlock after the hero is
  **playing** (or onLoad / YouTube ready / hard fail). Routes **without** a page hero
  (Services, Thoughts, …) unlock almost immediately. Then up to **2** near-viewport clips
  concurrently; in-view preferred over near; far clips keep no `src`. Scrolling reorders
  **pending** work only — never revoke an active playing clip's `src`. **Gallery stills**
  preload as a batch after hero unlock and mount together (black ratio plates until
  ready — no top-to-bottom trickle).
- **Cover cards** (Services / Insights / index) use `CoverLoopVideo` — black shell until
  playing; same queue rules.
- **Play when ready** (background OK): once a gallery clip is allowed + buffered enough,
  `play()` immediately — do **not** wait for scroll-into-view. Synced pairs: left then
  right attach, then start together as soon as both are ready.
- **Layout stability:** gallery / pair cells always reserve height via `padding-bottom`
  ratio (including `nativeAspect`, which only switches to `object-fit: contain`). Do not
  use `height: auto` — it collapsed the box before metadata and caused scroll jump/flash.
- Failures unlock the page gate so the queue cannot deadlock. Soften `preload` after
  settle so "playing" doesn't hold the network open forever.
- **Do not** extract a frame, generate a poster, or invent a still from the video.

Layout: closing unboxing/social clips sit as a **two-column pair at the bottom** of the
media stack (`endVideoPair`, left | right, same gutter language as image pairs).
Full-width process clips go via `afterCoverVideo`; when `afterCoverStills` is set
(e.g. frames 6–8 in one row) the order is cover still → stills row → process video →
rest of gallery.

### 6.3 Index card cover ≠ detail media

When the user supplies a **projects homepage / filter card cover** (`coverImage`), wire
it **only** to the index / featured / masonry card. Do **not** put it on the detail page
as `heroImage`, `galleryLeadImage`, or any gallery still. Detail hero video and all
detail photos are supplied separately — wait for those assets; do not invent or reuse
the card cover. `ProjectCaseDemo` must not fall back from a missing gallery lead to
`coverImage`.

### 6.4 Modals / portals

Mount flag before `createPortal`, handle Esc, lock body scroll with Lenis
`stop()`/`start()` plus `data-lenis-prevent` (`WeChatQrModal`, `ServiceWorkflowDialog`,
`ProjectFilter`; `Header` portals to `documentElement`).

### 6.5 Recurring patterns (keep consistent)

- **Preload-then-hard-cut**, not crossfades: `SupportStack` `SupportMediaStage`
  (`waitForLayerMedia` 6s/20s), `SyncedVideoPair` serial arming + 45s stall watchdog,
  `SupportQualityDesk` and `PanelImageStack` preload all images before revealing.
- **`HeadlineMotion` effect 01 is the single entrance vocabulary** for headings, using
  `trigger="view"` (default), `trigger="manual"` (hero, `ProjectFilter` label, case copy
  title), and remount keys (`Footer` keyed on `pathname`, case titles keyed on open).
- **Two filter models:** URL-driven pills via `FilterSegmentTrack` (`InsightFilter`;
  `ProjectFilter` builds query strings with `router.push`) vs in-place state (FAQ
  `onSelect`), with `FilterResults` remounting on `filterKey` and `ProjectsFilterGrid`
  persisting the See-more count in `sessionStorage` (`lib/projectsListRestore`) with
  scroll locking through `useLenis`.
- **Coarse-pointer / touch overrides:** `ProjectCardLink` and `OriginButton` run one
  press-swap flash before navigating; pointer media queries gate previews
  (`AboutProcessList`, `AboutExperienceList`) and mobile media variants
  (`HomeRecognitionPhotoAccordion`, `HomeRecognitionBand`, `SupportStack` compact).

---

## 7. Layout & type rules

### 7.1 Design tokens (`app/globals.css`, `:root`)

- **`--ink-black: #1d1d1f` is THE black.** Sitewide ink, rules, icons, dark plates,
  button fills, shadows all resolve to it. **Do not introduce another near-black**
  (`#000` / `#111` / `#0a0a0a`). Alpha inks are `rgba(29, 29, 31, x)`.
  Two deliberate exceptions keep pure black, where black is alpha data in a mask, not a
  colour: CSS `mask-image` gradients (e.g. `.svc-workflow__media-roll-stage`) and SVG
  `<mask>` fills (Recognition product-box cutout). These plates are black by design:
  `.hero`, footer (`--footer-bg`), mobile menu (`--nav-plate`), the "Clients Come Back"
  product-box card.
- `--site-bg: #eaeae1` (beige) · `--muted: #5c5c5c` · `--accent: #0076dd`
- Corners are square: `--button-radius: 0`, `--index-card-radius: 0`,
  `--portfolio-card-radius: 0`, `--home-preview-radius: 0`
- **Fonts:** `--font-sans` / `--font-title` = **Grtsk** · `--font-desc` / `--font-fine` /
  `--font-button` = **Grtsk Tera** · `--font-label` / `--font-type-label` =
  **FK Grotesk Mono** (uppercase labels)
- **Shell:** `--shell-max: 1440px`; `--shell-gutter` 12px → 16px (≥800px) → 24px (≥1040px)
  → 32px (≥1800px). Page shell width =
  `min(var(--shell-max), calc(100% - var(--shell-gutter) * 2))` — **do not invent local
  outer padding**
- `--header-bar-h: 3.25rem` (3.30625rem under 900px) · `--header-offset` =
  `--header-bar-h` + `env(safe-area-inset-top)`
- Card meta: `--project-meta-title-size`, `--card-meta-row-gap` (0.65rem; 0.9rem ≤899px),
  `--card-meta-type-gap`, `--card-meta-desc-size`, `--card-meta-desc-lh`

### 7.2 Featured leads — `/projects` and `/thoughts`

`/projects` order: **Hero → Filter → Featured lead → filtered grid.**
The filter comes first (involvement/IP pills above the full-width lead), and the lead
**follows the active involvement** via `getProjectsFeaturedLead(activeInvolvement)` —
never auto-pick from sort order or "most recent". Exclude the lead's slug from the
masonry/filter results; it appears only once, as the lead. Only change a lead when the
user **explicitly** asks.

`PROJECTS_FEATURED_LEAD_BY_INVOLVEMENT`:

| Filter | Lead |
|---|---|
| **All** / **End-to-End** | Dragon Age Writing Bundle |
| **Project Contribution** | Horizon Zero Dawn The Thunderjaw Collection Statue |
| **Specialized Services** | The Elder Scrolls Online 10-Year Coin Shadowbox (interim) |

Home (`projectsFeaturedLead`) stays the **All / End-to-End** lead (Dragon Age Writing
Bundle).

`/thoughts`: the featured lead sits **above** the filter and is **not** filter-driven
(`INSIGHTS_FEATURED_LEAD_SLUG` / `getInsightsFeaturedLead()`) — currently *When Game
Merchandise Needs More Than Just a Logo*. Change only on an explicit ask.

Do not: auto-pick a new lead, show the same project again in the filtered grid, move the
Projects lead back above the filter, or make Insights leads filter-driven.

### 7.3 Projects showcase + case detail

**Case detail (`/projects/[slug]`) — the standard, single pattern.** Living reference:
`components/ProjectCaseDemo.tsx` + `.project-case-demo*` in `app/globals.css`. `/about`
is bio-only. Do **not** revive the old always-on Background / Challenges / Execution /
Impact chapter stack.

1. **Full-viewport video hero** — `100svh`/`100vh`, pulled under the sticky header
   (`margin-top: -header-offset`); full-bleed media; overlay **bottom meta bar** (title
   left · tagline center · type chip right, shell-aligned); nav at rest clear over video.
2. **Image gallery band** — shell width, vertical stack of full-width frames + 2-up
   pairs, row gap = `--shell-gutter`, pair gap = same. Images are display-only (no
   lightbox) unless a project asks.
3. **"Study The Project" control** — shell-fixed (portaled), **not** parented inside the
   media column (open-push must not move X); activity band = real media stack, never over
   the video or into Related; travels with content top → docks near viewport bottom →
   clamps in the gap under the last frame (`min(relatedTop, bodyBottom, footerTop)`);
   font weight Medium (500); desktop scroll uses **Lenis** (`lenis.scrollTo`,
   `immediate: true`) — `window.scrollTo` alone is not enough.
4. **About panel (toggle)** — closed: images full width, panel `height: 0` so hidden copy
   does not inflate gallery height; open: media ~60% / panel ~40% with media
   `padding-right: var(--shell-gutter)`; panel slides in, media width eases (push, not
   snap); copy + meta flow with images (no sticky drift); on open, jump so **copy line 1**
   is under the header (Lenis immediate); mobile = full-screen overlay panel + body scroll
   lock with a Close control.
5. **Copy / type** — detail surfaces are black; titles and body both `#fff`. Set colour on
   `.project-case-demo__panel-copy p` (global `p { color: var(--muted) }` wins otherwise).
   项目详情文案 always maps to **Background → Challenge → What I did → Outcome**, in that
   order, as separate heading + paragraph blocks (not `<strong>` + `<br>` in one `<p>`),
   plus meta (Client / Sector / Discipline / Partners / team as data allows).

**Index cover ratios:** featured lead (first) `1920 × 1080` (exact 16:9); filter/related
cards `3000 × 1687` (`aspect-ratio: 3000 / 1687`). Index filter grids are **three** equal
columns; Related strips stay two.

**Two-column card meta:** title (left, bold) + tags (right, light, comma-separated) share
a baseline; tagline sits under the title. Not a three-column bar.

`/projects` arrangement: 1 Hero → 2 centered involvement pills → 3 full-width featured
lead → 4 everything else in three equal columns (lead excluded). Same meta stack on every
card.

Do not: return to irregular masonry / auto-fill grids for the showcase; mix the featured
three-column meta into two-column cards (or vice versa); use a different chapter set than
Background → Challenge → What I did → Outcome; parent the About button inside the media
column; leave closed About copy in normal flow; change site `--shell-gutter` / outer
padding for local tweaks on the case template.

### 7.4 项目详情文案 and Related

Map supplied copy into the existing case UI — never invent a fifth chapter, never reorder.
**Only render chapters the user actually provided.** If Outcome (or any other) is missing,
omit it entirely — no placeholder, no empty heading, no filler. Source of truth:
`getCaseCopySections` in `content/caseCopy.ts` filters empty bodies. Fill only what is
given; do not rewrite voice unless asked. Section labels use the four names above.

**Related projects** match Insights: **same type-tag only** (`project.tags` /
involvement chip), not a random pool — use `getSameTagPeers` / `RelatedProjects` (same
involvement-tag queue rotation). No same-tag peers → hide the Related strip (empty peers;
the All projects CTA remains). Do not fill with unrelated projects.

Known bug, already fixed: insight Related cards need visible type chips on the dark
detail page via `.insight-detail .insight-chip` light-on-dark styles (same idea as
`.insights-page .insight-chip`). Do not leave default light-theme chip colours on `#000`.

### 7.5 Type labels / chips

**On Projects + Thoughts surfaces, type labels are plain text — no chip fill** (no border,
no background, no capsule padding), FK Grotesk Mono Medium (`var(--font-label)`,
weight 500 via `--font-type-label`), shared `--type-chip-font` size (−3% recipe), colour
gray (`--type-label-color`), **all caps** (`text-transform: uppercase`).

Applies to `.project-type-chip`, `.insight-chip`, `.project-case-demo__tag`, and any
future type label on covers or cards. Filter involvement pills are separate UI.

Card / lead title + description on light surfaces are **black** (`#0a0a0a`); type label
stays gray. Dark detail Related stays white title/desc.

**Filter / Related / home cards** (`.project-window__meta--stack`,
`.insight-showcase__meta`) stack in three rows, full width, sharing tokens with Projects:
title (black) → description (black) → type label (gray, left-aligned). Never put the type
label on the same row as the title; never give Insights different tracking/size than
Projects.

**Featured leads** (`.project-featured__meta`, `.insights-lead__meta`) keep the older
recipe instead of the three-row stack: desktop — type label end-aligned, description
left-aligned with centered-nav inset, title→desc `5.5vw`, desc→tag `10vw`; mobile ≤800px
— title ≤65% | type end-aligned, description full width on the next row.

**Exception:** `.project-case-demo__hero-copy` keeps its overlay recipe — do not restack
it unless the user explicitly asks.

**Insight micro-label tokens** on `.insights-page` / `.insight-detail`:
`--insight-label-tracking: 0.08em`,
`--insight-label-size: clamp(0.625rem, 0.58rem + 0.2vw, 0.75rem)`,
`--insight-meta-gap: 1.75rem`. Do not invent a different letter-spacing or size for
those micro-labels on one surface and another.

### 7.6 About page

Section order: **Hero → About → Testimonials → Expertise → Achievement → Experience →
How I work.**

Left rail: labels (`About`, `Experience`, `Achievement`, …) live in `.about-boua__rail`
and stick via `.about-boua__sticky`. The label's **visible type** must optically align
with the right-hand content band — **top** (optical top of the label matches the optical
top of the right content block, not a random line-box edge from mismatched line-height /
font-size) and **bottom** (sticky travel clipped to rail height, which stretches with the
sibling content; the label must not float past the section).

How: wrap each label in `.about-boua__rail` (stretches with the grid row); labels use
`line-height: 1` to kill half-leading drift; the Experience (career strip) label gets
`padding-block-start: 0` — flush with the list top, do **not** add `--work-row-pad-y` on
the label (row padding belongs inside rows only); About intro copy optically tops with the
portrait (`margin-block-start` cancels lede half-leading); Achievement keeps
`.about-boua__rs-meta` at `line-height: 1`.

Do not: rely on default body `line-height` on left labels, offset the Experience label
with row padding, or apply `grid-column: 2 / 4` to `.about-boua__rail` (content column
only: `div:not(.about-boua__rail)`).

**Work experience** — source of truth `content/experience.ts` (`experienceRoles`). Do
**not** invent bullets or dates. Scan highlights in bullets use `**phrase**` → rendered
white (`.about-boua__work-hl`); body stays gray. Highlight value / scale / capability
phrases only — not verbs like Managed / Conducted / Assisted. Keep ~3–5 highlights per
role. Desktop career strip columns: role (large) · company (logo slot later via `logo`) ·
country (`country`, Title Case in data, uppercase in UI) · period (uppercase in UI).
Click a row to expand that role's `bullets` — **no +/- icon button, no Location line, no
row index numbers**. Mobile ≤900px collapsed: two columns, company full width on the right
(`max-content`, nowrap), remaining width + gap to the role, vertically centered, country
and period hidden. Expanded: country left + period right (both black / `--about-ink`),
then full-width bullets below; section label sticky left. Implementation:
`components/AboutExperienceList.tsx`. Use polished country names (e.g. `United States`).
When logos arrive, wire each role's `logo` into `experienceRoles` and render in
`.about-boua__work-company`.

**"About the project" button** — case detail uses the global `OriginButton`. Do not
restyle it locally. Keep: the sticky pin in the case body
(`.project-case-demo__toggle-pin`), open/close (`is-open`, panel push), and panel
push / mobile sheet behaviour. Do not wrap it in ClickSpark, bring back the +/× icon or
rotate animation, bring back liquid-glass / GlareHover wipe / difference-blend contrast
layers / luminance `is-on-light` swaps, or override its fill / radius / type with local CSS.

### 7.7 Footer, and the content↔footer gap

**Project detail:** "bring me your challenge" sits **above Related**
(`.project-detail__challenge`), not in the site footer. Challenge **top** pad = `90%` of
`--challenge-band-pad-y` (GIF optical trim); challenge **bottom** pad =
`--related-rule-gap`, the same as Related `padding-top` (line → "Related" title), so
challenge → rule → title reads even (`--related-rule-gap: clamp(1.75rem, 3.5vw, 2.75rem)`
on `.project-detail`).

**Site footer (all pages):** no challenge CTA. `.site-footer__gap` uses height
`var(--content-footer-gap)` between page content and the black footer stage. Black shell
top pad `--footer-top-gap` = **2×** the prior clamp
(`calc(clamp(3.25rem, 5.75vw, 4.5rem) * 2)`).

Tokens: `--challenge-band-pad-y` = 5.625rem (90px) mobile / 7.5rem (120px) from 900px up ·
`--content-footer-gap: var(--challenge-band-pad-y)` · `--footer-top-gap` (black shell
inner top pad, doubled vs prior).

Do not: put "bring me your challenge" in the site footer or on non–project-detail pages;
reintroduce `main` `padding-bottom` for footer air; stack Related `margin-top` on top of
the challenge bottom pad; let the challenge bottom pad diverge from `--related-rule-gap` /
Related `padding-top`.

**Footer layout** (Pentagram-style, black plate): 1 Help row — left label
`Let me help you`, right plain text links in order WhatsApp · WeChat · Email · Phone (not
underlined, not coloured pills) → 2 hairline rule → 3 About — left label `About`, right
blurb from `footerAboutCopy` in `content/nav.ts` → 4 brand wordmark
`iamedwardxu-logo-white.svg`, shell width, **static** (no video, no LightRays, no mask
cutouts) → 5 bottom: desktop legal left · payments center · social right; mobile ≤899px
one row Personal left · Social right (grid, not flex-wrap) with © year centered on the
next row, keeping air under the wordmark; type ~0.8125–0.9375rem.

Do not restore the HELLOIAMEDX video marquee, the FooterWordmark letter mask, or the old
4-column footer nav / assist CTA pills unless the user asks.

---

## 8. Vocabulary (user ↔ site)

| User says | Means |
|---|---|
| **项目** | Project (`/projects`) |
| **见解** | Thought (`/thoughts` — route is `/thoughts`, copy says "Insights") |
| **第一个项目** | Full-width featured lead on `/projects` (`getProjectsFeaturedLead` / default `projectsFeaturedLead`) |
| **项目详情** | Project detail **copy** (文案), not the whole page chrome |

---

## 9. Known-dead content (do not "fix" by wiring)

`client-logos.ts`, `homePricing.ts`, `services-roles.ts` have **no importers** in
`app/`, `components/`, or `lib/`; `services.ts` is imported only by `homePricing.ts`
(itself unused). Views (price values) are currently all `{ from: 0 }`. Deprecated
exports still exist in `content/nav.ts` (`projectMaterialLabels`, `footerTagline`,
`footerLinkColumns`, `clientsMega` empty, `headerCtaLinks` empty) and
`supportBento.ts` alias re-exports (`supportStackCards`, `supportBentoCards`).

`README.md` is **stale** — it still describes `/insights`, `/contact`, and
`components/ContactForm.tsx`, none of which exist. Trust the route table in §3.

---

## 10. Definition of done

1. Change is on `main`, committed and pushed only when the user asked to ship.
2. The report says what changed, in which file, and why — plus trade-offs in prose.
3. No browser / CDP / test / build verification was run unless explicitly requested.
4. Content changes respect the invariants in §4; motion changes respect §5; layout changes
   respect §7; `.cursor/rules/` was re-read if the change touches its `globs`.
