# Cinema Function and Ticket Booking System SPA

This is a Single Page Application (SPA) built with Vanilla JavaScript, Vite, and TailwindCSS[cite: 1, 2]. The application manages movie schedules ("funciones") and ticket reservations.

---

## General Description

This project is a web platform for a cinema chain. Normal users can view the movie billboard and book tickets. Administrators can manage movie functions and check all reservations.

The main objectives are:

- SPA Architecture (No page reload)[cite: 1, 2]
- Authentication and Session Persistence with LocalStorage
- Role Management (Admin and User)[cite: 1, 2]
- Route Protection (Guards)[cite: 2]
- REST API consumption with JSON Server[cite: 2]

---

## Test Accounts

You can login using these credentials from the `db.json` file[cite: 2]:

- **Administrator:**
  - **Email:** `admin@test.com`[cite: 2]
  - **Password:** `A123456`
  - **Role:** admin[cite: 1, 2]

- **Normal User:**
  - **Email:** `user@test.com`[cite: 2]
  - **Password:** `A123456`
  - **Role:** user[cite: 1, 2]

---

## Estructure the Project

```text
.
├── db.json
├── index.html
├── package.json
├── package-lock.json
├── public
│   ├── favicon.svg
│   └── icons.svg
├── README.md
├── src
│   ├── api
│   │   └── http.js
│   ├── assets
│   │   ├── hero.png
│   │   ├── javascript.svg
│   │   └── vite.svg
│   ├── components
│   │   ├── ReservationCard.js
│   │   └── Sidebar.js
│   ├── controllers
│   │   ├── home.controller.js
│   │   └── login.controller.js
│   ├── main.js
│   ├── router
│   │   └── router.js
│   ├── services
│   │   └── reservation.service.js
│   ├── style.css
│   ├── utils.js
│   └── views
│       ├── homeView.js
│       ├── loginView.js
│       ├── notFound.js
│       └── reservationFormView.js
└── vite.config.js

```

---

## How to Run the Project

Follow these steps to run the application[cite: 2]:

### 1. Install Dependencies

```bash
npm install
```

### 2. Run the db.json

```bash
npx json-server db.json
```

### 3. Run the Project

```bash
npm run dev
```
