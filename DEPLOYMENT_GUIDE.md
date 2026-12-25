# PRIVACY OS - Deployment Guide

## 📋 Overview

This guide covers deploying PRIVACY OS to iOS, Android, and Web platforms. There are multiple deployment options:

| Option | Platforms | Setup Time | Cost | Best For |
|--------|-----------|-----------|------|----------|
| **Expo Go** | iOS, Android | 5 minutes | Free | Development & testing |
| **EAS Build** | iOS, Android | 30 minutes | Free (or paid for premium) | Production builds |
| **Apple App Store** | iOS | 1-2 hours | $99/year | Official iOS distribution |
| **Google Play Store** | Android | 1-2 hours | $25 (one-time) | Official Android distribution |
| **Web (Vercel/Netlify)** | Web | 15 minutes | Free or paid | Web deployment |

---

## 🚀 Option 1: Expo Go (Fastest - Development)

### Prerequisites
- Expo Go app installed on iOS/Android device
- Same WiFi network

### Steps

```bash
# Navigate to project
cd "c:\Users\shukl\mini peoject\PrivacyOS"

# Start development server
npm start
# Or: npx expo start

# Scan QR code with Expo Go app
# (iOS: open Camera app, Android: open Expo Go and tap "Scan QR code")
```

**Result:** App runs on your device, hot-reload enabled  
**Limitations:** Only during development, expires after 30 days

---

## 🛠️ Option 2: EAS Build (Production - Recommended)

### Prerequisites
1. Expo Account (free at expo.dev)
2. Node.js and npm
3. EAS CLI installed

### Step 1: Install EAS CLI

```bash
npm install -g eas-cli
```

### Step 2: Authenticate with Expo

```bash
eas login
# Opens browser to sign in/create account
```

### Step 3: Configure EAS

The `eas.json` file is already created. Build options:

```bash
# Development build (fastest, for testing)
eas build --platform android --profile development

# Preview build (internal testing)
eas build --platform ios --profile preview

# Production build (for app stores)
eas build --platform android --profile production
```

### Step 4a: Build for Android

```bash
# Quick test build
eas build --platform android --profile development

# This generates an APK you can:
# - Share via email/link
# - Test on device
# - Install via ADB
```

**Expected output:**
```
✓ Build created successfully
Build URL: https://expo.dev/accounts/[username]/builds/[build-id]
Download link will be ready in ~15 minutes
```

### Step 4b: Build for iOS

```bash
# Requires Apple Developer Account ($99/year)
eas build --platform ios --profile production

# This generates an IPA for TestFlight or App Store
```

---

## 📱 Option 3: Deploy to App Stores

### For Android (Google Play Store)

#### Prerequisites
1. Google Play Developer Account ($25 one-time)
2. Android keystore file
3. eas.json configured with signing

#### Step-by-Step

```bash
# 1. Create signing key (one-time)
eas credentials

# 2. Build APK/AAB
eas build --platform android --profile production

# 3. Upload to Google Play Console
# - Create new app in Google Play Console
# - Upload the AAB file from EAS
# - Fill in store listing (description, screenshots, etc.)
# - Submit for review
```

**Timeline:** 2-4 hours for initial setup, then automatic updates

### For iOS (Apple App Store)

#### Prerequisites
1. Apple Developer Account ($99/year)
2. Valid provisioning profiles
3. App signing certificates

#### Step-by-Step

```bash
# 1. Create credentials
eas credentials

# 2. Build for App Store
eas build --platform ios --profile production

# 3. Upload to App Store Connect
# - Create new app in App Store Connect
# - Upload with Application Loader or Transporter
# - Add screenshots, description, etc.
# - Submit for review
```

**Timeline:** 2-4 hours for initial setup, 24-48 hours for Apple review

---

## 🌐 Option 4: Web Deployment

### Quick Setup (Vercel - Recommended)

```bash
# 1. Build for web
npm run build:web
# Or: npx expo export --platform web

# 2. Deploy to Vercel (easiest)
npm i -g vercel
vercel --prod
```

**Result:** Live at `privacyos.vercel.app` (or your domain)

### Alternative: Netlify

```bash
# 1. Build for web
npx expo export --platform web

# 2. Deploy
npm i -g netlify-cli
netlify deploy --prod --dir dist
```

**Result:** Live on Netlify

### Alternative: Self-hosted (Node.js)

```bash
# 1. Export for server
npx expo export --platform web

# 2. Host the dist/ folder with any HTTP server
npm i -g http-server
cd dist
http-server
```

---

## 📦 Quick Reference Commands

### Development
```bash
npm start                    # Start dev server
npm run web                 # Web browser
npm run android             # Android emulator
npm run ios                 # iOS simulator
```

