# Skill Swap

Skill Swap helps people exchange skills by finding members with complementary teaching and learning goals. The app includes profile setup, skill matching, exchange requests, community resources, and an AI study assistant.

## Project structure

- `skill_swap/` — React and Vite frontend
- `server/` — Express API, MongoDB models, Firebase token verification, and AI endpoints

## Run locally

1. Configure the environment variables listed below.
2. Start the API from `server/` with `npm run dev`.
3. Start the frontend from `skill_swap/` with `npm run dev`.

## Environment variables

The server needs `MONGODB_URI`, `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY`. AI summaries use `GEMINI_API_KEY` and can fall back to `XAI_API_KEY`.

The frontend needs the `VITE_FIREBASE_*` values from the Firebase web app configuration. Set `VITE_API_URL` when the API is not running at `http://localhost:5000`.

## Deploy to Vercel

Create two Vercel projects from this repository:

1. Deploy the frontend with the root directory set to `skill_swap`. Add the Firebase `VITE_FIREBASE_*` variables and set `VITE_API_URL` to the deployed backend's base URL (without a trailing slash).
2. Deploy the backend with the root directory set to `server`. Add `MONGODB_URI`, `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY`. Add `GEMINI_API_KEY` or `XAI_API_KEY` to enable AI summaries.

The frontend's `vercel.json` rewrites client-side routes to `index.html`. Ensure your MongoDB deployment permits connections from the backend.
