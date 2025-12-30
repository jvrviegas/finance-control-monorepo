# Finance Control - Backend API

NestJS backend for the Finance Control application with PostgreSQL and TypeORM.

## Tech Stack

- **NestJS** - TypeScript framework
- **PostgreSQL** - Database
- **TypeORM** - ORM
- **Class Validator** - Input validation
- **Class Transformer** - Data transformation

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Database Setup

Start PostgreSQL (using Docker):

```bash
docker run --name finance-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=finance_control \
  -p 5432:5432 \
  -d postgres:14
```

Or use your existing PostgreSQL installation.

### 3. Environment Configuration

Copy the example environment file:

```bash
cp .env.example .env
```

Update `.env` with your database credentials:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=finance_control
```

### 4. Test Database Connection

```bash
npx ts-node src/database-test.ts
```

You should see:
```
✅ Database connection successful!
📊 Database: finance_control
🏠 Host: localhost:5432
```

## Running the Application

```bash
# Development mode with hot reload
npm run start:dev

# Production mode
npm run start:prod

# Debug mode
npm run start:debug
```

The API will be available at `http://localhost:3000`

## Database Migrations

```bash
# Generate migration from entity changes
npm run migration:generate -- src/migrations/MigrationName

# Run pending migrations
npm run migration:run

# Revert last migration
npm run migration:revert
```

## Project Structure

```
backend/
├── src/
│   ├── common/
│   │   ├── entities/
│   │   │   └── base.entity.ts        # Base entity with common fields
│   │   ├── decorators/               # Custom decorators
│   │   └── guards/                   # Auth and workspace guards
│   ├── config/
│   │   └── typeorm.config.ts         # TypeORM configuration
│   ├── users/
│   │   └── entities/
│   │       └── user.entity.ts        # User entity
│   ├── app.module.ts                 # Root module
│   └── main.ts                       # Application entry point
├── .env                              # Environment variables
└── package.json
```

## Available Scripts

```bash
npm run start:dev     # Start development server
npm run build         # Build for production
npm run lint          # Lint code
npm run format        # Format code with Prettier
npm run test          # Run unit tests
npm run test:e2e      # Run e2e tests
npm run test:cov      # Test coverage
```

## Database Entities

### User Entity
- `id` (UUID) - Primary key
- `email` (String) - Unique email
- `googleId` (String) - Google OAuth ID
- `displayName` (String) - User's display name
- `photoUrl` (String) - Profile photo URL
- `defaultWorkspaceId` (String) - Default workspace
- `createdAt` (Timestamp) - Creation date
- `updatedAt` (Timestamp) - Last update date

## API Features

- ✅ PostgreSQL database connection
- ✅ TypeORM integration
- ✅ Environment-based configuration
- ✅ Global validation pipes
- ✅ CORS enabled
- ✅ Base entity with timestamps
- ⏳ Google OAuth authentication (coming soon)
- ⏳ JWT authentication (coming soon)
- ⏳ Workspace management (coming soon)

## Development Notes

- Auto-sync is enabled in development mode (entities auto-create tables)
- In production, use migrations for schema changes
- All entities extend `BaseEntity` for consistent timestamps
- UUID primary keys for better distributed system support
