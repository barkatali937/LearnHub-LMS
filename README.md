# LearnHub – Learning Management System

A starter MERN project for a 2-student, project-based OJT.

## Requirements
- Node.js (LTS)
- VS Code
- MongoDB Atlas account or local MongoDB

## Setup

### 1. Backend
Open a terminal in `backend`:

```bash
npm install
```

Copy `.env.example` to `.env` and add your MongoDB connection string.

```bash
npm run dev
```

Backend runs at `http://localhost:5000`.

### 2. Frontend
Open another terminal in `frontend`:

```bash
npm install
npm run dev
```

Vite will show the frontend URL, usually `http://localhost:5173`.

## Current starter features
- Express server and health-check API
- MongoDB connection setup
- React + Vite starter page
- Basic frontend API connection test

Authentication and the Admin, Teacher, and Student modules will be added in later steps.
