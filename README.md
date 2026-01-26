# Finance Control

A real-time financial tracking and planning application with workspace-based collaboration.

## 📱 Features

- **Workspace Collaboration**: Share your financial planning with team members
- **Bank Account Management**: Track multiple accounts with real-time balances
- **Smart Budgeting**: Auto-deduction from budgets based on transaction categories
- **Real-time Updates**: Live sync across all devices and collaborators
- **Category Management**: Organize transactions with custom categories
- **Transfer Support**: Move money between accounts and budgets
- **iOS-First Design**: Beautiful iOS-style interface built with NativeWind
- **Cross-Platform**: Works on both iOS and Android

## 🏗️ Tech Stack

### Backend
- **NestJS** - TypeScript framework
- **PostgreSQL** - Database
- **TypeORM** - ORM
- **Socket.IO** - Real-time updates
- **Google OAuth** - Authentication

### Mobile
- **React Native** - Mobile framework
- **Expo** - Development platform
- **NativeWind** - Tailwind CSS for React Native
- **React Navigation** - Navigation
- **React Query** - Data fetching & caching
- **Socket.IO Client** - Real-time updates

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn
- Expo CLI (for mobile development)

### Docker Setup (Recommended)

The easiest way to run the backend is using Docker Compose:

```bash
# Copy environment template and configure
cp backend/.env.example .env
# Edit .env with your Supabase credentials

# Start production services (backend + PostgreSQL)
docker compose up -d

# Or start development services with hot reload
docker compose --profile dev up -d backend-dev postgres
```

The backend will be available at `http://localhost:3000`

### Manual Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your database credentials

# Start PostgreSQL (example with Docker)
docker run --name finance-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=finance_control \
  -p 5432:5432 \
  -d postgres:14

# Start development server
npm run start:dev
```

### Mobile Setup

```bash
cd mobile

# Install dependencies
npm install

# Start Expo development server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

## 📁 Project Structure

```
finance-control/
├── backend/                # NestJS backend
│   ├── src/
│   │   ├── auth/          # Authentication module
│   │   ├── users/         # User management
│   │   ├── workspaces/    # Workspace module
│   │   ├── bank-accounts/ # Account management
│   │   ├── budgets/       # Budget tracking
│   │   ├── categories/    # Category management
│   │   ├── transactions/  # Transaction handling
│   │   └── common/        # Shared utilities
│   └── ...
├── mobile/                 # React Native app
│   ├── src/
│   │   ├── screens/       # App screens
│   │   ├── components/    # Reusable components
│   │   ├── navigation/    # Navigation setup
│   │   ├── services/      # API services
│   │   └── hooks/         # Custom hooks
│   └── ...
└── docs/                   # Documentation
```

## 🔧 Development

### Backend Commands

```bash
npm run start:dev      # Start dev server with hot reload
npm run build          # Build for production
npm run test           # Run tests
npm run lint           # Lint code
```

### Mobile Commands

```bash
npm start              # Start Expo dev server
npm run ios            # Run on iOS simulator
npm run android        # Run on Android emulator
npm run web            # Run in web browser
```

## 📊 Database Schema

Key entities:
- **Users** - User accounts with Google OAuth
- **Workspaces** - Shared workspaces for collaboration
- **WorkspaceMembers** - Member permissions and roles
- **BankAccounts** - Financial accounts
- **Budgets** - Budget tracking with periods
- **Categories** - Transaction categories
- **Transactions** - Financial transactions
- **ActivityLog** - Audit trail

## 🔐 Authentication

The app uses Google OAuth for authentication. Users can:
- Sign in with Google
- Create/join multiple workspaces
- Invite others via email
- Manage workspace permissions

## 🎨 Design System

The mobile app uses an iOS-first design with:
- iOS system colors (systemBlue, systemGray, etc.)
- Native iOS components
- Smooth animations
- Haptic feedback
- iOS-style gestures

## 📝 License

Private project - All rights reserved

## 👥 Contributors

- Development Team

## 🐛 Issue Tracking

This project uses **bd (beads)** for issue tracking.

```bash
bd ready               # Find available work
bd show <id>          # View issue details
bd update <id>        # Update issue status
bd stats              # Project statistics
```
