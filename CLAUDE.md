# Founder Rehearsal: project rules

Read this first. These are standing instructions from the owner for this website and app.

## Standing rule
Before any decision or build on this project (design, backend, SEO, blogs, settings), run the council skill (`council:council`) on it, then do the work, check the work against the council's points, then show the owner both the final call and what was built. Do this every time, without being asked. SEO and AEO apply to every page, not only blog posts.

## Writing rule (owner, 26 Nov 2026)
- Everything written for publication (site copy, descriptions, social bios, posts, blogs) must read as human written: plain, specific sentences. No em dashes, no en dashes as punctuation, no AI slop or hype. Run the humanizer skill on drafts and check for dashes before publishing.
- Where a description has a character limit, use most of it with useful wording that carries founders' search phrases naturally. No keyword stuffing, no unproven claims (never "number one").
- Keep the one-sentence product description word for word everywhere it describes the product, including social taglines and bios where it fits.
- Do not put "run by SAL Digital" in social descriptions. The website keeps the company details, which company websites must show.

## Brand
- Name: **Founder Rehearsal** (renamed from Morning Mic on 15 Nov 2026). Line: **Rehearse in private. Walk in ready.**
- One sentence to use everywhere (homepage, metadata, structured data, llms.txt, directories): "Founder Rehearsal is a private speaking practice platform for founders, customised to each founder's needs."
- Do not use "Founders' Den" (clashes with an existing founders' club) or "Morning Mic" on the founders site.
- Customisation is a core promise. Every page that describes the product must say modules are built around the founder's own needs, goal and subject.
- Look: teal (`#45BDB3`) on dark navy (`#0A0F14`), Bricolage Grotesque headings with Newsreader italic for emphasis, Instrument Sans for text. Tokens are at the top of `founders/styles.css`. The owner chose this look; never change colours, fonts, logo or name without asking first.
- Logo: a founder in a spotlight (teal on navy). Replaced the sound-wave bars on 16 Nov 2026.

## Product
- Each founder has their own login and private space.
- At registration the founder states their needs (goal, challenge, subject, deadline, time available); modules are then built for them by hand at first.
- They practise, pass a module only when confident, then unlock the next. Before/after recordings show progress.
- Three tracks: public speaking, articulation, subject-matter expertise.
- Root `index.html` is the owner's personal practice tool (still called Morning Mic). Do not modify it unless the owner asks.
- The site lives in `founders/`: marketing homepage, `guides/`, and the member room in `app/`. All links are relative, so the folder can be served as the root of `founderrehearsal.com`.

## Growth: organic search first
- Win organically by targeting the phrases founders actually search, long and short, e.g. "how to stop saying um", "pitch practice for founders", "public speaking for shy founders", "explain your startup in 60 seconds".
- Every page must be genuinely useful on its own: a specific problem, a worked answer, and a path into the product. No thin or near-duplicate pages.
- Each page gets its own title, description, H1, FAQ markup and a canonical URL; all pages are in `sitemap.xml`.
- Keep the one-sentence description above identical everywhere so search and AI answer engines learn the entity.

## Honesty
- No fake testimonials, review counts, client logos or results. Illustrations are labelled as illustrations.
- Do not show a price until the owner decides one.

## Stack decisions
- Web app first, store apps later. Gates before building store apps: (1) five founders agree to a call after personal outreach, (2) founders are still practising in week three.
- Supabase (London region) for logins, database and private recording storage. Cloudflare for domain and DNS. Stripe for payments, on the web.
- Voice recordings are personal data (UK GDPR): privacy policy, clear consent at signup, private by default, delete-my-data.

## Backend (Supabase)
- Project `founder-rehearsal`, ref `jjqwmypgkiakkdhffiqu`, region eu-west-2 (London), free tier, in "Imsal007's Org".
- The project address and publishable key are in `founders/config.js`. They are public by design; row-level rules do the protecting. Never put a secret or service-role key in the repo.
- Tables: `applications` (public can insert, nobody can read through the API), `profiles`, `modules` (the ladder; founders can read only their own), `recordings` (founders read, add and delete only their own).
- Private storage bucket `recordings`; files are stored under `<user id>/<module id>/`.
- A new sign-up automatically gets a profile and a "Your baseline" module, so the "before" recording exists from day one.
- `claim_application_alert(id)` is intentionally callable without signing in (ids are random and never sent to the browser). Functions: `pass_module(module id)` passes the current module and unlocks the next; `delete_my_account()` removes the account and its rows. Both are intentionally callable by signed-in founders (the security advisor lists them as warnings).
- To build a founder's ladder: add rows to `modules` for their user id with `position` 2, 3, … and `status` `locked` (or `current` if nothing else is in progress). `cues` is a JSON list of strings.

## Status and handoff (15 Nov 2026)
Work is on branch `claude/affectionate-einstein-0p1j7o`. That branch is the production branch for Cloudflare Pages, so every push to it deploys the live site.

### Built
- `founderrehearsal.com` is registered in Cloudflare (expires 15 Nov 2027, auto-renew on) and live on Cloudflare Pages (project `founder-rehearsal`, output folder `founders`, also at `founder-rehearsal.pages.dev`).
- Automatic deploys work through the Cloudflare GitHub app.
- `www.founderrehearsal.com` (25 Nov 2026, tested): proxied A record `www` to 192.0.2.1, a 301 Single Redirect from `https://www.*` keeping path and query, and Always Use HTTPS on for this zone.
- Client site note: the repo `samuel-farley-pt-demo` was renamed `samuel-farley-pt` (same repo). Its Cloudflare GitHub access was removed on 17 Nov at the owner's request and restored on 25 Nov; the app now has `morning-mic` and `samuel-farley-pt`. Keep both selected. The owner keeps all business domains in this one Cloudflare account.
- Google Search Console: domain property verified (SAL Digital Google account, DNS TXT record); sitemap read successfully, 8 pages. `robots.txt` and a real `404.html` are live.
- Email: `hello@founderrehearsal.com` forwards to the founder Gmail (changed 30 Nov 2026; before that the SAL Digital Gmail), via Cloudflare Email Routing. Application alerts are set separately by `ALERT_TO` in the Cloudflare dashboard; it was also moved to the founder Gmail on 30 Nov.
- Application alerts (17 Nov 2026, tested): a new row in `applications` fires a database trigger (`private.notify_new_application`, URL in `private.settings`) that posts the row id to the Cloudflare Worker `fr-notify` (`notify/`, deployed by Workers Builds from this repo and branch). The worker calls `claim_application_alert` (returns details once, within 15 minutes) and emails the SAL Digital Gmail via Email Routing, from `alerts@founderrehearsal.com`, with Reply-To set to the applicant. The recipient is the `ALERT_TO` variable in the Cloudflare dashboard, kept out of this public repo.
- Guides page is a blog-style grid (layout modelled on blotato.com/blog) with inline SVG covers, topic filters and its own FAQ.
- 25 Nov 2026: all six posts rewritten as long guides (about 800 to 1,200 words each) with checked sources, table of contents, per-page FAQ and BlogPosting/FAQPage/Breadcrumb markup. New `og.png` and `apple-touch-icon.png`. Cite only sources you have opened; a search summary wrongly said video feedback helps speaking anxiety (Smits 2006 found it did not).
- Search Console, 25 Nov: URL inspection shows the homepage and all six posts indexed (the summary report lagged and showed 0). `/guides/` was unknown to Google; indexing requested for all. Search "founder rehearsal" (UK, 25 Nov) showed this site first; a similar domain, `foundersrehearsal.com` (plural), also appears, so include it in any trademark check. Performance up to 23 Nov: 8 impressions, 0 clicks.
- Pricing change (owner, 24 Dec 2026): the English speaking practice track offers a 10 day trial with no card needed (first 30 people), and may say "free" for that trial only. Live price: GBP 59 a year or GBP 9.99 a month, payments by Stripe once the owner sets it up. The rule below still applies to the founder track: custom founder work is quoted after contact, no price shown.
- Pricing wording (owner rule, 25 Nov 2026): never say "free" on the site, except for the English trial above. The price depends on the modules built for each founder and is given after they get in touch.
- Launch readiness, 25 Nov 2026: application form and email alert tested and working. Email-link sign-in still cannot reach members (the built-in sender only delivers to project team addresses; custom SMTP is required). Privacy, terms and cookies pages published 26 Nov.
- Name conflict (checked 25 Nov 2026): `foundersrehearsal.com` (plural) is a live Korean site, "Founders Rehearsal", a free co-founder decision simulator, registered 13 Oct 2026, a month before our domain. It was missed in the 15 Nov name check. For any new name, check singular, plural, hyphen and main extensions, open every live site found, and say what was not checked.
- Google "preferred sources": the feature is real, but the site was not listed in Google's source preferences tool on 25 Nov, so no link is shown. Recheck monthly at google.com/preferences/source?q=founderrehearsal.com before adding anything.
- Inside `.article`, buttons need their own text colour (the link colour once made the CTA invisible). Click every new link or button as a visitor before publishing.
- Supabase free tier pauses after about a week of low database activity; it was paused and restored on 25 Nov. No keep-alive is set up yet.
- Member profile (26 Nov 2026): the member room has a "My profile" view (about me, goals, progress, delete). Founders fill it in after signing in; the owner asked to keep the public application form as it is, and nothing is copied from it. Fields are optional columns on `profiles`. Tested with stand-in data and a rolled-back row-rule check; not yet saved from a real signed-in account. The privacy policy must cover these fields.
- Browser caching (26 Nov 2026): pages are rechecked on every visit but scripts and styles are cached for 4 hours. A new page with a cached old script left "My profile" dead. After changing `styles.css`, `app/app.css`, `app/app.js` or `config.js`, update its `?v=` tag in `founders/app/index.html` (first 8 characters of the file's md5, line endings stripped). Other pages that load `styles.css` have no tag yet: add one when it changes. Test as a returning visitor, not only with a fresh load.
- Scored audio practice (26 Nov 2026): a module with `modules.scoring` set (`{kind:'read',wpm:[a,b]}` or `{kind:'talk',minSecs,maxFillers}`) behaves like Morning Mic: drills, British model voice, four result boxes, drill ticks, "Ask coach to sign off", then the next module opens. Code is `app/practice.js` plus `app.js`; drill text lives in the database. The owner's test account has the 10 Morning Mic modules (replacing the empty baseline). Modules without `scoring` work as before. Scores go in `attempts` (no transcript is stored); `pass_module` requires a passing score for every drill. No AI coach is connected; talk modules pass on numbers. Differs from Morning Mic: repeated fillers ("um um um") are all counted. Tested with a stand-in microphone and speech checker and rolled-back database checks, not yet with a real voice.
- Saved audio is limited to 30 recordings per founder (client check and `recordings_cap` trigger; 10 MB per file). Founders can delete any saved audio or score. A larger allowance is a possible later pro version. The cap does not stop a signed-in user uploading files straight to storage.
- Score help (26 Nov 2026): the room shows each drill's goal in seconds, says after a failed take which target was missed and what to change, and has "What do these mean?". First real-voice test: 7 takes on module 1 drill 2 scored 93% clarity and failed only on pace (94-116 wpm, minimum 120). Pass targets unchanged. Pace is timed from Record to Stop, silence included.
- Google Analytics (26 Nov 2026): property "Founder Rehearsal" (566025825) inside the SAL Digital Analytics account, measurement ID G-EEWT6MLNNY, web stream for founderrehearsal.com, linked to the Search Console domain property. Enhanced measurement: page views and scrolls only (outbound, search, form, video, download off). Google signals off; event and user retention 2 months. Never touch the other properties or the Nuri Atelier account.
- `founders/analytics.js` shows Accept/Reject and loads Google only after Accept, only on founderrehearsal.com. NEVER add it to `app/` (owner rule: no analytics in the member room). One custom event, `application_sent`, name only. Every new public page needs the script tag with a `?v=` md5 tag; retag all pages when the file changes. Clarity was added later the same day (see below).

- Microsoft Clarity (26 Nov 2026): project "Founder Rehearsal" (zjxc817b0y) under the SAL Digital login. Masking mode Strict, and `analytics.js` also sets `data-clarity-mask` on the page. Loads only after Accept, on public pages, never in `app/`. `ad_Storage` always "denied". Consent key is `fr-analytics-2`: if the tools or purposes change again, use a new key so earlier yeses are asked again (earlier noes stay). Privacy and cookies pages say Microsoft acts as controller and uses Clarity data for products and advertising. Do not use Clarity on anything aimed at under-18s. Keep its other integrations off.
- Social (26 Nov 2026): LinkedIn page "Founder Rehearsal" (linkedin.com/company/founderrehearsal, admin id 147027561), managed from the owner's personal profile: logo, cover, tagline = the one sentence, 13 specialties, overview of 1,967 characters, no company line. Social images are in the Desktop folder "Founder Rehearsal social images". Footers and homepage `sameAs` and `llms.txt` link to LinkedIn and Facebook (added 27 Nov). Instagram (instagram.com/founderrehearsal1) added to footers, `sameAs` and `llms.txt` on 30 Nov after it opened signed out. founderspeakingpractice.com not bought (not needed).
- Facebook (27 Nov 2026): page "Founder Rehearsal" (profile id 61596932642948), managed from the owner's personal profile: category Education, bio = the one sentence, logo, cover, website, hello@ email, privacy policy link, 10 specialties with descriptions. No phone, address, WhatsApp or invites; marketing emails off. No @username set yet. Instagram is `founderrehearsal1`: logo and 147-character bio saved, display name stays "Founder Rehearsal" (owner's choice). The website link on the Instagram profile can only be added in the phone app.
- First video ad "The Wall" (30 Nov 2026): 26-second vertical drama with AI characters, posted to the LinkedIn page, Facebook page and Instagram with an AI line in each caption and Meta AI labels. Files, scripts and captions are in the Desktop folder "Founder Rehearsal video scripts" (not in the repo). No restaurant or other business pitch in videos (owner rule).
- Site update (30 Nov 2026, published): new grouped footer on public pages (edit the page HTML directly; the old legal-page builder in the scratchpad would bring back the old footer, so do not run it). Day 1 and Day 30 now play audio (`assets/audio/`), one ElevenLabs British voice, labelled an illustration and not a member's result; the figures shown must stay true to the clips (both are about 160 words a minute, so pace is not compared). Member sign-in shows Google only (email-link form hidden until custom SMTP works). New members see "Tell us what modules you need", linking to the application form.
- CTA wording (owner, 30 Nov 2026): never say "cohort". Buttons say "Start my speaking practice"; the form heading and guide call-to-action cards say "Your public speaking starts here." (once per page). The small header button stays "Apply". Each day tab in Before and after has its own Play button beside it; no autoplay.
- Legal pages (26 Nov 2026): `founders/privacy/`, `founders/terms/`, `founders/cookies/`, linked from footers, the application form and the member room. Owner decision: Founder Rehearsal runs under SAL Digital Solutions Ltd (England and Wales, no. 17464493, trades as SAL Digital; checked on Companies House) until a separate company is needed; if it moves, tell members before data moves. Every public footer carries the company line. Written without a lawyer.
- Promises the pages make, which must be kept: delete unconverted applications and their alert emails within 12 months (manual); emails normally 12 months; complaints and requests up to 3 years; acknowledge data complaints within 30 days; answer rights requests within a month; do not play recordings unless asked or needed for security or law; separate opt-in before any training or advertising use; update the cookies page and ask consent BEFORE adding analytics. If data handling changes (AI coach, analytics, video, new provider), update the privacy page first. Guide pages rebuilt with a script must keep the legal footer links.
- Not checked: whether SAL Digital Solutions Ltd has paid the ICO data protection fee; provider data-processing agreements (the application mailbox is a Google mailbox).
- LinkedIn, Facebook and Instagram pages are set up (see above).
- Owner direction (26 Nov 2026): audio first, then video; no new modules until the owner has practised through the audio ones. No price on the site: on first contact ask what the speaking problem costs the founder and how much it matters, then quote for the modules built. Training-improvement use and publicity use each need their own opt-in; never show a face without permission. Do not claim "we never share data with third parties" (hosting, sign-in and speech services process it).
- Name decision (26 Nov 2026): keep "Founder Rehearsal" and the domain; claim social handles and brand organically; hold paid ads, print and store apps until the checks are done. This is research, not legal clearance. Seen: USPTO showed no "foundersrehearsal"; live US mark "REHEARSAL" (reg. 4738938, class 9, an app for learning acting scripts), first 50 of 68 "rehearsal" results reviewed. UK register now needs a human check (owner to search "founder rehearsal" and "founders rehearsal"). EU, WIPO and Korean registers not checked. UK filing costs from GBP 205. Revisit if anyone writes about the name, a similar mark appears, or the Korean site starts selling speaking practice.
- Tracker: Google Sheet "Founder Rehearsal: SEO and growth tracker" in the SAL Digital Drive (keyword map, routines, launch checklist, first 5 clients).
- Supabase sign-in: site URL and redirect URLs are set to `https://founderrehearsal.com/app/` and `https://founder-rehearsal.pages.dev/app/`.
- Homepage redesigned and renamed, with an animated before/after stage illustration near the top. Guides, sitemap and llms.txt renamed, and all canonical URLs point to `https://founderrehearsal.com/`.
- Application form saves to the `applications` table (tested: saves, and cannot be read publicly).
- Member room at `founders/app/`: sign in with Google or an emailed link, consent screen, ladder, recorder with playback, saved takes, first-versus-latest comparison, pass a module, delete a take, delete all data.

### Three services and where things live (24 Dec 2026)
- Public service pages: founders (home), `english-speaking-practice/` (18 modules, 10 day no-card trial for the first 30, GBP 59 a year or GBP 9.99 a month), `millionaire-mindset/` (16 modules, same trial, no price yet). Wording rules for the mindset page: speaking practice only, no promise of wealth, income, success, health or mood, and never say it replaces negative thoughts. The guide `guides/positive-affirmations-to-say-aloud/` feeds it. "Thankful and Building" was dropped by the owner.
- Video studio in the member room (`app/studio.js`): records in the browser, nothing uploaded, optional Founder Rehearsal mark, download, share sheet, delete. If saving, captions or share links are ever added, update the privacy page and the "nothing uploaded" wording first.
- Module templates are in the Supabase table `module_templates` (programs `mindset` with 16 and `english` with 18; no public access). To give a member a program, run `select private.assign_program('<user id>', 'mindset');` or `'english'` in the SQL editor. It adds the modules after their existing ones, and the first becomes current if nothing is current.
- This repo is PUBLIC. Private material (reports, research notes, social posts and images, video scripts, growth plan, studio.html) is in the private repo `Imsal007/founder-rehearsal-private`. Audio and video files stay on the owner's machine: they are too large, and recordings are not stored online by rule.
- Translation: Muse and the council say prove the English offer first, then pilot one language (Spanish or French on the English page; Arabic only with a native reviewer and a right-to-left budget). Real translated pages with hreflang, never a translate widget.

### Not done or not tested
- Google sign-in works (tested 26 Nov 2026 by the owner as founderrehearsal@gmail.com: user, profile, consent and baseline module created). Google Cloud project `founder-rehearsal-login` under founderrehearsal@gmail.com, OAuth app published (**In production**) on 30 Nov 2026 after adding the home, privacy and terms links; no logo (a logo needs Google verification). Google's sign-in screen shows the supabase.co address, not the brand name. The client secret lives only in Google and Supabase.
- Recording, playback, passing a module and delete-my-data are still untested with a real account.
- Privacy, terms and cookies pages were published on 26 Nov 2026 (see Built).
- The owner has no admin screen; applications and modules are managed in the Supabase dashboard.

### Next steps, in order
1. Test recording, playback, passing a module and delete-my-data with the signed-in account.
2. Add the owner's own practice modules (including motivational speeches and affirmations).
3. Google OAuth app: published 30 Nov. Still to do: custom SMTP for email links, the emailed-link wording was removed on 30 Nov.
4. Privacy, terms and cookies pages: done 26 Nov.
5. Email: `hello@founderrehearsal.com` (Cloudflare Email Routing forwards for free; sending needs a mailbox provider).
6. Trademark: UK and US register searches found nothing for "Founder Rehearsal" (15 Nov 2026), but the name is descriptive and EU was not checked. Ask a trademark attorney before investing heavily.
7. A simple owner screen to read applications and write each founder's modules.
8. Personal outreach to founders; write more guides only for phrases that appear in real applications.

### Open items to confirm
- Registrant on `founderrehearsal.com` confirmed as the owner (17 Nov 2026). The Cloudflare account also holds a client domain, `farleyfitnesspt.co.uk`, and its Pages project `samuel-farley-pt-demo`; never change those when working on Founder Rehearsal.
- Whether the owner wants a pull request opened (do not open one unless asked).

### Three practices in one login (24 Dec 2026)
- Every public page header now lists Founders, English practice, Millionaire mindset, Guides, Sign in, Apply (on small screens the row scrolls sideways). The English and mindset pages are service landing pages (hero, module ladder, how it works, video studio, trial, FAQ), not articles. The page bodies were built from a script and edited by hand since, so edit the HTML directly.
- Member room has a practice switcher (Founders, English, Millionaire mindset). `modules.program` holds which practice a module belongs to; `modules.position` stays unique per user across all practices, and the room shows a per practice number. `pass_module` unlocks the next module in the same practice.
- A member starts English or mindset with the button in the room: `start_program(program)` (signed in, consent given, one trial per practice, refuses after 30 starts per practice) copies the templates and writes `program_trials`. `program_preview(program)` lets the room show the module list before starting. The trial length (10 days) is shown but NOT enforced yet: nothing locks after day 10 until Stripe and the owner's rules exist.
- `private.assign_program` still works by SQL for hand built help. Tested 24 Dec on the owner's real Google sign in: English trial started and 18 modules appeared. That account now has the English modules and one `program_trials` row. Recording, passing and delete-my-data on a real account are still untested.
- Scored English and mindset modules (24 Dec 2026): every template and member module now has `scoring` like the Morning Mic ones. Read drills are 40 to 55 words, clarity 90%, pace 100 to 150 wpm (English) or 90 to 140 (mindset), max 1 filler; talk drills need 20 to 45 seconds with at most 3 (English) or 2 (mindset) fillers. `pass_module` refuses until every drill has a passing take (checked by a rolled back test). Avoid the scorer's filler words (like, actually, basically, you know, I mean, sort of, kind of) inside read text. Thresholds are untested with a real voice; loosen the wpm band if real takes fail on pace.

### Prices and Pricing page (24 Dec 2026, owner approved after council and Muse)
- Live prices on `/pricing/` and linked from every header and footer: English speaking practice 9.99 pounds a month or 59 a year; Millionaire mindset 6.99 or 39.99; Founder speaking practice 19 or 149 (first ladder built around the founder's goal, custom modules after that are quoted separately); Complete bundle (all three, one login) 24.99 or 189 (custom founder modules outside it). This replaces the older "no price for founders" and "mindset price not set" notes.
- Still true: subscriptions are NOT open (no Stripe yet), the page says so; 10 day no card trial for English and mindset only, first 30 each; "free" is never used; no saving percentages, "most popular" or outcome claims (Muse red lines: no wealth, income, success, health, mood, exam score or accent promises).
- Header names: Founder speaking practice, English speaking practice, Millionaire mindset, Pricing, Guides, Sign in, Apply (short labels Founders, English, Mindset on phones, Guides hidden on phones). Change the header on all pages by script, not by hand.
- After any change, recheck every public page: title 25 to 70 characters, description 110 to 165, one H1, canonical, sitemap entry, 7 header items, FAQ JSON equals visible FAQ, no dashes.
- Never run `git add -A` at the repo root: private files (reports, research notes, social posts, video scripts, studio.html) sit untracked there and belong in the private repo only. Stage `founders` and named files.
