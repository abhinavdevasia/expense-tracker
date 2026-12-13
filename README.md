# Expense Tracker

A simple expense tracker built with HTML, CSS and JavaScript.

## Features
- Add, edit and delete income and expense transactions
- Amount, category, date and description for each transaction
- Total income, total expenses and balance
- Filter by type (income / expense) and category
- Private accounts: sign up and log in; each user sees only their own data
- Data saved in browser Local Storage, encrypted per account (AES-GCM, PBKDF2 key from the password)
- Auto logout after 10 minutes of inactivity
- Export daily and monthly reports as an Excel file (type the month or pick it)
- Responsive layout for desktop and mobile, with light and dark mode

## Run locally
Open `index.html` in a browser.

## Tech
HTML5, CSS3, vanilla JavaScript, [SheetJS](https://sheetjs.com/) (loaded from cdnjs) for Excel export.

## Security notes
- Passwords are never stored. Each account has a random data key that encrypts its transactions (AES-GCM). That key is stored locked by the password (PBKDF2) and, separately, by a recovery key shown once at sign-up.
- **Forgot password?** Use the recovery key on the login screen to set a new password. The data is kept, and a new recovery key is issued. A logged-in user can also create a new recovery key at any time.
- "Stay signed in on this tab" keeps you logged in through a page refresh. It is cleared when the tab is closed, on logout, or after 10 minutes of inactivity.
- Data stays in the browser on one device; there is no sync between devices. If both the password and the recovery key are lost, the data cannot be recovered.
- This protects data from other people using the same browser. For accounts that work across devices, use a backend (for example Firebase Authentication with Firestore security rules, or Supabase).
