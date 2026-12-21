# LearnHub – Learning Management System (LMS)

**LearnHub** is a web-based Learning Management System developed using the MERN Stack. It is designed for educational institutes, coaching classes, and training centres to manage students, teachers, learning domains, assignments, submissions, and academic progress through a single platform.

## Project Overview

LearnHub provides separate dashboards for Admin, Teacher, and Student users. It simplifies academic activities by providing task management, assignment submission, evaluation, notifications, and progress tracking.

## Key Features

### 1. Admin Module
- Admin dashboard with system statistics.
- Manage students and teachers.
- Create teacher accounts.
- Activate and deactivate user accounts.
- Manage learning domains.
- Create, edit, and delete domains.
- Prevent deletion of domains linked to existing tasks.
- View and manage learning tasks.
- Access student submissions.
- Manage notifications.

### 2. Teacher Module
- Teacher dashboard.
- Create, edit, and delete tasks.
- Assign tasks to learning domains.
- Set task difficulty levels:
  - Beginner
  - Intermediate
  - Advanced
- Set task deadlines.
- View student submissions.
- Review assignments.
- Provide marks and feedback.
- Manage notifications.

### 3. Student Module
- Student registration and login.
- Student dashboard.
- View available tasks.
- Filter tasks by domain and difficulty level.
- Submit assignments using text and file uploads.
- Resubmit assignments.
- View submission status.
- View marks and teacher feedback.
- Track academic progress.
- View submission history.
- Clear submission history from personal view without deleting original records.
- View deleted task history.
- Manage notifications and profile.

### 4. Additional Features
- JWT-based authentication.
- Role-based access control.
- Protected routes.
- MongoDB database integration.
- File uploads using Multer.
- Toast notifications.
- Responsive dashboard interface.
- Secure role-based API access.

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JWT |
| File Upload | Multer |
| API Communication | Fetch API |
| Version Control | Git and GitHub |

## Project Structure

```text
LearnHub/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── .env.example
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── assets/
│   └── package.json
│
├── .gitignore
└── README.md
```

*Note: Folder structure may vary slightly depending on the final project files.*

## Installation and Setup

### Prerequisites

- Node.js (LTS)
- MongoDB Atlas account or local MongoDB
- Visual Studio Code
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/barkatali937/LearnHub-LMS.git
cd LearnHub-LMS
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and configure the required environment variables according to the backend configuration.

Example:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm run dev
```

Backend URL:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

`http://localhost:5173`

## User Roles

| Role | Responsibilities |
|---|---|
| Admin | User management, domain management, system monitoring |
| Teacher | Task creation, assignment evaluation, marks and feedback |
| Student | Task viewing, assignment submission, progress tracking |

## Database Models

The application uses MongoDB with Mongoose models for managing:

- User
- Domain
- Task
- Submission
- Notification

## Future Scope

- Online quizzes and examinations.
- Attendance management.
- Advanced performance analytics.
- Email notifications.
- Additional learning resources.
- Deployment on a cloud hosting platform.

## Project Information

**Project Name:** LearnHub – Learning Management System

**Project Type:** MERN Stack Web Application

**Academic Purpose:** On-the-Job Training (OJT) Project

**Developer:** Barkat Ali Shaikh

**College:** CHM College

**University:** University of Mumbai

## GitHub Repository

[LearnHub LMS – GitHub Repository](https://github.com/barkatali937/LearnHub-LMS)

---

**LearnHub – Making Learning Management Simpler.**
