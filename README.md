# NoteNest – Student Notes Sharing Platform

NoteNest is a MERN-stack web app where students register, log in, upload PDF notes, and search, filter, view and download notes shared by classmates.

## Features
- Register, login, logout (JWT authentication, bcrypt-hashed passwords)
- Dashboard with total notes, subject categories and recent uploads
- Upload PDF notes (title, subject, semester, description; PDF only, max 5 MB)
- Explore notes: search by title, filter by subject and semester
- View and download PDFs
- My Uploads: edit or delete your own notes (ownership enforced on the server)

## Technologies
React 18 (Vite), React Router, Axios, Node.js, Express, MongoDB with Mongoose, Multer, JWT, bcryptjs.

## Automated checks

Run the backend unit tests from the backend folder:

```bash
cd backend
npm test
```

Build the frontend from the frontend folder:

```bash
cd frontend
npm run build
```

## Architecture
```
React UI → Axios → Express REST API → Middleware (auth, validation, errors)
        → Controllers → Mongoose models → MongoDB
PDF upload: React FormData → Express → Multer validation → server file storage → MongoDB metadata
```

## Folder structure
```
notenest/
├── frontend/   React app (components, pages, context, services)
├── backend/    Express API (config, controllers, middleware, models, routes, utils, uploads)
├── .gitignore
└── README.md
```

## Installation

Prerequisites: Node.js 18+ and a MongoDB database (MongoDB Atlas free M0 cluster, or local MongoDB).

```bash
# backend
cd backend
npm install
cp .env.example .env        # then fill in the values
npm run dev                 # http://localhost:5000

# frontend (new terminal)
cd frontend
npm install
cp .env.example .env
npm run dev                 # http://localhost:5173
```

`backend/.env`
```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/notenest?retryWrites=true&w=majority
JWT_SECRET=<long random string>
CLIENT_URL=http://localhost:5173
```
Generate a secret with: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

`frontend/.env`
```
VITE_API_URL=http://localhost:5000/api
```
Never commit `.env` files.

## API summary (base `/api`)
| Method | Endpoint | Purpose |
|---|---|---|
| POST | /auth/register | Register |
| POST | /auth/login | Login, returns JWT |
| GET | /auth/me | Current user |
| POST | /notes | Upload note (multipart: title, subject, description, semester, file) |
| GET | /notes?search=&subject=&semester= | List / search / filter |
| GET | /notes/my-uploads | Current user's notes |
| GET | /notes/:id | One note |
| PUT | /notes/:id | Update (owner only) |
| DELETE | /notes/:id | Delete (owner only) |
| GET | /notes/:id/download | Download PDF (`?inline=true` to view) |

All `/notes` routes need `Authorization: Bearer <token>`.

## Testing checklist
Test with Postman and the running app. Record your results in the table below.

| Area | Case | Result |
|---|---|---|
| Auth | Register valid / duplicate email / missing fields | |
| Auth | Login valid / wrong password | |
| Auth | Protected route without token → 401 | |
| Notes | Upload valid PDF | |
| Notes | Upload non-PDF → 400 | |
| Notes | Upload > 5 MB → 413 | |
| Notes | Search by title, filter by subject and semester | |
| Notes | Edit / delete own note | |
| Notes | Delete another user's note → 403 | |
| UI | Navigation, validation messages, loading states, responsive layout | |
| UI | PDF view and download | |
| Automated | Health check, 404 handling, registration, login, note metadata, and PDF signature validation | Pass (8 backend unit tests) |

## Known limitations
- PDF only, 5 MB maximum.
- Files are stored on the server's local disk. This is for development only; use persistent object storage (e.g. Cloudinary) in production, because Render's disk is wiped on redeploy.
- JWT is kept in `localStorage`. For production, use HTTP-only cookies with CSRF protection.
- Any logged-in user can view and download any note.
- No notifications, summarization, duplicate detection or mobile app.

## Deployment
Frontend on Vercel (`VITE_API_URL`), backend on Render (`PORT`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`), database on MongoDB Atlas, PDFs on persistent storage (see limitations).

## Code0 usage documentation
> Fill each activity in **after** you actually use Code0. Do not write entries before they happen.

For each activity keep: the actual prompt, a screenshot, the code changes, your independent verification, and the final outcome.

### Activity 1: Project structure and setup
- Prompt:
- Screenshot:
- Code changes:
- Verification:
- Outcome:

### Activity 2: MongoDB integration
- Prompt:
- Screenshot:
- Code changes:
- Verification:
- Outcome:

### Activity 3: Authentication
- Prompt:
- Screenshot:
- Code changes:
- Verification:
- Outcome:

### Activity 4: PDF upload and notes management
- Prompt:
- Screenshot:
- Code changes:
- Verification:
- Outcome:

### Activity 5: Debugging and testing
- Prompt:
- Screenshot:
- Code changes:
- Verification:
- Outcome:
