# 🎓 Academic Request Management System

A full-stack **University & Academic Request Management System** built with **React**, **Node.js/Express**, and **MySQL**. It streamlines the process of students submitting formal requests to university professors across departments and enables managers/administrators to review, approve, or reject requests in real time.

---

## ✨ Key Features

- **Student Authentication**: Secure user registration and login backed by `bcryptjs` password hashing and MySQL.
- **Department & Professor Directory**: Filter professors dynamically by academic department (e.g., Computer Science, Electrical Engineering, Mechanical Engineering, Civil Engineering, Business Administration).
- **Request Submission & Tracking**:
  - Submit requests with a reason and student registration number.
  - Track live request status (`pending`, `approved`, `rejected`) and view approved professor contact details.
  - View complete personal request history (`/api/requests/history/:userId`).
- **Manager Dashboard**: Dedicated `ManagerDashboard` interface for administrators to review incoming student requests and update their approval status.

---

## 🏗️ Project Structure

```text
Academic-Request-Management-System/
├── public/                  # Static assets
├── server/
│   └── server.js            # Express REST API & MySQL database connection
├── src/
│   ├── App.js               # Main student portal (Auth, Request Form, Status & History)
│   ├── Auth.js              # Authentication components
│   ├── MainApp.js           # Application routing wrapper
│   ├── ManagerDashboard.js  # Admin/Manager request approval dashboard
│   └── *.css                # Component stylesheets
└── package.json             # Project dependencies & scripts
```

---

## 🛠️ Tech Stack

- **Frontend**: React 19, React Router DOM v7, Axios, Create React App
- **Backend**: Node.js, Express 5, CORS, Bcryptjs
- **Database**: MySQL (`mysql2`)

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18+ recommended) & **npm**
- **MySQL Server** running locally

### 1. Database Setup

Create a MySQL database (e.g., `my_database`) with `users`, `professors`, and `requests` tables, and configure your connection credentials in `server/server.js`.

### 2. Install Dependencies

```bash
npm install
```

### 3. Run the Backend Server

```bash
node server/server.js
```

The Express API will start on `http://localhost:3001`.

### 4. Run the Frontend App

```bash
npm start
```

The React application will open at `http://localhost:3000`.
