# Testing Guide - Finance Control

This guide will help you test the current state of the application.

## Quick Start

### Backend Testing (5 minutes)

```bash
# 1. Run the automated test script
./test-backend.sh

# 2. Start the development server
cd backend
npm run start:dev

# 3. Open browser to http://localhost:3000
# You should see: "Hello World!"
```

### Mobile Testing (5 minutes)

```bash
# 1. Start Expo
cd mobile
npm start

# 2. Choose your platform:
# - Press 'i' for iOS simulator
# - Press 'a' for Android emulator  
# - Press 'w' for web browser
# - Scan QR code with Expo Go app on phone
```

---

## Detailed Backend Testing

### Prerequisites

- Node.js 18+ installed
- Docker installed (for PostgreSQL)
- Terminal/Command Line

### Step 1: Start PostgreSQL

**Using Docker (Recommended):**
```bash
docker run --name finance-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=finance_control \
  -p 5432:5432 \
  -d postgres:14
```

**Check if it's running:**
```bash
docker ps | grep finance-postgres
```

**Stop it later (when done):**
```bash
docker stop finance-postgres
```

**Restart it (next session):**
```bash
docker start finance-postgres
```

### Step 2: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 3: Configure Environment

The `.env` file is already configured with default values:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=finance_control
```

If you changed PostgreSQL credentials, update `.env` accordingly.

### Step 4: Test Database Connection

```bash
npx ts-node src/database-test.ts
```

**Expected Output:**
```
🔌 Testing database connection...
✅ Database connection successful!
📊 Database: finance_control
🏠 Host: localhost:5432
⏰ Current database time: 2024-12-30 22:30:00.000000+00
👋 Connection closed
```

**Troubleshooting:**
- ❌ Connection refused → PostgreSQL not running
- ❌ Authentication failed → Check password in `.env`
- ❌ Database does not exist → Create database or check name

### Step 5: Start Development Server

```bash
npm run start:dev
```

**Expected Output:**
```
[Nest] 12345  - 12/30/2024, 10:30:00 PM     LOG [NestFactory] Starting Nest application...
[Nest] 12345  - 12/30/2024, 10:30:00 PM     LOG [InstanceLoader] AppModule dependencies initialized
[Nest] 12345  - 12/30/2024, 10:30:00 PM     LOG [InstanceLoader] TypeOrmModule dependencies initialized
[Nest] 12345  - 12/30/2024, 10:30:00 PM     LOG [InstanceLoader] ConfigModule dependencies initialized
🚀 Application is running on: http://localhost:3000
```

### Step 6: Test API Endpoints

**Browser:**
- Open: http://localhost:3000
- Should see: "Hello World!"

**Command Line:**
```bash
curl http://localhost:3000
# Output: Hello World!
```

**Check Database Tables:**
```bash
# Connect to PostgreSQL
docker exec -it finance-postgres psql -U postgres -d finance_control

# List tables
\dt

# You should see:
#  public | users | table | postgres

# View users table structure
\d users

# Exit
\q
```

---

## Detailed Mobile Testing

### Prerequisites

- Node.js 18+ installed
- Expo Go app (optional, for physical device)
- iOS Simulator (macOS) or Android Emulator (optional)

### Step 1: Install Mobile Dependencies

```bash
cd mobile
npm install
```

### Step 2: Start Expo Development Server

```bash
npm start
```

**Expected Output:**
```
› Metro waiting on exp://192.168.1.100:8081
› Scan the QR code above with Expo Go (Android) or the Camera app (iOS)

› Press a │ open Android
› Press i │ open iOS simulator
› Press w │ open web

