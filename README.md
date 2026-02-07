# Local Tea Shop – Billing Website

A simple single-page billing site for a tea shop. No backend: cart and invoices are handled in the browser; sales are stored in **localStorage**.

## Features

- **Products**: Tea, Coffee, Vada — each with image, price, and “Add to cart” (with quantity).
- **Cart**: Add/remove items, see line totals and cart total. Clear cart or generate invoice.
- **Invoice**: Generate an invoice from the current cart. Invoice gets an ID and timestamp, is saved to localStorage, and the cart is cleared. Print-friendly view with a **Print** button.
- **Sales reports**: Buttons for **Today**, **This month**, and **This year**. Each shows a list of matching sales and total sales for that period.

## How to run

1. **Open in browser**: Double-click `index.html` or open it from your file manager.
2. **Local server** (optional, e.g. if you need same-origin for images):  
   From the project folder run:
   - `npx serve .` or  
   - `python -m http.server 8000`  
   Then open `http://localhost:8000` (or the port shown).

## Tech stack

- HTML5, CSS3 (flexbox/grid, print styles), vanilla JavaScript.
- Product images from Unsplash (loaded via URLs; no local assets).

## Data

- **Sales** are stored in `localStorage` under the key `teaShopSales`. Each saved invoice has: `id`, `date` (ISO string), `items`, and `total`. Reports filter this array by date.
