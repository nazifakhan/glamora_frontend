# Glamora – Makeup E-Commerce Website 💄

Glamora is a full-stack makeup e-commerce platform built using React, Node.js, Express.js and MongoDB. It allows users to explore beauty products, browse brands and categories, search and filter products, manage their cart and wishlist, place orders, and make payments. It also includes an admin dashboard for managing products, categories, brands, banners and orders, along with email notifications and an AI-powered beauty assistant.

**Tech Stack:** React.js | Node.js | Express.js | MongoDB | CSS
![alt text](image.png)

![alt text](image-1.png)

## Deploying the frontend to Vercel

This repository contains the Vite frontend. To deploy it:

1. Import the GitHub repository into [Vercel](https://vercel.com/new).
2. Keep the project root at the repository root. Vercel detects Vite automatically; use `npm run build` as the build command and `dist` as the output directory if prompted.
3. In the Vercel project settings, add `VITE_API_URL` with the URL of your deployed backend API, including its `/api` path (for example, `https://your-backend.vercel.app/api`). The current default is shown in `.env.example`.
4. Deploy. Vercel will redeploy when you push later changes to the connected GitHub branch.

`vercel.json` routes frontend paths to the app entry point so React Router routes also work when opened directly or refreshed. For local development, copy `.env.example` to `.env.local` and set `VITE_API_URL` to your local backend API URL.

`VITE_API_URL` is included in the public frontend bundle, so only use it for the API's public URL, never for secrets. Ensure your backend allows requests from the deployed Vercel domain in its CORS configuration.
