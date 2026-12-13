# Job Application Tracker

A MERN stack app for tracking job applications through a pipeline
(Applied, Interview, Offer, Rejected), so nothing gets lost while job hunting.

**Demo video:** <your link>

## Features
- Add, edit, view and delete job applications
- Change status quickly from each card
- Search by company or role, and filter by status
- Dashboard stats showing the number of applications in each status
- Overdue badge when a follow-up date has passed
- Notes, job link, salary, location and follow-up date for each application
- Validation on both the client and the server, with readable error messages

## Tech Stack
- **Frontend:** React (Vite), Axios
- **Backend:** Node.js, Express 5
- **Database:** MongoDB with Mongoose (MongoDB Atlas)
- **Testing:** Jest, Supertest, Bruno
- **AI tool:** Code0 (VS Code extension)

## Architecture
```
job-application-tracker/
├── server/
│   ├── config/db.js                database connection
│   ├── models/Application.js       Mongoose schema and validation
│   ├── controllers/                request handling logic
│   ├── routes/                     API route definitions
│   ├── middleware/errorHandler.js  central error handling
│   ├── tests/                      Jest + Supertest API tests
│   ├── app.js                      Express app (imported by tests)
│   └── server.js                   connects to the DB and starts the server
├── client/src/
│   ├── api/                        Axios calls
│   ├── components/                 StatsBar, ApplicationCard, ApplicationForm
│   └── pages/Dashboard.jsx         main page and state
├── Job Tracker API/                Bruno request collection
└── screenshots/
```
Request flow: React component, then `api/` (Axios), then Express route, controller,
Mongoose model, MongoDB.

## API Endpoints
| Method | Route | Purpose |
|---|---|---|
| POST | `/api/applications` | Create an application |
| GET | `/api/applications?status=&search=` | List with optional filters |
| GET | `/api/applications/:id` | Get one |
| PUT | `/api/applications/:id` | Update |
| PATCH | `/api/applications/:id/status` | Change status |
| DELETE | `/api/applications/:id` | Delete |
| GET | `/api/applications/stats` | Counts per status |

## Setup and Installation
**Prerequisites:** Node.js (LTS), Git, and a MongoDB Atlas database (or local MongoDB).

```bash
git clone https://github.com/Santhiya1005/job-application-tracker.git
cd job-application-tracker

cd server
npm install
cp .env.example .env      # PowerShell: copy .env.example .env
# edit .env and add your MongoDB connection strings

cd ../client
npm install
```

`server/.env`:
```
PORT=5000
MONGO_URI=your_mongodb_connection_string
MONGO_URI_TEST=your_test_database_connection_string
```
Use a different database name for `MONGO_URI_TEST` that contains "test", because the tests
delete data and refuse to run against any other database.

## Running the Application
Use two terminals:
```bash
# Terminal 1: API on http://localhost:5000
cd server
npm run dev

# Terminal 2: frontend on http://localhost:5173
cd client
npm run dev
```

## Running the Tests
```bash
cd server
npm test
```
19 API tests cover creating, listing, filtering, searching, updating, deleting and stats,
plus error cases (invalid IDs, validation failures, invalid status) and boundary values
(salary 0, notes of 500 and 501 characters, equal dates). Manual API requests are in the
`Job Tracker API` folder and open with the Bruno extension.

## Screenshots
![Dashboard](screenshots/dashboard.png)
![Add form](screenshots/add-form.png)
![Validation error](screenshots/validation-error.png)
![Tests passing](screenshots/tests-passing.png)

## Bugs Found and Fixed
- **Blank page after saving without a salary:** the form sent `salary: null` and the card
  called `.toLocaleString()` on it. Found in the browser console and fixed by checking
  `salary != null`.
- **Server crash on a POST with no body:** in Express 5 `req.body` is undefined. Fixed with a
  default value in `pickFields`.
- **Duplicate status dropdown on the card:** left over from a partial edit. Removed it.
- **Stale search results:** with fast typing, an older response could overwrite a newer one.
  Fixed with a request counter that ignores outdated responses.

## Known Limitations
- No user accounts, so all applications are in one shared list
- No pagination, so every application loads at once
- No automated frontend tests, only API tests
- CORS is open to all origins, which should be restricted in production
- <add anything else you noticed>

## AI Development Experience (Code0)
<2-3 sentences in your own words about what Code0 was good at, where it was wrong, and how
you checked its output.>

### Where I used Code0
1. **Overdue follow-up badge** <what you asked, how it helped, what you verified, outcome>
2. **Fixing a race condition in search** <same four points>
3. **Handling optional form fields** <same four points>
4. **Boundary tests** <same four points>