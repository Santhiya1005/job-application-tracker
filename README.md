# Job Application Tracker

A MERN stack app for tracking job applications through a pipeline
(Applied, Interview, Offer, Rejected), so nothing gets lost while job hunting.

**Demo video:** https://drive.google.com/file/d/1FKkgSymB_iXiR5z4gqsCaZvT5b7GSpPv/view?usp=drive_link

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
![Dashboard] <img width="1917" height="972" alt="image" src="https://github.com/user-attachments/assets/4aeadfae-bc31-4c4c-8a08-eddf8f66d473" />
![Add form]<img width="1912" height="965" alt="image" src="https://github.com/user-attachments/assets/69c2ec7d-2a0d-4ef8-95bd-1fbb3494b1c0" />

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

## AI Development Experience (Code0)
I used Code0 in VS Code to review my code, build a small feature, fix a bug and add
tests. It was fast at reading my files and proposing changes, but it was not always
right. In one task it misdiagnosed the bug, and in another its suggestion would have
broken editing. I read every change before approving it and tested each one myself.

### Where I used Code0
1. **Overdue follow-up badge (feature)**
   - **Asked:** Show a red "Overdue" badge on a card when the follow-up date is in the
     past and the status is Applied or Interview. Only change `ApplicationCard.jsx`
     and `index.css`.
   - **How it helped:** It read both files, gave a plan, then wrote the date check and
     the badge.
   - **What I verified:** I checked the diff before clicking Allow. I tested a past
     date, today, a future date, no date, and the Offer and Rejected statuses.
   - **Outcome:** Kept.

2. **Search race condition (debugging)**
   - **Asked:** Review `Dashboard.jsx` for old API responses overwriting newer ones
     when typing fast.
   - **How it helped:** Its first answer blamed the debounce and suggested adding
     lodash, which was wrong because the code already had a debounce. After I
     explained that requests can finish out of order, it proposed a request counter
     with `useRef`. I then asked it to guard the `catch` and `finally` blocks too.
   - **What I verified:** I read the final diff, then tested fast typing with network
     throttling and with the backend stopped.
   - **Outcome:** Applied after my corrections.

3. **Optional form fields (review)**
   - **Asked:** Is it a good idea that empty salary and follow-up date are sent as
     `null`?
   - **How it helped:** It suggested leaving empty optional fields out of the request.
   - **What I verified:** I traced it through my backend. Only fields that are present
     get updated, so leaving them out would stop a user from clearing a value while
     editing.
   - **Outcome:** Rejected. I kept sending `null` and fixed the display side instead.

4. **Boundary tests (testing)**
   - **Asked:** Find untested cases and add tests for salary 0, notes of exactly 500
     and 501 characters, and a follow-up date equal to the applied date.
   - **How it helped:** It added four tests and explained the schema rule behind each.
   - **What I verified:** I read each test and ran `npm test` myself. All 19 tests pass.
   - **Outcome:** Kept.
4. **Boundary tests** <same four points>
