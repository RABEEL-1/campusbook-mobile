# CampusBook Mobile & Spring Boot API

Full-stack lecturer-student appointment booking platform built with **React Native (Expo + TypeScript)** and **Spring Boot 3 (Java 17 + PostgreSQL / H2)**.

## Architecture

- **`backend/`** — Spring Boot 3.4 REST API with JWT authentication, role-based access control (`STUDENT`, `LECTURER`, `ADMIN`), Flyway SQL migrations, pessimistic locking + DB unique constraints to prevent double booking, in-app notifications, audit trail, and OpenAPI/Swagger UI.
- **`mobile/`** — React Native (Expo) app in the **Coastal Liquid Glass** visual language (frosted glass cards, ambient coastal light orbs, light/dark mode switch, floating glass tab bar with raised `+` quick action) serving Students, Lecturers, and Administrators from the shared backend.

## Running the Spring Boot Backend

```bash
cd backend
./mvnw spring-boot:run
```

On Windows PowerShell:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

- Default profile (`dev`) runs on `http://localhost:8080` with an in-memory H2 database in PostgreSQL compatibility mode and automatically seeds sample accounts.
- Interactive Swagger docs: `http://localhost:8080/swagger-ui.html`
- PostgreSQL profile (`postgres`): start PostgreSQL with `docker compose up -d` inside `backend/` and run with `SPRING_PROFILES_ACTIVE=postgres`.

### Seeded Demo Accounts (`dev` profile)

All seeded accounts share the password `Password123!`:

- **Student:** `ama.serwaa@student.edu`
- **Lecturer:** `k.mensah@university.edu`
- **Admin:** `admin@university.edu`

### Running Backend Tests

```powershell
cd backend
.\mvnw.cmd test
```

## Running the React Native (Expo) Mobile App

```bash
cd mobile
npm install
npx expo start
```

- Press `w` to preview in the browser, `a` for Android emulator (`http://10.0.2.2:8080`), or scan the QR code in Expo Go on your phone (set your computer's LAN IP under the **Backend** link on the sign-in screen).
