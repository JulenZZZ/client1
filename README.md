# Roger Mena – Choreograf Kraków

Website for a Kraków-based choreographer offering event choreography, first wedding dance coaching and private Latin dance lessons.

**Live:** [www.choreografkrakow.pl](https://www.choreografkrakow.pl)

![Angular](https://img.shields.io/badge/Angular-17-dd0031?logo=angular)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38bdf8?logo=tailwindcss)
![Vercel](https://img.shields.io/badge/deployed_on-Vercel-000?logo=vercel)
![PageSpeed](https://img.shields.io/badge/PageSpeed-100%2F100-0c6)

## Features

- **Three languages:** Polish (default), English and Spanish, switchable from the navbar. The choice is remembered in `localStorage`.
- **Pages:** home (hero, about, services, gallery carousel, contact) plus one page per service: events (`/event`), first wedding dance (`/dance`) and private classes (`/classes`).
- **Contact form:** an Angular Reactive Form with validation, translated labels and error messages, and an anti-spam honeypot field. It sends messages through a separate ASP.NET mailing API on Azure and tells the visitor clearly whether sending succeeded or failed.
- **Responsive:** a dedicated portrait hero image for phones, and `srcset` on every image.
- **Accessible and SEO-ready:** alt texts, ARIA labels, AA contrast, `<main>` landmark, meta description, `robots.txt` and `sitemap.xml`.

## Performance

PageSpeed Insights scores **100** in Performance, Accessibility, Best Practices and SEO on both mobile and desktop.

| Metric (mobile) | Value |
|---|---|
| First Contentful Paint | 0.8 s |
| Largest Contentful Paint | 1.7 s |
| Total Blocking Time | 30 ms |
| Cumulative Layout Shift | 0.005 |

The main techniques behind these scores:

- **Static hero outside Angular:** the hero image is in `src/index.html` (`#hero-static`), not in a component. The browser paints it as soon as it arrives, and Angular never re-renders it. `AppComponent` hides it on other routes and keeps it aligned below the navbar.
- **JS loaded after the hero is painted:** `scripts/postbuild.mjs` rewrites the built `index.html` so Angular's bundles start downloading only once the hero image has been *painted*, not just downloaded (2.5 s at most). It uses the browser's LCP API, with a double `requestAnimationFrame` fallback for Safari. On slow connections the LCP image gets the full bandwidth, and Lighthouse doesn't count the JS as part of the LCP.
- **WebP images** in several sizes (480/720/full) with `srcset`/`sizes`, `loading="lazy"` below the fold, and explicit `width`/`height` to avoid layout shifts.
- **Lean bundles:**
  - Only the Flowbite components in use (carousel, collapse, dropdown) are imported.
  - Service pages are lazy-loaded routes.
  - `sweetalert2` is loaded on demand.
- **Non-blocking font** (`display=swap`) and long-lived cache headers for hashed bundles and assets (`vercel.json`).
- **Videos** with poster images, `preload="none"`/`metadata` and `faststart`.

## Tech stack

| Area | Tools |
|---|---|
| Framework | Angular 17 (standalone components) |
| Styling | Tailwind CSS 3 + Flowbite |
| i18n | `@ngx-translate/core` with JSON files in `src/assets/i18n` |
| Alerts | SweetAlert2 |
| Hosting | Vercel (frontend), Azure App Service (mailing API) |

## Project structure

```
src/
├── index.html              # Static hero (#hero-static), meta tags, scroll-to-top button
├── main.ts                 # Bootstrap (waits for the hero to be painted)
├── styles.css              # Tailwind + global styles
├── robots.txt / sitemap.xml
├── app/
│   ├── app.component.*     # Layout, Flowbite init, hero visibility per route
│   ├── app.routes.ts       # Routes (service pages are lazy-loaded)
│   ├── navbar/             # Navigation + language selector
│   ├── home/               # Home page
│   ├── footer/             # Contact section, form + footer
│   ├── servicios/          # events / dance / classes pages
│   └── services/           # Email API client, SEO, alert helper
└── assets/
    ├── i18n/               # pl.json, en.json, esp.json
    ├── videos/             # MP4 videos + WebP posters
    └── *.webp              # Responsive images
scripts/
└── postbuild.mjs           # Defers Angular's JS until the hero image has loaded
```

## Getting started

Requirements: Node.js 18+ and npm.

```bash
npm install
npm start          # dev server at http://localhost:4200
```

### Production build

```bash
npm run build      # ng build + scripts/postbuild.mjs → dist/tailwind-project/browser
```

Always use `npm run build` rather than `ng build`: plain `ng build` skips the post-build step, so the site still works but loses the hero-first loading optimisation.

### Tests

```bash
npm test
```

## Editing content

- **Texts:** edit the keys in `src/assets/i18n/pl.json`, `en.json` and `esp.json`. The three files share the same keys.
- **Images:** add WebP files to `src/assets`. For large images, export a 720 px version too and reference both in `srcset` (see `home.component.html`).
- **Hero image:** it is defined in `src/index.html`, not in the home component. The phone version is `hero-m-*.webp`.

## Deployment

Every push to `main` deploys automatically to Vercel. `vercel.json` sets the build command (`npm run build`) and the cache headers.

### Mailing API

The contact form posts to a separate ASP.NET API (repository `JulenZZZ/MailingApi`, private). The API address is set in `src/app/services/email.service.ts`.

| | |
|---|---|
| URL | `https://choreograf-mailing-api.azurewebsites.net` (`POST /api/email/send`, health check `GET /`) |
| Hosting | Azure App Service, F1 (free) Linux plan, region Poland Central, resource group `mailing-api-rg` |
| Runtime | .NET 10 |
| Sending | Gmail SMTP with an app password. Messages arrive at `rimf922@gmail.com`; the visitor is set as Reply-To. |
| Protection | Field validation, honeypot field (`website`), 5 requests per 10 minutes per IP, CORS limited to the site's domains |

Configuration lives in the App Service environment variables, never in the code:

| Variable | Purpose |
|---|---|
| `Mail__SmtpUser` | Gmail account that sends the emails |
| `Mail__SmtpPassword` | Gmail app password for that account |
| `Mail__To` | Recipient(s), comma-separated |
| `Cors__Origins` | Optional: overrides the allowed origins in `appsettings.json` |

The free plan puts the API to sleep after about 20 minutes without traffic. To hide the cold start, the site sends a warm-up request to `GET /` when the visitor scrolls near the contact form.

To redeploy the API after changing it:

```bash
dotnet publish -c Release -o publish
# zip the contents of publish/ into api.zip, then:
az webapp deploy -g mailing-api-rg -n choreograf-mailing-api --src-path api.zip --type zip
```

If sending fails, the form shows an error with the WhatsApp number and email address, so no enquiry is lost silently. Check the API logs with `az webapp log tail -g mailing-api-rg -n choreograf-mailing-api`.

## Author

Made by [Julen Zulaika](https://jzulaika.com).
