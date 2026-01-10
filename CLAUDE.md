# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A personal finance control application with a NestJS backend and React Native (Expo) mobile frontend. The system supports multi-user workspaces with real-time collaboration, budget tracking, bank account management, and transaction monitoring.

## Architecture

### Monorepo Structure

- **backend/**: NestJS REST API with TypeORM, PostgreSQL, WebSocket gateway, and Supabase authentication
- **mobile/**: React Native mobile app with Expo Router, NativeWind (Tailwind CSS), and Socket.IO client

### Backend Architecture (NestJS)

**Core Technologies:**
- NestJS 11 with TypeScript
- PostgreSQL via TypeORM with entity-per-module pattern
- Supabase for authentication (OAuth via Google)
- Socket.IO WebSocket gateway for real-time updates
- Resend for email notifications

**Module Organization:**
Each feature is a self-contained NestJS module with the following structure:
- `*.entity.ts` - TypeORM entities extending `BaseEntity` (UUID primary keys, timestamps)
- `*.service.ts` - Business logic and database operations
- `*.controller.ts` - REST endpoints with SupabaseAuthGuard
- `*.dto.ts` - Data transfer objects with class-validator decorators
- `*.module.ts` - Module definition with imports/exports

**Key Modules:**
- `auth` - Supabase authentication integration, JWT verification via SupabaseAuthGuard
- `workspaces` - Multi-tenant workspace system with owner/member roles
- `workspace-members` - Workspace membership and role management
- `workspace-invitations` - Email invitations with token-based acceptance
- `bank-accounts` - User bank account tracking
- `categories` - Income/expense categories (personal or workspace-shared)
- `budgets` - Budget creation, tracking, and fund transfers between budgets
- `transactions` - Financial transaction management
- `activity-log` - Audit trail for workspace actions
- `notifications` - Email notifications via Resend
- `websocket` - Real-time updates via WorkspaceGateway

**Authentication Flow:**
1. Mobile app initiates Google OAuth via Supabase
2. Supabase returns access token to mobile app
3. Mobile app sends Bearer token with all API requests
4. SupabaseAuthGuard validates token with Supabase and syncs user to local database
5. Request object is decorated with `user: { userId, email }`

**Real-Time Updates:**
- WorkspaceGateway uses Socket.IO namespaced to `/workspace`
- Clients join workspace-specific rooms: `workspace:{workspaceId}`
- Services emit resource updates via `workspaceGateway.emitResourceUpdate()`
- Events: `resourceUpdate`, `memberStatus`

**Database:**
- All entities extend `BaseEntity` (UUID id, createdAt, updatedAt)
- TypeORM synchronize enabled in development only
- Migrations run via `npm run migration:generate` and `npm run migration:run`

### Mobile Architecture (React Native + Expo)

**Core Technologies:**
- React Native with Expo Router (file-based routing)
- NativeWind for Tailwind CSS styling
- Supabase client for authentication
- Axios for API requests with automatic token injection
- Socket.IO client for real-time updates

**Directory Structure:**
- `app/` - Expo Router file-based routing (layouts, screens)
- `src/components/` - Reusable UI components
- `src/contexts/` - React Context providers (Auth, Workspace, WebSocket)
- `src/services/api/` - API service modules (one per backend module)
- `src/services/websocket.ts` - Socket.IO client wrapper
- `src/hooks/` - Custom React hooks
- `src/lib/` - Supabase client configuration
- `src/theme/` - Theme and styling utilities

**Authentication Flow:**
1. AuthContext manages Supabase session and user state
2. OAuth handled via expo-web-browser and expo-auth-session
3. Axios interceptor automatically adds Bearer token from Supabase session
4. Root layout redirects between `/(auth)` and `/(tabs)` based on auth state

**Context Providers (Nested Order):**
1. AuthProvider - Manages authentication state
2. WebSocketProvider - Establishes Socket.IO connection when authenticated
3. WorkspaceProvider - Manages current workspace selection

**API Communication:**
- Centralized axios instance in `src/services/api/index.ts`
- Request interceptor adds Bearer token from Supabase session
- Response interceptor handles errors consistently
- Module-specific services in `src/services/api/*.ts`

**Real-Time Updates:**
- WebSocketContext wraps websocketService for React integration
- Auto-connects when user authenticates
- Joins/leaves workspace rooms dynamically
- Emits `resourceUpdate` and `memberStatus` events

## Development Commands

### Backend

```bash
cd backend

# Development
npm run start:dev          # Start with hot reload
npm run start:debug        # Start with debugger

# Database
npm run migration:generate # Generate migration from entity changes
npm run migration:run      # Apply pending migrations
npm run migration:revert   # Rollback last migration

# Testing
npm test                   # Run unit tests
npm run test:watch         # Run tests in watch mode
npm run test:cov           # Run tests with coverage
npm run test:e2e           # Run e2e tests

# Code Quality
npm run lint               # Lint and fix
npm run format             # Format with Prettier

# Production
npm run build              # Compile TypeScript
npm run start:prod         # Run production build
```

### Mobile

```bash
cd mobile

# Development
npm start                  # Start Expo dev server
npm run ios                # Run on iOS simulator
npm run android            # Run on Android emulator
npm run web                # Run in web browser (dev only)
```

## Environment Configuration

### Backend (.env)

Required variables:
```
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=finance_control

SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key

RESEND_API_KEY=re_your_key        # Optional: logs to console if missing
EMAIL_FROM=Finance Control <your@email.com>

CORS_ORIGIN=http://localhost:8081
PORT=3000
NODE_ENV=development
```

### Mobile (.env)

Required variables:
```
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
EXPO_PUBLIC_API_URL=http://localhost:3000
EXPO_PUBLIC_API_TIMEOUT=30000
```

## Testing

### Backend Testing

- Unit tests use Jest with `@nestjs/testing`
- Test files: `*.spec.ts` colocated with source
- Mock external dependencies (Supabase, database)
- Run single test file: `npm test -- path/to/file.spec.ts`

### Mobile Testing

Currently no testing framework configured. Consider adding:
- Jest for unit tests
- React Native Testing Library for component tests
- Detox for e2e tests

## Key Patterns and Conventions

### Backend Patterns

**DTOs:**
- Use `class-validator` decorators (`@IsString()`, `@IsEmail()`, etc.)
- Separate DTOs for create/update operations
- Response DTOs for serialization control

**Services:**
- Inject repositories via `@InjectRepository(Entity)`
- Inject other services via constructor
- Return entities or DTOs, not raw database results
- Emit WebSocket events for state changes affecting other users

**Controllers:**
- Use `@UseGuards(SupabaseAuthGuard)` for protected routes
- Extract user from request: `@Req() req: AuthenticatedRequest` or custom decorator
- Use proper HTTP status codes and exceptions

**WebSocket Integration:**
After modifying workspace resources, emit updates:
```typescript
this.workspaceGateway.emitResourceUpdate(
  workspaceId,
  'resource_type',
  'created' | 'updated' | 'deleted',
  data
);
```

### Mobile Patterns

**API Services:**
- One service file per backend module
- Export functions that return Promise<data>
- Use typed interfaces for request/response
- Handle errors at component level

**Context Usage:**
- `useAuth()` - Access user, session, auth methods
- `useWorkspace()` - Access current workspace, switch workspaces
- `useWebSocket()` - Join/leave workspaces, listen for updates

**Real-Time Updates:**
```typescript
const { onResourceUpdate } = useWebSocket();

useEffect(() => {
  const handleUpdate = (update: ResourceUpdate) => {
    if (update.resourceType === 'budget' && update.action === 'updated') {
      // Refresh data
    }
  };
  onResourceUpdate(handleUpdate);
  return () => off('resourceUpdate', handleUpdate);
}, []);
```

**Navigation:**
- Use `useRouter()` from `expo-router`
- Route paths match file structure: `/(tabs)/budgets/[id]`
- Use `router.push()`, `router.replace()`, `router.back()`

## Common Workflows

### Adding a New Backend Feature Module

1. Generate module: `nest g module feature-name`
2. Generate service: `nest g service feature-name`
3. Generate controller: `nest g controller feature-name`
4. Create entity in `entities/feature-name.entity.ts` extending `BaseEntity`
5. Create DTOs in `dto/` directory
6. Implement service methods with TypeORM repository
7. Add controller endpoints with `@UseGuards(SupabaseAuthGuard)`
8. Register module in `app.module.ts`
9. If workspace-scoped, emit WebSocket events in service

### Adding a New Mobile Screen

1. Create file in `app/` directory (e.g., `app/feature/[id].tsx`)
2. Define screen component with typed route params
3. Create API service function in `src/services/api/feature.ts`
4. Use contexts (`useAuth`, `useWorkspace`, `useWebSocket`) as needed
5. Add navigation links from other screens

### Database Schema Changes

1. Modify entity file(s) in `backend/src/*/entities/`
2. Generate migration: `cd backend && npm run migration:generate -- src/migrations/MigrationName`
3. Review generated migration in `backend/src/migrations/`
4. Apply migration: `npm run migration:run`
5. Test changes thoroughly before committing

## Important Notes

- **Authentication:** All backend routes except `/auth/me` and health checks require `SupabaseAuthGuard`
- **Workspaces:** Most resources are workspace-scoped; always validate workspace membership
- **Real-time:** Use WebSocket events to keep all clients in a workspace synchronized
- **Error Handling:** Backend uses NestJS exceptions; mobile displays user-friendly error messages
- **TypeScript:** Strict mode enabled; all code must be fully typed
- **Database:** Never use `synchronize: true` in production; always use migrations
