# 🚀 Energy Monitor App - EASY SETUP (No Android Studio Required!)

## ✨ What You Get
A beautiful mobile app showing energy consumption for India, USA, China, and Germany with:
- 📊 Energy data cards for each country
- 🔄 Pull-to-refresh
- 📈 Country comparison screen
- 🎨 Modern, clean design

## 📱 THREE WAYS TO RUN (Choose One)

### Option 1: Expo Go App (EASIEST - No Setup!)

**Steps:**
1. Install Expo Go on your Android phone from Play Store
2. Open terminal and run:
   ```bash
   cd EnergyMonitorExpo
   npm start
   ```
3. Scan the QR code with Expo Go app
4. App will load on your phone instantly!

**Pros:** Zero setup, instant preview  
**Cons:** Some native features limited

---

### Option 2: Web Browser (INSTANT!)

**Steps:**
1. Open terminal and run:
   ```bash
   cd EnergyMonitorExpo
   npm run web
   ```
2. App opens in your browser automatically!

**Pros:** Instant, no phone needed  
**Cons:** Not a real mobile experience

---

### Option 3: Android Emulator (Full Experience)

**Only if you want the full Android experience:**

1. Install Android Studio (one-time setup)
2. Create an Android Virtual Device (AVD)
3. Start the emulator
4. Run:
   ```bash
   cd EnergyMonitorExpo
   npm run android
   ```

---

## 🎯 RECOMMENDED: Use Expo Go (Option 1)

This is the fastest way to see your app on a real phone!

### Detailed Steps for Expo Go:

1. **Install Expo Go on your phone:**
   - Open Google Play Store
   - Search "Expo Go"
   - Install it

2. **Start the development server:**
   ```bash
   cd EnergyMonitorExpo
   npm start
   ```

3. **Connect your phone:**
   - Make sure phone and computer are on same WiFi
   - Open Expo Go app
   - Tap "Scan QR code"
   - Scan the QR code from terminal
   - Wait 10-20 seconds for app to load

4. **Done!** Your app is running on your phone!

---

## 🎨 Features You'll See

### Home Screen:
- Green header with "⚡ Energy Monitor"
- 4 beautiful cards showing:
  - Country name
  - Total energy consumption (TWh)
  - Renewable energy percentage
  - Per capita usage
  - Trend indicator (up/down)
- Pull down to refresh data
- Blue "Compare All Countries" button at bottom

### Compare Screen:
- Blue header
- Total and average statistics
- Rankings with colored badges (🥇🥈🥉)
- Visual bars showing consumption
- Insights section

---

## 🔧 Troubleshooting

### "Cannot connect to Metro"
- Make sure phone and computer are on same WiFi
- Try running: `npm start -- --tunnel`

### "Module not found"
```bash
npm install
npm start
```

### Port already in use
```bash
npm start -- --port 8082
```

---

## 📝 Project Structure

```
EnergyMonitorExpo/
├── src/
│   ├── components/
│   │   └── CountryCard.tsx       # Energy card component
│   ├── navigation/
│   │   └── AppNavigator.tsx      # Screen navigation
│   ├── screens/
│   │   ├── HomeScreen.tsx        # Main screen
│   │   └── CompareScreen.tsx     # Comparison screen
│   └── services/
│       └── api.ts                # Mock API data
├── App.tsx                        # Root component
└── package.json
```

---

## 🌐 Connect Real API

To use real energy data instead of mock data:

1. Open `src/services/api.ts`
2. Replace the `fetchEnergyData` function:

```typescript
export const fetchEnergyData = async (countries: string[]) => {
  const response = await fetch('YOUR_API_URL', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer YOUR_API_KEY',
    },
    body: JSON.stringify({ countries }),
  });
  return await response.json();
};
```

---

## 🎉 That's It!

You now have a fully functional energy monitoring app without installing Android Studio or Java!

**Quick Start:**
```bash
cd EnergyMonitorExpo
npm start
```

Then scan QR code with Expo Go app on your phone!

---

## 📱 Screenshots Preview

When you run the app, you'll see:
- Beautiful green header
- 4 country cards with energy data
- Smooth animations
- Professional design
- Easy navigation

Enjoy your Energy Monitor App! ⚡
