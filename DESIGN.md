# Rakt Care — System Design & Architecture Reference

> **Last Updated:** 2026-12-29
> **Analyzed Commit (`raktCare-UI`):** `0f441b4`
> **Companion Backend Analyzed:** `../raktcare-server`

---

## 1. Project Overview

- **Project Name:** Rakt Care (`rakt-care-ui` / `blood-server`)
- **Purpose:** A blood management platform connecting blood donors, hospitals, and recipients across India for donor registration, blood stock management, donation appointments, and emergency blood requests.
- **Core Functionality:**
  - Multi-role authentication with email OTP verification (`donor`, `hospital`, `admin`, `recipient` enum).
  - Donor profile & health tracking, blood request browsing, and appointment booking.
  - Hospital inventory management (blood stock by blood group), donor appointment approval/completion, and recipient management with donor matching.
  - Public blood availability search (`/find-blood`) and emergency blood request board (`/blood-requests`).
- **Current Development Status:** Active MVP. Core backend APIs and Hospital/Donor/Public modules are largely implemented; Admin dashboard and several Donor dashboard subpages remain placeholder stubs.

---

## 2. Technology Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | Next.js `16.2.10` (App Router), React `19.2.4`, TypeScript `^5` |
| **UI & Styling** | Tailwind CSS `^4`, shadcn/ui (`base-mira`, `@base-ui/react`), Lucide & Tabler Icons, Framer Motion, Recharts, Sonner |
| **Forms & Tables** | `react-hook-form`, `@hookform/resolvers`, `zod` (`3.25.76`), `@tanstack/react-table` |
| **HTTP Client** | Custom `fetch` wrapper (`src/lib/api.ts`) + `axios` (`^1.18.1`) used directly in several pages |
| **Backend** | Node.js, Express `^5.2.1`, TypeScript `^6.0.3` (`tsx` for dev) |
| **Database & ODM** | MongoDB with Mongoose `^9.7.4` |
| **Authentication** | JWT (`jsonwebtoken`) stored in `httpOnly` cookie (`refreshToken`), password & OTP hashing via `bcryptjs` |
| **External Services** | Gmail SMTP via `nodemailer` (`^9.0.3`) for OTP verification emails |
| **Dev & Lint Tools** | ESLint `^9` (`eslint-config-next`), PostCSS (`@tailwindcss/postcss`) |
| **Deployment** | Not implemented (local dev: UI on `:3000`, Server on `:5000`) |

---

## 3. Directory Structure

### Frontend (`raktCare-UI/`)
```text
src/
├── app/
│   ├── layout.tsx, globals.css, page.tsx   # Root layout (ThemeProvider, Toaster) & landing page
│   ├── about/, contact/, find-blood/, blood-requests/, hospitals/  # Public informational & search pages (+ _components/)
│   ├── auth/                               # login/, signup/ (_components/SignUpPage.tsx), verify-otp/
│   └── (dashboards)/
│       ├── admin/dashboard/                # Admin routes (layout, page, hospitals, profile - stubs)
│       ├── donor/
│       │   ├── dashboard/                  # Donor routes (page, appointments, donation-history, profile, requests)
│       │   └── _components/                # Donor sidebar, header, theme-provider, profile cards
│       └── hospital/
│           ├── dashboard/                  # Hospital routes (overview, blood-stock, blood-requests, blood-transfers, donation-requests, donors, appointments/[id], donation-records, camps, patients/[id], reports, notifications, profile, settings)
│           └── _components/                # Appointments, blood-stock, recipient, profile, dashboard-stuffs (grouped sidebar, breadcrumbs, profile menu)
├── components/
│   ├── ui/                                 # shadcn/ui primitives
│   ├── shared/                             # Reusable dashboard primitives (PageHeader, StatCard, StatusBadge, BloodGroupBadge, UrgencyBadge, EmptyState, LoadingSkeleton, ConfirmDialog)
│   ├── animations/                         # Reusable blood-themed SVG/CSS/Motion components (FloatingBloodCells, AnimatedBloodDrop, HeartbeatLine, BloodFlowBackground, AnimatedCounter, BloodAvailabilityIndicator, ScrollReveal, DonationPulseButton)
│   ├── home/                               # Landing page sections (Navbar, Hero, Stats, Features, Faq, Footer, etc.)
│   ├── forms/                              # Reusable form inputs (PasswordInput, DatePickerField, StepIndicator, etc.)
│   └── tables/                             # Generic table components
├── features/auth/signup/                   # DonorSignupForm.tsx, HospitalSignupForm.tsx, constants, types
├── hooks/                                  # use-mobile.ts
├── lib/
│   ├── api.ts                              # fetch wrapper (BASE_URL = http://localhost:5000)
│   ├── utils.ts                            # Tailwind cn() helper
│   ├── helpers/                            # ageCalculator.ts, StatusTransition.ts
│   └── validators/                         # Client-side Zod schemas & types (Appointment, bloodStock, recipient.shema)
├── providers/auth-provider.tsx             # AuthContext + /auth/me session check
└── types/                                  # BloodStock.ts, Donor.ts, Recipient.ts
```

