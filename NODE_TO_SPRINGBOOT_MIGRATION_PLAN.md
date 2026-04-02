# Node.js to Spring Boot Migration Plan

## Confirmed Inputs

1. Current backend: Next.js API routes + Prisma + PostgreSQL + JWT auth
2. Target: Spring Boot 3.4 + Java 21
3. Build tool: Maven
4. Migration mode: Big-bang cutover
5. Auth target: Spring-issued JWT
6. API compatibility: Keep same endpoints and response contracts
7. Deployment target: Docker

## Current Backend Source Reference

1. `package.json`
2. `prisma/schema.prisma`
3. `src/lib/auth.ts`
4. `src/app/api/patients/route.ts`
5. `src/app/api/patients/[id]/route.ts`
6. `src/app/api/doctors/route.ts`
7. `src/app/api/departments/route.ts`
8. `src/app/api/appointments/route.ts`
9. `src/app/api/appointments/[id]/route.ts`
10. `src/app/api/billing/route.ts`
11. `src/app/api/billing/[id]/route.ts`
12. `src/app/api/auth/register/route.ts`

## 1. Target Architecture Freeze

1. Create Spring modules:
- `auth` (JWT issue/validate)
- `users`
- `patients`
- `doctors`
- `departments`
- `appointments`
- `billing`
- `common` (exceptions, response, validation, audit)
2. Keep REST paths identical to current Next routes:
- `/api/auth/register`
- `/api/patients`, `/api/patients/{id}`
- `/api/doctors`
- `/api/departments`
- `/api/appointments`, `/api/appointments/{id}`
- `/api/billing`, `/api/billing/{id}`

## 2. Spring Project Bootstrap

1. Initialize Maven project with dependencies:
- Spring Web
- Spring Data JPA
- Spring Security
- Validation
- PostgreSQL driver
- Flyway
- JWT library (`jjwt` or `nimbus-jose-jwt`)
- Lombok (optional)
- Testcontainers + JUnit + MockMvc
2. Add Docker setup:
- `Dockerfile`
- `docker-compose.yml` (app + postgres)
3. Add environment config profiles:
- `application.yml`
- `application-dev.yml`
- `application-prod.yml`

## 3. Database Migration Strategy (Prisma to Flyway/JPA)

1. Convert `prisma/schema.prisma` to SQL migration scripts in `db/migration`.
2. Preserve table/column names to avoid data migration risk.
3. Map Prisma enums to PostgreSQL enums or varchar+check.
4. Create JPA entities for:
- User, Account, Session, VerificationToken
- Department, Doctor, DoctorSchedule
- Patient, Appointment, MedicalRecord
- Bill, BillItem
5. Validate constraints equivalent to Prisma:
- unique keys (`email`, `patientId`, `employeeId`, `billNumber`)
- foreign keys and cascade rules
- timestamps and nullable behavior

## 4. Auth and Security (JWT, replacing NextAuth)

1. Implement `/api/auth/register` parity with bcrypt hashing.
2. Add login endpoint (if frontend currently uses NextAuth login flow, switch to Spring login API).
3. Build JWT service:
- access token creation
- claim mapping (`id`, `role`, `email`)
- token validation filter
4. Spring Security config:
- public: auth endpoints
- protected: all business endpoints
- role-based authorization for admin/receptionist/doctor/patient operations
5. Add CORS config for Next frontend domain.
6. Use BCrypt password encoding (same approach as current backend).

## 5. Endpoint-by-Endpoint Implementation (Full Scope)

1. Patients:
- GET list with `search/page/limit`
- POST create patient + linked user + generated `PATxxxxx`
- GET by id with include graph
- PATCH update patient and linked user
- DELETE patient
2. Doctors:
- GET list with department + appointment count
- POST create doctor + linked user + generated `DOCxxxxx`
3. Departments:
- GET all with doctor counts
- POST create with type enum
4. Appointments:
- GET with status/date filters
- POST create with included doctor/patient projection
- PATCH status/notes
- DELETE
5. Billing:
- GET list with items + patient projection
- POST create bill + bill items + totals + generated `BILLxxxxxx`
- PATCH status/paidAmount/paidAt
6. Validation and errors:
- request DTO validation with `@Valid`
- standardized error payload matching current frontend expectations

## 6. Contract Compatibility Layer

1. Keep JSON field names exactly as current responses (critical for big-bang success).
2. Keep sorting defaults and include trees similar to Prisma query outputs.
3. Preserve status codes and error message patterns where frontend depends on them.
4. Add compatibility tests using fixture responses from current Node endpoints.

## 7. Testing Plan (Must-Have Before Cutover)

1. Unit tests:
- services for ID generation, bill calculations, auth token generation
2. Integration tests:
- repository + controller tests with PostgreSQL Testcontainers
3. Contract tests:
- compare key response snapshots old vs new API
4. Security tests:
- token required endpoints
- role access boundaries
5. Smoke tests:
- full flow: register -> login -> patient create -> appointment -> bill update

## 8. Big-Bang Cutover Runbook

1. Freeze writes on Node backend (maintenance window).
2. Backup PostgreSQL.
3. Run Flyway migrations (no destructive rename unless pre-approved).
4. Deploy Spring Boot Docker image.
5. Point frontend API base URL to Spring backend.
6. Run smoke test checklist.
7. Monitor logs/metrics/errors for first 2-4 hours.
8. Rollback plan:
- revert frontend API target
- restore DB backup only if schema/data corruption occurs

## 9. Observability and Ops

1. Add structured logging (requestId, userId, endpoint, latency).
2. Add health endpoints (`/actuator/health`, readiness/liveness).
3. Add metrics (Micrometer + Prometheus optional).
4. Add central exception handler with trace-safe responses.

## 10. Deliverables Checklist

1. Spring Boot project (Maven) with Docker support
2. Flyway migration scripts
3. JWT auth + role-based security
4. All mapped endpoints implemented
5. Test suite (unit + integration + contract)
6. Cutover + rollback runbook
7. Environment variable documentation

## Pending Clarifications to Finalize Implementation

1. Base package name (example: `com.yourcompany.hms`)
2. JWT token lifetime and refresh-token requirement
3. Exact role permissions matrix per module (ADMIN/DOCTOR/RECEPTIONIST/PATIENT)
4. Whether to keep NextAuth tables (`Account`, `Session`, `VerificationToken`) or remove them in Spring
