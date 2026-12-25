# LearnHub LMS

A Role-Based Learning Management System built using the MERN Stack.

LearnHub LMS is an institute-oriented web application designed to help educational institutes manage students, teachers, learning tasks, quizzes, submissions, and academic progress through a centralized platform.

## Features

### 1. Role-Based Authentication
- Secure user login and registration.
- Three roles: Admin, Teacher, and Student.
- JWT-based authentication.
- Protected routes and role-based access control.
- Public student registration.
- Teacher accounts managed by Admin.

### 2. Admin Dashboard
- Manage students and teachers.
- Create and manage teacher accounts.
- Manage learning domains.
- Manage learning tasks and quizzes.
- Monitor submissions and quiz results.
- Manage user accounts and access status.

### 3. Teacher Dashboard
- Create, edit, and delete learning tasks.
- Assign tasks to students.
- Organize tasks by domain and difficulty level.
- Create and manage quizzes.
- View student submissions and quiz results.
- Review submissions, assign marks, and provide feedback.
- Monitor student performance.

### 4. Student Dashboard
- View available learning tasks and quizzes.
- Filter tasks by domain and difficulty level.
- Submit answers using text or file uploads.
- Resubmit tasks when permitted.
- Attempt quizzes with a time limit.
- View quiz scores and answer reviews.
- Track academic progress.
- View submission status, marks, and teacher feedback.
- Access personal submission and quiz attempt records.
- Track daily learning streaks.
- View earned and locked achievements and badges.
- Monitor progress toward upcoming achievements.

### 5. Quiz Management
- Create quizzes with multiple-choice questions.
- Four options per question.
- Beginner, Intermediate, and Advanced difficulty levels.
- Time-limited quiz attempts.
- Automatic evaluation and score calculation.
- Configurable quiz retakes.
- Activate, deactivate, edit, and delete quizzes.
- View student quiz attempts and results.

### 6. Achievements & Badges
- Student-only achievement and badge system.
- Task-based achievements for completing different tasks.
- Quiz-based achievements for completing different quizzes.
- Special Perfect Score badge for achieving 100% in a quiz.
- Display earned and locked badges.
- Show progress toward locked achievements.
- Record achievement unlock dates.
- Preserve achievement progress when students clear their history.

### 7. Daily Learning Streak
- Track daily learning activity through task submissions and completed quizzes.
- Display current learning streak and longest streak.
- Weekly activity tracker.
- Automatic streak reminder notifications.
- First reminder after 22 hours of inactivity.
- Final reminder after 23 hours of inactivity.
- Reset reminder tracking when a new learning activity is completed.

### 8. Additional Features
- Beginner, Intermediate, and Advanced task levels.
- Learning domains and task organization.
- Profile management and profile photo upload.
- Password change functionality.
- Light Mode and Dark Mode.
- Notification system with toast messages.
- Responsive user interface.
- Submission and quiz history management.
- Student progress and performance statistics.
- Clear History option for student records without deleting stored academic records.
- Separate student and teacher/admin visibility of historical records.

## Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Tailwind CSS
- DaisyUI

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
│   ├── scripts/
│   ├── uploads/
│   ├── utils/
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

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

Add any additional environment variables required by your backend configuration.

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
| Admin | Manage users, teachers, domains, tasks, quizzes, and submissions |
| Teacher | Create tasks and quizzes, review submissions, assign marks, and provide feedback |
| Student | View tasks, submit work, attempt quizzes, track progress, streaks, and achievements |

## Database

LearnHub LMS uses MongoDB with Mongoose for database management.

Main database models include:
- User
- Domain
- Task
- Submission
- Quiz
- QuizAttempt
- Notification

The User model also stores student achievement records and learning streak reminder tracking information.

## Security
- JWT-based authentication.
- Password hashing.
- Protected API routes.
- Role-based authorization.
- File upload validation.

## Future Enhancements
- Email notifications.
- Advanced learning analytics.
- Institute branding and customization.
- Additional reporting features.

## Developer

**Barkat Ali Hajrat Ali Shaikh**

TY B.Sc. Computer Science  
CHM College  
University of Mumbai

## Project Information

**Project Name:** LearnHub – Learning Management System

**Project Type:** On-the-Job Training (OJT)

**Developed Using:** MERN Stack

## Screenshots

### Landing & Authentication
| Landing Page | Sign In |
| :---: | :---: |
| ![Landing Page](Screen_shots/homepage.png) | ![Sign In](Screen_shots/loginpage.png) |

### Admin Panel
| Admin Dashboard | Manage Domains |
| :---: | :---: |
| ![Admin Dashboard](Screen_shots/admin_dashboard.png) | ![Manage Domains](Screen_shots/domain_manage.png) |

| Quizzes |
| :---: |
| ![Quizzes](Screen_shots/quizzes.png) |

### Student Portal & Assessment
| Question Navigator | Online Examination |
| :---: | :---: |
| ![Question Navigator](Screen_shots/quiz_Q.png) | ![Online Examination](Screen_shots/quiz_test.png) |

| Quiz Result & Review | Submission & Quiz History |
| :---: | :---: |
| ![Quiz Result & Review](Screen_shots/result_review.png) | ![Submission & Quiz History](Screen_shots/student_history.png) |

| My Profile |
| :---: |
| ![My Profile](Screen_shots/profile.png) |

### Admin Panel
| Manage Users | Manage Tasks |
| :---: | :---: |
| ![Manage Users](Screen_shots/users_management.png) | ![Manage Tasks](Screen_shots/task_manage.png) |

### Student Portal & Tasks
| My Progress | Available Tasks |
| :---: | :---: |
| ![My Progress](Screen_shots/student_progress.png) | ![Available Tasks](Screen_shots/student_tasks.png) |

| Task Submission Form |
| :---: |
| ![Task Submission Form](Screen_shots/task_form.png) |

### Teacher Panel
| Student Submissions | Student Performance |
| :---: | :---: |
| ![Student Submissions](Screen_shots/submission_review.png) | ![Student Performance](Screen_shots/student_performance.png) |