### Backend (`../raktcare-server/`)
```text
src/
├── server.ts                               # Entry point: DNS config, dotenv, DB init, app.listen(PORT)
├── app.ts                                  # Express app: CORS, cookieParser, express.json, morgan, route mounts
├── models/                                 # db.ts + 9 Mongoose models (User, Donor, Hospital, Recipient, BloodStock, Appointment, BloodRequest, Session, Otp)
├── routes/                                 # auth.route.ts, donor.route.ts, hospital.route.ts, bloodRequest.route.ts
├── controllers/                            # 7 controllers (auth, donor, hospital, appointment, bloodStock, recipient, bloodRequest)
├── middlewares/authMiddleware.ts           # validate(ZodObject) & isAuthenticated (JWT cookie verification)
├── validators/                             # 7 Zod validation schemas
├── services/email.ts                       # Nodemailer Gmail transporter & sendEmail()
└── utils/otpGenerate.ts                    # 6-digit OTP generator & HTML template
```

---

## 4. System Architecture

- **Pattern:** Decoupled Client-Server SPA/SSR hybrid (Next.js App Router frontend + Express REST API backend).
- **Application Layers:**
  - **Presentation (`raktCare-UI/src/app`, `components`, `features`):** Client components (`"use client"`) render dashboards, forms, and public views.
  - **Client State & API (`providers/auth-provider.tsx`, `lib/api.ts`, `axios`):** Communicates over HTTP with `credentials: "include"` / `withCredentials: true`.
  - **API Gateway & Validation (`raktcare-server/src/routes`, `middlewares/authMiddleware.ts`):** Express routers apply `validate(schema)` and `isAuthenticated`.
  - **Business Logic (`raktcare-server/src/controllers`, `services`):** Handles domain rules (90-day donation cooldown, stock updates on appointment completion, donor matching).
  - **Persistence (`raktcare-server/src/models`):** Mongoose ODM connected to MongoDB Atlas.
- **Request-Response Lifecycle:**
  1. Client sends JSON request with `refreshToken` cookie.
  2. Express parses JSON/cookies, logs via `morgan("dev")`.
  3. Route-level `isAuthenticated` verifies JWT; `validate(schema)` parses `req.body` via Zod.
  4. Controller queries/mutates MongoDB via Mongoose models and returns `{ success, message, data? }`.

---

## 5. Module Documentation

