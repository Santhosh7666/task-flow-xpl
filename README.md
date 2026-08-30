# TaskFlow — Team Task Management System

A full-stack MERN task management application built for the **Xplore Intellects** technical assessment. TaskFlow lets admins assign tasks to employees, track progress in real time, and receive email notifications on status changes — all backed by MongoDB and a secured REST API.

---

## Project Structure (Monorepo)

```
taskflow-manager/
├── client/           # React frontend
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── vite.config.ts
│   └── ...
├── server/           # Node.js backend
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   ├── package.json
│   └── ...
├── package.json      # Root workspace config
└── README.md
```

## Getting Started

### Install Dependencies
```bash
npm install              # Installs both client and server dependencies
```

### Development
```bash
npm run dev            # Runs both client and server concurrently
npm run dev:client    # Run only frontend (port 5173)
npm run dev:server    # Run only backend (port 5000)
```

### Build & Production
```bash
npm run build          # Build frontend for production
npm start              # Start backend server (production)
npm run seed           # Seed database with sample data
```

---

## Features

- **Role-based authentication** — Admin and Employee roles with JWT
- **Admin dashboard** — Assign tasks, view all tasks with search, filter, and server-side pagination
- **Employee dashboard** — View and update only your assigned tasks
- **Real-time statistics** — Task counts by status fetched directly from MongoDB
- **Email notifications** — Nodemailer sends emails on task assignment and status updates
- **Secure ownership checks** — Employees can only update tasks assigned to them
- **Responsive design** — Works on mobile, tablet, and desktop
- **Demo mode** — Works without a running backend using seed data

---

## Tech Stack

| Layer      | Technology                                      |
|------------|------------------------------------------------|
| Frontend   | React 19, TypeScript, TanStack Router          |
| Styling    | Tailwind CSS v4, shadcn/ui, oklch color tokens |
| State      | React Context + custom hooks                   |
| HTTP       | Axios                                          |
| Validation | Zod (frontend), middleware validators (backend)|
| Backend    | Node.js, Express 5                             |
| Database   | MongoDB, Mongoose                              |
| Auth       | JWT (`jsonwebtoken`), bcrypt                   |
| Email      | Nodemailer (SMTP)                              |

---

## Architecture

```
React (Frontend)
   ↓ Axios API calls
Express REST API (Backend)
   ↓ Mongoose ODM
MongoDB
```

### Backend Request Lifecycle

```
Request
  → CORS
  → Body Parsing
  → Route matched
  → protect (JWT verify)
  → requireRole (admin / employee)
  → Validator middleware (body validation)
  → Controller (business logic)
  → Service (email)
  → Response
  → errorHandler (if anything throws)
```

---

## Folder Structure

```
taskflow-manager-main/
├── src/                         # React frontend (TanStack Router)
│   ├── components/
│   │   └── task-ui.tsx          # All page components (Login, Admin, Employee)
│   ├── lib/
│   │   ├── task-app.tsx         # React Context — state, auth, API calls
│   │   └── task-api.ts          # Axios API service layer
│   ├── routes/                  # TanStack Router file-based routes
│   └── styles.css               # Tailwind + design system tokens
│
└── server/                      # Express backend
    ├── config/
    │   └── db.js                # MongoDB connection
    ├── controllers/
    │   ├── authController.js    # Login
    │   ├── taskController.js    # CRUD + stats + my-tasks
    │   └── userController.js    # Employee list
    ├── middleware/
    │   ├── authMiddleware.js    # JWT protect
    │   ├── roleMiddleware.js    # requireRole RBAC
    │   └── errorMiddleware.js   # Centralized error handler
    ├── models/
    │   ├── Task.js              # Task schema + indexes
    │   └── User.js              # User schema + bcrypt hooks
    ├── routes/
    │   ├── authRoutes.js
    │   ├── taskRoutes.js
    │   └── userRoutes.js
    ├── services/
    │   └── emailService.js      # Nodemailer task assignment + status update emails
    ├── utils/
    │   └── asyncHandler.js      # Wraps async controllers — forwards errors to next()
    ├── validators/
    │   ├── authValidator.js     # validateLogin middleware
    │   └── taskValidator.js     # validateCreateTask, validateUpdateStatus middleware
    └── seed.js                  # Database seed script
```

