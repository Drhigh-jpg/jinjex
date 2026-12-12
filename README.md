# JINJEX — Maison of Prestige

Luxury storefront for JINJEX's three Prestige collections:

| Tier | Collection | Emblem |
|---|---|---|
| Lily Prestige | Swagger | Fleur-de-lis |
| Diamond Prestige | Moments | Diamond |
| Crown Prestige | Albert | Crown |

Static site — plain HTML, CSS and JavaScript, no build step.

## Run locally
Open `index.html` in a browser, or serve the folder:

```bash
npx http-server -p 5173
```

Add `?nointro` to the URL to skip the loading intro while developing.

## Editing
- Brand name, collections and products (names, prices, ordering) live at the top of `js/app.js`.
- Products are always shown in tier order (Lily → Diamond → Crown), then by price.
- Campaign photos: `assets/img/swagger.jpg`, `moments.jpg`, `albert.jpg`.
