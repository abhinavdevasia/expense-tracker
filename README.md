
# 💰 Secure Expense Tracker

A privacy-focused personal expense management application built with **HTML, CSS and Vanilla JavaScript**. Manage income and expenses, track your financial balance, filter transactions and generate Excel reports through a clean, responsive interface.

### 🔐 What Makes It Special?

Unlike a basic expense tracker, this application uses **client-side encryption** to protect financial records stored in the browser. It implements AES-256-GCM encryption, PBKDF2-based key derivation and a recovery-key mechanism without requiring a backend server or database.

## ✨ Features

### 💳 Expense & Income Management
- Add, edit and delete income and expense transactions.
- Organize transactions using predefined categories.
- Record transaction amounts, dates and descriptions.
- Validate transaction details before saving.
- Confirmation before deleting transactions.

### 📊 Financial Dashboard
- Real-time income and expense calculations.
- Automatic balance calculation.
- Transaction history with category icons.
- Filter transactions by type and category.

### 📥 Excel Report Generation
Export monthly financial records into an Excel workbook containing three sheets:

- **Daily:** Daily income, expenses and net balance.
- **Monthly:** Monthly income, expenses and balance.
- **Transactions:** Detailed transaction records.

### 🎨 User Interface
- Modern gradient and glass-style design.
- Responsive desktop and mobile layouts.
- Automatic dark mode based on system preferences.
- Smooth animations and interactive components.
- Reduced-motion accessibility support.

## 🔐 Security & Privacy

Security is one of the core aspects of this application.

| Security Feature | Implementation |
|---|---|
| Data Encryption | AES-256-GCM |
| Password Key Derivation | PBKDF2 with SHA-256 |
| Key Derivation Iterations | 310,000 |
| Random Salt | 16 bytes |
| Encryption IV | Random 12 bytes |
| Data Encryption Key | Random 256-bit key |
| Recovery Mechanism | Unique recovery key |
| Login Protection | 5 failed attempts, 30-second lockout |
| Session Management | 10-minute inactivity timeout |

### Additional Security Mechanisms
- Separate encrypted transaction vaults for individual accounts.
- Passwords and recovery keys are not stored directly.
- Data Encryption Key protected using password-derived and recovery-key-derived keys.
- Password reset without re-encrypting existing transactions.
- Recovery key replacement after password reset.
- Optional session persistence within the current browser tab.
- AES-GCM authentication to detect modified encrypted data.

**Privacy:** Transaction records are encrypted before being saved in browser Local Storage. No backend database or external authentication server is required.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive design |
| JavaScript (ES6+) | Application functionality |
| Web Crypto API | Cryptographic operations |
| PBKDF2-SHA-256 | Password-based key derivation |
| AES-256-GCM | Data encryption |
| Local Storage | Encrypted data persistence |
| Session Storage | Session management |
| SheetJS | Excel report generation |

## ⚙️ How It Works

1. **Account Creation:** Users register with a username and password. An encryption key and recovery key are generated.
2. **Authentication:** PBKDF2 processes the password to derive a key that unlocks the protected Data Encryption Key.
3. **Transaction Management:** Users add, edit, delete and filter financial records.
4. **Secure Storage:** Transaction data is encrypted using AES-GCM before being saved in Local Storage.
5. **Recovery:** Users can reset their password using their recovery key without losing existing financial records.
6. **Report Generation:** Monthly transaction data is exported into a three-sheet Excel workbook.

## 📁 Project Structure

```text
expense-tracker/
│
├── index.html      # Application structure and interface
├── style.css       # Styling and responsive design
├── script.js       # Application logic and encryption
└── README.md       # Project documentation
```

## 🚀 Getting Started

### Prerequisites
- A modern web browser.
- Internet connection for loading the SheetJS library.
- HTTPS or localhost for Web Crypto API functionality.

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/<your-username>/expense-tracker.git
```

**2. Navigate to the project directory**

```bash
cd expense-tracker
```

**3. Start a local server**

```bash
python3 -m http.server 8000
```

**4. Open in your browser**

```text
http://localhost:8000
```

Create an account, securely save your recovery key and start managing your finances.

## 🛡️ Security Considerations

- Account and transaction data are stored locally in the browser.
- There is no cloud synchronization or server-side authentication.
- Login attempt restrictions are client-side and can be bypassed.
- An unlocked browser session can access decrypted financial records.
- Clearing browser data may permanently delete stored records.
- Losing both the password and recovery key makes encrypted data unrecoverable.

**Note:** This project demonstrates client-side data protection and is not a professionally audited financial security system.

## 🔮 Future Improvements

- Two-factor authentication and passkey support.
- Secure cloud storage and multi-device synchronization.
- Encrypted backup and data restoration.
- Interactive financial charts and spending analytics.
- Monthly budgets and expense alerts.
- Recurring transactions and custom categories.
- PDF and CSV report generation.
- Multi-currency support.
- Progressive Web App (PWA) and offline functionality.
- Automated security and application testing.

## 👨‍💻 Author

Developed as a personal web development and application security project.

**Core Focus:** Personal Finance Management | Client-Side Encryption | Web Application Security

---

⭐ If you find this project useful, consider giving the repository a star!