| Module | Responsibility | Key Files | Key Logic & Dependencies |
| --- | --- | --- | --- |
| **Auth** | Registration, OTP email verification, login, logout, session hydration | `src/app/auth/*`, `src/features/auth/signup/*`, `src/providers/auth-provider.tsx`, `../raktcare-server/src/controllers/authController.ts` | Signup hashes password + sends 6-digit OTP via `email.ts`; `verifyOtp` sets `isVerified: true` & issues 7d JWT cookie; `getMe` returns user + role-specific profile. |
| **Donor** | Donor profile CRUD, medical info, donation eligibility | `src/app/(dashboards)/donor/*`, `../raktcare-server/src/controllers/donorController.ts` | Stores `weight`, `hemoglobin`, `diseases`, `donationCount`, `lastDonationDate`. |
| **Hospital** | Hospital profile CRUD, verification status, operating hours | `src/app/(dashboards)/hospital/_components/profile/*`, `../raktcare-server/src/controllers/hospitalController.ts` | Links `HospitalModel` to `UserModel` via `userId`. |
| **Blood Stock** | Inventory tracking per blood group per hospital | `src/app/(dashboards)/hospital/_components/blood-stock/*`, `../raktcare-server/src/controllers/bloodStockController.ts` | Enforces unique `(hospitalId, bloodGroup)`; auto-calculates `totalUnits = availableUnits + reservedUnits`. |
| **Appointments** | Donor-to-hospital donation scheduling & status lifecycle | `src/app/(dashboards)/hospital/_components/appointments/*`, `../raktcare-server/src/controllers/appointmentController.ts` | Enforces 90-day post-donation cooldown and max 1 pending appointment per donor. Completing an appointment increments `donationCount`, sets `isAvailableForDonation: false`, and upserts `+1` unit in `BloodStockModel`. |
| **Recipients** | Hospital patient management & donor matching | `src/app/(dashboards)/hospital/_components/recipient/*`, `../raktcare-server/src/controllers/recipientController.ts` | `findMatchingDonors` filters `isAvailableForDonation: true`, `weight >= 45`, `hemoglobin >= 10`, `diseases: []`, matching `bloodGroup`. `confirmDonation` marks recipient `completed` and assigns donor. |
| **Blood Requests** | Public/hospital blood request board | `src/app/blood-requests/page.tsx`, `src/app/(dashboards)/donor/dashboard/requests/page.tsx`, `../raktcare-server/src/controllers/bloodRequestController.ts` | Prevents duplicate pending requests for the same `recipientId`; supports filtering by `bloodGroup`, `urgency`, `status`, `hospitalId`, `recipientId`. |

---

## 6. Database Design (`../raktcare-server/src/models/`)

All models use Mongoose with `{ timestamps: true }` (except where noted).

