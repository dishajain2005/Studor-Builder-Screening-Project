# Studor Builder Screening Project

A mini activity logger where students can log milestones and view them in a filtered feed.

Built with **React 18** (frontend) + **Django 3 + Django REST Framework** (backend) + **SQLite** (persistent storage).

---

## What it does

- Log an activity with a name, category (Academic / Technical / Cultural / Sports), and date
- View all logged activities in a live feed — no page reload needed
- Search activities by name
- Filter by category and date range
- Delete any activity
- Data persists across page reloads and server restarts (SQLite)

---

## Prerequisites

Make sure you have these installed before starting:

- **Python 3.8+** — [python.org](https://www.python.org/downloads/)
- **Node.js 16+** — [nodejs.org](https://nodejs.org/)
- **pip** (comes with Python)
- **npm** (comes with Node.js)
  To verify, run:

```bash
python --version
node --version
npm --version
```

---

## How to run locally

You need **two terminals open at the same time** — one for the backend, one for the frontend.

### Terminal 1 — Backend (Django)

```bash
cd backend
pip install -r requirements.txt
python manage.py makemigrations activities
python manage.py migrate
python manage.py runserver
```

Django is now running at `http://127.0.0.1:8000`

> You should see: `Starting development server at http://127.0.0.1:8000/`

### Terminal 2 — Frontend (React)

```bash
cd frontend
npm install
npm start
```

React is now running at `http://localhost:3000`

> Your browser should open automatically. If not, go to `http://localhost:3000` manually.

### One important step

Open `frontend/src/App.js` and make sure line 3 reads:

```javascript
const API = "http://127.0.0.1:8000/api/activities/";
```

This points React directly at the Django server. **Keep both terminals running** while using the app.

---

## Project structure

```
studor/
├── backend/
│   ├── requirements.txt       # Python dependencies
│   ├── manage.py
│   ├── studor/
│   │   ├── settings.py        # Django config
│   │   └── urls.py            # Root URL routing
│   └── activities/
│       ├── models.py          # Activity model
│       ├── serializers.py     # DRF serializer
│       ├── views.py           # API views (list, create, delete)
│       └── urls.py            # /api/activities/ routes
└── frontend/
    ├── package.json
    └── src/
        ├── App.js             # All React components
        ├── index.css          # Styling + design tokens
        └── index.js           # React entry point
```

---

## API reference

| Method | Endpoint                                                   | Description          |
| ------ | ---------------------------------------------------------- | -------------------- |
| GET    | `/api/activities/`                                         | List all activities  |
| GET    | `/api/activities/?search=react`                            | Search by name       |
| GET    | `/api/activities/?category=Technical`                      | Filter by category   |
| GET    | `/api/activities/?date_from=2026-01-01&date_to=2026-04-18` | Filter by date range |
| POST   | `/api/activities/`                                         | Create an activity   |
| DELETE | `/api/activities/<id>/`                                    | Delete an activity   |

**POST body example:**

```json
{
  "name": "Machine Learning Workshop",
  "category": "Technical",
  "date": "2026-04-18"
}
```

---

## What I built

- **Log form** — validates all fields (name required, category required, date required) before submitting. Shows inline error messages. No page reload on submit.
- **Activity feed** — lists all activities with name, category badge, and date. New items slide in at the top.
- **Search** — debounced search on activity name, hits the server so it scales.
- **Category filter** — dropdown to narrow by Academic, Technical, Cultural, or Sports.
- **Date range filter** — from/to date pickers.
- **Delete** — remove any activity instantly.
- **Toast notifications** — non-blocking confirmations for log and delete actions.
- **Empty & error states** — handled for: no activities yet, no search results, server unreachable.
- **Persistent storage** — SQLite via Django ORM. Data survives page reloads and server restarts.

---

## What I'd add or change with another hour

1. **Edit activity** — inline editing on each card (currently only create and delete are supported)
2. **PathCredit scoring** — assign credit weights per category and show a running total in the header
3. **Auth** — per-student feeds; right now it's a shared log across all users
4. **Pagination** — infinite scroll or page controls for when the feed grows long
5. **Tests** — pytest for the Django API views and React Testing Library smoke tests
6. **Sort control** — let the user sort by name or category in addition to date
