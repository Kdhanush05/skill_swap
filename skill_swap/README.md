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
