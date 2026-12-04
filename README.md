# Congolese Community Platform

A web app for the Congolese community I'm part of. People make an account and ask for help with housing, food, healthcare or immigration, and can attach a document. Admins see every request, mark them resolved and manage users. There's also a stories page with likes and comments.

Live: https://congolese-community-platform.vercel.app (the API is on Render, and the first request can be slow).

![Login page](docs/screenshots/login.png)

![Resources page](docs/screenshots/resources.png)

I built it myself, about 150 commits since May 2026.

## Stack

- `frontend/`: React + Vite, React Router, axios, Chart.js for the admin charts. Deployed on Vercel.
- `backend/`: Express and Mongoose on MongoDB Atlas. Deployed on Render. Each service has its own model, controller and routes (`/api/housing`, `/api/food`, `/api/healthcare`, `/api/immigration`), plus `/api/auth`, `/api/users`, `/api/stories`, `/api/upload` and `/api/analytics`.
- Passwords are hashed with bcrypt, and logging in returns a JWT that the frontend sends as `Authorization: Bearer ...`.
- Files go to Cloudinary through multer (PDF, Word and images only).

## Security fixes (December 2026)

A code review I did with Claude (an AI coding assistant) found that the API never checked the token. Admin pages were only hidden in React, so anyone who called the API directly could read every request, including immigration cases, and change user roles. The JWT was also signed with a hardcoded string, and back in May I had committed `backend/.env` with the database connection string. I changed the secrets, and we fixed the code:

- `backend/middlewares/auth.js` verifies the token with `JWT_SECRET` and loads the user from the database on every request, so a deleted or demoted user loses access right away
- users only see and delete their own requests; managing users, analytics and resolving requests are admin only
- the owner of a request or story is taken from the token, not the request body
- login and register don't return the password hash anymore
- uploads are now private Cloudinary files. `GET /api/<service>/request/:id/file` checks the owner or admin and returns a download link that expires after 5 minutes. `backend/scripts/make-uploads-private.js` converts the files uploaded before the change.

## Running locally

```
cd backend && npm install && node server.js     # needs MONGO_URI, JWT_SECRET and CLOUDINARY_* in backend/.env
cd frontend && npm install && npm run dev
```

The pages call the Render API address directly (there's no shared config yet), so you have to change it to use a local backend.

Still to do: "forgot password" only checks that the email exists, the navbar shows admin links when you're logged out, there are no automated tests in the repo, and `node_modules` should be taken out of git.
