# Congolese Community Platform

The Congolese Community Platform is a full-stack web app I built for the Congolese community I'm part of. People create an account and ask for help with housing, food, healthcare or immigration, and they can attach a document to their request (a lease, a medical paper, an immigration form). Admins see all the requests, mark them as resolved, delete them, and manage user roles. There's also a stories page where members can post, like and comment, plus pages for resources, events and donations.

It's live at https://congolese-community-platform.vercel.app. The API runs on Render, so the first request after a while can be slow.

![Login page](docs/screenshots/login.png)

![Resources page](docs/screenshots/resources.png)

## Stack

- Frontend (`frontend/`): React with Vite, React Router, axios, and Chart.js for the admin charts. Deployed on Vercel.
- Backend (`backend/`): Node.js with Express 5 and Mongoose, on MongoDB Atlas. Deployed on Render.
- Login: passwords are hashed with bcrypt, and logging in returns a JWT that the frontend sends with every request.
- Files: uploaded through the API to Cloudinary.

Each service has its own Mongoose model, controller and routes (`/api/housing`, `/api/food`, `/api/healthcare`, `/api/immigration`), and there are routes for `auth`, `users`, `stories`, `upload` and `analytics`.

## How I built it

I wrote the first version in about two and a half weeks, from May 26 to June 11, 2026 (around 145 commits). I started with the four request forms, the login and registration, and an admin page, and deployed the frontend on Vercel the first day. Getting the frontend and backend to talk to each other on two different hosts took a few days: I had to fix the backend port for Render, update every API address in the frontend, and set up CORS so the API would accept requests from the Vercel site.

File uploads were the part I spent the most time on. My commit history from May 29 to June 10 has about 30 commits about uploads: saving the file information with each kind of request, Cloudinary upload formats, documents that uploaded but wouldn't open from the admin page, and then limiting the types to PDF, Word and images. On May 31, to get the document links working, I made the uploaded files public on Cloudinary. That fixed the links, but it was a security problem I only understood later (see below).

After that, I added the admin statistics and charts, search on the admin page, the resources, events and donations pages, and the stories page with likes, comments, and edit and delete for your own stories. The stories page crashed a few times while I was connecting it to the backend, and the last commits in June were about the My Requests page, so that each user sees their own requests and admins see everyone's.

## Security problems and how they were fixed

In December 2026, I went back to this project with Claude (an AI coding assistant) to review the code before showing it to recruiters, and the review found serious problems:

- The backend never checked the login token. The admin pages were only hidden in the React code, so anyone who called the API directly could get the list of users, read every request (including immigration cases), delete users, and change roles.
- The JWT was signed with a hardcoded string instead of a secret from the environment.
- Login and registration sent the password hash back to the browser.
- In May I had committed `backend/.env` to GitHub with the database connection string and the JWT secret. I removed it the next day, but it was still in the git history.
- Uploaded documents were public files, so anyone with a link could open them.

Claude and I fixed these in the code:

- `backend/middlewares/auth.js` checks the token with `JWT_SECRET` on every protected route and loads the user from the database each time, so a deleted or demoted user loses access right away.
- Managing users, analytics and resolving requests are admin only. Users only see and delete their own requests, and only the owner or an admin can edit or delete a story.
- The owner of a new request or story comes from the token, not from what the browser sends.
- New uploads are private Cloudinary files. To open one, the app calls `GET /api/<service>/request/:id/file`, which checks that you own the request or are an admin and returns a download link that stops working after 5 minutes.
- The upload code was rewritten to send files straight to Cloudinary. The file type now comes from the checked MIME type instead of the file name, and uploads are limited to one file of 10 MB.
- I updated the dependencies to fix 7 vulnerabilities in the backend (including 2 critical ones in Mongoose and `proxy-addr`) and 4 in the frontend. `npm audit` reports 0 now, and `node_modules` is no longer in git.

The first deploy of the fix didn't go live, because the new code refuses to start without `JWT_SECRET` and Render didn't have it. After I added it, the deploy worked.

## Testing

There are no automated tests in the repo yet, so I tested with scripts. Before deploying, Claude and I ran 44 checks against a local MongoDB, plus file access and upload checks. After deploying, we ran 42 checks against the live site using fictional accounts and a fictional PDF, and all 42 passed, including:

- requests with no token, a fake token, or a token signed with the old secret are rejected
- a normal user gets 403 on every admin route
- one user can't see, open, delete or resolve another user's request or document
- an uploaded file is stored as private, its Cloudinary address doesn't open directly, and the owner's signed link downloads the same file
- a link with a changed signature doesn't work

Admin actions that should work (like listing users and resolving requests) were checked locally but not on the live site yet.

## Still in progress

- Changing the exposed database password and the Cloudinary keys is in progress.
- The documents uploaded before December are still public. I have a script (`backend/scripts/make-uploads-private.js`) that converts them, and I'm going to back up the files and run it.
- "Forgot password" only checks that the email exists. It doesn't send a reset email.
- The navbar shows the admin links even when you're not logged in (the pages themselves send you back).
- The API address is written in each page instead of one config file.

## Running it locally

The backend needs `MONGO_URI`, `JWT_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` in `backend/.env`.

```
cd backend
npm install
node server.js
```

```
cd frontend
npm install
npm run dev
```

The frontend calls the deployed API address directly, so to use a local backend you have to change that address in the pages.

## Credits

I designed and built the app. The December 2026 security review, the fixes, the dependency updates and the test scripts were done with Claude, an AI coding assistant, and those commits are marked as co-authored.
