# ORI · Sushi Bar · Omakase (concept demo)

A pitch demo for ORI (Achrafieh, Beirut). Plain HTML, CSS and JavaScript, no build step. Vercel deploys it straight from `main`.

## What is in it

- **The film**: three scroll-driven scenes (donburi, wagyu, rolls). Scrolling plays the frames in `frames/` forward and backward on one canvas.
- **Omakase**: the four courses, each with a "Reserve a seat" request over WhatsApp.
- **The menu**: every dish, with an order that is sent over WhatsApp for pickup or delivery.

## Things you will want to change

Everything editable is in **`menu-data.js`**:

- `whatsapp`: the number orders go to, digits only with the country code. **Empty means demo mode**: WhatsApp opens with the order written but no recipient, so nothing reaches ORI. Fill it in only once ORI agrees.
- `menu`: categories and dishes (`n` number, `name`, `p` price, `d` description, `tag` badge).
- `img` on a category: the photo at the top of that category (files in `assets/menu/`). These are real photos from ORI's own posts.
- `omakase`: the reservable courses.
- `address`, `phone`, `instagram`.

## Replacing a film scene

1. Put the new clip (vertical 9:16) somewhere on your computer.
2. Turn every frame of it into a WebP, 640 px wide, named `f001.webp`, `f002.webp`… in `frames/<scene>/`.
3. Update the frame count in the `DEF` table at the top of `film.js`, and raise `FV` by one so phones fetch the new frames instead of their cached ones.

The donburi also has a 16:9 cut in `frames/donburi-wide/` that laptops use.

## Before going live

- Set `whatsapp` in `menu-data.js`.
- Remove the "Concept demo" pill and the footer lines in `index.html`.
- Remove `noindex` from `index.html` and the `X-Robots-Tag` header in `vercel.json`.
- The film sequences are AI-generated from ORI's own dish photos; replace them with real footage if ORI prefers.
