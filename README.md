# DukaFlow
A static web app for managing shop inventory, customers, credit, and debts. Built with HTML, CSS, JavaScript and Tailwind (CDN). Data lives in browser localStorage, per shop.

## How to run
Open `index.html` in a web browser. For a local live server (needed for install and offline mode), use the VS Code "Live Server" extension, or run `npx serve .` in this folder.
The first load needs internet (Tailwind and Google Fonts). After that it works offline when served over http(s).

## How to deploy
Upload all files to any static host (GitHub Pages, Netlify, Vercel).

## Seed logins
- Shop slug `savannah-hardware`, staff PIN `2468` (owner override PIN `1357`)
- Master: username `dukaflow_admin`, password `Admin1234` (open `master.html`)
