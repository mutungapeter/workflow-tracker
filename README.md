# Application Workflow Tracker

A full-stack application workflow tracker built with Django Ninja (backend) and React (frontend) as part of a take-home assignment for a Junior–Mid Django/React Full-Stack Developer role.

**Author:** Peter Sikuku  
**Email:** mutungapeterdev@gmail.com
**Github Email:** petersiku99@gmail.com
---

## Screenshots

### Applications List
![Applications List](screenshot-applications-list.png)

### New Application Form
![New Application Form](screenshot-new-application.png)

### Application Detail View
![Application Detail](screenshot-application-detail.png)

### Record Decision Modal
![Record Decision](screenshot-record-decision.png)

---

## Project Structure

```
root/
├── backend/        # Django + Django Ninja REST API
└── frontend/       # React (Vite) SPA
```

---

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+
- pip

---

### Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
source venv/Scripts/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create the environment file
cp .env.example .env
```

Open `backend/.env` and fill in your values:

```dotenv
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=*
CORS_ALLOW_ALL_ORIGINS=True
```

To generate a secure `SECRET_KEY` run:

```bash
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

### Run Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### Start the Backend Server

```bash
python manage.py runserver
```

The API will be available at `http://localhost:8000/api/`

Interactive API docs (Django Ninja): `http://localhost:8000/api/docs`

---

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create the environment file
cp .env.example .env
```

Open `frontend/.env` and confirm the value:

```dotenv
VITE_BASE_URL=http://127.0.0.1:8000/api
```

### Start the Frontend Dev Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

> Make sure the backend is running before starting the frontend.

---

## Workflow

Applications move through the following states:

```
Draft → Submitted → Under Review → Approved
                               └→ Rejected
                               └→ Need More Information → (edit) → Submitted → ...
```

### Workflow Rules

- Only **Draft** applications can be edited or submitted
- Only **Submitted** applications can move to **Under Review**
- Only **Under Review** applications can receive a reviewer decision
- **Approved** and **Rejected** applications are locked — no further edits
- **Need More Information** applications can be edited and resubmitted
- A reviewer comment is **required** when the decision is Rejected or Need More Information

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/applications/` | List all applications |
| `POST` | `/api/applications/` | Create a draft application |
| `GET` | `/api/applications/{application_id}/` | View application details |
| `PUT` | `/api/applications/{application_id}/` | Update a draft application |
| `POST` | `/api/applications/{application_id}/submit/` | Submit an application |
| `POST` | `/api/applications/{application_id}/start-review/` | Move to Under Review |
| `POST` | `/api/applications/{application_id}/decision/` | Record reviewer decision |

---

## Features

- Auto-generated tracking numbers per application
- Status-aware action buttons — actions shown depend on current status
- Reviewer decision modal with contextual validation (comment required for Reject / Need More Info)
- Filter applications by status and type
- Paginated application list
- Full form validation on both frontend (Zod + React Hook Form) and backend (Django Ninja schemas)

---

## Assumptions

- No authentication or user roles — any user can act as both applicant and reviewer. In a real system these would be separate roles behind auth.
- Tracking numbers are generated automatically on creation and are not user-editable.
- SQLite is used as the database for simplicity. Swapping to PostgreSQL would require only a settings change.
- CORS is open in development (`localhost:5173` allowed). This would be locked down in production.

---

## What I Would Improve With More Time

- **Authentication & roles** — separate Applicant and Reviewer roles with JWT-based auth
- **Audit log** — track every status transition with a timestamp and actor
- **File attachments** — allow applicants to upload supporting documents
- **Email notifications** — notify applicants on status changes
- **PostgreSQL** — swap SQLite for a production-grade database
- **Tests** — backend unit + integration tests with pytest, frontend tests with Vitest
- **Deployment config** — Dockerize both services with a `docker-compose.yml` for easy setup

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Django, Django Ninja |
| Database | SQLite |
| Frontend | React, Vite, Tailwind CSS |
| Forms | React Hook Form, Zod |
| Data fetching | TanStack Query (React Query) |
| Routing | React Router v6 |