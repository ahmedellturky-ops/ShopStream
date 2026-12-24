# ShopStream — Modern Electronics Store

A responsive e-commerce storefront built with **React 19**, **Redux Toolkit** and **React Router 7**.
Product data comes from the public [DummyJSON](https://dummyjson.com) API. Everything else (accounts, cart,
orders, wishlist, preferences) runs in the browser and is saved to `localStorage`, so no backend is needed.

**Live demo:** https://shop-stream-gamma.vercel.app/

## Features

- **Catalog:** search, category, price, rating and brand filters, six sort options, pagination, skeleton loaders
- **Product page:** image gallery, stock status, quantity limits, reviews, specs, related products, share link
- **Cart:** quantity controls, promo codes (`STREAM10`, `WELCOME20`), free-shipping progress, undo remove, save for later
- **Checkout:** Formik + Yup validation (Luhn check on the card number, expiry date check), delivery options, card or cash on delivery
- **Orders:** order confirmation, order history with status filters, tracking timeline, cancel and buy again
- **Accounts:** sign up and sign in, protected routes, editable profile, wishlist
- **Admin dashboard:** products, users and carts views (admin accounts only)
- **Extras:** light and dark mode, deals of the day with a live countdown, About, Contact, FAQ, Privacy and Terms pages,
  code-split routes, fully responsive layout

## Demo accounts

| Role     | Email                   | Password |
| -------- | ----------------------- | -------- |
| Admin    | admin@shopstream.com    | Admin123 |
| Customer | customer@shopstream.com | User123  |

Test card for checkout: `4242 4242 4242 4242` with any future expiry date and any 3-digit CVV.
No real payments are processed.

## Tech stack

React · Redux Toolkit · React Router · Axios · Formik · Yup · Swiper · react-hot-toast · Bootstrap · SCSS · Vite

## Getting started

```bash
npm install
npm run dev      # start the dev server
npm run build    # production build into dist/
npm run lint     # run ESLint
```

## Project structure

```
src/
├── components/   # UI building blocks (Navbar, ProductCard, Hero, admin layout…)
├── context/      # Theme (light / dark) provider
├── hooks/        # useCatalog, useCountdown
├── pages/        # Route pages (Products, Cart, Checkout, Orders, Profile, admin…)
├── services/     # Axios instance + cached DummyJSON calls
├── store/        # Redux slices: auth, cart, wishlist, products, orders
├── styles/       # SCSS per page + shared theme tokens
└── utils/        # pricing, formatting, storage and user helpers
```
