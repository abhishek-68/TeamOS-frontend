# TeamOS frontend

TeamOS is a React application built with Vite. Its signup and login forms connect to the auth API and retain the returned bearer token in browser storage for future authenticated requests.

## Architecture

The frontend separates authentication responsibilities following an MVC-style structure:

- `src/models/authModel.js` handles auth API requests and access-token storage.
- `src/controllers/useAuthController.js` coordinates form validation, submission state, and user-facing results.
- `src/views/AuthView.jsx` and `src/views/AuthView.css` render the auth interface and forward user actions to the controller.
- `src/App.jsx` connects the controller to the view.

## Development

```sh
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and set `VITE_API_BASE_URL` to the backend origin when it differs from `http://localhost:8080`. The app sends signup and login requests to `/api/auth/signup` and `/api/auth/login` on that origin.

The backend must allow cross-origin requests from the frontend's local development origin (typically `http://localhost:5173`). Configure CORS on the backend to allow that origin and the `POST` method and `Content-Type` request header.

## Checks

```sh
npm run lint
npm run build
```
