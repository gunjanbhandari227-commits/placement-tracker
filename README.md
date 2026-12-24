# Placement Preparation Tracker

A full-stack web app to track daily preparation tasks and revision notes for internships and placements.

## Features

- Sign up, login and logout with secure password hashing
- Each user sees only their own tasks and notes
- Add, complete and delete daily tasks
- Progress percentage with a visual progress bar
- Add and delete revision notes
- Light and dark mode
- Data saved permanently in MongoDB

## Tech Stack

- Frontend: React (Vite), JavaScript, CSS
- Backend: Node.js, Express
- Database: MongoDB Atlas with Mongoose
- Authentication: bcrypt password hashing, JWT in an httpOnly cookie

## How It Works

React sends requests to the Express backend. The backend checks the login cookie, then reads or writes data in MongoDB through Mongoose. Tasks and notes are linked to the logged-in user's ID, so users cannot see or change each other's data.

## Run Locally

Backend:

    cd server
    npm install
    npm run dev

Frontend (in a new terminal):

    npm install
    npm run dev

The backend needs a `server/.env` file with `MONGODB_URI` and `JWT_SECRET`. This file is not committed to GitHub.

Frontend runs on http://localhost:5173 and backend on http://localhost:3000.