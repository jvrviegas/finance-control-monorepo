# Finance Control - Agent Instructions

This project is a monorepo consisting of a NestJS backend and an Expo-based React Native mobile app.

## 🚀 Critical Workflow: Beads & Git

This project uses **bd** (beads) for issue tracking. Work is ONLY complete when changes are pushed to remote.

### Essential Commands
- `bd ready` - Find available work (unblocked issues)
- `bd show <id>` - View issue details
- `bd update <id> --status in_progress` - Claim an issue
- `bd close <id>` - Complete an issue
- `bd sync` - Sync beads state with git (always run before commit/push)

### Landing the Plane (Session Completion)
1. **Run Quality Gates**: Ensure tests, lint, and build pass.
2. **Update Beads**: Close finished issues, update in-progress ones.
3. **MANDATORY PUSH**:
   ```bash
   git pull --rebase
   bd sync
   git add .
   git commit -m "feat: description"
   git push
   ```

---

## 🛠️ Build, Lint & Test Commands

### Backend (`/backend`)
- **Build**: `npm run build`
- **Lint**: `npm run lint` (uses ESLint/Prettier)
- **Test (All)**: `npm run test`
- **Test (Single File)**: `npx jest src/path/to/file.spec.ts`
- **Test (Watch)**: `npm run test:watch`
- **Database Test**: `npx ts-node src/database-test.ts`

### Mobile (`/mobile`)
- **Start**: `npm start`
- **Lint**: `npx eslint .`
- **Type Check**: `npx tsc`
- **Clean Cache**: `npx expo start --clear`

---

## 🎨 Code Style & Guidelines

### General
- **Language**: TypeScript (Strict Mode).
- **Formatting**: Prettier (2-space indentation).
- **Naming**: 
  - `PascalCase` for Classes, Components, Interfaces.
  - `camelCase` for variables, functions, instances.
  - `kebab-case` for file names (except React components which use `PascalCase.tsx`).

### Backend (NestJS)
- **Architecture**: Modular (Feature-based). Each feature has its own folder with `.module.ts`, `.controller.ts`, `.service.ts`.
- **Entities**: MUST extend `BaseEntity` (from `common/entities/base.entity.ts`). Use TypeORM decorators.
- **DTOs**: Use classes with `class-validator` for input validation.
- **Errors**: Throw built-in NestJS `HttpException` (e.g., `NotFoundException`, `BadRequestException`).
- **Imports**: Preferred order: NestJS/External -> Local Modules -> Entities/DTOs -> Common.

### Mobile (React Native / Expo)
- **Routing**: Expo Router (file-based). 
  - `app/` contains routes.
  - `(auth)/` for login, `(tabs)/` for main navigation.
- **Styling**: NativeWind (Tailwind CSS) + iOS System Colors.
  - Use `className` for styling.
  - Refer to `src/theme/colors.ts` for iOS system colors (e.g., `text-systemBlue`).
- **Components**: Functional components only. Use `interface Props` for typing.
- **Design**: iOS-first approach. Use `Card`, `Button`, and `Input` components from `src/components/`.

### Error Handling
- **Backend**: Global `ValidationPipe` handles DTO validation. Use `try-catch` in services only when specific handling is needed; otherwise, let exceptions bubble up to NestJS filters.
- **Mobile**: Use `ErrorBoundary` for component crashes. For API calls, handle errors within hooks or services using `Toast` or visual feedback.

### Types
- **Always define return types** for functions and methods.
- **Avoid `any`**; use `unknown` if a type is truly unknown.
- **Interfaces over Types** for object definitions that might be extended.

---

## 📁 Key File Locations
- **Backend Entities**: `backend/src/<module>/entities/*.entity.ts`
- **Mobile Screens**: `mobile/app/**/*.tsx`
- **Mobile Components**: `mobile/src/components/*.tsx`
- **Theme/Styles**: `mobile/src/theme/`

---

## ⚠️ Safety & Constraints
- **Secrets**: NEVER commit `.env` files. Use `.env.example` as a template.
- **Migrations**: Always run `npm run migration:run` after pulling changes that affect entities.
- **Database**: PostgreSQL must be running (usually via Docker).