› Press r │ reload app
› Press m │ toggle menu
› Press ? │ show all commands
```

### Step 3: Choose Your Testing Platform

#### Option A: Physical Device (Easiest)

**iOS:**
1. Install "Expo Go" from App Store
2. Open Camera app
3. Scan QR code from terminal
4. Tap notification to open in Expo Go

**Android:**
1. Install "Expo Go" from Play Store
2. Open Expo Go app
3. Tap "Scan QR Code"
4. Scan QR code from terminal

#### Option B: iOS Simulator (macOS Only)

**Prerequisites:**
```bash
# Install Xcode from App Store
# Install Command Line Tools
xcode-select --install
```

**Run:**
```bash
# In Expo terminal, press 'i'
# Or run:
npm run ios
```

#### Option C: Android Emulator

**Prerequisites:**
1. Install Android Studio
2. Create an Android Virtual Device (AVD)
3. Start the emulator

**Run:**
```bash
# In Expo terminal, press 'a'
# Or run:
npm run android
```

#### Option D: Web Browser

```bash
# In Expo terminal, press 'w'
# Or run:
npm run web
```

**Note:** Some native features won't work in web mode.

### Step 4: Explore the Design System

Once the app loads, you'll see:

**1. Header**
- Large "Finance Control" title
- Subtitle with design system description

**2. Buttons Section (Card)**
- Try tapping each button
- Notice the iOS-style press animation
- See the loading state spinner

**3. Inputs Section (Card)**
- Tap on inputs to see keyboard
- Notice the iOS-style focus state
- See error message on amount field

**4. Colors Section (Card)**
- View all iOS system colors
- Each color labeled with its name

### Step 5: Test Interactions

**Try these:**
- Scroll up and down
- Tap all buttons
- Focus on input fields
- Type in the inputs
- Notice the smooth animations

**Hot Reload:**
- Any code changes auto-reload
- No need to restart the app

---

## What's Currently Working

### ✅ Backend
- [x] NestJS server running
- [x] PostgreSQL database connection
- [x] TypeORM entity configuration
- [x] User table auto-created
- [x] Environment configuration
- [x] CORS enabled
- [x] Validation pipes enabled

### ✅ Mobile
- [x] Expo app running
- [x] NativeWind/Tailwind CSS working
- [x] iOS color system
- [x] Button component (3 variants)
- [x] Card component
- [x] Input component with validation
- [x] Typography system
- [x] Light theme (dark theme ready)

### ⏳ Not Yet Implemented
- [ ] Authentication (Google OAuth)
- [ ] API endpoints (workspace, accounts, etc.)
- [ ] React Navigation
- [ ] Real app screens
- [ ] Real-time updates
- [ ] Data fetching

---

## Troubleshooting

### Backend Issues

**"Connection refused"**
```bash
# Check if PostgreSQL is running
docker ps | grep finance-postgres

# Start it if not running
docker start finance-postgres
```

**"Port 3000 already in use"**
```bash
# Change port in backend/.env
PORT=3001

# Or kill the process
lsof -ti:3000 | xargs kill -9
```

**"Cannot find module"**
```bash
cd backend
rm -rf node_modules package-lock.json
npm install
```

### Mobile Issues

**"Metro bundler error"**
```bash
cd mobile
rm -rf node_modules package-lock.json
npm install
npx expo start --clear
```

**"Unable to resolve module"**
```bash
# Clear Expo cache
npx expo start --clear

# Or clear metro cache
rm -rf node_modules/.cache
```

**"Network request failed"**
- Make sure phone and computer on same WiFi
- Check firewall settings
- Try using tunnel mode: `npx expo start --tunnel`

**"iOS Simulator not opening"**
```bash
# Install Expo CLI globally
npm install -g @expo/cli

# Try again
npm run ios
```

**"Cannot find module 'babel-preset-expo'"**
```bash
cd mobile

# Install missing dependency
npm install babel-preset-expo --save-dev

# Clear cache
rm -rf node_modules/.cache .expo

# Restart
npm start --clear
```

**"Babel configuration error"**
```bash
# If babel.config.js has issues:
cd mobile
rm -rf node_modules .expo
npm install
npm start --clear
```

---

## Next Steps

After testing current features, the next development tasks are:

1. **Backend Authentication** - Google OAuth + JWT
2. **Mobile Authentication** - Google Sign-In
3. **Navigation Setup** - React Navigation with tabs
4. **First Real Screen** - Workspace selection

Run `bd ready` to see available issues!

---

## Quick Commands Reference

### Backend
```bash
cd backend
npm run start:dev          # Start dev server
npm run build             # Build for production
npx ts-node src/database-test.ts  # Test DB
```

### Mobile
```bash
cd mobile
npm start                 # Start Expo
npm run ios              # iOS simulator
npm run android          # Android emulator
npm run web              # Web browser
npx expo start --clear   # Clear cache
```

### Database
```bash
docker start finance-postgres    # Start DB
docker stop finance-postgres     # Stop DB
docker exec -it finance-postgres psql -U postgres -d finance_control  # Connect
```

---

## Support

If you encounter issues:
1. Check this troubleshooting guide
2. Check Expo logs in terminal
3. Check browser console (for web)
4. Check NestJS logs in terminal
5. Review the error message carefully

Most issues are resolved by:
- Clearing caches
- Reinstalling node_modules
- Restarting services
- Checking environment variables
