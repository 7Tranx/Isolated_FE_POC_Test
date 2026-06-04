# PoE To-Do API

This is a production-like REST API for a To-Do and Portfolio of Evidence (PoE) application. It's self-contained and uses an in-memory datastore for zero-dependency startup.

## Quick start

1. Install dependencies:

```bash
npm install
```

2. Start the server:

```bash
npm start
```

3. API root: `http://localhost:4000/`

## Endpoints (high level)

- POST `/api/auth/register` - register { username, email, password }
- POST `/api/auth/login` - login { username, password }
- GET `/api/users/leaderboard` - leaderboard (ranked by score)
- GET `/api/tasks` - list tasks (requires Authorization header)
- POST `/api/tasks` - create task (requires Authorization)
- GET `/api/tasks/:id` - get task details
- PUT `/api/tasks/:id` - update task (immutability rules applied)
- DELETE `/api/tasks/:id` - delete task
- GET `/api/tasks/:id/comments` - list comments
- POST `/api/tasks/:id/comments` - add comment
- Admin routes (require admin token): `/api/admin/users`, `/api/admin/tasks`

## Notes / Business rules

- Task categories are restricted to: `Development`, `Incident`, `Change_Request`, `Testing`, `Research`, `Learning`.
- Every task requires `date` and `time_spent_minutes`.
- If a task's `status` is `Completed`, fields `weight`, `category`, and `created_at` cannot be modified.
- On marking a task `Completed`, points are added to the creator's score: `easy`=10, `medium`=20, `hard`=30.
- Private tasks reject access/comments from non-creators.
- AI suggestions are simulated and appended to the task on creation.

## Git push example

```bash
git init
git add .
git commit -m "Initial PoE ToDo API"
# set remote if needed
git remote add origin <your-repo-url>
git push -u origin main
```

