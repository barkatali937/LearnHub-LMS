# LearnHub LMS

A Role-Based Learning Management System built using the MERN Stack.

LearnHub LMS is an institute-oriented web application designed to help educational institutes manage students, teachers, learning tasks, submissions, and academic progress through a centralized platform.

## Features

### 1. Role-Based Authentication
- Secure user login and registration.
- Three roles: Admin, Teacher, and Student.
- JWT-based authentication.
- Protected routes and role-based access.
- Students can register through the public registration page.
- Teacher accounts are managed by Admin.

### 2. Admin Dashboard
- Manage students and teachers.
- Create and manage teacher accounts.
- Manage learning domains.
- Monitor tasks and submissions.
- Manage user accounts and access status.

### 3. Teacher Dashboard
- Create, edit, and delete learning tasks.
- Assign tasks to students.
- Organize tasks by domain and difficulty level.
- View student submissions.
- Review submissions, assign marks, and provide feedback.

### 4. Student Dashboard
- View available learning tasks.
- Filter tasks by domain and difficulty level.
- Submit answers using text or file uploads.
- Resubmit tasks when required.
- View submission status, marks, and teacher feedback.
- Access personal submission records.

### 5. Additional Features
- Beginner, Intermediate, and Advanced task levels.
- Profile management and profile photo upload.
- Password change functionality.
- Light Mode and Dark Mode.
- Notification system with toast messages.
- Responsive user interface.
- Submission history management.

## Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Tailwind CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Multer

### Development Tools
- Visual Studio Code
- Git and GitHub
- MongoDB Atlas
- Postman

## Project Structure

```text
LearnHub/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   └── server.js
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── App.jsx
│       └── index.css
│
├── .gitignore
└── README.md
```

*Note: Update the folder structure above if your actual project folders differ.*

## Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB Atlas account or local MongoDB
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

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Add any other environment variables required by your backend configuration.

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local development URL shown by Vite, usually:

```text
http://localhost:5173
```

## Application Roles

| Role | Responsibilities |
|---|---|
| Admin | Manage users, teachers, domains, tasks, and submissions |
| Teacher | Create tasks, review submissions, assign marks and feedback |
| Student | View tasks, submit work, and track academic progress |

## Database

LearnHub LMS uses MongoDB for storing application data.

Main database models include:
- User
- Domain
- Task
- Submission
- Notification

## Security
- JWT-based authentication.
- Password hashing.
- Protected API routes.
- Role-based authorization.
- File upload validation.

## Future Enhancements
- Email notifications.
- Advanced learning analytics.
- Additional assessment features.
- Institute branding and customization.

## Developer

**Barkat Ali Shaikh**

TY B.Sc. Computer Science  
CHM College  
University of Mumbai

## Project

**LearnHub – Learning Management System**

Developed as part of the On-the-Job Training (OJT) project.
