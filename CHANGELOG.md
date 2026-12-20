# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
Every release is also published on [GitHub Releases](https://github.com/adithyanraj03/dsh-balance-plugin/releases)
and on npm as [`@adithyanraj/dsh-balance-plugin`](https://www.npmjs.com/package/@adithyanraj/dsh-balance-plugin)
(the unscoped `dsh-balance-plugin` name belongs to an unrelated package).

## [0.16.3] — 2026-12-21

### Fixed

- **Publishing no longer depends on a package manager on PATH.** `prepare` and
  `prepack` now invoke `tsdown` directly (resolved from `node_modules/.bin` by
  whichever package manager runs the script) instead of `pnpm run build` or
  `npm run build`. An environment whose PATH is rebuilt by a shell shim made
  both names unresolvable inside npm's lifecycle `cmd.exe`, failing the publish
  before upload. Publishing here is `npm publish --access public
  --ignore-scripts`, since `lib/` is built and shipped in the tarball.

## [0.16.2] — 2026-12-21

### Added

- **One click fixes the whole Alibaba setup.** The chip's % button now asks the
  host to probe `bl` first: if the CLI is missing the terminal installs it
  (`npm install -g bailian-cli --allow-scripts=bailian-cli`) and then signs in;
  if it is present it just signs in with `bl auth login --oauth
  --console-site international`. The window titles itself, echoes the exact
  command, and stays open so a failure is readable. The chip is clickable for
  a missing CLI as well as an expired session, and the footer reads
  "Click the chip to set up / sign in".

## [0.16.1] — 2026-12-21

### Fixed

- **"bl CLI not found" while `bl` worked in a terminal.** The desktop app
  inherits a different PATH than a shell, so a global install under
  `%APPDATA%\\npm` (or an older one under the local node bin directory) was
  invisible to the spawn. The host now falls back through the known install
  locations, remembers the launcher that worked, and re-probes after a failure
  so a fresh `npm i -g` is picked up without a restart.
- **Sign-in follows the CLI's current flow.** bailian-cli 2.25 documents
  `--oauth` as the recommended login (`--console` is now the compatible alias),
  so the terminal opens `bl auth login --oauth --console-site international`,
  and the expired-session note reads "click the chip to sign in" instead of
  quoting a command that changed.

### Changed

- **The discount table tracks the current promo list.** The console badges only
  `auto`, `qwen3.8-max` and `qwen3.8-flash` with "40% Discount Nights";
  `qwen4-max` carries no badge and the qwen3.6/3.7 tiers are undiscounted. The
  blanket "any qwen gets 40%" rule painted a pill on models that are billed at
  full price, so those now show no pill. DeepSeek-on-plan (50% nights) and the
  qwen4-max-preview launch promo (80% all day) are unchanged.

## [0.16.0] — 2026-11-12

### Changed

- **Sign-in is now a button, not an ambush.** When the Token Plan console
  session expires, the percentage slot becomes a refresh‑% affordance and
  clicking the chip opens the login terminal on demand (`?kind=alibaba&login=1`).
  The terminal still titles itself, echoes the command, and stays open.
  Auto-open on expiry is now **opt-in** via `DSH_BALANCE_AUTOLOGIN=1`
  (replaces `DSH_BALANCE_NO_AUTOLOGIN`); by default nothing launches until you
  click. The popover footer reads "Click the chip to sign in".

## [0.15.2] — 2026-11-12

### Fixed

- The auto-login terminal no longer fails with "Windows cannot find
  'balance'". The `start "title" …` form was mis-quoted by argument joining;
  the host now spawns a detached `cmd.exe /k …` directly, which allocates its
  own visible console with no title argument to mis-parse.

### Changed

- The auto-login terminal is transparent: it titles itself
  "DSH balance - bl login", echoes `Running: bl auth login --console
  --console-site international` before executing it, and stays open afterwards
  so the user can see exactly what ran and its result.

## [0.15.1] — 2026-11-12

### Fixed

- The automatic login terminal now fires **only for sessions actually billed
  to Alibaba Cloud**. Showcase polls (local / custom models) are tagged
  `showcase=1` and the host skips auto-login for them, so a local-model user
  who merely has `bl` installed never gets a login window. A missing CLI still
  never triggers it.

## [0.15.0] — 2026-11-12

### Added

- **Automatic login terminal on session expiry.** When the Token Plan console
  session lapses, the host opens a visible terminal running
  `bl auth login --console --console-site international` so you can finish the
  browser flow without hunting for a shell; the CLI opens the browser itself
  and the window stays open afterwards. A 10-minute cooldown prevents a window
  per poll, and `DSH_BALANCE_NO_AUTOLOGIN=1` opts out. Windows only.

## [0.14.1] — 2026-11-12

### Fixed

- The Alibaba popover now says **why** there is no usage percentage instead of
  the misleading "install and log in" line: an expired `bl` console session
  shows `bl console session expired — run: bl auth login --console`, a missing
  CLI shows the install command, and any other read failure offers a retry.
  Failed reads re-check after 60 s (not 5 min) so a re-login shows up quickly.

## [0.14.0] — 2026-11-12

### Added

- **Provider showcase for local / custom models.** When the session's provider
  is not one of the six the plugin can bill, the chip no longer guesses a
  balance (the old fallback showed Alibaba for any Qwen-named local model).
  It now rotates through the supported providers — Alibaba first, then
  DeepSeek, OpenRouter, Moonshot, Zhipu, MiniMax — about every 10 s, showing
  each one's real card. Providers without a key are skipped; Alibaba always
  answers so the rotation never runs dry.
- Each showcase card names that provider's **next billing-window change**
  (`off-peak in 2h`, `nights start in 4h`), so an upcoming off-peak / night
  switch is visible while rotating.
- Hovering pauses the rotation; clicking the chip jumps to the next provider.
  Naming a channel after a real provider (`alibaba-cloud`, `deepseek`, …)
  pins it and disables the showcase.

### Changed

- Provider detection split into `knownProviderKind` (explicit ids only) and
  `kindForProvider` (adds the Qwen-model hint for custom Model Studio
  channels). The showcase triggers on `knownProviderKind === null`.

## [0.13.4] — 2026-11-11

### Fixed

- **The popover no longer opens by itself on a new session.** Hover now opens
  only after a 120 ms dwell with the pointer still over the chip, so a seat
  mounting (or the FLIP flight sweeping the chip) under a resting pointer can
  no longer trigger a phantom hover; focus opens only for keyboard focus
  (`:focus-visible`), not the shell's programmatic autofocus.
- **Moving the pointer away always closes the popover, and it no longer
  flickers**, in the hero seat too. A small state machine (`hover.ts`) now
  runs the panel. Every earlier fix trusted one signal at a time
  (`onMouseLeave`, then a document `pointermove` watcher, then `:hover`
  polling), and when that one signal went stale the panel either stranded open
  or flapped shut and open again.
  - Opening needs positive evidence: the pointer has to *move* into the chip
    and rest there for 120 ms. A chip that mounts or flies under a resting
    pointer never opens by itself.
  - Closing needs only one witness: the pointer position falls outside the
    chip, `:hover` reads false on two ticks, the pointer leaves the window, the
    window loses focus, or the panel has been open for 15 s. Every close
    disarms, so a stale or wobbling signal can close the panel but never reopen
    it. Reopening needs a fresh move back in.
  - Pointer positions come from `window` capture-phase listeners, the first
    stop of every event. The rect and `:hover` are read from the chip itself,
    not its block-level wrapper, which can be wider than the chip.
  - If the shell delivers no pointer events at all, `:hover` transitions still
    open and close the panel.
  Fifteen behavioural tests drive the machine with a fake clock and rect.
- **The popover can always be closed**: Escape and any pointer press outside
  the chip dismiss it, and a session switch or hero/dock seat swap closes it,
  so a missing boundary event can never strand it open until the first send.
- The reposition observer ignores the popover's own portal mutations, ending
  a self-triggering measure loop while the panel was open.

## [0.13.3] — 2026-11-11

### Fixed

- The npm scope is **`@adithyanraj`** — the owner's actual npm username. The
  previous `@adithyanraj03` scope (the GitHub handle) does not exist on npm, so
  `npm publish` failed with `404 Scope not found`. GitHub URLs are unchanged;
  only the package specifier moved. Profiles re-pointed accordingly.

## [0.13.2] — 2026-11-11

### Changed

- The READMEs now show **live captures** instead of rendered previews: the
  all-day −80% promo and the nights-approaching −50% state, plus a 270 KB GIF
  of hovering the chip and switching model (popover and pill follow the
  selection). `screenshots.json` follows; the Pillow preview generator and
  its rasterized Qwen mark are removed.

## [0.13.1] — 2026-11-11

### Fixed

- The Alibaba popover no longer repeats the discount rate: the heading pill
  carries it (`Token Plan · Nights −50%`) and the right-hand countdown carries
  only the time (`in 38m`, `ends in 6h 02m`), matching the DeepSeek idiom.
- The popover's left accent bar follows the discount ink for Alibaba — teal
  while a discount runs, red in the last hour before the window opens, neutral
  blue for models outside the promo — instead of always business blue.
- The night heading pill is teal rather than the off-peak green, so pill and
  countdown no longer clash in two greens.
- The usage line (`8.15% of 1-month credits used · resets in …`) is emphasized
  like DeepSeek's total line: bold first segment, muted remainder, instead of
  fully muted.

## [0.13.0] — 2026-11-11

### Changed

- The npm package is now scoped: **`@adithyanraj03/dsh-balance-plugin`**. The
  bare `dsh-balance-plugin` name on npm belongs to an unrelated package, so the
  scoped name is the published install path; the GitHub install
  (`github:adithyanraj03/dsh-balance-plugin`) keeps working either way. The
  internal Cordis row id (`dsh-balance`) and the slot id are unchanged, and an
  existing profile only needs its dependency key re-pointed:
  `pnpm dsh plugin --profile web remove dsh-balance-plugin`, then
  `pnpm dsh plugin --profile web add @adithyanraj03/dsh-balance-plugin`
  (profiles that link the checkout: rename the key and `pnpm install`).

## [0.12.2] — 2026-11-11

### Changed

- The package description names all six providers and the countdowns, and is
  verbatim identical to the marketplace entry sentence (their CI and human
  reviewers compare the two).

### Added

- Repo topics required by marketplace CI: `dsh-plugin`, `dsh`,
  `deepseek-harness`, `balance`, `usage`.
- Release asset `plugin.tgz` (the `npm pack` output) so the marketplace
  `tarball:` key (`releases/latest/download/plugin.tgz`) resolves.
- Local-only, gitignored `PUBLISHING.md` / `MARKETPLACE.md` playbooks recording
  the npm name situation (bare name squatted; scoped
  `@adithyanraj03/dsh-balance-plugin` free) and the awesome-dsh-plugin
  submission steps.

## [0.12.1] — 2026-11-11

### Changed

- The Alibaba chip wears the **Qwen knot** (LobeHub glyph) instead of the
  Alibaba Cloud bracket: the models being billed are Qwen-family, and the knot
  reads better at 14px.
- README screenshots now show the current composer-dock layout
  (`popover-dock.png`, `popover-close.png`); the pre-0.5.0 sidebar, footer and
  provider-strip assets are removed and `screenshots.json` follows.
- Alibaba design previews (`chip-alibaba.png`, `popover-alibaba.png`) rendered
  by `scripts/make-chip-preview.py`, with the Qwen mark rasterized from the
  same LobeHub path the chip uses.
- The CLI install command is `npm install -g bailian-cli` — the published
  package name — with `--console-site international` noted for intl accounts.

### Fixed

- The Alibaba popover no longer prints the usage sentence twice: the shared
  breakdown line is skipped for Alibaba, and a per-model rate line
  (`Qwen −40% · DeepSeek-on-plan −50% during nights`) takes its place.

## [0.12.0] — 2026-11-11

### Added

- **Alibaba Cloud Model Studio (Token Plan)** as the sixth provider: its LobeHub
  brand mark on the chip, provider detection for `alibaba-cloud` / `dashscope` /
  `bailian` / `qwen` / `model-studio` routes plus a Qwen-model fallback for custom
  openai-compat channels, and the Token Plan night discount (22:00–08:00 UTC+8,
  every day) as a per-model pill — Qwen −40%, DeepSeek-on-plan −50%,
  qwen4-max-preview −80% all day — with the same teal-relief / red-approach /
  sub-five-minute wave ink rule as DeepSeek's peak pill, inverted.
- **Token Plan usage percentages** through the official Model Studio CLI: when
  `bl` is installed and logged in (`bl auth login --console` or `--open-api`),
  the host spawns `bl usage token-plan --output json` (five-minute cache) and the
  chip shows percent used plus the window reset countdown. The quota gateway
  rejects model API keys, so no secret enters the plugin; without `bl` the chip
  runs in night-discount-only mode. `DSH_BALANCE_BL` overrides the binary path.
- README banners (`assets/banner-light.png` / `banner-dark.png`) regenerated by
  `scripts/make-banner.py` in the dsh-graft banner grammar.

### Changed

- Both READMEs rewritten in the dsh-graft grammar and cut to roughly half their
  previous length: banner, badge row, "It does four things", Install (GitHub +
  pnpm approve-builds trap + desktop app), What you get, Configuration,
  Requirements, Development, Troubleshooting, Licence. No FAQ.
- The Chinese README is now `README.zh-CN.md`, matching dsh-graft.
- `formatCountdown` renders day-long spans as `1d 6h` / `7d` instead of `30h` /
  `168h`, for plan reset countdowns.

## [0.11.0] — 2026-11-08

### Changed

- The package is renamed **`dsh-balance-plugin`** (was `@andrecgoncalves/dsh-balance`).
  Authorship and the MIT license now carry **Adithya N Raj**; every badge, install
  command, and release link in the READMEs points at `adithyanraj03/dsh-balance-plugin`.
  The plugin's internal Cordis name and slot id (`dsh-balance` / `balance`) are
  unchanged, so runtime behavior and stored state are untouched. Because the npm
  name changed, installed profiles need one re-add:
  `pnpm dsh plugin --profile web remove @andrecgoncalves/dsh-balance` then
  `pnpm dsh plugin --profile web add link:<clone-path>` (or `dsh-balance-plugin`
  once published).

## [0.10.9] — 2026-11-08

### Fixed

- The popover is no longer clipped at the window edge in the **Electron
  desktop app**. It was rendered inline in the dock; when the desktop shell
  animates the composer subtree, a transformed ancestor re-anchors
  `position: fixed`, so the popover's viewport math landed it partly off
  screen (the web profile has no such transform, which is why it looked
  fine there). The tooltip is now portal-mounted to `document.body` — the
  same approach the subscriptions plugin uses for its usage popover — so
  its fixed coordinates are always true viewport coordinates.

## [0.10.8] — 2026-11-08

### Added

- The open popover now **moves while you hover**. Previously a side panel
  opening (or the sidebar collapsing) only repositioned the popover on the
  next hover or a window resize. A `MutationObserver` on the document, live
  only while the popover is open and coalescing to one re-measure per
  animation frame, catches any layout change, so the popover glides to
  clear the bar the moment it appears — the "it should have auto moved"
  case, without the observer ever running when nothing is shown.

### Documentation

- `README.md` / `README.zh.md` now describe the chip countdown pill (teal
  relief / red pre-peak, sweeping clock, sub-five-minute wave) and the
  center-on-chip, bar-aware popover, which had lagged the code since 0.8.0.

## [0.10.7] — 2026-10-27

### Changed

- The popover now computes the whole **free lane between the bars** — a
  `popoverBounds()` walk finds both the right side panel and the left
  sidebar (displacing or floating, never the static message list) — and
  shifts the minimum distance to stay inside it. It never dives behind a
  rail on the left while dodging a panel on the right, and shrinks toward
  200px if the lane itself gets narrow.

## [0.10.6] — 2026-10-27

### Fixed

- The popover stopped flying to the far left with nothing open. The relaxed
  panel test matched the **message list itself** — with no panel, the
  conversation column spans the full window, so the list is "docked right,
  tall and wide", and its left edge (the sidebar's edge) became the boundary.
  A candidate now counts only when it displaces the column (starts at its
  right edge) or floats over it (`fixed`/`absolute`/`sticky` starting inside
  the column); static flow that merely spans the width passes.

## [0.10.5] — 2026-10-27

### Fixed

- Overlay side panels are now detected too. The walk required the panel to
  start where the column ends — true only for panels that displace the
  column — so an overlay panel (floating over the conversation, column
  unchanged) went unnoticed and the popover hid under it. The test is now
  simply "docked to the window's right edge, tall and wide", the walk
  continues through body (portal panels included), and the nearest matching
  left edge wins.

## [0.10.4] — 2026-10-27

### Fixed

- The popover no longer drifts left when nothing is in the way. The boundary
  was the conversation column's right edge — and since the chip sits exactly
  there, centering on the chip always overflowed it and the clamp fired on
  every hover. The popover now may extend past the column into empty chrome
  (it floats above the app); the boundary is the **actual docked side
  panel's** left edge, found by walking the chip's ancestors for a tall
  right-docked sibling. No panel → dead-centered on the chip, even over the
  margin; panel open → slides clear of it.

## [0.10.3] — 2026-10-27

### Changed

- The popover now **centers on the chip** — the icon is the pivot — instead
  of hanging from its left edge. It only shifts off-center when the
  conversation column's boundary (a docked side panel) or the window edge
  would otherwise cover it, still gliding on the `left` transition.

## [0.10.2] — 2026-10-27

### Changed

- The popover keeps its original hang-right-from-the-chip look, but now
  measures the conversation column's right edge when it opens: a docked side
  panel narrows that column, and the popover **slides left to stay fully
  visible** instead of hiding under the panel — gliding on a 220ms `left`
  transition rather than jumping. A window resize while it is open
  re-measures and re-slides it.

## [0.10.1] — 2026-10-27

### Fixed

- The popover no longer slides under a docked side panel. It right-anchors to
  the chip — hanging leftward into the conversation column, where the chip
  always sits at the right end — and caps its width to the space left of the
  chip, so a narrow window can't push it off-screen either.

## [0.10.0] — 2026-10-27

### Changed

- The chip timer is now a **tinted pill with an animated clock** (chosen from
  a design board): a hairline dial whose hand sweeps a full turn, rests, and
  turns again with a small pop as it lands, beside the tabular countdown.
- The relief ink is **teal** (`#2fbfa0`) instead of the success green — peak
  draining reads calm and stays distinct from the red dot; the warning ink
  (peak approaching) stays the harness error red. The popover countdown picks
  up the same teal.

## [0.9.0] — 2026-10-27

### Changed

- **Countdown ink now reads as relief or warning**: green while the peak
  window drains (`off-peak in 1h 35m`), red while it approaches through the
  last hour of off-peak (`peak in 45m`) — on both the chip timer and the
  popover.
- The popover got more color: a 3px accent bar on its left edge carries the
  billing state (red peak, green off-peak, business blue for other providers,
  amber for errors), the status word sits in a tinted pill (`color-mix`
  wash of the state color), and the breakdown's first segment — the total —
  is emphasized while the granted/topped-up parts recede.

### Added

- **Sub-5-minute wave**: when the countdown reaches its final five minutes,
  both the chip timer and the popover countdown cycle their ink through
  green → amber → red (`@keyframes dsh-balance-wave`, injected once per
  document), and stand still under `prefers-reduced-motion`.

## [0.8.0] — 2026-10-27

### Added

- **The countdown now lives on the chip itself.** During peak — and in the
  last hour of off-peak — the pill carries the remaining time beside its
  status dot (`$11.94 ● 1h 35m`), in quiet tertiary ink with tabular figures
  so it never jitters as it ticks. It follows the same rules as the tooltip
  and needs no second clock: the 60s poll repaints it.

### Changed

- The popover header is now a real header: the provider's brand mark, the
  billing status tinted by window (red peak, green off-peak) in semibold, and
  the countdown pushed to the right edge in tabular figures. A hairline
  separates the content from the `Click to refresh` hint, and the panel has a
  minimum width so the countdown sits on a stable line.

## [0.7.0] — 2026-10-27

### Changed

- The hover is now a **styled popover in the DSH idiom** (elevated layer,
  hairline border, theme-aware tokens) instead of the unstyled native `title`
  bubble. It floats `position: fixed` above the chip so no ancestor clips it,
  and carries structured lines: heading, breakdown, and a refresh hint.
- The DeepSeek peak windows are described in **your system time with AM/PM
  tags and a zone label** — e.g. `Peak Mon–Fri 6:30 AM – 9:30 AM & 11:30 AM –
  3:30 PM (GMT+5:30)` — replacing the Beijing/UTC text. The weekday range and
  clock times are derived from the fixed UTC windows through the viewer's own
  timezone, so negative offsets correctly see them start on Sunday evenings.

### Added

- **Countdown to the next billing boundary**, evaluated fresh on every hover:
  during peak the tooltip always shows `off-peak in 1h 20m`; during off-peak
  it shows `peak in 45m` within the last hour before peak starts.

## [0.6.0] — 2026-10-26

### Added

- The chip now also appears on the **hero screen**: a second registration on
  the `conversation.input.right` slot puts it in the composer tool row beside
  the model selector while the session is still blank, so a new session shows
  its balance before the first prompt is sent.
- The seat swap **animates**: each chip instance remembers its painted position
  and the next instance flies in from there (FLIP), so sending the first prompt
  travels the pill from the tool row down to the dock strip instead of
  teleporting. `prefers-reduced-motion` paints in place, and so do stale
  anchors (older than one refresh tick plus a margin) and sub-2px hops.

### Changed

- The hero instance stops polling once the session gets its first message —
  the dock instance takes the polling over in the same commit, so the swap
  never doubles the requests.

## [0.5.0] — 2026-10-26

### Changed

- The chip moved from the sidebar foot to the **composer dock** — the status strip
  below the search bar that carries the activity, usage and context pills. It
  registers on the `conversation.composer.dock` slot (order 100, behind the chat's
  own entries) and is pinned to the strip's **right end**, after the context
  meter, by writing a large CSS `order` on its slot outlet (`applyDockOrder`).
  The outlet is the dock row's real flex child — the slot runtime wraps every
  list entry in a `[data-slot]` element — so the order goes there (and on the
  anchor, covering runtimes that render the entry directly), and both values are
  restored on unmount.
- The chip is restyled as a compact strip pill (20px line, no box of its own) so
  it reads as one of the dock's items instead of a button dropped onto it.
- `dsh.client.inject` and the peer list now name
  `@deepseek-ai/dsh-client-ui-conversation` instead of
  `@deepseek-ai/dsh-client-ui-sidebar`.

### Removed

- The sidebar-foot rescue (`applySidebarFooterLayout`, `applyFooterFlex`,
  `collectStyleOwners`, `clearFooterStyles`) and the `wide` owner-share prop —
  the dock renders only in a session's composer view, so the collapsed-rail
  special case and the two-seat flex rewrite are both obsolete.

## [0.4.3] — 2026-09-28

### Fixed

- The chip no longer overlaps the sidebar's account row. The sidebar footer is now two
  stacked full-width seats — the `sidebar.footer.action` slot, then the seat holding the
  account launcher ("Signed in to DeepSeek") and the Settings trigger — where the older
  foot was a single row of "actions, then Settings". The rescue in `applySidebarFooterLayout`
  still assumed the old shape and gave the action seat `flex: 1`, which sized the account
  seat to its **min-content** width; its label is laid out with `overflow: hidden` and a
  fixed text box, so it painted straight under the chip instead of truncating.
- The chip now takes exactly the width its own content needs — `width: max-content` with
  `flex: 0 0 auto` on its seat — so it never claims a share of the row's free space, and
  every remaining pixel goes to the account label, which is the seat that yields
  (`flex: 1 1 auto; min-width: 0`) and truncates with an ellipsis only when it must.
- The chip keeps its amount at every sidebar width. An intermediate revision gave the chip a
  compact mark-and-dot form for narrow footers, judged by whether dropping the amount would
  let the account label fit — but that traded away the balance (the plugin's entire reason to
  exist) to protect a label the core app already truncates with an ellipsis, and it hid the
  number in the app's default window. The footer is now strictly one-way: the chip takes its
  own content width and never yields it, and only the account label truncates. The dot keeps
  its provider meaning and the tooltip keeps the full breakdown.
- The chip now sits on the account row's line instead of a few pixels above it. Its
  `4px auto 6px 0` margin was left over from when it sat alone above the Settings seat and
  needed optical separation; now that it is a flex sibling that the foot centres, those
  margins offset it — the asymmetric pair held it above the row's centre. The chip
  contributes no vertical margin and is 32px tall, the same box the account row presents
  inside its own 4px `.triggerRow` margin, so the two seats centre on the same line rather
  than merely sharing a text baseline.
- `marginLeft: 'auto'` in the chip's style object never took effect: the later `margin`
  shorthand overwrote it, because React writes style keys in object order. The chip's own
  right-push margin is now spelled as a longhand inside the shorthand.
- The rescue reverses the foot with `row` plus an explicit `order` instead of the physical
  `row-reverse`, and it prefers the slot's own element over the plugin row when the sidebar
  wraps the slot, so the layout no longer depends on which side of the slot the anchor sits.
- The client bundle no longer declares the retired `@deepseek-ai/dsh-client-web-react`
  platform package as an external. The shell does not seed that module into its frozen module
  table, so an import of it would throw at load time; the package is not imported, and the
  declaration was a latent trap as well as a violation of the upstream client-bundle purity
  gate.

## [0.4.2] — 2026-09-28

### Fixed

- The chip now resolves the open Session on DSH `0.1.6-alpha.2` as well as `0.1.6-alpha.1`. alpha.2
  removed the sessions snapshot's `current` field (`ISessions.list` now documents that "navigation
  belongs to view owners"), so `useSessions(s => s.current)` was permanently `undefined`. The chip
  then fell through to its DeepSeek fallback and, on a Host without `DEEPSEEK_API_KEY`, rendered the
  "Balance —" error pill in every session — including OpenRouter sessions — regardless of the
  selected model. `currentSessionId` reads alpha.1's `current` when present, and otherwise derives
  the open Session from main-view retention (`retainedBy.mainView`) — the same derivation
  `ui-session` and `DocumentTitle` use. `scripts/verify-client.mjs` covers both snapshot shapes, the
  count-not-boolean case, and the empty and no-retention fallbacks.
- The balance chip no longer falls back to the DeepSeek balance on the modlens vision plugin's
  synthetic wrapper routes. modlens registers `modlens-<upstream>` (and the legacy
  `deepseek-modlens`) so a text-only model can accept pasted images, and those routes bill the
  upstream provider's account; `kindForProvider` knew only the bare catalog names, so every
  `modlens-*` route fell through to DeepSeek, and an OpenRouter session showed a
  missing-`DEEPSEEK_API_KEY` error instead of the credits it was spending. `unwrapModlensProvider`
  strips the wrapper prefix before matching. `test/kind-for-provider.test.mjs` asserts the mapping
  against the built `lib/client.js` — the artifact the browser loads — and runs in CI after the
  build, so a source-only fix cannot pass it.

## [0.4.1] — 2026-09-09

### Fixed

- Provider detection in the browser half. The chip read the active session's provider through a
  `connection.api.sessions.models(...)` call that does not exist in DSH (the `connection` service is
  a `ConnectionHandle` with `rpc`, not a session API), so the lookup always threw and the chip
  silently fell back to the DeepSeek balance in every session, including OpenRouter, Moonshot, Zhipu,
  and MiniMax sessions. It now reads `ctx.modelDirectories.directoryFor(sessionId).store` — the same
  shared state the composer's model seat writes — and keeps the model-directory subscription that
  re-polls on a model switch. `scripts/verify-client.mjs` now asserts the resolved `kind` for each
  provider route, the OpenRouter regression included.

## [0.4.0] — 2026-09-09

First public release.

### Added

- Provider-aware balance chip in the sidebar foot (`sidebar.footer.action`) for the active model's
  provider: DeepSeek, OpenRouter, Moonshot/Kimi, Zhipu/GLM (Z.ai), and MiniMax.
- DeepSeek peak/off-peak status dot — peak is Monday–Friday, Beijing time (UTC+8) 09:00–12:00 and
  14:00–18:00 (01:00–04:00 and 06:00–10:00 UTC); every other hour, including the whole weekend, is
  off-peak at half the peak price.
- Host route `GET /plugins/balance?kind=…`; the API key is resolved on the host through the
  credentials seam and never reaches the browser.
- Automatic refresh every 60 seconds, on click, on session change, and on model switch.
- `dsh.bundle` manifest, so `dsh plugin --profile web add dsh-balance-plugin` wires the
  sidebar row without a manual profile patch.
- Mock mode (`DSH_BALANCE_MOCK=1` or `?mock=1`) for previewing any provider without an account.
- Bilingual README (English and Chinese), light/dark screenshots, and a `screenshots.json`
  declaration for plugin storefronts.

[0.4.1]: https://github.com/adithyanraj03/dsh-balance-plugin/releases/tag/v0.4.1
[0.4.0]: https://github.com/adithyanraj03/dsh-balance-plugin/releases/tag/v0.4.0
