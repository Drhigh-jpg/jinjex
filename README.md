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

## Orders
Checkout and pre-orders collect the customer's name, phone and address, give the order a number, and open WhatsApp with the message already written. A copy stays in My Orders on the customer's own device. An order arrives only when the customer presses send; agree payment and delivery in the chat.

## Not connected yet
Online payment, email sign-up, social links and member sign-in. The wishlist and reviews are saved only in the visitor's own browser.

## Run locally
```bash
npx http-server -p 5173 -c-1
```
Add `?nointro` to the URL to skip the intro while developing.

## Editing
Everything is at the top of `js/app.js`:
- `WHATSAPP`: the number that receives orders (country code first, digits only).
- `SOCIAL`: fill in to switch on the social icons.
- `COLLECTIONS` and `PRODUCTS`: names, prices, photos, `limit` (pieces made) and `video` (product story).
- `PREORDERS`: `closes` is the date the countdown runs to.

Photos are in `assets/img` (campaigns) and `assets/shop` (products). After changing files that visitors may have cached, bump `VERSION` in `sw.js`.