### Building
```bash
# Web
npx expo export --platform web
npm run build:web

# Android via EAS
eas build --platform android

# iOS via EAS
eas build --platform ios
```

### Deployment
```bash
# Deploy web to Vercel
vercel --prod

# Deploy web to Netlify
netlify deploy --prod --dir dist

# Submit to Google Play Store
# (via Google Play Console UI)

# Submit to Apple App Store
# (via App Store Connect UI)
```

---

## ✅ Pre-Deployment Checklist

Before deploying, verify:

- [ ] TypeScript compiles without errors: `npx tsc --noEmit`
- [ ] ESLint passes: `npm run lint`
- [ ] App runs locally: `npm run web`
- [ ] All 5 tabs functional
- [ ] No console errors
- [ ] Sample data loads correctly
- [ ] App can create/edit/delete policies
- [ ] Dark theme applied consistently
- [ ] Responsive on different screen sizes

---

## 🔐 Security Checklist

Before production deployment:

- [ ] No API keys in code (hardcoded values removed)
- [ ] No authentication credentials in app
- [ ] Privacy policy created and linked
- [ ] Terms of service documented
- [ ] Data collection practices transparent
- [ ] SQLite data encrypted at rest (configure per platform)
- [ ] No unnecessary permissions requested
- [ ] Network calls validated (when implemented)

---

## 🎯 Recommended Deployment Path

### For Testing (Today)
```bash
# 1. Build web version
npm run build:web

# 2. Deploy to Vercel (instant)
vercel --prod

# 3. Share link: https://privacyos.vercel.app
```

### For Internal Testing (This Week)
```bash
# 1. Build Android APK
eas build --platform android --profile development

# 2. Download from EAS link
# 3. Share APK with team via email/cloud
```

### For Production (Next Phase)
```bash
# 1. Set up store accounts (Google Play, App Store)
# 2. Create signing keys
# 3. Build production Android/iOS
# 4. Upload to respective stores
# 5. Submit for review
# 6. Deploy web version
```

---

## 🚨 Troubleshooting

### "eas-cli not found"
```bash
npm install -g eas-cli
eas login
```

### "Build failed: No credentials"
```bash
eas credentials
# Follow prompts to generate signing keys
```

### "Port 19006 already in use"
```bash
npx expo start --port 19007
```

### "Module not found after build"
```bash
# Clear cache and reinstall
rm -r node_modules .expo dist
npm install
npm run build:web
```

### "iOS build requires Xcode"
You need Xcode installed on macOS. For local iOS development:
```bash
npm run ios
# Requires: macOS + Xcode + iOS simulator
```

### "Android build requires Android Studio"
For local Android development:
```bash
npm run android
# Requires: Android Studio + emulator/device
```

---

## 📊 Deployment Timeline

| Step | Time | Difficulty |
|------|------|-----------|
| Expo Go testing | 5 min | Easy |
| Web (Vercel) | 15 min | Easy |
| Android APK (EAS) | 30 min | Medium |
| iOS build (EAS) | 1 hour | Medium |
| Google Play Store | 2 hours | Hard |
| Apple App Store | 2 hours | Hard |

---

## 💡 Pro Tips

1. **Test early** – Use Expo Go before building
2. **Web first** – Deploy web version for quick feedback
3. **Internal testing** – Use APK/IPA before store submission
4. **Beta testing** – Google Play and TestFlight for wider testing
5. **Monitor errors** – Set up error tracking (Sentry, etc.)
6. **Plan updates** – Use EAS for over-the-air updates later

---

## 📞 Next Steps

### Immediate (Today)
- [ ] Choose deployment option
- [ ] Run locally to verify
- [ ] Deploy web or test on device

### Short-term (This Week)
- [ ] Get store developer accounts if needed
- [ ] Set up signing keys
- [ ] Create app store listings
- [ ] Submit for review

### Long-term (Phase 2+)
- [ ] Set up CI/CD pipeline
- [ ] Automated testing
- [ ] Error tracking
- [ ] Crash reporting
- [ ] Analytics

---

## 📚 Additional Resources

- [Expo Documentation](https://docs.expo.dev)
- [EAS Build Documentation](https://docs.expo.dev/build/setup)
- [React Native Deployment](https://reactnative.dev/docs/running-on-device)
- [Google Play Console](https://developer.android.com/distribute/console)
- [App Store Connect](https://appstoreconnect.apple.com)
- [Vercel Deployment](https://vercel.com/docs)
- [Netlify Deployment](https://docs.netlify.com)

---

## 🎉 You're Ready!

Choose your deployment option and get PRIVACY OS into the hands of users. Start with web or Expo Go for quick feedback, then move to production stores.

**Questions?** Check the specific platform documentation or Expo's support docs.
