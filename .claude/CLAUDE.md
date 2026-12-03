# French Roofing, Claude rules

This file scopes how Claude Code behaves inside `clients/French_Roofing/` (slug: `french-roofing`). Agency-wide methodology lives in the unbound-toolkit; this file is for *this client's* specifics only.

## Autonomy level

**Current:** `tight`

Per spec Section 6:

- **`tight`**, every gate human-reviewed. Default for new clients and the first 4 weeks.
- **`standard`**, low-risk briefs and posts auto-advance Gate 1. Default after 4 weeks of clean output.
- **`loose`**, established themes auto-advance further. Default after 12 weeks of clean output.

Promote this client by editing the `Current:` line above. The `/client-work` status report will note whether the current level seems appropriate based on history.

## Toolkit reference

This client folder uses the agents, skills, slash commands, and templates from the unbound-toolkit plugin, enabled via the workspace-level `~/Unbound/.claude/settings.json` (this folder's `.claude/settings.json` is empty `{}`). Do not duplicate toolkit files into this folder, reference them.

## Client-specific rules

Things that override or extend agency defaults for French Roofing.

### Identity

- **Brand / DBA:** French Roofing
- **Legal entity:** French Construction LLC dba French Roofing
- Use the dba in marketing. Reserve the legal entity for contracts and formal documents.
- Do **not** write "French Roofing LLC" anywhere. The Facebook URL slug `FrenchRoofingLLC` is a live handle and must be kept as-is to preserve inbound links, that is the only exception.

### Voice

- Down to earth, neighborly, light hearted. Conversational, complete sentences. Never salesy.
- North star: Sean talking, a roofer in Birkenstocks who's been on roofs for 20 years.
- Banned words/phrases (auto-flag in review): *premier, industry-leading, rockstar, synergy, amazing team, cutting-edge, world-class, best-in-class*.
- Tagline `Got You Covered!` is rationed, max 1 in 6 social posts.
- Full voice spec: `.claude/BRAND.md` §4.
- **Sean in the photo = a Personal Brand post in Sean's own voice (operator, 2026-11-11).** Follow `social/instagram/evergreen/personal-brand/pillar.md` and Sean's brief (`operations/briefings/sean-2026-05-06/personal-brand.md`): "I", how Sean actually talks, jokes, girl-dad and real-life moments. It doesn't have to tie back to French Roofing; no credentials or sales lines, just the standard CTA block at the end. Never "That's Sean" or "the owner". Sean is fine with posts showing his daughters (don't name them).
- **Who's in a photo comes from a human label, never the face.** Sean and the crew look alike in photos. Humans label Sean at intake (the Drive `1. Intake / Sean` subfolder, or "sean" in the file name); unlabeled people are never identified, and a post that depends on who someone is gets held (2026-11-11: Sean and his daughter were captioned as "a crew member").

### Service area lock

Local content references only cities inside the 20-mile Damascus radius enumerated in `.claude/BRAND.md` §9. Do not invent or expand the list without explicit operator confirmation.

SEO/AEO city focus order (do not skip ahead): Damascus → Clackamas → Happy Valley, then expand.

### Cross-brand isolation

Never mix French Roofing content with Sagareus, Unbound24, or any other client. These are separate companies with separate brands, audiences, and workflows. Do not cross-reference between client folders without operator authorization.

### NAP consistency (mandatory)

Every web property and outbound piece must use this NAP exactly:

```
French Roofing
Damascus, OR 97089
971-376-8722
```

> **Privacy rule (operator decision, 2026-06):** the street address is Sean's home and is never published on any web property, schema markup, directory, or outbound material. Public NAP is city/state/zip only. GBP runs in service-area mode (address hidden).

### Primary CTA

Default CTA for outbound copy: **"Schedule a FREE Roof Assessment with French Roofing."** Variants are fine; high-pressure / scarcity tactics are not.

- **No phone number on social media creative or captions (operator, 2026-07-03).** Social drives people to the website (frenchroofing.com / /estimate), not to phone calls. The NAP phone stays on web properties, GBP, and directories where NAP consistency requires it; it just doesn't go on social posts.
- **That includes Google Business Profile POSTS (operator, 2026-09-17).** The GBP profile listing keeps the phone for NAP; GBP posts scheduled through Metricool do not carry it. CTA is the website (FREE roof assessment / Instant Roof Quote at frenchroofing.com).
- **No "family-owned" line in social captions (operator, 2026-09-17).** Reads corny. BRAND.md still lists it as a proof point for other surfaces; on social, leave it out. One exception kept on purpose: the Dec 18 crew bowling post's LinkedIn caption (Brittany, 2026-11-12; recorded as `lint_exceptions` in that post's schedule.json, so the dashboard shows it as a note, not a FAIL).

### To-dos for Sean only when Brittany says so (Brittany, 2026-11-14; updated 2026-11-19)

Default: don't assign Sean a to-do, ask him to do a task, or write "Sean can do X" in a to-do, dashboard item, report or plan. Anything that needs action goes to Brittany (on the Unbound Dashboard); if it needs something only Sean has, frame it as Brittany's task ("get X from Sean"). **Exception: assign it to Sean when Brittany explicitly says to** ("Assign things to Sean when I explicitly say to otherwise default to not", 2026-11-19). Example: "Claim French Roofing in ChatGPT" in Project Tasks, Owner Sean (2026-11-18). The close-out app design gives Jocelyn and Sean steps because Brittany designed it that way.

### Approval gates

