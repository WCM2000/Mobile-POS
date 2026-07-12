# Mobile POS (Point of Sale) System

A modern, offline-first Mobile Point of Sale (POS) application built with React Native (Expo). This system allows businesses to manage inventory, process sales, and print thermal receipts directly from a mobile device — all data lives on-device, so it works with no internet connection and no server to run.

## 🚀 Features

- **🏠 Dashboard**: Real-time overview of today's revenue, transactions, low stock, and recent invoices.
- **🛒 POS Billing**: Easy-to-use interface for processing customer orders and payments.
- **📦 Inventory & Customer Management**: Track products, stock levels, pricing, and customer profiles.
- **🖨️ Thermal Printing**: Support for thermal receipt printers via Bluetooth.
- **🔐 Login & Cashier Tracking**: Local login accounts, with every sale tagged to the cashier who processed it.
- **💾 Offline-First Storage**: All data (products, customers, invoices) is stored on-device in SQLite — no backend required.
- **📤 Backup & Restore**: Export/import invoices by date, or a full backup (products + customers + invoices) as a shareable JSON file.
- **🔄 State Management**: Robust state handling using Redux Toolkit, with settings persisted across restarts.
- **📱 Cross-Platform**: Runs on Android and iOS thanks to Expo.

## 🛠️ Tech Stack

- **Framework**: React Native (Expo SDK 51)
- **Navigation**: React Navigation (Bottom Tabs)
- **State Management**: Redux Toolkit
- **Local Database**: SQLite (`expo-sqlite`)
- **Styling**: React Native StyleSheet

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or newer)
- [Expo Go](https://expo.dev/go) app on your mobile device (for testing)

---

## ⚙️ Installation & Setup

### 1. Clone the repository
```bash
git clone https://github.com/your-username/mobile-pos.git
cd mobile-pos
```

### 2. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   *Note: Use `--legacy-peer-deps` to handle older native printer libraries.*
   ```bash
   npm install --legacy-peer-deps
   ```
3. Start the Expo server:
   ```bash
   npm start
   ```

---

## 📱 Running the App

1. Ensure your mobile device and computer are on the **same Wi-Fi network** (only needed for the Expo Go connection — the app itself works fully offline once loaded).
2. Scan the QR code displayed in the terminal using the **Expo Go** app.
3. If you face issues with Expo Go version mismatch (e.g., Device has SDK 54 but project is SDK 51), you can upgrade the project by running:
   ```bash
   npx expo install expo@latest --fix
   ```

---

## 📂 Project Structure

```text
frontend/
├── src/
│   ├── navigation/  # React Navigation setup
│   ├── redux/       # Store and slices (cart, settings, auth)
│   ├── screens/      # Main application screens
│   ├── services/     # Local DB, auth, printer, backup/export logic
│   └── utils/        # Helper functions
├── App.tsx           # Root component
└── app.json          # Expo configuration
```

## 🤝 Contributing
Feel free to fork this project, submit issues, or create pull requests to improve the system!

## 📄 License
This project is licensed under the ISC License.
