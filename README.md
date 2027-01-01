# ORI · Sushi Bar · Omakase (concept demo)

A pitch demo for ORI (Achrafieh, Beirut). Plain HTML, CSS and JavaScript, no build step. Vercel deploys it straight from `main`.

## What is in it

- **The film**: the site opens on ten full-screen chapters, one per menu category that has a clip (01 The Bowl, 02 The Crunch, and so on). Each clip plays by itself when its screen lands. Every chapter offers its dish ("Add to order") and a "See all" button that opens that category's dishes in a panel.
- **Omakase**: the four courses, each with a "Reserve a seat" request over WhatsApp.
- **The menu**: every dish as a plain list, with an order that is sent over WhatsApp for pickup or delivery. The Menu link in the top bar and the button on the opening screen jump straight to it.

## Things you will want to change

Everything editable is in **`menu-data.js`**:

- `whatsapp`: the number orders go to, digits only with the country code. **Empty means demo mode**: WhatsApp opens with the order written but no recipient, so nothing reaches ORI. Fill it in only once ORI agrees.
- `menu`: categories and dishes (`n` number, `name`, `p` price, `d` description, `tag` badge).
- `film` on a category: gives it a chapter in the film (`scene`, `title`, `line`, and `item`, the position of the dish it offers, counting from 0). Remove the `film` entry and the chapter disappears; the numbering adjusts by itself.
- `omakase`: the reservable courses.
- `address`, `phone`, `instagram`.

## The film

A scene is a folder of numbered pictures in `frames/<scene>/` (`f001.webp`, `f002.webp`, ...), 640x1138, 24 per second. It is pictures rather than a video file so that it plays on phones that refuse to autoplay video (an iPhone in Low Power Mode does).

To add or replace a scene:

1. Cut the clip into frames: `ffmpeg -i clip.mp4 -vf scale=640:1138 tmp/f%03d.png`, then save each as WebP at quality 64 into `frames/<scene>/`.
2. In `film.js`, add or update the scene's line in `DEF` (`n` is the number of frames, `up` moves the picture up on phones so the dish clears the text).
3. Raise `FV` at the top of `film.js` by one, so phones fetch the new frames instead of their cached copies.
4. Point a category at it with `film: { scene: "<scene>", ... }` in `menu-data.js`.

All ten scenes together weigh about 21 MB. Only the scene on screen and the two after it are downloaded, so a visitor who jumps straight to the menu downloads about 6 MB, and only someone who watches every chapter downloads all of it.

The film runs by itself: when a clip ends, the page moves on to the next chapter, and after the last one it arrives at Omakase. It waits while a finger is on the screen, while a panel is open, and for a few seconds after any tap. `ROLL` at the top of `film.js` turns this off, and `REST` sets the breath between clips.

On phones, a swipe inside the film settles on a chapter (like stories or reels). That is two lines in `styles.css`, marked with a comment, and can be deleted if free scrolling is preferred.

Earlier versions are kept in git: the first scroll-scrubbed film at commit `416c263`, and the version with clips inside the menu at `341bafa`.

## Motion

`motion.js` holds all the decoration: titles that come up letter by letter, dishes that fade in as you reach them, the slow zoom on photos, the pop when you add a dish, the red line under the category chips, and the tilt on the omakase cards on laptops. It is safe to remove: delete its `<script>` line in `index.html` and the site shows everything at once and works the same. Phones set to "reduce motion" skip it automatically.

## Before going live

- Set `whatsapp` in `menu-data.js`.
- Remove the "Concept demo" pill and the footer lines in `index.html`.
- Remove `noindex` from `index.html` and the `X-Robots-Tag` header in `vercel.json`.
- The film sequences are AI-generated from ORI's own dish photos; replace them with real footage if ORI prefers.