While at `autonomy: tight`:
- All social copy gates to a human review before posting.
- **Who can approve social posts (Brittany, 2026-12-03): anyone signed in to the French Roofing App** (app.frenchroofing.com, Marketing tab), as well as Brittany in the Unbound Dashboard. Approving in the app schedules the post in Metricool through its API; `tools/unbound-hq/sync/app-export.mjs` writes those approvals back into the post files. Claude still never approves or schedules on its own.
- All public-facing pages and city pages get reviewed before deploy.
- **Exception (operator, 2026-07-03): `fr-blog` guide batches auto-deploy** when they pass `operations/seo/QUALITY-GATE.md` clean AND `npm run build` succeeds. Gate-FAIL or A5 doubt-flagged guides hold for review. This carve-out covers `/guides/*` content only; every other page type stays human-reviewed. `fr-carousel` output stays `ready-to-publish` until the Metricool publishing step (its own authorization) exists.
- **Exception (Brittany, 2026-11-18): the Google review file auto-deploys.** The Wednesday wrapper commits `src/data/google-reviews.json` (Google's text word for word) and pushes it, only when nothing else unpushed would change the live site. /reviews updates without review.
- **/past-projects pages are always approved first (Brittany, 2026-11-18).** The Wednesday run writes them as drafts (hidden on the live site, shown on the `projects-preview` branch preview) and they land on the Unbound Dashboard's SEO/AEO tab. **Once Brittany approves a draft there, it goes live without asking again** ("Once preview is approved, go ahead & push to live site"): the 4:10am daily job publishes it and pushes main (`scripts/publish-approved-projects.sh`). An approval covers only the version she saw; "Needs changes" notes go to the next Wednesday run. Every page names its city ("<Service> in <City>, OR"; Portland included). Oregon jobs only.
- Any SOP edit preserves original operational logic, never paraphrase or summarize away SOP steps.

### Tooling

- **Housecall Pro** is today's system of record for jobs, customers, estimates, and job photos. (JobNimbus retired 2026-07; Housecall Pro absorbed job tracking and photo capture.)
- **Redundancy, no single point of failure (Brittany, 2026-11-19):** the long-term plan is to replace Housecall Pro with French Roofing's own end-to-end tool (the French Roofing App grows into it). Never build anything that only lives in Housecall Pro, or in any one system: every record we touch gets a second copy (Notion, the Google Drive Job Archive, the Job Tracker sheet), and raw data is saved in open formats (PDF, JSON, original photo/video files) so it outlives any vendor. "We do not want to be dependent on HousecallPro or any other system."
- **French Roofing App** (app.frenchroofing.com, built 2026-11-19): staff app whose first workflow is **Job Close Out**; more workflows get added there later. Own repo `bb290/french-roofing-app`, checked out at `french-roofing-app/` (gitignored here), own Vercel project `french-roofing-app`. Reads jobs from Housecall Pro, writes close-out records to the Notion "Job Close-outs" database (keyed by job address, no customer names/phones/emails), sends the close-out email from team@ only when staff press Send. Its Archive step files each job in Google Drive (Job Archive / `YYYY.MM_<address>`: paid invoice, warranty, photos and videos, raw data JSON) and the Job Tracker sheet (kept, Brittany 2026-11-19), replacing the Drive/tracker half of the `fr-close-out` skill. Setup and env vars: `french-roofing-app/README.md`. How-to, technical notes, change log and Support Tickets (filed from the app's Team Feedback button): Notion page "French Roofing App" under the French Roofing Dashboard; add a change log line there whenever the app changes.
- **Enhancify** for customer financing.
- **Canva** for social templates.
- **Communication channel (operator, 2026-07-11):** Sean and staff reach Brittany by email, never text, at **brittany@unbound24.com**, the same address across all client work (operator, 2026-10-22). Her brittany@frenchexteriors.com login is admin access for working inside French Roofing's tools (the Composio Drive, Gmail, Docs, and Sheets connections), not a contact address. Any workflow, doc, or skill that hands something to Brittany (photos, questions, escalations) routes through email.
- CMS / marketing CRM: TBD, flag in any work that depends on them.

## Brand bible

The full brand bible lives at `.claude/BRAND.md`. Read it before writing any copy or visuals for this client.

A pinnable cheat sheet of colors, type, components, and voice lives at `.claude/BRAND-quick-reference.md`. Design tokens for engineering: `assets/tokens.css` (CSS) and `assets/tokens.json` (JSON).

### Source-of-truth resolution (social commands)

The original social-media-engine strategy said "social commands read CLAUDE.md, not BRAND.md." That is **superseded**. Social media slash commands (`/campaign-brief`, `/campaign-generate`, `/evergreen-setup`, `/evergreen-generate`) read `.claude/BRAND.md` for voice, CTA, NAP, hashtags, banned words, colors, and fonts. The legacy root `CLAUDE.md` (predating spec v2.1) is reference-only, do not read it as a brand source.

## Bus factor

Handoff documentation lives at `BUS-FACTOR.md` (root of this folder). It exists as of 2026-07; keep it current when ownership or process changes.

## Source material

Original brand docs, voice samples, recordings, and other reference material that informed the brand bible should live in `.claude/source-material/`. That folder is for context, not output.

The legacy brand bible (predates spec v2.1) is archived at `.claude/source-material/CLAUDE-legacy-2026-04.md`. It is **superseded by `.claude/BRAND.md`** but still contains SEO/AEO/SOP workstream definitions and company-story content not yet ported. The root `CLAUDE.md` was rewritten 2026-07-06 as a slim entry point.
