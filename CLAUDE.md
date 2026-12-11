# CLAUDE.md

Guidance for Claude when working on paulclarke.nz, Paul Clarke's portfolio, résumé and CV. Read `README.md` for how to run and build the site; this file covers how Paul likes to work, decisions already made, and open items.

## The project

- One repository holds the portfolio and the résumé. The Résumé page (`src/resume.njk`, styled by `src/css/resume.css`) is the source of the downloadable CV, `src/Paul-Clarke-CV.pdf`.
- Eleventy 3 static site. Source in `src/`, output in `_site/`. Pushing to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`. The custom domain is set by `CNAME`.
- Analytics: Cloudflare Web Analytics (December 2026), chosen over Google Analytics because it sets no cookies, so the site needs no consent banner. The beacon in `base.njk` loads only when `cloudflareToken` in `src/_data/site.json` is set. It counts visits, pages and referrers, not CV downloads or email clicks.
- Purpose: support applications for Head of Design and design leadership roles. The site presents Paul as multidisciplinary (brand, experience, strategy and systems), not only as a design systems specialist. Tailor detail for a specific job in the cover letter rather than reshaping the site around one role.

## How Paul likes to work

- Preview every change locally before committing. Use `npm start` (http://localhost:8080) and check desktop and phone widths, light and dark mode, and that nothing scrolls sideways.
- Commit only when asked, and never push or merge without a clear yes. Paul usually publishes by pushing a branch and merging a pull request in the GitHub client.
- When a change needs a decision, explain the options briefly with a recommendation, rather than asking open questions.
- Small, separate commits with plain descriptive messages.
- If the working tree has Paul's own uncommitted edits, leave them alone and commit only your own changes.

## Writing style for site copy

- Plain British English, short sentences, active voice. Spell out acronyms and organisation names.
- Match the surrounding copy. Most pages avoid contractions; the Contact page and homepage introduction are deliberately more conversational.
- No internal identifiers on the site: no ticket numbers, branch names, repository paths or package names.
- Case studies are written from public-safe information. Do not add confidential employer detail, and flag anything that may need the former employer's clearance.
- Do not invent facts, dates, outcomes or metrics. Mark anything unconfirmed and ask.

## Design decisions already made

- Fonts: Inter for body text. Headings are on trial in Fraunces (`--font-display` points to `--font-serif`), at weight 500 with slight negative tracking (`--weight-heading`, `--tracking-heading`); they were Inter at weight 600 until December 2026. JetBrains Mono for section labels, at 12px (`--text-label`), uppercase with extra letter-spacing (`--tracking-label`, 0.08em), except captions under examples, which stay in sentence case; it replaced DM Mono in December 2026 for a more refined look, being taller and narrower. Text sizes: body 18px (`--text-body`), small 15px (`--text-small`), extra small 12px (`--text-xsmall`). Line height fits the purpose: reading text at 1.65 (`--leading-body`) for an editorial feel, and short or small text (card summaries, focus tiles, captions, tables, term and stage lists, meta lines) at 1.45 (`--leading-compact`). Paul moved to Inter because it is tried and tested; DM Sans read well small but not as headings, and the Fraunces serif headings did not convince him. Urbanist was rejected earlier because body text read too small and light. The Résumé and CV keep their own fonts (Literata and Public Sans). Fraunces is back on trial as the site's one serif (`--font-serif`, loaded on every page), for all headings, the homepage hero heading and large section titles (weight 400, about 36px), and the homepage quotes (weight 300; the font loads weights 300 to 600, roman and italic). The quotes used Literata before. Section titles are an `h2.section-title`, with a small mono `.eyebrow` label above it (first used for "How I got here" / "Designer, leader, maker" on the homepage). Paul plans more of these titles across the site. It was first tried for all headings on 8 November 2026 and replaced by Inter on 29 November.
- Colour, type, space and layout are design tokens at the top of `src/css/site.css`. Dark mode values sit in two matching blocks (system setting and the header toggle); keep them in step. Printing always uses light colours.
- Accessibility target is WCAG 2.2 AA: check text contrast, keep visible focus styles, use real headings, lists and tables, and give decorative SVG `aria-hidden`.
- Content columns are centred: 8 of 12 columns from tablet up, and a narrower reading measure (`--measure`) for prose pages and case studies. The About page sets `wide: true` to use the wider homepage column instead. Its "What I do" section (`.band`) is set off by light rules above and below (`--color-rule`, a mix of the muted and page colours); a full-width background band was tried and dropped because it clashed with the solid header. The homepage hero heading is set in Fraunces at weight 400 (on trial; it was Inter at weight 500), at `--text-hero`, 72px on wide screens: twice the 36px section titles. The homepage hero is deliberately wider than the centred column: from tablet up the heading spans columns 1 to 7, aligned with the logo, column 8 is empty, and the portrait spans 9 to 12, aligned with the header's right edge.
- The homepage uses the full 12-column grid below the hero too (`.section__inner--wide`). Paul plans to carry this wider layout to other pages over time. The introduction is a `.split`: a "How I got here" eyebrow, the "Designer, leader, maker" title and a "More about me" link on the left, level with the first line, and the text on the right ending in line with the portrait (columns 6 to 12 on wide screens). All its paragraphs are body size; a larger first paragraph was dropped once the hero gained its own introduction. It has extra space above and below (`.section--spacious`). The CV and contact links were removed from the homepage; the closing About section was folded into the introduction. Focus area tiles and quotes span the full width, with a "Focus areas" eyebrow, the serif title "Ways I make design happen" and "All case studies" on the right of the title (`.section-head--title`).
- Work page: full 12-column width (`.section__inner--wide`). The header (`.page-head`) puts the title in columns 1 to 7 and the introduction in 8 to 12, level with the title's last line, from 1024px up; smaller screens stack them. Case study cards are two across from 1024px, with an image panel on top (16:9, edge to edge): logos centred on white, photos cropped to fill, and the first focus area's icon on the highlighter tint for case studies without a `thumbnail`. The introduction ends "More brand and visual work is on its way." in a highlighter stroke (`mark.highlighter`, the hero's highlighter in medium weight), so employers know more visual work is coming; take it out once that work is added. Paul likes the 7 and 5 split for now; revisit it once the About page is further along, and consider using `.page-head` there.
- Footer on every page (`.site-footer` in `base.njk`): "© Paul Clarke" and the build year (`src/_data/year.js`) on the left; Writing (the blog page) and the social links on the right. Hidden in print. Contact stays a page of its own: full width, with the message and the email address as a primary button (built by `email.js`) in columns 1 to 7, and "Or find me here" in a lightly tinted box (no border) in columns 9 to 12, one service per row divided by rules, the service name linked with an external arrow and the handle small and muted on the right. Paul has not decided whether to keep the handles.
- Calls to action at the foot of pages (`.cta`, with a light rule above: the eyebrow, heading and text stacked on the left, and from tablet up the button at the far right, centred on the heading): "Want the longer story?" with a "Get in touch" button to Contact, on the Work page and every case study (`partials/cta-contact.njk`); and on the homepage "Got a role, a project or a question?", whose button `src/js/email.js` turns into a mailto link showing the address (`data-email-link`), falling back to the Contact page without JavaScript.
- Corners use one radius, `--radius` (8px), for the portrait and cards. Cards are kept for things you can click, such as the focus tiles; content that is not a link sits on the page without a card. The Contact page's "Or find me here" box is a deliberate exception: it holds links, so it is clear what to click.
- Small links beside or under section titles ("More about me", "All case studies") use `.more-link`: 15px, medium weight, no underline, with an arrow that nudges right on hover, matching the links at the foot of the focus tiles.
- Header: the mark (36px) beside two lines, "Paul Clarke" at 16px in medium weight (500) and "Head of Design" under it in the uppercase mono label style, on every page. This lockup is a stopgap: Paul plans to rework his personal brand later. The sticky header is the page colour at 85% opacity with a 16px background blur, and no border for now (December 2026); add a light rule below it if the edge gets lost over light cards.
- Homepage hero: an availability line in the mono label style above the heading, "Open to a new role / Aotearoa New Zealand", with a dot in the highlight colour (`--color-highlight`). A brighter green and a pulsing dot were tried and dropped to keep to the site's one green. Then "I shape experiences and brands, and build teams and systems that scale", with no full stop, and lines balanced. Highlighter marks sit on experiences, brands and scale, which are set in Fraunces italic. Under the heading, a short introduction in body text ("A multidisciplinary design leader…"), then two pill buttons (`.button--primary` "Start a conversation" to Contact, `.button--secondary` "See my work"). A pill caption on the photo was tried and rejected. Motion (December 2026, on trial, after an example site Paul liked): on load the portrait fades in and rises, then the text follows in a short stagger; from tablet up the portrait moves a little faster than the page on scroll (`js/hero-motion.js`). None of it runs under reduced motion.
- Homepage quotes (a "What people say on LinkedIn" eyebrow and the serif title "From people I’ve led and worked alongside"): LinkedIn recommendations in `src/_data/testimonials.json` (quote, name, role, org), trimmed with "…". They are open serif text (Fraunces) with a large quote mark in the highlight colour hanging in the indent beside the first line; the name, then smaller role and organisation, sit at the foot so names line up across the row. Quotes name the person, an exception to crediting collaborators by role. Ask each person before their quote goes live.
- Focus areas: Brand, Experience, Strategy and Systems, defined in `src/_data/focusAreas.json` (label, Lucide icon, one-line text). They drive the homepage tiles and the Work page filters, and each tile links to `/work.html?focus=<key>`. Choose icons that are symmetrical and fill their space; compass and blocks were swapped out because they looked small or off centre.
- Navigation marks hover and the current page with a short line in the highlight colour that grows from the left; the current page label is also darker, so colour is not the only signal.
- The Paul Clarke mark (December 2026: a P and a C as interlocking rings, the same when turned upside down, with slightly rounded corners on the two pointed ends) is in `src/_includes/partials/mark.njk` (header, drawn in the text colour). The favicon is a simpler, bolder version of it in `src/favicons/favicon.svg`, because the rings blur together at 16 pixels. The source of truth for both is the Brand section of the Design system page in Paul's Figma file (Logomark and Favicon components). Each is one 36 × 36 path in a 41.5 × 41.5 view box, so it has a little space around it. If either changes, update the file and, for the favicon, run `npm run favicons` to rebuild the PNG and ICO favicons (large icons put it on the page colour).
- The email address must never appear as plain text in the HTML. `src/js/email.js` builds it in the browser from `data-email` elements, with "[at] [dot]" text as the fallback.

## Case studies

- Each case study is a file in `src/work/`, ordered by its `order` value. They appear on the Work page and in the "Read next" chain automatically. Start from `case-study-template.md`.
- Each case study sets `focus` in its front matter to one or more focus area keys, which become its tags and filters on the Work page (`src/js/work-filter.js`).
- Standard sections: Context, My role, The problem, Key decisions (or what was built), Outcome, Reflection.
- Markdown works for most. Use a `.njk` file when the layout needs components, as `design-maturity-labels.njk` does.
- Components available in `site.css`: the showreel (`.showreel` with `js/showreel.js`: an auto-playing stage that breaks out of the reading column, with progress ticks, previous, pause and next, no autoplay under reduced motion, and phone frames that never crop), `.example__grid` (several screenshots in one example frame), the `stackedBar` shortcode (chart), `.maturity` label chip with a five-step meter, `.stage-list` (sequence joined by a line), `.term-list` (terms and meanings), `.example` (framed illustration with a caption) and `.data-table` inside `.table-scroll`. Add `.example__frame--logo` for a logo on a white background, centred, in both light and dark mode, and `.example__frame--sheet` as well for detailed artwork or screenshots that should use the full width. Use `.example__frame--photo` instead for photographs and screenshots: a soft tint with no white box in dark mode.
- `pure-aus-food.njk` (Brand): a 2016 freelance brochure and one-page website for a Brisbane food startup, with a showreel at the top. Images are in `src/images/pure-aus-food/`; the source files and the original draft are in Paul's Documents (PAF/case-study).
- `earlier-work.md` is the last Work entry: earlier brand, print and website work listed by name without links, because the live sites have since been redesigned. Its Brand and print list links to the Silverstripe brand case study.
- Two Silverstripe case studies, written from Paul's own account:
  - `silverstripe-brand.md` (Brand and Experience): the company brand's versions and the product family built from one glyph. Images are in `src/images/silverstripe/`, extracted from Paul's Illustrator and PDF files. The logo history image is spaced so the gaps above, between and below the logos are equal.
  - `silverstripe-cms-research.md` (Experience and Systems): the 2014 usability study, the interface changes, and Paul's solo front-end rebuild on Bootstrap. Images are in `src/images/silverstripe-cms/`. The report cover is left out because it names colleagues. The screenshots are of the current CMS, captioned "today", because Paul says the interface has barely changed since he left.
- Credit collaborators by role ("another designer", "two designers in my team"), not by name, unless Paul asks otherwise.
- This Mac can read WebP but not write it. Save edited images as PNG (logos) or JPEG (screenshots).

## The CV

- The printed CV is two A4 pages; Paul chose this over cutting Experience detail to fit one. After changing the Résumé page or `resume.css`, run `npm run cv`, check that it stays at two pages and that the break falls between roles or sub-roles (the print styles keep roles, sub-roles and points whole), and commit the PDF with the change.
- The Résumé opens with Paul's profile and lists Strengths in the sidebar, rather than a second set of focus areas. Its Case studies section is one sentence linking each focus area's filter on the Work page, so it does not grow with every new case study. The About page's "What I do" section groups his capabilities under the site's four focus areas plus Design leadership.
- Keep a phone number off the public site.

## Open items

- **Personal brand.** The new mark arrived in December 2026. The rest of the header lockup (name and "Head of Design") may change as the brand develops; run `npm run favicons` if the mark changes again.

- **Leaving Totara.** Paul's official end date is January 2027 (gardening leave from late November 2026). `totaraEnd` in `src/_data/site.json` holds it and is used only on the Résumé and CV. The homepage hero introduction and About page say "Until recently" so nothing reads as future-dated. "Head of Design" sits under the name in the header.
- **Brand work.** The Silverstripe brand case study is live. Paul will add more brand work over time, and plans a motion graphic of the brand creation process and cleaner process sheets from Figma to replace the current construction image. The company logo version Paul designed alone, between the second and current versions, is not shown because there is no artwork for it yet.
- **Design leadership case study.** Remind Paul about this. The homepage has four focus tiles and no Design leadership tile, on purpose for now. The next step is one case study on building the Totara design practice (for example a competency framework and training, design operations, playbooks, communication channels and critique sessions), picking the three or four practices that changed how the team worked. Once it exists, add Design leadership to `focusAreas.json`, rethink the homepage tile layout for five, consider tagging the AI-first practice and design maturity labels case studies too, and check Totara clearance.
- **About page.** The hospitality and trades paragraph uses Paul's own list; "looking after guests" is a paraphrase to confirm.
- **Clearance.** The product health, research repository and design maturity labels case studies describe internal processes. Paul is confirming with Totara that they can be published.
- **Claims to confirm.** The design maturity labels outcomes ("reviews converged faster", "contentious calls reached me early") are not yet backed by measures. The AI-first practice reflection is marked as a draft in the source.
- **Earlier work details.** "Momentum sub-sites: Venator and RPM" needs a few words of context, and "JBSL" may need the company's full name.
- **Design maturity labels page.** Paul's images of the real labels are not needed; the chips and meters already explain them. Open choices: give the chips the real labels' colours (teal, blue, orange, grey), and stack the readiness table into cards on phones instead of scrolling it sideways. Paul's label images say "Future" where the page says "Discovery"; check which is right.

## Local preview in the Claude desktop app

`.claude/` is not committed. To preview in the app, create `.claude/launch.json`:

```json
{
  "version": "0.0.1",
  "configurations": [
    {
      "name": "eleventy",
      "runtimeExecutable": "npx",
      "runtimeArgs": ["@11ty/eleventy", "--serve", "--port=8080"],
      "port": 8080
    }
  ]
}
```

## Troubleshooting

- If the live site looks broken after a deploy, it is usually the browser cache (GitHub Pages lets browsers reuse files for 10 minutes). In Safari, reload with Cmd + Option + R, or try a private window. Safari keeps favicons in a separate cache.
