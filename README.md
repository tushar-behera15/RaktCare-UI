# 🩸 Rakt Care — Blood Management System

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-5-black?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Status](https://img.shields.io/badge/Status-Active_Development-orange)

## Overview

**Rakt Care** is a full-stack blood management platform designed to connect blood donors, hospitals, and recipients across India. It simplifies blood donation, inventory management, emergency blood requests, and coordination between healthcare institutions.

The platform provides role-specific dashboards, public blood availability search, donation appointment management, and donor matching through a component-driven frontend and a RESTful backend.

## Key Features

### 🔐 Authentication & Security

- Donor and hospital registration with email OTP verification.
- JWT-based authentication using HTTP-only cookies.
- Role-based access control and Zod request validation.
- User action audit logging support.

### 🏥 Hospital Dashboard

- Manage blood inventory, blood components, and stock batches.
- Manage donation appointments and their status.
- Maintain patient records and match potential donors.
- Manage blood requests and donation confirmations.
- Hospital profile management and operational overview.

### ❤️ Donor Portal

- Create and manage donor profiles and medical information.
- Browse blood requests and book donation appointments through the available APIs.
- Track donation eligibility and availability.
- Donor consent and medical screening status support.

### 🌐 Public Portal

- Search blood availability by blood group.
- Browse emergency blood requests.
- Explore hospital information.
- Access informational and contact pages.

### 🚧 Extended Modules

Backend models and supporting functionality have been introduced for:

- Inter-hospital blood transfers and offers.
- Blood donation camps and registrations.
- Donation campaigns and donor invitations.
- Hospital notifications and email services.
- Donation screening, testing, and stock approval.

Full end-to-end availability of these extended workflows is not yet verified.

## Technology Stack

| Layer               | Technologies                                     |
| ------------------- | ------------------------------------------------ |
| Frontend            | Next.js 16, React 19, TypeScript                 |
| UI & Styling        | Tailwind CSS v4, shadcn/ui, Lucide, Tabler Icons |
| Animations & Charts | Framer Motion, Recharts                          |
| Forms & Validation  | React Hook Form, Zod                             |
| Backend             | Node.js, Express.js 5, TypeScript                |
| Database            | MongoDB, Mongoose                                |
| Authentication      | JWT, bcryptjs, HTTP-only cookies                 |
| Email               | Nodemailer, Gmail SMTP                           |
| API Communication   | Fetch API, Axios                                 |

## System Architecture

```mermaid
flowchart TD
    A[Donors / Hospitals / Public Users] --> B[Next.js Frontend]
    B -->|REST API / Cookies| C[Express Backend]
    C --> D[Authentication and Validation]
    D --> E[Controllers and Services]
    E --> F[(MongoDB)]
    E --> G[Email Service]
```

Rakt Care follows a decoupled client-server architecture with reusable UI components, modular controllers, middleware, validation schemas, and Mongoose models.

## Project Structure

```text
raktCare-UI/
└── src/
    ├── app/          # Public pages, authentication and dashboards
    ├── components/   # Reusable UI, forms, tables and animations
    ├── features/     # Feature-specific components
    ├── hooks/        # Custom React hooks
    ├── lib/          # API client, utilities and validators
    ├── providers/    # Authentication context
    └── types/        # TypeScript types

raktcare-server/
└── src/
    ├── controllers/  # Business logic
    ├── models/       # Mongoose schemas and database connection
    ├── routes/       # REST API routes
    ├── middlewares/  # Authentication and request validation
    ├── validators/   # Zod schemas
    ├── services/     # Email and supporting services
    ├── utils/        # Utility functions
    ├── app.ts        # Express application
    └── server.ts     # Server entry point
```

## Getting Started

### Prerequisites

- Node.js compatible with Next.js 16
- npm
- MongoDB instance or MongoDB Atlas account
- Gmail SMTP credentials for email verification
- Both frontend and backend repositories available locally

### 1. Set up the backend

From the backend repository:

```bash
cd raktcare-server
npm install
```

Create a `.env` file in the backend root:

```env
PORT=5000
JWT_SECRET=your_secure_jwt_secret
GOOGLE_USER=your_email@gmail.com
GOOGLE_APP_PASS=your_google_app_password
```

Configure the MongoDB connection in `src/models/db.ts`. The architecture reference reports a hardcoded connection string; move it to an environment variable such as `MONGO_URL` and update the connection code before deployment. Rotate any exposed credentials and never commit secrets.

```bash
npm run dev
```

Backend: http://localhost:5000

### 2. Set up the frontend

In a separate terminal, from the frontend repository:

```bash
cd raktCare-UI
npm install
npm run dev
```

Frontend: http://localhost:3000

The frontend currently uses `http://localhost:5000` for API communication. Using `NEXT_PUBLIC_API_URL` for configurable API URLs is a recommended improvement that requires updating the API client and hardcoded calls.

## API Overview

| Route prefix     | Responsibility                                          |
| ---------------- | ------------------------------------------------------- |
| `/auth`          | Registration, OTP verification, login and sessions      |
| `/donor`         | Donor profiles and appointments                         |
| `/hospital`      | Hospital profiles, inventory, patients and appointments |
| `/blood-request` | Blood request management                                |

## Available Scripts

| Command         | Description                |
| --------------- | -------------------------- |
| `npm run dev`   | Start development server   |
| `npm run build` | Create production build    |
| `npm run start` | Run production application |
| `npm run lint`  | Run frontend lint checks   |

## Development Status & Roadmap

Rakt Care is currently an active MVP.

- [x] Authentication and email OTP verification
- [x] Public blood availability and request pages
- [x] Hospital inventory and appointment management
- [x] Patient management and donor matching
- [x] Donor profile and blood request browsing
- [ ] Complete donor dashboard and donation history
- [ ] Complete admin dashboard
- [ ] Verify extended donation and transfer workflows end to end
- [ ] Review endpoint authorization and session security
- [ ] Standardize API configuration and environment variables
- [ ] Add automated testing and production deployment

## Documentation

Refer to [design.md](./design.md) for detailed system architecture, database schemas, API endpoints, coding conventions, and development guidelines.

## Contributing

Contributions and suggestions are welcome. Create a feature branch, follow the existing architecture and validation conventions, and submit a pull request describing your changes.

## Author

**Tushar Behera** — Full-Stack Developer

---

**Rakt Care — Connecting donors, supporting hospitals, and helping save lives.**