| Model (`Collection`) | Important Fields | Relationships & Constraints |
| --- | --- | --- |
| **UserModel** (`users`) | `fullName`, `email`, `phone`, `password`, `role` (`admin` \| `donor` \| `hospital` \| `recipient`), `bloodGroup`, `gender`, `dateOfBirth`, `address`, `city`, `state`, `pincode`, `profileImage`, `isAvailable`, `isVerified` | `email` (unique, lowercase), `phone` (unique) |
| **DonorModel** (`donors`) | `userId`, `weight`, `hemoglobin`, `diseases` (`string[]`), `isAvailableForDonation`, `consentToInvitations`, `medicalScreeningStatus` (`pending` \| `cleared` \| `deferred`), `lastDonationDate`, `donationCount` (`min: 0`) | `userId` -> `users` (`unique: true`) |
| **HospitalModel** (`hospitals`) | `userId`, `hospitalName`, `registrationNumber`, `licenseNumber`, `address`, `city`, `state`, `pincode`, `emergencyContact`, `openingTime`, `closingTime`, `isVerified` | `userId` -> `users` (`unique`), `registrationNumber` (`unique`), `licenseNumber` (`unique`) |
| **RecipientModel** (`recipients`) | `hospitalId`, `patientName`, `age`, `gender`, `contactNo`, `bloodGroup`, `unitNeeded`, `urgency` (`high` \| `medium` \| `low`), `diseases`, `status` (`pending` \| `completed`), `assignedDonorId` | `hospitalId` -> `hospitals` (required); `assignedDonorId` -> `donors` (nullable) |
| **BloodStockModel** (`bloodstocks`) | `hospitalId`, `bloodGroup`, `component` (`Whole Blood` \| `PRBC` \| `FFP` \| `Platelets` \| `Cryoprecipitate`), `availableUnits` (`min: 0`), `reservedUnits` (`min: 0`), `totalUnits` (`min: 0`), `lastUpdated` | `hospitalId` -> `hospitals`; **Compound unique index:** `{ hospitalId: 1, bloodGroup: 1, component: 1 }` |
| **AppointmentModel** (`appointments`) | `donorId`, `hospitalId`, `appointmentDate`, `status` (`pending` \| `approved` \| `rejected` \| `completed` \| `cancelled`), `screeningPassed`, `testedSafe`, `approvedForStock`, `remarks` | `donorId` -> `donors`; `hospitalId` -> `hospitals` |
| **BloodTransferRequestModel** (`bloodtransferrequests`) | `requestingHospitalId`, `targetHospitalId`, `bloodGroup`, `component`, `unitsRequired`, `unitsFulfilled`, `urgency`, `reason`, `requiredDate`, `status` (`open` \| `partially_fulfilled` \| `fulfilled` \| `cancelled`), `offers` | `requestingHospitalId`, `targetHospitalId` -> `hospitals` |
| **DonationCampaignModel** (`donationcampaigns`) | `hospitalId`, `title`, `bloodGroup`, `targetDonors`, `registeredDonors`, `urgency`, `location`, `scheduleDate`, `status` (`open` \| `closed` \| `completed`) | `hospitalId` -> `hospitals`; `registeredDonors` -> `donors[]` |
| **DonorInvitationModel** (`donorinvitations`) | `hospitalId`, `donorId`, `bloodGroup`, `message`, `preferredDate`, `status` (`pending` \| `accepted` \| `declined` \| `completed`), `appointmentId` | `hospitalId` -> `hospitals`; `donorId` -> `donors`; `appointmentId` -> `appointments` |
| **BloodRequestModel** (`bloodrequests`) | `hospitalId`, `recipientId`, `bloodGroup`, `unitsRequired` (`min: 1`), `urgency` (`low` \| `medium` \| `high` \| `critical`), `status` (`pending` \| `approved` \| `rejected` \| `completed`), `reason`, `requiredDate`, `remarks` | `hospitalId` -> `hospitals`; `recipientId` -> `recipients` |
| **OtpModel** (`otps`) | `email`, `user`, `otpHash` | `user` -> `users` (deleted after `verifyOtp`) |
| **SessionModel** (`sessions`) | `userId`, `refreshTokenHash`, `ip`, `userAgent`, `revoked` | `userId` -> `users` *(Defined in model, currently unused/commented out in `authController.ts`)* |

- **Migration Strategy:** Schema-less MongoDB via Mongoose; no migration scripts exist.

---

## 7. API Documentation (`../raktcare-server/src/routes/`)

Base URL: `http://localhost:5000`

