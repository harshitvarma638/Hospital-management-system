# HMS Spring Backend

Spring Boot 3.4 + Java 21 backend implementing the migration from Next.js API routes.

## Implemented API Parity

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/patients`
- `POST /api/patients`
- `GET /api/patients/{id}`
- `PATCH /api/patients/{id}`
- `DELETE /api/patients/{id}`
- `GET /api/doctors`
- `POST /api/doctors`
- `GET /api/departments`
- `POST /api/departments`
- `GET /api/appointments`
- `POST /api/appointments`
- `PATCH /api/appointments/{id}`
- `DELETE /api/appointments/{id}`
- `GET /api/billing`
- `POST /api/billing`
- `PATCH /api/billing/{id}`

## Stack

- Spring Boot 3.4
- Java 21
- Spring Web, Data JPA, Security, Validation, Actuator
- Flyway
- PostgreSQL
- JWT (`jjwt`)
- Docker + docker-compose

## Environment Variables

- `DB_URL`
- `DB_USERNAME`
- `DB_PASSWORD`
- `JWT_SECRET`
- `JWT_EXPIRATION_MINUTES`
- `CORS_ALLOWED_ORIGINS`
- `SERVER_PORT`

## Local Run

1. Start infra:
```bash
docker compose up -d postgres
```
2. Build and run app (requires Maven installed):
```bash
mvn clean spring-boot:run
```

## Full Docker Run

```bash
docker compose up --build
```

## Migration Notes

- Flyway baseline migration is in `src/main/resources/db/migration/V1__baseline.sql`.
- Table and column naming preserve Prisma/Next backend conventions.
- JWT is Spring-issued and expected as `Authorization: Bearer <token>`.

## Cutover Checklist (Big-bang)

1. Freeze writes on Node backend.
2. Backup PostgreSQL.
3. Deploy Spring backend and run Flyway migration.
4. Point frontend API base URL to Spring backend (`http://localhost:8080`).
5. Execute smoke flow: register -> login -> patient -> appointment -> billing.
6. Monitor health and logs; rollback frontend target if needed.
