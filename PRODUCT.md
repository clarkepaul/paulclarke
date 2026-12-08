# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People hiring for Head of Design and design leadership roles: recruiters, hiring managers and founders, often in Aotearoa New Zealand. They are weighing Paul against other candidates, frequently on a phone and in short sessions between other work. Their job is to decide whether he is worth a conversation.

## Product Purpose

paulclarke.nz is Paul Clarke's portfolio, résumé and CV in one site. It supports his applications for design leadership roles. Success is a conversation started: the visitor gets in touch or shortlists him after reading a case study or the CV.

## Positioning

Paul is a multidisciplinary design leader across brand, experience, strategy and systems, who also builds teams and design practices. He is not only a design systems specialist. Detail for a specific job goes in the cover letter, not into reshaping the site around one role.

## Operating Context

- Visitors usually arrive from an application, a LinkedIn profile or a recruiter's link, then skim the homepage, open one or two case studies, and look at the Résumé or download the CV.
- The Work page filters case studies by focus area (Brand, Experience, Strategy, Systems); the homepage focus tiles link to those filters.
- The Résumé page is the source of the downloadable two-page A4 CV (`src/Paul-Clarke-CV.pdf`, built with `npm run cv`).
- Contact is by email (never shown as plain text in the HTML) and the social links on the Contact page.

## Capabilities and Constraints

- Eleventy 3 static site, deployed to GitHub Pages from `main`. No server, no forms, no tracking.
- Case studies are written from public-safe information only. Some describe internal Totara processes and await clearance.
- No phone number on the public site. No internal identifiers (ticket numbers, branch or package names) in site copy.
- The printed CV must stay at two A4 pages with breaks between roles.
- Paul's Totara end date is January 2027; copy avoids reading as future-dated.
- Undecided: a Design leadership focus area and case study (planned), the personal brand beyond the new mark, and whether to keep handles on the Contact page.

## Brand Commitments

- Name: Paul Clarke. Title under the name: "Head of Design" (a stopgap lockup; the personal brand will be reworked).
- The PC mark (interlocking P and C rings, December 2026) is binding until replaced.
- Voice: plain British English, short sentences, active voice, acronyms and organisation names spelled out. Most pages avoid contractions; the Contact page and homepage introduction are more conversational.
- Collaborators are credited by role, not by name; testimonial quotes are the exception and need each person's permission.

## Evidence on Hand

- Case studies in `src/work/`: Silverstripe brand, Silverstripe CMS research, Pure Aus Food, token system, Inspire UX, product health model, research repository, design maturity labels, AI-first practice, and earlier work.
- LinkedIn recommendations in `src/_data/testimonials.json`.
- Images in `src/images/`.
- Not yet backed by measures: the design maturity labels outcomes. Do not invent metrics, dates or outcomes; mark anything unconfirmed.

## Product Principles

1. Show range across the four focus areas, with leadership running through them.
2. Every page should make it easy to start a conversation.
3. Public-safe and honest: no confidential employer detail, no invented claims.
4. Respect a busy reader: scannable first, depth on request.

## Accessibility & Inclusion

WCAG 2.2 AA: text contrast, visible focus, real headings, lists and tables, decorative SVG hidden from assistive technology, reduced motion respected. Works on phone and desktop, in light and dark mode, with nothing scrolling sideways.
