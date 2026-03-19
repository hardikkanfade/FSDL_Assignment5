# Assignment 5 - Fullstack Application

This project contains a Node.js backend and a frontend (in the `public` directory).

## Requirements
- Node.js installed
- MongoDB installed (or use MongoDB Atlas)

## Setup
1. Clone the repository
2. Run `npm install`
3. Ensure you have your environment variables set if necessary (or update the MongoDB URI in `server.js`).
4. Run `node server.js`
5. Open `http://localhost:3000` in your browser.

## Deployment Details
**Important Note:** GitHub Pages can *only* host static files (HTML, CSS, JS). It cannot run a Node.js server (`server.js`).
Therefore, you cannot deploy the entire functional application (backend + frontend) using **only** GitHub Pages.

To deploy this application publicly, you have two main options:

1. **Deploy Full Project on Render / Railway / Heroku (Recommended):**
   These free/low-cost services can run your Node.js backend and serve your frontend pages together, just like on your local computer.

2. **Deploy Frontend on GitHub Pages + Backend on Render:**
   You can host just the `public` folder on GitHub Pages. However, you must update the URLs in your frontend code (in `login.html`, `register.html`, etc.) to point to your new live backend server (hosted on Render, for example), instead of `http://localhost:3000`.
