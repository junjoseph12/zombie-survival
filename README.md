# ☣️ Zombie Survival

A fast-paced 3D arena survival shooter built with **React Native**, **Expo**, and **Three.js** (`@react-three/fiber`). Choose your survivor, dodge escalating waves of the undead, and scavenge weapon drops to push your highest kill count and longest wave survived.

---

## ✨ Features

- **3D Arena Combat:** Real-time 3D rendering with custom GLTF/GLB characters, zombies, weapons, vehicles, and environment props.
- **Dual-Joystick Controls:** Left joystick to move and dodge; right joystick to auto-aim on hold or aim manually by dragging.
- **Escalating Waves:** Zombie speed, damage, and spawn count ramp up every 20 seconds.
- **3 Zombie Types:**
  - **Walker** — Balanced speed, health, and damage.
  - **Runner** — Low HP, fast sprint, closes distance quickly.
  - **Tank** — High durability and heavy hits.
- **Weighted Weapon Drops:** Pick up glowing drops mid-match, including **SMG**, **Shotgun**, **Rifle**, **Knife**, **Guitar**, **Barbed Bat**, **Spear**, **Axe**, and **Saw Bat** (falls back to infinite-ammo **Pistol** when empty).
- **Survivor Selection:** Interactive 3D spinning character preview on the main menu.
- **Persistent Records & Settings:** Saves your **Highest Kills**, **Longest Wave**, character choice, music/SFX toggles, difficulty (`Easy`, `Normal`, `Hard`), and camera zoom (`Close`, `Normal`, `Far`) locally.
- **Mobile-Ready UX:** Landscape-only layout, animated loading screen, pause/briefing modals, game-over options (`Try Again` / `Main Menu`), and Android hardware back-button exit confirmation.

---

## 🛠️ Tech Stack

- **React Native** & **Expo**
- **Three.js** & **React Three Fiber** (`@react-three/fiber/native`)
- **Expo Asset**, **Expo Audio**, **Expo File System**, **Expo Build Properties**
- **React Native Gesture Handler**
- **EAS Build** (Android APK production builds)

---

## 📂 Project Structure

