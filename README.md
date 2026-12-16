# JINJEX — Maison of Prestige

Luxury storefront for JINJEX. Live: https://jinjex.vercel.app

| Tier | Collections | Price band |
|---|---|---|
| Lily Prestige | Swagger, Nova | ₦38,000 – ₦65,000 |
| Diamond Prestige | Moments | ₦75,000 – ₦125,000 |
| Crown Prestige | Albert | ₦150,000 – ₦250,000 |

Static site: plain HTML, CSS and JavaScript, no build step.

## Pages
Home slider, New (Zigan), Pre Orders, Shop, collections, products, Wishlist, Service, About, My Account, search and the Prestige Cart. Products always show in tier order, then by price.

## Not connected yet
Checkout, email sign-up, contact details, social links and member sign-in. The cart, wishlist, pre-orders and reviews are saved only in the visitor's own browser; nothing is sent to the business.

## Run locally
```bash
npx http-server -p 5173 -c-1
```
Add `?nointro` to the URL to skip the intro while developing.

## Editing
Everything is at the top of `js/app.js`:
- `CONTACT_EMAIL` and `SOCIAL`: fill these in to switch on Contact Us and the social icons.
- `COLLECTIONS` and `PRODUCTS`: names, prices, photos, `limit` (pieces made) and `video` (product story).
- `PREORDERS`: `closes` is the date the countdown runs to.

Photos are in `assets/img` (campaigns) and `assets/shop` (products). After changing files that visitors may have cached, bump `VERSION` in `sw.js`.
