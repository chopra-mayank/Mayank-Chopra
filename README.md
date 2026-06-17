# Cinematic Portfolio

A high-performance personal portfolio built with Next.js 16, GSAP, Three.js, and CSS Modules. A single-page, scroll-driven cinematic experience: video intro hero, animated hero, about, horizontal projects, work-experience timeline, and a publications → footer finale.

This repo ships with **placeholder content and placeholder media** so it runs out of the box. Replace the data in `data/` and the files in `public/assets/` to make it your own.

## Stack

| Layer      | Technology                                       |
| ---------- | ------------------------------------------------ |
| Framework  | Next.js 16.2 (App Router, React Compiler)        |
| Animations | GSAP 3 + Three.js                                |
| Styling    | CSS Modules + Tailwind v4 (tokens only)          |
| Icons      | react-icons                                      |
| Fonts      | Geist, Baloo 2, Dancing Script (via next/font)   |

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To build for production:

```bash
npm run build
npm start
```

## Making It Yours

All personal information lives in `data/profile.json`. Open that file and replace the placeholder values:

| Field            | What it controls                                              |
| ---------------- | ------------------------------------------------------------ |
| `name`           | Your first / last / full name, shown across all sections      |
| `email`          | Contact email used in the footer, nav, and CTA buttons        |
| `tagline`        | One-line professional tagline shown in the hero               |
| `description`    | Short description shown in the footer and meta tags           |
| `roles`          | Your role title (`short`) and detailed specializations         |
| `location`       | `based`, `availability`, and `timezone` / `timezoneLabel` for the navbar clock |
| `available`      | Toggles the "Available for work" card in the hero             |
| `bio`            | Long-form bio shown (typewriter effect) in the About section  |
| `stats`          | Key numbers: years of experience, projects, companies         |
| `skills`         | Skills shown in the scrolling marquee                         |
| `experience`     | Work history with company, role, bullets, and stack           |
| `projects`       | Project cards with title, description, image, and link        |
| `publications`   | Articles, posts, or talks you have produced                   |
| `socials`        | Social profile links                                          |

### Two constraints to keep in mind

- **Keep exactly 2 projects.** `app/page.js` derives the total number of scroll snap points from the project count, and the `Navbar` section indices (Experience, Publications, Contact) assume two project slides. Adding or removing projects requires updating those indices.
- **Keep the social `label` values** (`GitHub`, `LinkedIn`, `Medium`, `Instagram`, `YouTube`). Icons are mapped by label, so renaming a label drops its icon. You can change the `href` values freely (they default to `#`).

### Navbar clock

The navbar shows a live clock. Set `location.timezone` to an IANA zone (e.g. `"Asia/Kolkata"`, `"America/New_York"`) and `location.timezoneLabel` (e.g. `"NEW YORK TIME"`). Leave `timezone` empty (`""`) to use the visitor's local time with the label `LOCAL TIME`.

### Site copy

Website copy that is not personal data (section taglines, hero pills, CTA text, footer phrases) lives in `data/content.json`. Leave these as-is or update them to match your tone. SEO metadata, the JSON-LD person schema, and the generated OG image all derive automatically from `data/profile.json` + `data/content.json`.

### Colors

To update colors, open `app/globals.css` and edit the tokens under `:root`. The main ones are `--accent`, `--hero-start`, `--hero-mid`, `--hero-end`, and `--text-primary`. The accent (`#f7931e`) is also referenced in `app/opengraph-image.jsx` if you want the OG image to match.

### Site URL

Update `lib/siteConfig.js` (`SITE_URL`) to your real domain before deploying — it is used for metadata, canonical URLs, the sitemap, robots, and JSON-LD.

## Assets

The files in `public/assets/` are **generated placeholders**. Replace each with your own (keep the same filename, or update the reference in `data/profile.json` / the component):

| File                   | Used in                   | Description                                |
| ---------------------- | ------------------------- | ------------------------------------------ |
| `about-me.mp4`         | Video Intro               | Full-screen intro video (ambient + main)   |
| `hero.png`             | Hero Section              | Your portrait photo                        |
| `about.webp`           | About Section             | Secondary photo used in the about section  |
| `work-experience.webp` | Work Experience           | Background image for the experience section|
| `footer.png`           | Footer Section            | Image that transitions into the footer     |
| `footer-mobile.webp`   | Footer Section (mobile)   | Static background image for mobile         |
| `footer-video.mp4`     | Footer Section (desktop)  | Looping background video for the footer     |
| `project-1.png`        | Projects Section          | Screenshot for the first project           |
| `project-2.png`        | Projects Section          | Screenshot for the second project          |

Favicons and the web app manifest live in `public/favicons/` — regenerate them (e.g. with [realfavicongenerator.net](https://realfavicongenerator.net)) and update `public/favicons/manifest.webmanifest`.

> **The cinematic hero video** (`about-me.mp4`) is meant to be an AI-generated talking-head intro. See the AI-to-code workflow (image → cinematic video → Next.js) for how to produce one, then drop your `.mp4` in to replace the placeholder.

## Deployment

Connect the repository to [Vercel](https://vercel.com) and it deploys automatically with zero configuration. Remember to set `SITE_URL` first.

## License

MIT. Free to fork, adapt, and use as your own portfolio.
