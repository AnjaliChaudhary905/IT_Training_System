# Sipalaya IT Training Management System

A full-stack web application for managing IT training programs, courses, students, instructors, enrollments, attendance, and payments.

The system is built using the MERN stack (MongoDB, Express.js, React.js, and Node.js) and provides separate interfaces for administrators, instructors, and students.

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [User Roles](#user-roles)
- [Project Structure](#project-structure)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [API Modules](#api-modules)
- [Payment Integration](#payment-integration)
- [Security](#security)
- [Future Improvements](#future-improvements)

## Project Overview

Sipalaya IT Training Management System is designed to simplify the administration of IT training activities.

It provides a centralized platform where administrators can manage training courses, students, instructors, enrollments, attendance, and payment records.

Instructors can manage their assigned courses and attendance, while students can browse courses, manage their enrollments, view attendance, update their profiles, and access payment history.

## Features

### Administrator

- Admin dashboard with training statistics.
- Create, update, view, and manage courses.
- Manage student accounts.
- Manage instructor accounts and profiles.
- Assign instructors to courses.
- Manage student enrollments.
- View and manage payment records.
- Manage attendance records.
- View and manage contact messages.

### Instructor

- Instructor dashboard.
- View assigned courses.
- View students enrolled in assigned courses.
- View course enrollment information.
- Mark and manage student attendance.
- Manage instructor profile information.

### Student

- Student dashboard.
- Browse available training courses.
- View course details.
- Apply for course enrollment.
- View enrollment status and course progress.
- View attendance records.
- View payment history.
- Make payments through supported payment workflows.
- Update profile information and profile photo.

### General

- JWT-based authentication.
- Role-based access control.
- Password hashing.
- Form validation.
- Image uploads using Cloudinary.
- Email functionality using Nodemailer.
- Responsive frontend interface.
- Centralized API services and error handling.

## Technology Stack

### Frontend

- React 19
- Vite
- JavaScript (ES Modules)
- React Router DOM
- Redux Toolkit
- React Redux
- Axios
- Bootstrap and existing custom styling
- Tailwind CSS
- Lucide React
- React Icons
- React Hot Toast

### Backend

- Node.js
- Express.js 5
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- Express Validator
- Multer
- Cloudinary
- Nodemailer
- Helmet
- CORS
- Cookie Parser
- Morgan

### Development Tools

- Visual Studio Code
- Git and GitHub
- Postman
- MongoDB
- npm

## User Roles

The application supports three user roles:

| Role | Description |
|---|---|
| Admin | Manages the overall training system. |
| Instructor | Manages assigned courses and attendance. |
| Student | Browses courses and manages personal training activities. |

Access to protected resources is controlled through authentication and role-based authorization.

## Project Structure

```text
IT-Training-System/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db/
│   │   ├── constants/
│   │   ├── middleware/
│   │   ├── modules/
│   │   │   ├── attendance/
│   │   │   ├── auth/
│   │   │   ├── contact/
│   │   │   ├── courses/
│   │   │   ├── dashboard/
│   │   │   ├── enrollment/
│   │   │   ├── instructor/
│   │   │   ├── payments/
│   │   │   ├── student/
│   │   │   └── users/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   ├── common/
│   │   │   └── home/
│   │   ├── config/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── auth/
│   │   │   ├── instructor/
│   │   │   ├── public/
│   │   │   └── student/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── store/
│   │   │   └── slices/
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

The structure shows the main application directories. Individual files may change as development continues.
The structure above shows the main application modules and directories. Individual files may change as development continues.

## Installation and Setup

### Prerequisites

Install the following before running the application:

- Node.js (compatible with the installed project dependencies).
- npm.
- MongoDB (local installation or MongoDB Atlas account).
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/AnjaliChaudhary905/IT_Training_System.git
```

Navigate into the project:

```bash
cd IT_Training_System
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Configure Backend Environment Variables

Create a `.env` file inside the `backend` directory.

Add the required configuration values:

```env
PORT=5000
NODE_ENV=development

API_BASE_URL=http://localhost:5000
CLIENT_URL=http://localhost:5173

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=your_jwt_expiration

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

EMAIL_SERVICE=your_email_service
EMAIL_USERNAME=your_email_username
EMAIL_PASSWORD=your_email_password
EMAIL_FROM=your_sender_email
```

Replace the example values with your own configuration.

**Important:** Never commit the actual `.env` file or expose database credentials, JWT secrets, email passwords, or Cloudinary credentials.

### 4. Install Frontend Dependencies

Open another terminal at the project root:

```bash
cd frontend
npm install
```

## Running the Application

Run the backend and frontend in separate terminals.

### Start the Backend

From the `backend` directory:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

To start without Nodemon:

```bash
npm start
```

### Start the Frontend

From the `frontend` directory:

```bash
npm run dev
```

Vite normally serves the frontend at:

```text
http://localhost:5173
```

Open the frontend URL in your browser.

### Build the Frontend

From the `frontend` directory:

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

## API Modules

The backend exposes REST API modules under the `/api` prefix.

| Module | Base Endpoint | Purpose |
|---|---|---|
| Authentication | `/api/auth` | Login, logout, current user, password recovery |
| Users | `/api/users` | User management |
| Courses | `/api/courses` | Course management and course listing |
| Instructors | `/api/instructor` | Instructor profile and instructor operations |
| Students | `/api/students` | Student profile and student operations |
| Enrollments | `/api/enrollments` | Enrollment management |
| Payments | `/api/payments` | Payment creation and payment management |
| Attendance | `/api/attendance` | Attendance management |
| Dashboard | `/api/dashboard` | Role-based dashboard statistics |
| Contact | `/api/contact` | Contact form and message management |

### Authentication

Protected endpoints require valid authentication credentials.

The application uses JWT authentication and role-based authorization to restrict access to protected resources.

### API Testing

Use Postman to test backend endpoints.

Recommended testing sequence:

1. Authenticate using the login endpoint.
2. Obtain a valid JWT token.
3. Include the token when accessing protected endpoints.
4. Test endpoints according to the user's role.
5. Verify responses and database updates.

## Payment Integration

The payment module supports payment records and payment methods including:

- Cash
- eSewa
- Khalti
- Bank transfer
- Development-only mock payment workflow

The eSewa sandbox payment flow has been implemented. However, external sandbox connectivity and merchant-side verification still require confirmation before production use.

Khalti is listed as a supported payment method in the payment data model, but a completed and verified Khalti gateway integration should not be assumed.

The mock payment workflow is intended for development and testing only. It must not be used as a real payment gateway in production.

## Security

The application includes several security mechanisms:

- Password hashing using bcryptjs.
- JWT-based authentication.
- Role-based authorization.
- Request validation using Express Validator.
- Security headers using Helmet.
- CORS configuration.
- Protected API routes.
- Environment-based configuration.
- Restricted access to development-only payment simulation features.

Production deployments should use HTTPS, secure secrets, properly configured CORS, and verified payment gateway callbacks.

## Future Improvements

Potential improvements include:

- Complete and verify Khalti gateway integration.
- Confirm eSewa merchant production integration.
- Add automated backend and frontend tests.
- Improve reporting and analytics.
- Add notification functionality.
- Optimize frontend route loading and bundle size.
- Deploy the application to production hosting.

## Author

**Sipalaya IT Training Management System**

Developed as an IT training management project using the MERN stack.

---

**Note:** This README describes the main application architecture and modules. Refer to the individual backend route, controller, service, and model files for detailed implementation information.