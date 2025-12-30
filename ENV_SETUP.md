# Environment Variables Setup Guide

This guide explains how to configure environment variables for both backend and mobile applications.

## 🚀 Quick Setup (For Local Development)

The `.env` files have been created with default values for local development. You can start testing immediately!

### Backend
```bash
cd backend
# .env already created with defaults
npm run start:dev
```

### Mobile
```bash
cd mobile
# .env already created with defaults
npm start
```

---

## 📝 Environment Files Overview

### Backend `.env`
Location: `backend/.env`

```env
# Application
NODE_ENV=development
PORT=3000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=finance_control

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRATION=7d

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback

# CORS
CORS_ORIGIN=http://localhost:8081
```

### Mobile `.env`
Location: `mobile/.env`

```env
# API Configuration
API_URL=http://localhost:3000
API_TIMEOUT=30000

# Google OAuth (Web Client ID for Expo)
GOOGLE_WEB_CLIENT_ID=your-google-web-client-id.apps.googleusercontent.com
GOOGLE_IOS_CLIENT_ID=your-google-ios-client-id.apps.googleusercontent.com
GOOGLE_ANDROID_CLIENT_ID=your-google-android-client-id.apps.googleusercontent.com

# Environment
ENV=development
```

---

## 🔧 Detailed Configuration

### Backend Configuration

#### Application Settings

**NODE_ENV**
- `development` - Development mode (auto-sync DB, verbose logging)
- `production` - Production mode (manual migrations, minimal logging)
- `test` - Test mode

**PORT**
- Default: `3000`
- Change if port is already in use
- Update `CORS_ORIGIN` in mobile if changed

#### Database Settings

**DB_HOST**
- `localhost` - Local PostgreSQL
- IP address for remote database
- Docker container name if using Docker network

**DB_PORT**
- Default PostgreSQL port: `5432`

**DB_USERNAME / DB_PASSWORD**
- Default: `postgres` / `postgres`
- Change for security in production

**DB_DATABASE**
- Database name: `finance_control`
- Must be created before first run

#### JWT Settings

**JWT_SECRET**
- ⚠️ **CRITICAL**: Change this in production!
- Use a strong random string (min 32 characters)
- Generate with: `openssl rand -base64 32`

**JWT_EXPIRATION**
- Default: `7d` (7 days)
- Other options: `1h`, `30d`, `90d`

#### Google OAuth Settings

**GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET**
- Get from [Google Cloud Console](https://console.cloud.google.com)
- Create OAuth 2.0 credentials
- See "Google OAuth Setup" section below

**GOOGLE_CALLBACK_URL**
- Default: `http://localhost:3000/auth/google/callback`
- Must match redirect URI in Google Console
- Change domain in production

#### CORS Settings

**CORS_ORIGIN**
- Default: `http://localhost:8081` (Expo default port)
- For multiple origins: `http://localhost:8081,http://localhost:19006`
- In production: Your mobile app's domain

---

### Mobile Configuration

#### API Settings

**API_URL**
- Local development: `http://localhost:3000`
- Using physical device: `http://192.168.1.x:3000` (your computer's IP)
- Production: `https://api.yourapp.com`

**Finding your local IP (for physical device testing):**
```bash
# macOS/Linux
ifconfig | grep "inet " | grep -v 127.0.0.1

# Windows
ipconfig | findstr IPv4
```

**API_TIMEOUT**
- Default: `30000` (30 seconds)
- Increase for slow connections

#### Google OAuth Settings

You need **3 different Client IDs** from Google:

**GOOGLE_WEB_CLIENT_ID**
- Type: Web application
- Used by Expo for authentication flow
- Required for both iOS and Android

**GOOGLE_IOS_CLIENT_ID**
- Type: iOS application
- Bundle ID: `com.yourcompany.financecontrol`
- Only needed for native iOS builds

**GOOGLE_ANDROID_CLIENT_ID**
- Type: Android application
- Package name: `com.yourcompany.financecontrol`
- SHA-1 certificate fingerprint required
- Only needed for native Android builds

---

## 🔑 Google OAuth Setup (Complete Guide)

### Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project: "Finance Control"
3. Enable APIs: 
   - Google+ API
   - Google Identity Services

### Step 2: Configure OAuth Consent Screen

1. Navigate to: APIs & Services → OAuth consent screen
2. User Type: External
3. Fill in:
   - App name: Finance Control
   - User support email: your-email@gmail.com
   - Developer contact: your-email@gmail.com
4. Add scopes:
   - `.../auth/userinfo.email`
   - `.../auth/userinfo.profile`
5. Add test users (for development)
6. Save

### Step 3: Create OAuth 2.0 Credentials

#### Web Client (Required for Expo)

1. Create Credentials → OAuth 2.0 Client ID
2. Application type: Web application
3. Name: Finance Control Web
4. Authorized redirect URIs:
   - `http://localhost:3000/auth/google/callback`
   - `https://auth.expo.io/@your-expo-username/finance-control`
5. Copy **Client ID** and **Client Secret**
6. Paste into:
   - Backend `.env`: `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`
   - Mobile `.env`: `GOOGLE_WEB_CLIENT_ID`

#### iOS Client (Optional - for native builds)

1. Create Credentials → OAuth 2.0 Client ID
2. Application type: iOS
3. Name: Finance Control iOS
4. Bundle ID: `com.yourcompany.financecontrol`
5. Copy **Client ID**
6. Paste into Mobile `.env`: `GOOGLE_IOS_CLIENT_ID`

#### Android Client (Optional - for native builds)

1. Create Credentials → OAuth 2.0 Client ID
2. Application type: Android
3. Name: Finance Control Android
4. Package name: `com.yourcompany.financecontrol`
5. Get SHA-1 fingerprint:
   ```bash
   # Development
   keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android
   ```
6. Copy **Client ID**
7. Paste into Mobile `.env`: `GOOGLE_ANDROID_CLIENT_ID`

---

## 🏃 Testing Your Configuration

### Backend

```bash
cd backend

# Test database connection
npx ts-node src/database-test.ts

# Start server
npm run start:dev

# Test API
curl http://localhost:3000
```

### Mobile

```bash
cd mobile

# Install env package
npm install react-native-dotenv

# Start app
npm start
```

**Test on physical device:**
1. Update `API_URL` to your computer's IP
2. Make sure both devices on same WiFi
3. Scan QR code with Expo Go

---

## 🚨 Security Best Practices

### ✅ DO:
- ✅ Use `.env.example` for documentation
- ✅ Keep `.env` in `.gitignore`
- ✅ Use different secrets for dev/prod
- ✅ Rotate secrets regularly
- ✅ Use strong JWT secrets (32+ chars)
- ✅ Enable HTTPS in production

### ❌ DON'T:
- ❌ Commit `.env` files to git
- ❌ Share `.env` files publicly
- ❌ Use default passwords in production
- ❌ Hardcode secrets in source code
- ❌ Use same secrets across environments

---

## 🔄 Environment-Specific Configs

### Development
```env
NODE_ENV=development
DB_HOST=localhost
API_URL=http://localhost:3000
```

### Staging
```env
NODE_ENV=staging
DB_HOST=staging-db.yourcompany.com
API_URL=https://staging-api.yourapp.com
```

### Production
```env
NODE_ENV=production
DB_HOST=prod-db.yourcompany.com
API_URL=https://api.yourapp.com
JWT_SECRET=<strong-random-string-min-32-chars>
```

---

## 📱 Mobile: Using Environment Variables in Code

### Install Package

```bash
cd mobile
npm install react-native-dotenv
```

### Configure Babel

Add to `babel.config.js`:
```javascript
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
      'nativewind/babel',
    ],
    plugins: [
      'react-native-reanimated/plugin',
      ['module:react-native-dotenv', {
        moduleName: '@env',
        path: '.env',
      }],
    ],
  };
};
```

### TypeScript Support

Create `mobile/types/env.d.ts`:
```typescript
declare module '@env' {
  export const API_URL: string;
  export const GOOGLE_WEB_CLIENT_ID: string;
  export const GOOGLE_IOS_CLIENT_ID: string;
  export const GOOGLE_ANDROID_CLIENT_ID: string;
  export const ENV: string;
}
```

### Usage in Code

```typescript
import { API_URL, GOOGLE_WEB_CLIENT_ID } from '@env';

const response = await fetch(`${API_URL}/api/users`);
```

---

## 🔍 Troubleshooting

### Backend won't start
```bash
# Check .env exists
ls -la backend/.env

# Check syntax (no spaces around =)
cat backend/.env

# Regenerate if needed
cd backend
cp .env.example .env
```

### Database connection fails
```bash
# Verify PostgreSQL is running
docker ps | grep finance-postgres

# Check credentials match
cat backend/.env | grep DB_

# Test connection manually
psql -h localhost -U postgres -d finance_control
```

### Mobile can't connect to API
```bash
# Check API_URL in mobile/.env
cat mobile/.env | grep API_URL

# Test backend is accessible
curl http://localhost:3000

# From phone, use computer's IP
# Update mobile/.env:
API_URL=http://192.168.1.100:3000
```

### Google OAuth not working
1. Check all client IDs are correct
2. Verify redirect URIs match exactly
3. Ensure OAuth consent screen configured
4. Add test users in Google Console
5. Check scopes are enabled

---

## 📚 Additional Resources

- [NestJS Configuration](https://docs.nestjs.com/techniques/configuration)
- [Expo Environment Variables](https://docs.expo.dev/guides/environment-variables/)
- [Google OAuth Documentation](https://developers.google.com/identity/protocols/oauth2)
- [PostgreSQL Connection Strings](https://www.postgresql.org/docs/current/libpq-connect.html)

---

## ✅ Checklist

Before starting development:

- [ ] Backend `.env` file created
- [ ] Mobile `.env` file created
- [ ] PostgreSQL database created
- [ ] Database credentials configured
- [ ] JWT secret generated (for production)
- [ ] Google OAuth credentials obtained (when needed)
- [ ] API URL configured for your network
- [ ] `.env` files added to `.gitignore`

You're all set! 🎉
