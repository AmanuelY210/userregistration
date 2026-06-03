# User Registration System with Admin Panel

A simple and modern User Registration System built with **React (Frontend)**, **Node.js/Express (Backend)**, and **MySQL**.

## Features

### User Features
- Registration (Full Name, Username, Email, Phone, Password)
- Login with JWT authentication
- Forgot/Reset Password
- Profile page with avatar support
- Edit profile information
- Change password
- Upload profile picture

### Admin Panel Features
- Secure admin login
- Dashboard with statistics (total users, active, pending, inactive, new registrations)
- User management (view, search, filter, edit, activate/deactivate, delete)
- User registration approval workflow
- Activity logs (registration, login, profile updates)

### Security
- Password hashing with bcrypt
- JWT token authentication
- Protected routes (user + admin)
- Input validation and sanitization (XSS protection)
- Rate limiting on login endpoints
- SQL injection protection via parameterized queries
- Helmet.js security headers

---

## Quick Start

### Prerequisites
- Node.js >= 16
- MySQL >= 5.7
- npm

### Installation

```bash
# 1. Import database
mysql -u root -p < database/schema.sql

# 2. Setup backend
cd backend
npm install
# Edit .env with your database credentials
npm start

# 3. Setup frontend (new terminal)
cd frontend
npm install
npm run dev
```

### Default Admin Account
- **Username:** admin
- **Password:** Admin@123

Open http://localhost:3000

---

## Tech Stack
- **Frontend:** React 18, React Router, Bootstrap 5, Axios, Vite
- **Backend:** Node.js, Express, MySQL2, JWT, bcrypt, Helmet, Multer
- **Database:** MySQL

## Project Structure
```
registration/
├── backend/        Node.js + Express API
├── frontend/       React + Vite SPA
├── database/       SQL schema
├── API.md          API documentation
└── INSTALLATION.md Detailed installation guide
```
