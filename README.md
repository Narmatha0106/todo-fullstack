# Full Stack To-Do App (MERN)

React (Vite) + Express + MongoDB.
Features: add, edit (double-click), complete, delete, priority, filter, clear completed.

## Setup
Prerequisites: Node 18+, MongoDB (local or Atlas).

### 1. Backend
    cd server
    npm install
    cp .env.example .env     # set MONGO_URI
    npm run dev              # http://localhost:5000

### 2. Frontend (new terminal)
    cd client
    npm install
    npm run dev              # http://localhost:5173

Vite proxies /api to port 5000, so no CORS setup is needed in development.

## API
| Method | Route           | Purpose                    |
|--------|-----------------|----------------------------|
| GET    | /api/todos      | List todos                 |
| POST   | /api/todos      | Create {title, priority}   |
| PUT    | /api/todos/:id  | Update any field           |
| DELETE | /api/todos/:id  | Delete one                 |
| DELETE | /api/todos      | Delete all completed       |
