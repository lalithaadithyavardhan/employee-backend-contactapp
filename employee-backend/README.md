# Employee Directory API

> **Node.js · Express · MongoDB** — Deployment-ready REST backend for Aditya University employee directory.

---

## 📁 Project Structure

```
employee-backend/
├── scripts/
│   └── seed.js                  # Database seeder
├── src/
│   ├── config/
│   │   └── database.js          # Mongoose connection
│   ├── controllers/
│   │   └── employeeController.js
│   ├── middleware/
│   │   ├── errorHandler.js      # 404 + global error handler
│   │   └── validation.js        # express-validator rules
│   ├── models/
│   │   └── Employee.js          # Mongoose schema & model
│   ├── routes/
│   │   └── employeeRoutes.js
│   ├── utils/
│   │   ├── apiResponse.js       # Standardised response helpers
│   │   └── logger.js            # Winston logger
│   ├── app.js                   # Express app factory
│   └── server.js                # Entry point
├── tests/
│   └── employee.test.js         # Jest + Supertest integration tests
├── .env.example
├── .gitignore
└── package.json
```

---

## ⚡ Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env with your MongoDB URI

# 3. (Optional) Seed the database
node scripts/seed.js

# 4. Start development server
npm run dev

# 5. Start production server
npm start
```

---

## 🌐 API Reference

### Base URL
```
http://localhost:5000/api/v1
```

### Health Check
| Method | Endpoint   | Description     |
|--------|------------|-----------------|
| GET    | `/health`  | Server health   |

### Employees

| Method | Endpoint                        | Description                     |
|--------|---------------------------------|---------------------------------|
| GET    | `/employees`                    | List / search employees         |
| POST   | `/employees`                    | Create a new employee           |
| GET    | `/employees/:id`                | Get employee by MongoDB ID      |
| GET    | `/employees/code/:employeeCode` | Get employee by code string     |
| PUT    | `/employees/:id`                | Full replace                    |
| PATCH  | `/employees/:id`                | Partial update                  |
| DELETE | `/employees/:id`                | Hard delete                     |
| PATCH  | `/employees/:id/favorite`       | Toggle `isFavorite` flag        |
| PATCH  | `/employees/:id/deactivate`     | Soft delete (`isActive = false`)|
| GET    | `/employees/meta/enums`         | Get allowed enum values         |

### Query Parameters (GET /employees)

| Param        | Type    | Description                              |
|--------------|---------|------------------------------------------|
| `page`       | number  | Page number (default: 1)                 |
| `limit`      | number  | Results per page (default: 20, max: 100) |
| `search`     | string  | Full-text search on name/email/dept      |
| `category`   | string  | Filter by category                       |
| `department` | string  | Filter by department                     |
| `isActive`   | boolean | Filter active/inactive                   |
| `isFavorite` | boolean | Filter favorites                         |
| `sort`       | string  | Sort field (e.g. `name`, `-createdAt`)   |

---

## 📦 Request Body (POST / PUT / PATCH)

```json
{
  "employeeCode": "11FreshmanEngineering",
  "name": "GUNDUBILLI VENKATA RAMANA",
  "category": "technical",
  "department": "Freshman Engineering",
  "role": "Lab Technician",
  "designation": "Lab Technician",
  "office": "Aditya University",
  "phone": "7382752539",
  "email": "venkataramana.g@adityauniversity.in",
  "isFavorite": false,
  "employeeId": "1420",
  "password": "Pass@1234"
}
```

---

## 📤 Standard Response Shape

**Success:**
```json
{
  "success": true,
  "message": "Employee created successfully",
  "data": { ... },
  "meta": { "total": 50, "page": 1, "limit": 20, "totalPages": 3 }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [{ "field": "phone", "message": "Phone must be a 10-digit number" }]
}
```

---

## 🧪 Running Tests

```bash
npm test
```

---

## 🚀 Deployment

### Docker (Recommended)

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
EXPOSE 5000
CMD ["node", "src/server.js"]
```

### Environment Variables for Production

| Variable                | Description                        |
|-------------------------|------------------------------------|
| `NODE_ENV`              | Set to `production`                |
| `PORT`                  | Server port (default: 5000)        |
| `MONGO_URI`             | MongoDB Atlas connection string    |
| `BCRYPT_SALT_ROUNDS`    | Password hashing rounds (min: 12)  |
| `RATE_LIMIT_WINDOW_MS`  | Rate limit window in ms            |
| `RATE_LIMIT_MAX`        | Max requests per window            |
| `CORS_ORIGINS`          | Comma-separated allowed origins    |

### Render / Railway / Fly.io
1. Push repo to GitHub
2. Connect to your platform
3. Set environment variables
4. Deploy — the platform runs `npm start`

---

## 🔒 Security Features

- **Helmet** — secure HTTP headers
- **CORS** — configurable origin whitelist
- **Rate limiting** — prevents brute-force/DDoS
- **Mongo sanitize** — blocks NoSQL injection
- **Bcrypt** — passwords are hashed, never stored in plain text
- **Password excluded** — password field uses `select: false`
- **Input validation** — all inputs validated via `express-validator`

---

## 📝 License
MIT
