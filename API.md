# API Documentation

Base URL: `http://localhost:5000/api`

All responses are JSON. Protected routes require a `Bearer` token in the `Authorization` header.

---

## Authentication

### POST /api/auth/register
Register a new user.

**Body:**
```json
{
  "full_name": "John Doe",
  "username": "johndoe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "password": "secret123",
  "confirm_password": "secret123"
}
```

**Response (201):**
```json
{
  "message": "Registration successful",
  "token": "jwt_token_here",
  "user": { "id": 1, "full_name": "...", "username": "...", "email": "...", "phone": "...", "status": "pending" }
}
```

### POST /api/auth/login
Login as a user.

**Body:** `{ "email": "john@example.com", "password": "secret123" }`

**Response (200):** `{ "message": "Login successful", "token": "...", "user": { ... } }`

### POST /api/auth/admin/login
Login as admin.

**Body:** `{ "username": "admin", "password": "Admin@123" }`

**Response (200):** `{ "message": "Admin login successful", "token": "...", "admin": { "id": 1, "username": "admin" } }`

### POST /api/auth/forgot-password
Request password reset.

**Body:** `{ "email": "john@example.com" }`

**Response (200):** `{ "message": "If the email exists, a password reset link has been sent.", "resetToken": "..." }`

### POST /api/auth/reset-password
Reset password with token.

**Body:** `{ "token": "...", "password": "newpass", "confirm_password": "newpass" }`

### GET /api/auth/me
Get current user profile. (Protected - User)

---

## User Routes

All protected with user JWT.

### PUT /api/user/profile
Update profile.

**Body:** `{ "full_name": "John Updated", "email": "john@example.com", "phone": "+12345", "username": "johndoe" }`

### PUT /api/user/change-password
Change password.

**Body:** `{ "current_password": "oldpass", "new_password": "newpass", "confirm_password": "newpass" }`

### POST /api/user/upload-photo
Upload profile picture. (multipart/form-data)

**Field:** `profile_photo` (image file, max 5MB)

### DELETE /api/user/photo
Remove profile picture.

---

## Admin Routes

All protected with admin JWT.

### GET /api/admin/dashboard
Get dashboard statistics.

### GET /api/admin/users
List users with pagination, search, and filtering.

**Query params:** `page`, `limit`, `search`, `status`

### GET /api/admin/users/:id
Get user details with activity logs.

### PUT /api/admin/users/:id
Update user info.

**Body:** `{ "full_name": "...", "email": "...", "phone": "...", "status": "active" }`

### PUT /api/admin/users/:id/status
Change user status.

**Body:** `{ "status": "active|inactive|pending" }`

### DELETE /api/admin/users/:id
Delete user.

### GET /api/admin/approvals
Get pending users.

### PUT /api/admin/approve/:id
Approve user registration.

### PUT /api/admin/reject/:id
Reject user registration.

### GET /api/admin/logs
Get activity logs. (paginated)

**Query params:** `page`, `limit`

---

## HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request / Validation Error |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict (duplicate email/username) |
| 429 | Rate Limited |
| 500 | Server Error |
