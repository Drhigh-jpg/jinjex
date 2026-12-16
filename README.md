# JINJEX — Maison of Prestige

Luxury storefront for JINJEX. Live: https://jinjex.vercel.app

| Tier | Collections | Price band |
|---|---|---|
| Lily Prestige | Swagger, Nova | ₦38,000 – ₦65,000 |
| Diamond Prestige | Moments | ₦75,000 – ₦125,000 |
| Crown Prestige | Albert | ₦150,000 – ₦250,000 |

Plain HTML, CSS and JavaScript with no build step, plus a small API (`api/`) on Vercel, a Neon Postgres database and Vercel Blob for photos.

## Pages
Home slider, New (Zigan), Pre Orders, Shop, collections, products, Wishlist, Service, About, My Account, search and the Prestige Cart. Products always show in tier order, then by price.

## Orders
Checkout and pre-orders collect the customer's name, phone and address, give the order a number, and open WhatsApp with the message already written. A copy stays in My Orders on the customer's own device. An order arrives only when the customer presses send; agree payment and delivery in the chat.

## Not connected yet
Online payment, email sign-up, social links and member sign-in. The wishlist and reviews are saved only in the visitor's own browser.

## Owner dashboard
`/admin` on the live site. Orders, prices, stock, photos, hiding and adding pieces, pre-order closing dates.

- An order appears when a customer opens WhatsApp from the checkout. Stock goes down only when the owner confirms it, and comes back if it is cancelled.
- If the API is unreachable the shop uses its last known catalogue, and orders still open in WhatsApp.
- Forgotten password: delete the `password` row from the `settings` table, then open `/admin` and use the `SETUP_CODE` environment variable to choose a new one.

## Run locally
```bash
npm install
npx vercel env pull .env.local
npm run dev
```
This uses the **live database**, so changes made in the local dashboard are real. Add `?nointro` to the URL to skip the intro.

`npm run migrate` creates the tables and adds pieces that are in `js/catalog.js` but not yet in the database. It never overwrites dashboard changes.

## Editing the code
- `js/catalog.js`: WhatsApp number, social links, colours, sizes, collections, and the starting catalogue. Once a piece is in the database, its name, price, limit and stock are changed in the dashboard.
- Photos that ship with the site are in `assets/img` (campaigns) and `assets/shop` (products).
- After changing files that visitors may have cached, bump `VERSION` in `sw.js`.
