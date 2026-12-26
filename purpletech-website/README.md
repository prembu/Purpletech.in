# PurpleTech website

React, TypeScript and Vite. Every page is also written as plain HTML at build time, so search engines can read it.

You need Node.js 22.22 or newer, and PHP 8.1 or newer for the enquiry form.

    npm install
    npm run api      # back end, in a second terminal
    npm run dev      # front end, http://localhost:5173
    npm test         # builds the site and runs every test
    npm run build    # finished site in dist/

Set `SITE_URL` before building if the address is not https://purpletech.in.

## Tests

`npm test` runs four things in a row. Each can also run alone.

| Command | What it checks |
| --- | --- |
| `npm run build` | Types, and that every page can be written |
| `npm run test:api` | The enquiry back end: saving, email, mistakes, spam, too many requests |
| `npm run test:site` | The finished files: links, pictures, titles, old addresses, sitemap |
| `npm run test:browser` | Real use in Google Chrome at computer and phone size: opening, menu, samples, enquiry form |

The browser tests need Google Chrome on the computer. No test sends a real enquiry.

## Put it online (Hostinger)

1. In hPanel, open the file manager and download a copy of what is in `public_html` now.
2. Upload the contents of `dist/` to `public_html`, including the hidden `.htaccess` file, and overwrite the old files.
3. Send one enquiry from the Book a demo page to check that it arrives.

Links to pages that are no longer on the site lead to the closest page that is.

## Enquiries

Every enquiry is emailed to hello@purpletech.in and saved in `purpletech-enquiries/enquiries.csv`, one level above `public_html`, where visitors cannot open it. The file opens in Excel.

To change the address, create `purpletech-config.php` one level above `public_html`:

    <?php return ['to' => 'sales@example.com'];

If emails land in spam or do not arrive, create a mailbox in hPanel and send through it. The settings are described in `public/api/config.php`. Enquiries are saved to the file even when an email fails.

## Where to change things

| What | File |
| --- | --- |
| Order of Products, Services and Solutions, contact details | `src/data/site.ts` |
| Services and their pages | `src/data/services.ts`, `src/pages/ServicePage.tsx` |
| The sample website on "Websites with AI" | `src/data/site-builder.ts`, `src/components/SiteBuilder.tsx` |
| The sample content system | `src/components/ContentDesk.tsx` |
| Products and categories | `src/data/products.ts` |
| E-Business Suite | `src/data/suite.ts` |
| University Digitalization | `src/data/university.ts` |
| Medical College Digitalization | `src/data/medical.ts` |
| Digital Marketing | `src/data/marketing.ts` |
| Police Automation | `src/data/police.ts` |
| Which sample goes on which solution page | `src/pages/solutionParts.tsx` |
| Moving light over each solution photograph | `src/light.ts` |
| Automation examples and the photo story | `src/data/automation.ts` |
| Enquiry form (front end) | `src/pages/Contact.tsx` |
| Enquiry form (back end) | `public/api/` |
| Old addresses and where they lead | `src/routes.ts` |
| Photographs, their source and licence | `PHOTOS.md`, `public/photos/` |
| 3D journey: words on the home page | `src/journey/Journey.tsx` |
| 3D journey: the worlds and the camera | `src/journey/worlds.ts`, `src/journey/engine.ts` |
| Colours, type and layout | `src/styles.css` (colours at the top) |
| Colour, robot's hat and drawings of each page | `src/data/worlds.ts` |
| Slides on the first screen, solutions named on the home page | `src/data/home.ts` |
| Swipe and timing of the slides | `src/useSlides.ts` |
| First screen with the turning P | `src/components/Opening.tsx`, `src/mark3d.ts` |
| Services wheel on the home page | `src/components/Wheel.tsx` |
| Top and closing section of the other pages | `src/components/PageHero.tsx`, `src/components/Closing.tsx` |
| Titles on a curve | `src/components/Swing.tsx` |
| Robot and drawings | `src/components/Robot.tsx`, `src/components/Art.tsx` |
| Walking robot in the footer | `src/components/Walk.tsx` |

Photographs load just before they come into view, over a blurred preview from `src/data/blurs.ts` that is part of the page. Cards use the small cut (`small` on `Photo`). Pointing at or touching a link fetches the opening photograph of the page behind it (`src/warm.ts`). `public/.htaccess` lets browsers keep photographs for a week and the numbered files in `assets/` for a year, so a changed photograph should get a new name. A new photograph needs three files (`name.webp`, `name-sm.webp`, `name-tall.webp`) and a line in `blurs.ts`.

The 3D scenes load after the text. All of them are built behind a still picture of the logo. The moving picture takes over when nothing is left to load, or after a few seconds on a slow device, at the sharpest size the device can draw smoothly (`prepare` and `fit` in `src/journey/engine.ts`). Visitors who ask their device for less motion, or whose browser has no WebGL, see the still pictures in `public/art/` instead.

## The design

Every page is a flat colour "world" with a robot and a few drawings. To change one, edit its line in `src/data/worlds.ts`: a colour (sky, gold, ice, royal or navy), a hat and five drawings from `Art.tsx`. The robot and all drawings are made in code for this site. The font is Host Grotesk (open licence), served from the site itself.

## The space journey

`src/journey/` draws the home page flight in code, with no video file.

- `space.ts`: skies, planets, rings and the black hole. Heavy parts are painted once into textures.
- `film.ts`: the film look (glow, darker corners, fine grain), the ring of light at each gate and the stretch at speed.
- `kit.ts` draws the glass panes. Their names come from the product, solution and process data, through `content` in `useEngine.ts`.
- `worlds.ts`: the six scenes. `engine.ts`: the camera and the order of drawing.
- `public/art/*.webp`: stills of the same scenes, shown while loading and to visitors who ask for less motion.
