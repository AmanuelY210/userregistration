# Installation Guide

## Prerequisites
- **Node.js** v16 or higher
- **MySQL** 5.7 or higher (or MariaDB)
- **npm** (comes with Node.js)
- A code editor (VS Code recommended)

---

## Step 1: Database Setup

```bash
# Open terminal in the project root
cd registration

# Import the database schema
mysql -u root -p < database/schema.sql
```

This creates the `registration_system` database with all tables and the default admin account.

**Default admin credentials:**
- Username: `admin`
- Password: `Admin@123`

---

## Step 2: Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment
# Edit .env file with your settings:
#   DB_HOST=localhost
#   DB_USER=root
#   DB_PASSWORD=your_mysql_password
#   DB_NAME=registration_system
#   JWT_SECRET=change_this_to_random_string
```

### Run Backend
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The backend runs on **http://localhost:5000**

---

## Step 3: Frontend Setup

Open a new terminal:

```bash
cd frontend

# Install dependencies
npm install
```

### Run Frontend
```bash
npm run dev
```

The frontend runs on **http://localhost:3000**

The Vite dev server proxies `/api` and `/uploads` requests to the backend automatically.

---

## Step 4: Access the Application

| Page | URL |
|------|-----|
| User Login | http://localhost:3000/login |
| User Registration | http://localhost:3000/register |
| Admin Login | http://localhost:3000/admin/login |
| Admin Dashboard | http://localhost:3000/admin/dashboard |

---

## Production Build

### Frontend
```bash
cd frontend
npm run build
# Output in frontend/dist/
```

### Backend
```bash
cd backend
NODE_ENV=production npm start
```

For production, serve the frontend build from the backend or use a web server (Nginx/Apache).

---

## cPanel Deployment Guide

### Backend (Node.js)

1. In cPanel, go to **Setup Node.js App**
2. Create a new application:
   - **Node.js version:** >= 16
   - **Application root:** `backend`
   - **Application URL:** your-domain.com/api
   - **Application startup file:** `server.js`
   - **Passenger log file:** `backend/logs`
3. Set environment variables in cPanel for the Node.js app
4. Run `npm install` via cPanel terminal or SSH
5. Start the application

### Frontend (Static)

1. Build frontend: `cd frontend && npm run build`
2. Upload `frontend/dist/` contents to `public_html/` (or a subdirectory)
3. Create/update `.htaccess` in `public_html/`:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

4. Update the API base URL in the frontend build to point to your backend domain

### Database

1. Create a MySQL database in cPanel
2. Import `database/schema.sql` via phpMyAdmin
3. Update the `.env` or environment variables with the new database credentials

---

## Troubleshooting

**Backend can't connect to MySQL:**
- Verify MySQL is running
- Check credentials in `.env`
- Ensure the database `registration_system` exists

**Frontend can't reach backend (CORS):**
- The dev server proxy in `vite.config.js` handles this
- For production, ensure CORS is configured or use the same domain

**File uploads fail:**
- Check the `backend/uploads/` directory exists and is writable
- Max file size is 5MB
