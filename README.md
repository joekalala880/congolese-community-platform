# Congolese Community Platform

This is a full-stack web app I built for the Congolese community I'm part of. People can create an account and ask for help with housing, food, healthcare or immigration, and upload documents with their request. Admins see all the requests, mark them as resolved, and manage users. There is also a stories page where people can post, like and comment.

It's live at https://congolese-community-platform.vercel.app (the backend is on Render, so the first load can be slow).

![Login page](docs/screenshots/login.png)

![Resources page](docs/screenshots/resources.png)

## Why I built it

I wanted to build something for a community I'm actually part of, with one place where people can ask for help and someone can follow up. It was also a way to learn how a frontend, an API and a database fit together in a real deployed app.

## How it works

- Frontend: React with Vite, React Router, axios, and Chart.js for the admin charts. Deployed on Vercel.
- Backend: Node.js and Express, with a separate route and controller for each service (`housing`, `food`, `healthcare`, `immigration`, `stories`, `auth`, `users`, `upload`, `analytics`). Deployed on Render.
- Database: MongoDB with Mongoose. Each kind of request has its own model.
- Login: passwords are hashed with bcrypt. Logging in gives you a JWT, and the frontend sends it with every request.
- Uploads: files go to Cloudinary through multer as private ("authenticated") files. Only PDF, Word and image files are allowed. To open a file, the app asks the API, which checks that you own the request or are an admin and gives back a download link that works for 5 minutes.

## What I worked on

I wrote this project myself. It has about 150 commits, from the first version in May 2026 to now. Most of the work was adding the service pages one by one, connecting them to the backend, getting file uploads to work with Cloudinary, the admin dashboard, and the stories page with likes, comments and editing.

## Challenges and what went wrong

- File uploads took many tries. My commit history has a lot of upload fixes: the Cloudinary configuration, limiting the file types, and then allowing Word documents.
- Deploying the frontend and backend on two different services meant dealing with CORS and Vercel routing.
- The biggest lesson was security. In December 2026, a code review I did with Claude (an AI coding assistant) found that the backend wasn't checking the login token at all. The admin pages were only hidden in the React code, so anyone who knew the API addresses could read every request and change user roles. The token was also signed with a hardcoded string, and in May I had committed my `.env` file with the database connection string to GitHub. I changed the secrets, and fixed the API with Claude:
  - a middleware checks the token on the server and loads the user from the database on every request
  - only admins can manage users, see analytics and resolve requests
  - users only see and delete their own requests
  - the owner of a request or story comes from the token, not from what the browser sends
  - the password hash is never sent back
  - uploaded documents are private files now, instead of public links anyone could open

  We tested it with 44 checks against a local database.

## Known limitations

- "Forgot password" only checks that the email exists. It doesn't send a reset email yet.
- The navbar shows the admin links even when you aren't logged in (the pages themselves send you back to the dashboard).
- The API address is written directly in each page instead of one config file.
- There are no automated tests in the repo.
- `node_modules` was committed by mistake and should be removed from git.

## What I learned

- How a React frontend, an Express API and MongoDB work together, and how to deploy each part
- How JWT login works, and that checking roles in the frontend is not security. The server has to check every request.
- Never commit `.env` files. Once a secret is in git history, you have to change it.
- Handling file uploads with multer and Cloudinary
- Building something for real people makes you think harder about their privacy

## Running it locally

Backend (needs a MongoDB connection string, a `JWT_SECRET`, and Cloudinary keys in `backend/.env`):

```text
cd backend
npm install
node server.js
```

Frontend:

```text
cd frontend
npm install
npm run dev
```

The frontend pages call the deployed API address directly, so to use a local backend you have to change that address in the pages.

## Credits

Built by me, Joel Kalala. The security review and the server-side fix in December 2026 were done with Claude, an AI coding assistant (those commits are marked co-authored).