---

## MongoDB Setup

Start MongoDB locally (default port 27017):

```bash
mongod
```

The database `xplore_task_management` will be created automatically on first connection.

---

## Environment Variables

### Backend (`server/.env`)

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/xplore_task_management
JWT_SECRET=your_strong_jwt_secret_here
CLIENT_URL=http://localhost:8080

# Email (Nodemailer SMTP — optional, leave blank to skip emails)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_gmail_app_password
ADMIN_EMAIL=admin@example.com
```

### Frontend (`.env` in project root)

```env
VITE_API_URL=http://localhost:5000/api
```

> If `VITE_API_URL` is not set, the app runs in **demo mode** with seed data — no backend required.

---

## Installation

```bash
# Clone the repository
git clone <repo-url>
cd taskflow-manager-main

# Install frontend dependencies
npm install

# Install backend dependencies
cd server && npm install && cd ..
```

---

## Running the Backend

```bash
# From the project root
npm run dev:server
```

Or directly:

```bash
cd server && node server.js
```

The API will be available at `http://localhost:5000/api`.

---

## Running the Frontend

```bash
# From the project root
npm run dev
```

The app will be available at `http://localhost:8080`.

---

## Seed Data

Populate MongoDB with demo users and tasks:

```bash
npm run seed
```

This creates:
- 1 Admin user
- 3 Employee users
- 6 sample tasks

Seed is safe to run multiple times — it skips existing records.

---

## Demo Credentials

| Role     | Email                 | Password      |
|----------|-----------------------|---------------|
| Admin    | admin@example.com     | Admin@123     |
| Employee | ava@example.com       | Employee@123  |
| Employee | noah@example.com      | Employee@123  |
| Employee | mia@example.com       | Employee@123  |

---

## API Endpoints

### Auth

| Method | Endpoint          | Access  | Description        |
|--------|-------------------|---------|--------------------|
| POST   | /api/auth/login   | Public  | Login, returns JWT |

### Tasks

| Method | Endpoint                   | Access   | Description                            |
|--------|----------------------------|----------|----------------------------------------|
| GET    | /api/tasks                 | Admin    | List all tasks (search, filter, page)  |
| POST   | /api/tasks                 | Admin    | Create and assign a task               |
| GET    | /api/tasks/stats           | Admin    | Task count statistics                  |
| GET    | /api/tasks/my-tasks        | Employee | Tasks assigned to the logged-in user   |
| GET    | /api/tasks/:id             | Admin    | Get a single task                      |
| PATCH  | /api/tasks/:id/status      | Employee | Update task status (ownership checked) |

### Users

| Method | Endpoint              | Access | Description              |
|--------|-----------------------|--------|--------------------------|
| GET    | /api/users/employees  | Admin  | List all employee users  |

### Health

| Method | Endpoint      | Access | Description    |
|--------|---------------|--------|----------------|
| GET    | /api/health   | Public | API health check |

---

## Security

- Passwords are hashed with bcrypt (salt rounds: 10)
- JWT tokens expire after 7 days
- Invalid/expired/missing tokens → 401
- Wrong role → 403
- Employee ownership verified server-side before any status update
- Passwords are never returned in API responses
- SMTP credentials are never exposed to the frontend

---

## Known Limitations

- No task edit/delete UI (admin can create; employee can update status only)
- No pagination on the employee dashboard (employees typically have few tasks)
- Email delivery requires valid SMTP credentials — feature degrades gracefully when not configured
- No refresh token mechanism — token expiry requires re-login

---

## Future Improvements

- Task edit and delete for admins
- File attachments on tasks
- Dashboard analytics (charts by date, employee performance)
- Real-time updates via WebSocket
- Email verification on signup
- Password reset flow
- Dark mode toggle