| Method | Endpoint | Purpose | Auth | Handler (`controllers/`) |
| --- | --- | --- | --- | --- |
| `POST` | `/auth/signup` | Register user & send OTP | Public | `authController.signup` |
| `POST` | `/auth/verify-otp` | Verify OTP & set JWT cookie | Public | `authController.verifyOtp` |
| `POST` | `/auth/login` | Authenticate & set JWT cookie | Public | `authController.login` |
| `GET` | `/auth/me` | Get current user + role profile | Cookie (`jwt.decode`) | `authController.getMe` |
| `GET` | `/auth/logout` | Clear `refreshToken` cookie | Public | `authController.logout` |
| `POST` | `/donor/create-profile` | Create donor medical profile | Cookie (`jwt.decode`) | `donorController.createDonorProfile` |
| `PUT` | `/donor/update-profile` | Update user + donor profile | `isAuthenticated` | `donorController.updateDonorProfile` |
| `GET` | `/donor/` | List all donors | Public | `donorController.getAllDonors` |
| `GET` | `/donor/:id` | Get donor by ID | Public | `donorController.getDonorById` |
| `POST` | `/donor/appointment/create` | Book donation appointment | `isAuthenticated` | `appointmentController.createAppointment` |
| `GET` | `/donor/appointments` | Get logged-in donor appointments | `isAuthenticated` | `appointmentController.getMyAppointments` |
| `POST` | `/hospital/create-profile` | Create hospital profile | Cookie (`jwt.decode`) | `hospitalController.createHospitalProfile` |
| `PUT` | `/hospital/update-profile/:id` | Update hospital profile | Public *(unprotected)* | `hospitalController.updateHospitalProfile` |
| `GET` | `/hospital/` | List all hospitals | Public | `hospitalController.getAllHospitals` |
| `GET` | `/hospital/:id` | Get hospital by ID | Public | `hospitalController.getHospitalById` |
| `POST` | `/hospital/recipient/create` | Create recipient record | Cookie (`jwt.decode`) | `recipientController.createRecipient` |
| `GET` | `/hospital/recipient/all` | List hospital's recipients | Cookie (`jwt.decode`) | `recipientController.getAllRecipient` |
| `GET` | `/hospital/recipient/:id` | Get recipient by ID | Public | `recipientController.getRecipientById` |
| `PUT` | `/hospital/recipient/update/:id` | Update recipient by ID | Public | `recipientController.updateRecipientById` |
| `DELETE` | `/hospital/recipient/delete/:id` | Delete recipient by ID | Public | `recipientController.deleteRecipientById` |
| `GET` | `/hospital/recipient/:id/find-donors` | Find eligible matching donors | Public | `recipientController.findMatchingDonors` |
| `POST` | `/hospital/recipient/confirm-donation` | Assign donor & mark completed | Public | `recipientController.confirmDonation` |
| `POST` | `/hospital/bloodstock/create` | Add blood stock entry | `isAuthenticated` | `bloodStockController.addBloodStock` |
| `PUT` | `/hospital/bloodstock/update/:id` | Update blood stock units | `isAuthenticated` | `bloodStockController.updateBloodStock` |
| `GET` | `/hospital/bloodstock/all` | Get hospital's blood stock | `isAuthenticated` | `bloodStockController.getHospitalBloodStock` |
| `GET` | `/hospital/bloodstock/group/:bloodGroup` | Query stock by blood group | Public | `bloodStockController.getBloodStockByGroup` |
| `GET` | `/hospital/appointments/all` | List hospital's appointments | `isAuthenticated` | `appointmentController.getAllAppointments` |
| `GET` | `/hospital/appointment/:id` | Get appointment details | `isAuthenticated` | `appointmentController.getAppointmentById` |
| `PATCH` | `/hospital/appointment/status/:id` | Update appointment status | Public *(unprotected)* | `appointmentController.updateAppointmentStatus` |
| `POST` | `/blood-request/create` | Create blood request | Public | `bloodRequestController.createBloodRequest` |
| `GET` | `/blood-request/` | List/filter blood requests | Public | `bloodRequestController.getAllBloodRequests` |
| `GET` | `/blood-request/:id` | Get blood request by ID | Public | `bloodRequestController.getBloodRequestById` |
| `PUT` | `/blood-request/update/:id` | Update blood request | Public | `bloodRequestController.updateBloodRequest` |
| `PATCH` | `/blood-request/status/:id` | Update blood request status | Public | `bloodRequestController.updateBloodRequestStatus` |
| `DELETE` | `/blood-request/delete/:id` | Delete blood request | Public | `bloodRequestController.deleteBloodRequest` |

---

## 8. Authentication and Authorization

- **Mechanism:** JWT (`7d` expiry) signed with `process.env.JWT_SECRET`, stored in an `httpOnly`, `secure: true`, `sameSite: "strict"` cookie named `refreshToken`.
- **Roles:** `admin`, `donor`, `hospital`, `recipient`.
- **Backend Middleware:** `isAuthenticated` (`../raktcare-server/src/middlewares/authMiddleware.ts`) verifies `req.cookies?.refreshToken` and attaches `req.user`. Note: Role-based authorization middleware is **not implemented** on the backend; several routes use `jwt.decode` without signature verification.
- **Frontend Protection:** `AuthProvider` (`src/providers/auth-provider.tsx`) calls `GET /auth/me` on mount and redirects to `/auth/login` on failure. Dashboard layouts check `user?.role` client-side (note: `admin/dashboard/layout.tsx` currently checks `user?.role !== "hospital"`).

---

## 9. Frontend Architecture

