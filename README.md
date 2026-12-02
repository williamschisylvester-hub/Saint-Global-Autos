# SANIT GLOBAL AUTO'S LTD

Dealership browsing and administration prototype.

## Run locally

Install Node.js, then run `npm start` from this project folder and open `http://127.0.0.1:4173`. VS Code Live Server can also serve `index.html`.

## First use

- The homepage starts with clearly labelled sample vehicle listings. Add, edit, or remove vehicles in the Admin Portal at `http://127.0.0.1:4173/Administrator/admin.html`.
- The first visit to the admin page lets you create a local administrator email and password. Use a unique password for this demo.
- Create a customer account from Sign In to save cars and submit a vehicle enquiry. Enquiries appear in the admin Orders & Enquiries view.

## Current storage and launch limits

This is a browser prototype. Vehicle listings, accounts, saved cars, newsletter signups, and enquiries use `localStorage` in the current browser profile. The Node server only serves project files; it does not provide a shared database, server-side sessions, email delivery, payment handling, or production authentication. Do not use it with real customer information or expose it publicly. Connect a secured backend and replace the demonstration listings before a public launch.
