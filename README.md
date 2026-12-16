# TaskFlow - Full-Stack Task Management App

A responsive full-stack task management web application with user authentication, full CRUD operations, and real-time updates via WebSockets.

## Tech Stack
- **Frontend:** React (Vite), Tailwind CSS, Axios, Socket.IO Client
- **Backend:** Node.js, Express, JWT, bcrypt, Socket.IO
- **Database:** MySQL

## Local Setup
1. Run the SQL schema in MySQL to create `task_manager_db`.
2. Configure `backend/.env` with your MySQL credentials and `JWT_SECRET`.
3. Start backend: `cd backend && npm install && node server.js`
4. Start frontend: `cd frontend && npm install && npm run dev`