- **Routing:** Next.js App Router (`src/app/`). Route group `(dashboards)` scopes `admin`, `donor`, and `hospital` dashboards without adding `(dashboards)` to URLs.
- **Layouts:** `RootLayout` wraps app in `ThemeProvider` (`next-themes`) and `Toaster` (`sonner`). Each dashboard has a nested `layout.tsx` wrapping `AuthProvider`, `SidebarProvider`, `AppSidebar`, and `SiteHeader`.
- **Components:** `src/components/ui/` contains shadcn/ui primitives; domain-specific components live in `src/app/(dashboards)/<role>/_components/` and `src/features/`.
- **State Management:** React local state (`useState`/`useEffect`) + `AuthContext` (`useAuth()`). No global store (Redux/Zustand).
- **API Integration:** Mixed usage of `api` (`src/lib/api.ts`) and direct `axios` calls to `http://localhost:5000` with `withCredentials: true`.
- **Styling:** Tailwind CSS v4 with CSS variables in `src/app/globals.css`, `cn()` utility, and dark/light theme support.

---

## 10. Backend Architecture

- **Entry Point:** `src/server.ts` configures public DNS (`1.1.1.1`, `8.8.8.8`), loads `dotenv`, imports `./models/db` (Mongoose connection), and starts `app.listen(PORT)`.
- **App Setup (`src/app.ts`):** Configures CORS (`origin: "http://localhost:3000"`, `credentials: true`), `cookieParser`, `express.json`, `morgan("dev")`, and mounts 4 routers (`/auth`, `/donor`, `/hospital`, `/blood-request`).
- **Validation:** `validate(zodSchema)` middleware parses `req.body` and returns HTTP `400` with field-mapped `errors` on `ZodError`.
- **Error Handling & Logging:** Per-controller `try/catch` blocks returning HTTP `500`; `morgan("dev")` for HTTP request logging. No centralized Express error handler middleware.

---

## 11. Coding Conventions

- **Naming:** PascalCase for React components & Mongoose models (`DonorModel.ts`); camelCase for helpers, controllers, and hooks (`use-mobile.ts`, `ageCalculator.ts`); kebab-case for routes & UI primitives.
- **Imports:** Frontend uses `@/*` path alias (`./src/*`).
- **API Response Format:** Standardized JSON envelope: `{ success: boolean, message: string, data?: any, count?: number, errors?: Record<string, string> }`.
- **Validation:** Zod schemas on both frontend (`src/lib/validators/`) and backend (`src/validators/`).
- **Reusable Utilities:** `cn()` (`src/lib/utils.ts`), `calculateAge()` (`src/lib/helpers/ageCalculator.ts`), `STATUS_TRANSITIONS` (`src/lib/helpers/StatusTransition.ts`), `generateOtp()` (`../raktcare-server/src/utils/otpGenerate.ts`).

---

## 12. Configuration and Environment

- **Frontend Env Variables:** `NEXT_PUBLIC_API_URL` (referenced in commented code in `src/lib/api.ts`; currently hardcoded to `http://localhost:5000`).
- **Backend Env Variables:** `PORT`, `JWT_SECRET`, `GOOGLE_USER`, `GOOGLE_APP_PASS` *(Note: MongoDB URI is currently hardcoded in `../raktcare-server/src/models/db.ts`)*.
- **Commands:**
  - Frontend (`raktCare-UI`): `npm run dev`, `npm run build`, `npm run start`, `npm run lint`
  - Backend (`raktcare-server`): `npm run dev` (`tsx watch src/server.ts`), `npm run build` (`tsc`), `npm run start` (`node dist/server.js`)
- **Testing Commands:** Not implemented (no test runner configured in either repo).

---

## 13. Current Implementation Status

### Verified Implemented Features
- Public landing page (`/`), `/about`, `/find-blood`, `/blood-requests`, `/contact` (simulated form submit).
- Auth flow: `/auth/signup` (Donor & Hospital multi-step forms), `/auth/verify-otp`, `/auth/login`.
- Hospital Dashboard: Blood stock CRUD, appointment listing/filtering/detail/status transitions, recipient CRUD, donor matching, donation confirmation, hospital profile view.
- Donor Dashboard: Profile view/edit (`/donor/dashboard/profile`), blood requests view (`/donor/dashboard/requests`).

