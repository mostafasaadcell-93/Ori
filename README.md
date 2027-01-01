# ORI · Sushi Bar · Omakase (concept demo)

A pitch demo for ORI (Achrafieh, Beirut). Plain HTML, CSS and JavaScript, no build step. Vercel deploys it straight from `main`.

## What is in it

- **Opening screen**: the donburi clip plays by itself behind the logo, with a button straight to the menu.
- **Omakase**: the four courses as a strip you swipe sideways, each with a "Reserve a seat" request over WhatsApp.
- **The menu**: every dish, with an order that is sent over WhatsApp for pickup or delivery. Two categories open with a film clip (wagyu in Speciality, rolls in Uramaki) that plays by itself when it scrolls into view; two open with a photo.

## Things you will want to change

Everything editable is in **`menu-data.js`**:

- `whatsapp`: the number orders go to, digits only with the country code. **Empty means demo mode**: WhatsApp opens with the order written but no recipient, so nothing reaches ORI. Fill it in only once ORI agrees.
- `menu`: categories and dishes (`n` number, `name`, `p` price, `d` description, `tag` badge).
- `img` on a category: a photo at the top of that category (files in `assets/menu/`). These are real photos from ORI's own posts.
- `film` on a category: a clip at the top instead (`src`, `poster`, `title`, `line`, and `item`, the position of the dish it features, counting from 0).
- `omakase`: the reservable courses.
- `address`, `phone`, `instagram`.

## Replacing a film clip

Clips live in `assets/film/` as MP4 (H.264, no sound, 720x1280) with a `.webp` poster of the first frame. To swap one, replace both files under the same names, then raise `FV` at the top of `film.js` by one (and the `?v=` on the clip in `menu-data.js`) so phones fetch the new file instead of their cached copy. The opening screen also has a 16:9 cut, `donburi-wide.mp4`, that laptops use.

An earlier version of this site scrubbed the clips frame by frame as you scrolled. It is kept in git at commit `416c263`.

## Motion

`motion.js` holds all the decoration: titles that come up letter by letter, dishes that fade in as you reach them, the slow zoom on photos, the pop when you add a dish, the red line under the category chips, and the tilt on the omakase cards on laptops. It is safe to remove: delete its `<script>` line in `index.html` and the site shows everything at once and works the same. Phones set to "reduce motion" skip it automatically.

The site without motion is kept in git at commit `a172624`.

## Before going live

- Set `whatsapp` in `menu-data.js`.
- Remove the "Concept demo" pill and the footer lines in `index.html`.
- Remove `noindex` from `index.html` and the `X-Robots-Tag` header in `vercel.json`.
- The film sequences are AI-generated from ORI's own dish photos; replace them with real footage if ORI prefers.
