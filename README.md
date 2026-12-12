# JINJEX — Maison of Prestige

Luxury storefront for JINJEX's three Prestige collections. Live: https://jinjex.vercel.app

| Tier | Collection | Emblem | Price band |
|---|---|---|---|
| Lily Prestige | Swagger | Fleur-de-lis | ₦35,000 – ₦65,000 |
| Diamond Prestige | Moments | Diamond | ₦75,000 – ₦125,000 |
| Crown Prestige | Albert | Crown | ₦150,000 – ₦250,000 |

Static site — plain HTML, CSS and JavaScript, no build step.

## Features
- Luxury loading intro (full on first visit per session, brisk replay after)
- Full-screen campaign slider, collection and product pages, search, bag
- Tier ordering everywhere (Lily → Diamond → Crown), price sorting on collections
- Size guide, quantity picker, share button
- Installable web app (manifest + offline service worker)
- Link previews for WhatsApp / Instagram / X (`assets/img/og.jpg`)
- Keyboard and screen-reader friendly dialogs

## Run locally
```bash
npx http-server -p 5173 -c-1
```
Add `?nointro` to the URL to skip the intro while developing.

## Editing
- Brand, collections and products (names, prices) live at the top of `js/app.js`.
  Products are always shown in tier order, then by price, whatever order they are listed in.
- Campaign photos: `assets/img/swagger.jpg`, `moments.jpg`, `albert.jpg`.
- After changing files that visitors may have cached offline, bump `VERSION` in `sw.js`.