- **Partially Implemented / Stubbed:**
  - **Admin Dashboard:** `admin/dashboard/page.tsx`, `hospitals/page.tsx`, `profile/page.tsx` are placeholder stubs; `admin/dashboard/layout.tsx` incorrectly checks `user?.role !== "hospital"`.
  - **Donor Dashboard:** `donor/dashboard/page.tsx`, `appointments/page.tsx`, `donation-history/page.tsx` are placeholder stubs.
  - **Hospital Dashboard:** `hospital/dashboard/page.tsx` (overview) is implemented with componentized cards.
  - **Public Navigation Routes Missing:** `Blood Camps`, `Donation Guide`, and public `Find Donors` pages are not implemented; `Navbar.tsx` omits them to avoid broken links.
- **Session Management:** `SessionModel` and refresh/access token rotation are commented out in `authController.ts`.

### Known Issues & Technical Debt (Verified)
- **Security:** Hardcoded MongoDB credentials in `../raktcare-server/src/models/db.ts`; `jwt.decode` used instead of `jwt.verify` in `getMe`, `createDonorProfile`, `createHospitalProfile`, `createRecipient`, `getAllRecipient`; several mutating hospital/recipient/blood-request endpoints lack `isAuthenticated` and role checks.
- **Frontend Auth Bug:** `AuthProvider` reads `data.user?.id`, whereas `/auth/me` returns `data.user?.userId`.
- **Hardcoded URLs:** `BASE_URL` in `src/lib/api.ts` and multiple `axios` calls hardcode `http://localhost:5000`.

### Recommendations
1. Move MongoDB connection string to `process.env.MONGO_URL` and rotate exposed credentials.
2. Replace `jwt.decode` with `isAuthenticated` middleware + role-based authorization guards.
3. Standardize all frontend API calls on `src/lib/api.ts` using `NEXT_PUBLIC_API_URL`.
4. Fix `admin/dashboard/layout.tsx` role check (`"admin"`) and `AuthProvider` `userId` mapping.

---

## 14. File Reference Index

| Task | Relevant Files |
| --- | --- |
| Modify authentication / session | `src/providers/auth-provider.tsx`, `src/app/auth/*`, `../raktcare-server/src/controllers/authController.ts`, `../raktcare-server/src/middlewares/authMiddleware.ts` |
| Add or modify API client | `src/lib/api.ts` |
| Add/update backend routes & controllers | `../raktcare-server/src/app.ts`, `../raktcare-server/src/routes/*.ts`, `../raktcare-server/src/controllers/*.ts` |
| Update database schemas | `../raktcare-server/src/models/*.ts` |
| Modify validation schemas | `src/lib/validators/*.ts`, `../raktcare-server/src/validators/*.ts` |
| Modify Hospital dashboard | `src/app/(dashboards)/hospital/dashboard/*`, `src/app/(dashboards)/hospital/_components/*` |
| Modify Donor dashboard | `src/app/(dashboards)/donor/dashboard/*`, `src/app/(dashboards)/donor/_components/*` |
| Modify Admin dashboard | `src/app/(dashboards)/admin/dashboard/*` |
| Modify public pages | `src/app/page.tsx`, `src/components/home/*`, `src/app/find-blood/page.tsx`, `src/app/blood-requests/page.tsx` |

---

## 15. AI Development Guidelines

For all future development tasks:
- Read `design.md` before exploring the repository.
- Use the File Reference Index (Section 14) to locate relevant source files.
- Read only files required for the current task; do not rescan the entire repository unless explicitly required.
- Verify relevant source code before making changes.
- Follow existing architecture, Zod validation, and `{ success, message, data }` response conventions.
- Reuse existing UI primitives (`src/components/ui/`), helpers, and validators.
- Avoid unnecessary dependencies and architectural changes.
- Preserve backward compatibility where applicable.
- Update only affected sections of `design.md` after architectural or functional changes.
- Treat source code as authoritative if documentation becomes outdated.
