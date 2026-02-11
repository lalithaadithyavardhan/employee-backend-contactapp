# Employee Directory API

> **Node.js · Express · MongoDB** — Deployment-ready REST backend with split Auth / Profile architecture.

---

## 🏗️ Data Architecture

Two collections linked by the shared `employeeId` key:

```
┌─────────────────────────────┐       ┌────────────────────────────────────────┐
│      employee_auth          │       │          employee_profiles             │
│─────────────────────────────│       │────────────────────────────────────────│
│  _id (ObjectId)             │       │  _id (ObjectId)                        │
│  employeeId  ◄──────────────┼───────►  employeeId                           │
│  employeeEmail              │       │  employeeCode                          │
│  password (hashed, hidden)  │       │  name, category, department            │
│  isActive                   │       │  role, designation, office             │
│  createdAt, updatedAt       │       │  phone, email                          │
└─────────────────────────────┘       │  isFavorite, isActive                  │
                                      │  createdAt, updatedAt                  │
                                      └────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
employee-backend/
├── scripts/
│   └── seed.js
├── src/
│   ├── config/database.js
│   ├── controllers/
│   │   ├── authController.js        ← EmployeeAuth CRUD
│   │   └── profileController.js     ← EmployeeProfile CRUD + register
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   └── validation.js
│   ├── models/
│   │   ├── EmployeeAuth.js          ← credentials model
│   │   └── EmployeeProfile.js       ← directory profile model
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── employeeRoutes.js
│   ├── utils/
│   │   ├── apiResponse.js
│   │   └── logger.js
│   ├── app.js
│   └── server.js
└── tests/employee.test.js
```

---

## ⚡ Quick Start

```bash
npm install
cp .env.example .env       # set MONGO_URI
node scripts/seed.js       # optional: seed sample data
npm run dev                # development
npm start                  # production
```

---

## 🌐 API Reference

### Base URL: `http://localhost:5000/api/v1`

---

### 🔐 Auth Routes — `/api/v1/auth`

| Method   | Endpoint                         | Description                        |
|----------|----------------------------------|------------------------------------|
| `GET`    | `/auth`                          | List all auth records              |
| `POST`   | `/auth`                          | Create standalone auth record      |
| `GET`    | `/auth/:id`                      | Get by MongoDB `_id`               |
| `GET`    | `/auth/employee/:employeeId`     | Get by shared `employeeId`         |
| `PATCH`  | `/auth/:id`                      | Update email / password / isActive |
| `DELETE` | `/auth/:id`                      | Hard delete                        |
| `PATCH`  | `/auth/:id/deactivate`           | Soft delete                        |

**POST /auth body:**
```json
{
  "employeeId": "1420",
  "employeeEmail": "venkataramana.g@adityauniversity.in",
  "password": "Pass@1234"
}
```

---

### 👤 Employee Profile Routes — `/api/v1/employees`

| Method   | Endpoint                         | Description                              |
|----------|----------------------------------|------------------------------------------|
| `POST`   | `/employees/register`            | ✅ **Create Auth + Profile atomically**  |
| `GET`    | `/employees`                     | List / search profiles (paginated)       |
| `POST`   | `/employees`                     | Create standalone profile                |
| `GET`    | `/employees/meta/enums`          | Get allowed enum values                  |
| `GET`    | `/employees/:id`                 | Get profile by MongoDB `_id`             |
| `GET`    | `/employees/:id/full`            | Get profile **+ linked auth record**     |
| `GET`    | `/employees/eid/:employeeId`     | Get profile by shared `employeeId`       |
| `PUT`    | `/employees/:id`                 | Full replace                             |
| `PATCH`  | `/employees/:id`                 | Partial update                           |
| `DELETE` | `/employees/:id`                 | Hard delete profile only                 |
| `DELETE` | `/employees/:id/full`            | Hard delete profile **+ auth**           |
| `PATCH`  | `/employees/:id/favorite`        | Toggle `isFavorite`                      |
| `PATCH`  | `/employees/:id/deactivate`      | Soft delete both models                  |

---

### ✅ Recommended: Use `/register` to create an employee

```json
POST /api/v1/employees/register
{
  "employeeId"   : "1420",
  "employeeEmail": "venkataramana.g@adityauniversity.in",
  "password"     : "Pass@1234",
  "employeeCode" : "11FreshmanEngineering",
  "name"         : "GUNDUBILLI VENKATA RAMANA",
  "category"     : "technical",
  "department"   : "Freshman Engineering",
  "role"         : "Lab Technician",
  "designation"  : "Lab Technician",
  "office"       : "Aditya University",
  "phone"        : "7382752539",
  "email"        : "venkataramana.g@adityauniversity.in",
  "isFavorite"   : false
}
```

Response:
```json
{
  "success": true,
  "message": "Employee registered successfully",
  "data": {
    "auth":    { "employeeId": "1420", "employeeEmail": "...", "isActive": true },
    "profile": { "employeeId": "1420", "name": "...", ... }
  }
}
```

---

### GET /employees — Query Parameters

| Param        | Type    | Description                              |
|--------------|---------|------------------------------------------|
| `page`       | number  | Page number (default: 1)                 |
| `limit`      | number  | Per-page (default: 20, max: 100)         |
| `search`     | string  | Full-text on name / email / department   |
| `category`   | string  | Filter by category                       |
| `department` | string  | Filter by department                     |
| `isActive`   | boolean | Filter active / inactive                 |
| `isFavorite` | boolean | Filter favorites                         |
| `sort`       | string  | Sort field e.g. `name` or `-createdAt`   |

---

## 🔒 Security

- Passwords hashed with **bcrypt** and `select: false` — never in responses
- **Helmet** secure headers
- **CORS** configurable whitelist
- **Rate limiting** (100 req / 15 min)
- **Mongo sanitize** — blocks NoSQL injection
- **express-validator** — all inputs validated
- MongoDB **transactions** on register / deactivate / full-delete

---

## 🧪 Tests

```bash
npm test
```

---

## 🚀 Deployment

Set these env vars on your platform (Render / Railway / Fly.io / Docker):

| Variable               | Value                                  |
|------------------------|----------------------------------------|
| `NODE_ENV`             | `production`                           |
| `MONGO_URI`            | MongoDB Atlas connection string        |
| `BCRYPT_SALT_ROUNDS`   | `12`                                   |
| `CORS_ORIGINS`         | Your frontend URL(s)                   |
| `PORT`                 | `5000` (or platform-assigned)          |
