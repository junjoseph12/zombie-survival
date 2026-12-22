# ☣️ Zombie Survival

A fast-paced 3D arena survival shooter built with **React Native**, **Expo**, and **Three.js** (`@react-three/fiber`). Choose your survivor, dodge escalating waves of the undead, and scavenge weapon drops to push your highest kill count and longest wave survived.

---

## ✨ Features

- **3D Arena Combat:** Real-time 3D rendering with custom GLTF characters, zombies, weapons, vehicles, and environment props.
- **Dual-Joystick Controls:** Left joystick to move and dodge; right joystick to auto-aim on hold or aim manually by dragging.
- **Escalating Waves:** Zombie speed, damage, and spawn count ramp up every 20 seconds.
- **3 Zombie Types:**
  - **Walker** — Balanced speed, health, and damage.
  - **Runner** — Low HP, fast sprint, closes distance quickly.
  - **Tank** — High durability and heavy hits.
- **Weighted Weapon Drops:** Pick up glowing drops mid-match, including **SMG**, **Shotgun**, **Rifle**, **Knife**, **Guitar**, **Barbed Bat**, **Spear**, **Axe**, and **Saw Bat** (falls back to infinite-ammo **Pistol** when empty).
- **Survivor Selection:** 3D spinning character preview on the main menu.
- **Persistent Records & Settings:** Saves your **Highest Kills**, **Longest Wave**, character choice, music/SFX toggles, difficulty (`Easy`, `Normal`, `Hard`), and camera zoom (`Close`, `Normal`, `Far`) locally via `settings.json`.
- **Mobile-Ready UX:** Landscape-only layout, animated loading screen, pause/briefing modals, game-over options, and Android back-button exit confirmation.

---

## 🛠️ Tech Stack

- **React Native** & **Expo**
- **Three.js** & **React Three Fiber** (`@react-three/fiber/native`)
- **Expo Audio**, **Expo Asset**, **Expo File System**
- **React Native Gesture Handler**

---

## 📂 Project Structure

```text
zombie-survival/
├── assets/
│   ├── models/
│   │   ├── characters/
│   │   ├── environment/
│   │   ├── vehicles/
│   │   ├── weapon/
│   │   └── zombies/
│   ├── sounds/
│   ├── app-icon.png
│   └── profile.jpg
├── src/
│   ├── screens/
│   │   ├── AboutScreen.js
│   │   ├── GameScreen.js
│   │   ├── LoadingScreen.js
│   │   ├── MenuScreen.js
│   │   └── SettingsScreen.js
│   ├── styles/
│   │   ├── AboutScreen.styles.js
│   │   ├── GameScreen.styles.js
│   │   ├── LoadingScreen.styles.js
│   │   ├── MenuScreen.styles.js
│   │   └── SettingsScreen.styles.js
│   ├── effects.js
│   ├── environment.js
│   ├── settings.js
│   ├── sounds.js
│   └── terrain.js
├── App.js
├── app.json
└── package.json

## 🚀 Getting Started

### Prerequisites

- **Node.js** (LTS recommended)
- **Git**
- **Expo Go** app on your phone (Android/iOS) or an Android/iOS emulator

### Installation & Setup

1. **Clone the repository**
   ```bash
   git clone [https://github.com/junjoseph12/zombie-survival.git](https://github.com/junjoseph12/zombie-survival.git)
   cd zombie-survival
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npx expo start
   ```

4. **Run the game**
   - **Physical device:** Scan the QR code shown in the terminal using **Expo Go**.
   - **Android emulator:** Press **`a`** in the terminal while your emulator is running.
   - **Reload:** Press **`r`** in the Metro terminal after making changes.

👤 Developer
   -GitHub: @junjoseph12