```text
zombie-survival/
├── assets
│   ├── models
│   │   ├── characters
│   │   │   ├── Characters_GermanShepherd.gltf
│   │   │   ├── Characters_Lis_SingleWeapon.gltf
│   │   │   ├── Characters_Lis.gltf
│   │   │   ├── Characters_Matt_SingleWeapon.gltf
│   │   │   ├── Characters_Matt.gltf
│   │   │   ├── Characters_Pug.gltf
│   │   │   ├── Characters_Sam_SingleWeapon.gltf
│   │   │   ├── Characters_Sam.gltf
│   │   │   ├── Characters_Shaun_SingleWeapon.gltf
│   │   │   ├── Characters_Shaun.gltf
│   │   │   ├── Zombie_Arm.gltf
│   │   │   ├── Zombie_Basic.gltf
│   │   │   ├── Zombie_Chubby.gltf
│   │   │   └── Zombie_Ribcage.gltf
│   │   ├── environment
│   │   │   ├── Barrel.gltf
│   │   │   ├── Blood_1.gltf
│   │   │   ├── Blood_2.gltf
│   │   │   ├── Blood_3.gltf
│   │   │   ├── Chest_Special.gltf
│   │   │   ├── Chest.gltf
│   │   │   ├── CinderBlock.gltf
│   │   │   ├── Container_Green.gltf
│   │   │   ├── Container_Red.gltf
│   │   │   ├── Couch.gltf
│   │   │   ├── FireHydrant.gltf
│   │   │   ├── Pallet_Broken.gltf
│   │   │   ├── Pallet.gltf
│   │   │   ├── Pipes.gltf
│   │   │   ├── PlasticBarrier.gltf
│   │   │   ├── Street_4Way.gltf
│   │   │   ├── Street_Straight_Crack1.gltf
│   │   │   ├── Street_Straight_Crack2.gltf
│   │   │   ├── Street_Straight.gltf
│   │   │   ├── Street_T.gltf
│   │   │   ├── Street_Turn.gltf
│   │   │   ├── StreetLights.gltf
│   │   │   ├── TownSign.gltf
│   │   │   ├── TrafficBarrier_1.gltf
│   │   │   ├── TrafficBarrier_2.gltf
│   │   │   ├── TrafficCone_1.gltf
│   │   │   ├── TrafficCone_2.gltf
│   │   │   ├── TrafficLight_1.gltf
│   │   │   ├── TrafficLight_2.gltf
│   │   │   ├── TrashBag_1.gltf
│   │   │   ├── TrashBag_2.gltf
│   │   │   ├── WaterTower.gltf
│   │   │   ├── Wheel.gltf
│   │   │   └── Wheels_Stack.gltf
│   │   ├── vehicles
│   │   │   ├── Vehicle_Pickup_Armored.gltf
│   │   │   ├── Vehicle_Pickup.gltf
│   │   │   ├── Vehicle_Sports_Armored.gltf
│   │   │   ├── Vehicle_Sports.gltf
│   │   │   ├── Vehicle_Truck_Armored.gltf
│   │   │   └── Vehicle_Truck.gltf
│   │   ├── weapon
│   │   │   ├── Axe.gltf
│   │   │   ├── Guitar.gltf
│   │   │   ├── Knife.gltf
│   │   │   ├── Pistol.gltf
│   │   │   ├── Rifle.gltf
│   │   │   ├── Shotgun.gltf
│   │   │   ├── SMG.gltf
│   │   │   ├── Spear.gltf
│   │   │   ├── WoodenBat_Barbed.gltf
│   │   │   └── WoodenBat_Saw.gltf
│   │   └── zombies
│   │       ├── zombie_fast.glb
│   │       ├── zombie_fast.png
│   │       ├── zombie_tank.glb
│   │       ├── zombie_tank.png
│   │       ├── zombie.glb
│   │       └── zombie.png
│   ├── sounds
│   │   ├── hurt.wav
│   │   ├── kill.wav
│   │   ├── music.wav
│   │   ├── pickup.wav
│   │   ├── shot.wav
│   │   └── shotgun.wav
│   ├── app-icon.png
│   └── profile.jpg
├── src
│   ├── screens
│   │   ├── AboutScreen.js
│   │   ├── GameScreen.js
│   │   ├── LoadingScreen.js
│   │   ├── MenuScreen.js
│   │   └── SettingsScreen.js
│   ├── styles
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
├── AGENTS.md
├── App.js
├── app.json
├── eas.json
├── index.js
├── LICENSE
├── metro.config.js
├── package-lock.json
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed on your machine:

- **Node.js** (LTS version recommended) — [Download Node.js](https://nodejs.org/)
- **npm** (included with Node.js)
- **Git** — [Download Git](https://git-scm.com/)
- **Expo Go** app on your Android/iOS phone (for quick local testing), **or** an Android Emulator (via Android Studio)
- **Expo Account & EAS CLI** *(only needed if building an Android `.apk`)*

### 1. Clone the Repository

```bash
git clone [https://github.com/junjoseph12/zombie-survival.git](https://github.com/junjoseph12/zombie-survival.git)
cd zombie-survival
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Verify `metro.config.js`

Ensure `.gltf`, `.glb`, `.png`, and `.jpg` are registered as bundled assets so 3D models load properly:

```js
const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push('glb', 'gltf', 'png', 'jpg');
module.exports = config;
```

### 4. Start the Development Server

```bash
npx expo start
```

> If your phone and PC cannot connect over the same Wi-Fi, run `npx expo start --tunnel` instead.

### 5. Run the Game

- **Physical device:** Open **Expo Go** and scan the QR code displayed in your terminal.
- **Android emulator:** Press **`a`** in the Metro terminal while your emulator is running.
- **Reload after edits:** Press **`r`** in the Metro terminal.

---

## 📦 Building the Production Android APK (EAS Build)

This project is pre-configured with `eas.json` to output a standalone installable `.apk` file.

### 1. Install EAS CLI and Log In

```bash
npm install -g eas-cli
eas login
```

### 2. Link to Your Own Expo Account *(if cloning/forking)*

If you are building under your own Expo account, remove the existing `extra.eas.projectId` field from `app.json`, then run:

```bash
eas init
```

### 3. Ensure ProGuard Rules Are Kept in `app.json`

Release builds use R8/ProGuard minification, which can strip `expo-gl` view constructors used by `@react-three/fiber`. Keep `expo-build-properties` configured in `app.json`:

```json
"plugins": [
  "expo-asset",
  "expo-audio",
  [
    "expo-build-properties",
    {
      "android": {
        "extraProguardRules": "-keep class expo.modules.gl.** { *; }\n-keep class expo.modules.kotlin.views.** { *; }\n-keep class * extends expo.modules.kotlin.views.ExpoView { public <init>(...); }"
      }
    }
  ]
]
```

### 4. Build the APK

```bash
eas build --platform android --profile production
```

When the build completes, EAS will provide a download link and QR code in the terminal to install the `.apk` directly on your Android device.

---

## 🕹️ Controls

| Control | Action |
| --- | --- |
| **Left Joystick** | Move and dodge around the arena |
| **Right Joystick (Hold)** | Auto-aim and fire/swing at the nearest zombie |
| **Right Joystick (Drag)** | Manually aim your weapon |
| **Android Back Button (Menu)** | Opens exit confirmation modal |

---

## 👤 Developer

- **GitHub:** [@junjoseph12](https://github.com/junjoseph12)
