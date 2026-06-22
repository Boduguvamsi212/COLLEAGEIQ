# CollegeIQ - College Discovery & Decision Platform

**CollegeIQ** is a production-grade Web App MVP built for the **Full Stack Engineer Track** (AI Software Engineer Internship). It is designed to assist students in discovering, comparing, and predicting college admission chances based on historical competitive exam cutoffs.

It features a high-performance **Next.js (App Router)** frontend styled with a modern, glassmorphic space-dark design theme, integrated with a local database via **Prisma ORM** and **SQLite**.

---

## 🌟 Key Features

1. **Interactive College Catalog**:
   - Filter colleges by type (IIT, NIT, Private, Central), state/location, average fees, rating, and stream.
   - Live query searching for names or locations.
2. **Side-by-Side Comparison Tool**:
   - Select and compare up to 3 colleges at the same time.
   - Comprehensive metrics breakdown: ratings, annual fees, established year, location, and placement metrics.
   - **CSV Export**: Instantly download the comparison spec sheet.
3. **Admission Cutoff Predictor Engine**:
   - Enter your competitive exam score/rank (JEE Main, JEE Advanced, NEET, CAT, BITSAT) and category (General, OBC, SC, ST, EWS).
   - Returns a grouped college list with admission probabilities (**High**, **Medium**, or **Low** chance) matching 2025 cutoff statistics.
4. **Scoped Student Reviews & Analytics**:
   - Interactive testimonials panel featuring overall star-rating breakdowns and score averages across separate parameters (Academics, Placements, Campus Life).
5. **Community Q&A Forum Threads**:
   - Ask questions about specific colleges, read alumni answers, and cast upvotes.
6. **Secure Session Authentication**:
   - Custom database-backed signup and login utilizing `bcryptjs` password hashing and `jsonwebtoken` sessions transmitted via secure HttpOnly cookies.
7. **User Bookmarks & Template Dashboard**:
   - Track bookmarked institutions, review your history, and manage saved comparisons.
8. **Live Notifications Bell**:
   - Clickable notification indicator in both desktop and mobile header views showing welcome notifications, database seeding updates, and predictor hints.

---

## 🛠️ Technology Stack

- **Framework**: Next.js 16.2 (App Router)
- **Library**: React 19
- **Database**: SQLite (zero-config, self-contained local storage)
- **ORM**: Prisma Client v6
- **Styling**: Tailwind CSS v4 & custom CSS variables (Space-Dark glassmorphism theme)
- **Icons**: Lucide React
- **Auth**: Custom JWT session system with HttpOnly cookie transport

---

## 🚀 Local Installation & Running Guide

Follow these simple steps to run the application locally on your machine.

### Prerequisites
Make sure you have [Node.js (v18.x or later)](https://nodejs.org/) installed.

### 1. Clone & Enter Repository
```bash
git clone https://github.com/Boduguvamsi212/COLLEAGEIQ.git
cd COLLEAGEIQ
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Environment Variables
Create a file named `.env` in the root of the project directory and insert the database path:
```env
DATABASE_URL="file:./dev.db"
```
*(The custom authentication uses a secure fallback key for `JWT_SECRET` out of the box, so you do not need to configure extra secrets).*

### 4. Create and Sync Database
Generate the Prisma Client and create the SQLite database schema matching models:
```bash
npx prisma db push
```

### 5. Seed the Database
Populate the SQLite database with rich mock data for 17 top universities (IITs, NITs, AIIMS, IIMs, VIT, CMC, etc.) including historic courses, cutoffs, placements, Q&As, and student reviews:
```bash
npx tsx prisma/seed.ts
```

### 6. Run the Application
Start the local development server:
```bash
npm run dev
```

The application will be live at:
👉 **[http://localhost:3000](http://localhost:3000)**

---

## 🔑 Login Credentials for Testing

To test bookmarks, submitting reviews, saving comparisons, or asking questions on forums, you can sign in using these pre-seeded accounts:

* **Student Account**:
  - **Email**: `student@collegeiq.com`
  - **Password**: `password123`
* **Admin Account**:
  - **Email**: `admin@collegeiq.com`
  - **Password**: `password123`
