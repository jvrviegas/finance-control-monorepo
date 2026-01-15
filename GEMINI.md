# Finance Control - Project Context

## 1. Project Overview

**Finance Control** is a real-time financial tracking and planning application featuring workspace-based collaboration. It consists of a **NestJS backend** and a **React Native (Expo) mobile application**.

### Core Architecture
-   **Monorepo Structure:**
    -   `backend/`: NestJS API server.
    -   `mobile/`: React Native mobile app (Expo).
-   **Database:** PostgreSQL (v14+) using TypeORM.
-   **Authentication:** Google OAuth 2.0 with JWT sessions.

## 2. Technologies & Stack

### Backend (`/backend`)
-   **Framework:** NestJS (v11+)
-   **Language:** TypeScript
-   **ORM:** TypeORM
-   **Database:** PostgreSQL
-   **Validation:** `class-validator`, `class-transformer`
-   **Auth:** `passport`, `passport-google-oauth20`, `passport-jwt`

### Mobile (`/mobile`)
-   **Framework:** React Native / Expo (v54+)
-   **Language:** TypeScript
-   **Navigation:** Expo Router (`expo-router`)
-   **Styling:** NativeWind (Tailwind CSS) + iOS System Colors
- **State Management:** React Context (Auth) + TanStack Query (React Query)
- **HTTP Client:** Axios
- **Performance:** Pagination and Caching implemented for lists.


## 3. Development Conventions

### Backend
-   **Structure:** Modular (Feature-based modules: `AuthModule`, `UsersModule`, etc.).
-   **Entities:** Extend `BaseEntity` (UUID, timestamps). Located in `src/<module>/entities/`.
-   **Config:** Environment variables via `@nestjs/config`. Database config in `src/config/typeorm.config.ts`.
-   **DTOs:** Use classes with `class-validator` decorators.
-   **Pipes:** Global `ValidationPipe` enabled.

### Mobile
-   **Routing:** File-based routing via Expo Router in `app/` directory.
    -   `(auth)`: Authentication routes (login).
    -   `(tabs)`: Main app tabs.
    -   `_layout.tsx`: Handles global providers and auth protection.
-   **Styling:** Utility-first using NativeWind (`className="..."`).
    -   Theme extends Tailwind with iOS system colors (e.g., `bg-systemBlue`, `text-label`).
-   **Components:** Functional components with TypeScript interfaces. Located in `src/components/`.

## 4. Building and Running

### Prerequisites
-   Node.js 18+
-   PostgreSQL 14+ (or Docker)

### Backend
```bash
cd backend
# Install dependencies
npm install

# Setup Environment
cp .env.example .env
# Update .env with DB credentials and Google OAuth keys

# Start Database (Docker)
docker start finance-postgres

# Run Migrations
npm run migration:run

# Start Development Server
npm run start:dev
```

### Mobile
```bash
cd mobile
# Install dependencies
npm install

# Start Expo Server
npm start

# Run on specific platform
npm run ios
npm run android
npm run web
```

## 5. Key Files & Directories

-   **`backend/src/app.module.ts`**: Main application module and imports.
-   **`backend/src/config/typeorm.config.ts`**: Database connection configuration.
-   **`mobile/app/_layout.tsx`**: Root layout, AuthProvider setup, and navigation guards.
-   **`mobile/tailwind.config.js`**: NativeWind configuration with custom iOS theme colors.
-   **`mobile/src/contexts/AuthContext.tsx`**: Authentication state management.

## 6. Current Status & Roadmap

-   **Status:** Foundation complete. Backend and Mobile basics are working.
-   **Immediate Goals:**
    1.  Implement Google OAuth (Backend & Mobile).
    2.  Setup Navigation (Tabs).
    3.  Implement Core Features (Workspaces, Accounts, etc.).

## 7. Issue Tracking
-   Uses `bd` (Beads) for local issue tracking.
-   Check `.beads/` for status or run `bd ready` if available.
