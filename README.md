# 🎓 StudentSphere – Smart Student Management System

StudentSphere is a modern, full-stack Student Management System designed to simplify student registration, record management, and academic data organization through a clean and user-friendly dashboard.

## 🚀 Live Demo

**Website:** https://student-sphere-five.vercel.app

## ✨ Features

- **Dashboard:** Overview of student statistics and department analytics.
- **Student Registration:** Add new student records with personal and academic details.
- **Student Management:** View, edit, and delete student information.
- **Search & Filtering:** Find students using search and department filters.
- **Student Details:** View complete student profiles.
- **Analytics:** Visualize student distribution and registration growth.
- **CSV Export:** Download student records.
- **Notifications:** View registration-related notifications.
- **Database Integration:** Store student records using Neon PostgreSQL.

## 🛠️ Tech Stack

### Frontend
- React.js
- JavaScript
- Vite
- HTML5
- CSS3

### Backend
- Node.js
- Express.js
- REST API

### Database
- Neon PostgreSQL

### Deployment & Tools
- Vercel
- Git
- GitHub
- Visual Studio Code

## 📂 Project Structure

```text
StudentSphere/
│
├── public/
├── src/
│   ├── components/
│   ├── App.jsx
│   ├── main.jsx
│   └── style.css
│
├── server/
│   ├── index.js
│   └── package.json
│
├── index.html
├── package.json
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/vino251107-ops/StudentSphere.git
```

### 2. Navigate to the project

```bash
cd StudentSphere
```

### 3. Install frontend dependencies

```bash
npm install
```

### 4. Install backend dependencies

```bash
cd server
npm install
```

### 5. Configure environment variables

Create a `.env` file inside the `server` folder.

```env
DATABASE_URL=your_neon_database_connection_string
PORT=5000
```

Never share your database credentials or commit your `.env` file to GitHub.

### 6. Start the backend

```bash
node index.js
```

### 7. Start the frontend

Open another terminal in the project root:

```bash
npm run dev
```

Open the local development URL shown in the terminal.

## 🗄️ Database

StudentSphere uses Neon PostgreSQL to store student information.

Student records include:

- Student ID
- Full Name
- Email
- Phone Number
- Department
- Academic Year
- Gender
- Registration Date

## 🎯 Project Objective

The main objective of StudentSphere is to provide an efficient and user-friendly platform for managing student information digitally while reducing manual record management.

## 👩‍💻 Developer

**Vinodhini S**

- GitHub: [vino251107-ops](https://github.com/vino251107-ops)
- Project: [StudentSphere](https://github.com/vino251107-ops/StudentSphere)
- Live Demo: [StudentSphere Website](https://student-sphere-five.vercel.app)

## 📌 Future Enhancements

- Admin authentication and authorization
- Advanced student performance analytics
- PDF report generation
- Role-based dashboard
- Improved data validation

---

⭐ If you find this project useful, consider giving the repository a star!

**Built with dedication as a Full-Stack Development Project.**
