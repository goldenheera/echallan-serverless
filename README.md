# E-Challan – Smart Traffic Fine Management System

A full-stack government-style e-governance portal for digital traffic challan issuance, vehicle violation lookup, simulated fine settlement, digital receipts, analytics, and security audit logging.

Built as a **modular monolith** using React + Vite + Tailwind CSS + Node.js + Express + MongoDB, architected with clean module boundaries for future extraction into **AWS Serverless Microservices**.

> **Disclaimer:** All user accounts, vehicle registration numbers, challans, fine amounts, and payment transactions in this project are **fictional demonstration data**. No real money or official government records are processed.

---

## Key Features

### Public Portal
- Government-style responsive portal with hero overview, quick services, and FAQs.
- Public vehicle registration lookup (`GET /api/challans/vehicle/:vehicleNumber`) displaying sanitized challan summaries without exposing private citizen PII.
- Standardized traffic violation catalog with sample demonstration fine amounts.
- Secure authentication using **HttpOnly cookies** + JWT, `bcryptjs` password hashing, rate limiting, and Helmet security headers.

### Citizen Dashboard (`CITIZEN`)
- Live summary KPIs: Total Challans, Pending Challans, Paid Challans, and Total Fine Amount.
- Linked vehicle overview and automatic challan matching by vehicle registration number.
- Filterable, searchable, sortable Challan table with detail view and dispute submission.
- **Simulated Fine Payment** (UPI, Credit/Debit Card, Net Banking, Gateway) with atomic duplicate-payment prevention and printable/downloadable receipts.
- Profile management with ability to add or remove linked vehicles.

### Traffic Police Dashboard (`TRAFFIC_POLICE`)
- Officer enforcement KPIs and recent challan activity.
- Quick vehicle challan lookup and registered citizen search.
- Create Challan form with 8 predefined violation types, automatic unique Challan ID generation (`CHLN-YYYY-XXXXXX`), and citizen auto-linking.
- Manage and update eligible (`PENDING` / `DISPUTED`) challans (`PAID` challans are locked).

### Admin Dashboard (`ADMIN`)
- System-wide KPIs: Citizens, Police Officers, Total/Pending/Paid Challans, and Total Simulated Revenue.
- Interactive Recharts analytics: Monthly Challans, Monthly Simulated Revenue, Violation Category Distribution, and Pending vs. Paid ratio.
- User directory with role filtering, account activation/deactivation, and privileged account provisioning (`TRAFFIC_POLICE` / `ADMIN`).
- Full challan & payment oversight plus dispute resolution.
- Independent **Audit Log** viewer filterable by user, action, resource, and date range.

---

## Technology Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router DOM, Axios, Recharts, Lucide React, React Hot Toast
- **Backend:** Node.js, Express.js, Mongoose ODM, MongoDB, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `helmet`, `cors`, `morgan`, `cookie-parser`, `express-rate-limit`

---

## Local Setup Instructions

### 1. Prerequisites
- **Node.js** v18+ (tested with v22.17.0)
- **npm** v9+
- **MongoDB Community Server** running locally on `mongodb://127.0.0.1:27017` (or MongoDB Atlas URI)

### 2. Start MongoDB Locally (macOS / Linux)
If MongoDB is not already running:
```bash
# macOS (Homebrew)
brew services start mongodb-community
# OR run directly with a local data folder:
mongod --dbpath /tmp/echallan-mongo-db --port 27017
```

### 3. Configure Environment Variables
Copy the example environment files if `.env` does not exist yet:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```
Default local values in `backend/.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/echallan_db
JWT_SECRET=echallan_local_dev_jwt_secret_change_in_production_2026
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
COOKIE_SECURE=false
AUTH_RATE_LIMIT_MAX=100
```

### 4. Install Dependencies
From the project root:
```bash
npm run install:all
```

### 5. Seed the Database (Sample Fictional Data)
Inserts 1 Admin, 2 Traffic Police officers, 5 Citizens, 18 Challans across 6 months, 9 Simulated Payments, and sample Audit Logs:
```bash
npm run seed
```

### 6. Start Frontend & Backend Together
```bash
npm run dev
```
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000/api
- **Health Check:** http://localhost:5000/api/health

---

## Fictional Demo Login Credentials

All credentials below are **fictional demonstration accounts** created by `npm run seed`:

| Role | Email | Password | Sample Vehicles |
| :--- | :--- | :--- | :--- |
| **ADMIN** | `admin@echallan.gov.demo` | `Admin@123` | — |
| **TRAFFIC_POLICE** | `officer.sharma@echallan.gov.demo` | `Police@123` | — |
| **TRAFFIC_POLICE** | `officer.patel@echallan.gov.demo` | `Police@123` | — |
| **CITIZEN** | `rahul.verma@citizen.demo` | `Citizen@123` | `DL01AB1234`, `DL03XY7788` |
| **CITIZEN** | `priya.nair@citizen.demo` | `Citizen@123` | `MH12CD5678` |
| **CITIZEN** | `amit.singh@citizen.demo` | `Citizen@123` | `KA05EF9012` |
| **CITIZEN** | `sneha.kapoor@citizen.demo` | `Citizen@123` | `UP16GH3456` |
| **CITIZEN** | `vikram.rao@citizen.demo` | `Citizen@123` | `TN09JK4321` |

---

## API Endpoints Overview

- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PUT /api/auth/profile`
- **Challans:** `GET /api/challans/catalog`, `GET /api/challans/vehicle/:vehicleNumber`, `POST /api/challans`, `GET /api/challans`, `GET /api/challans/:id`, `PUT /api/challans/:id`, `PATCH /api/challans/:id/status`
- **Payments:** `POST /api/payments/simulate`, `GET /api/payments`, `GET /api/payments/:id`, `GET /api/payments/receipt/:id`
- **Users (Admin / Police):** `GET /api/users/search/citizens`, `GET /api/users`, `POST /api/users`, `PATCH /api/users/:id/status`
- **Audit Logs (Admin):** `GET /api/audit-logs`
- **Dashboards:** `GET /api/dashboard/citizen`, `GET /api/dashboard/police`, `GET /api/dashboard/admin`

A complete Postman v2.1 collection is available at [docs/POSTMAN_COLLECTION.json](docs/POSTMAN_COLLECTION.json).

---

## Future AWS Serverless Migration

See [docs/AWS_SERVERLESS_MIGRATION.md](docs/AWS_SERVERLESS_MIGRATION.md) for the architectural blueprint explaining how each backend service module maps cleanly to AWS Lambda, API Gateway, Cognito, EventBridge, and DynamoDB.
