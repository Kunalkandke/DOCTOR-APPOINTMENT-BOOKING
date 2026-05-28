# 🏥 MediBook — Doctor Appointment Booking System

A full-stack doctor appointment booking platform built with React, Node.js, Express, and MongoDB. Features a light glassmorphism UI, animated logo, slot-based booking, booking history, and a full admin panel.

---

## ✨ Features

### 👤 Patient Features
- Browse and search doctors by name or specialty
- View doctor profiles with ratings, experience, fees, and bio
- Select appointment date from next 14 days
- Real-time slot availability (booked slots are greyed out)
- Book appointments with optional reason
- View full booking history with status tracking
- Cancel pending/confirmed appointments

### 👨‍⚕️ Doctor Management
- Doctor listing with specialty, rating, experience, fees
- Working days and hours configuration
- Slot duration per doctor (default 30 min)
- Admin can add, view, and deactivate doctors

### ⚙️ Admin Panel
- Dashboard with total stats (patients, doctors, appointments, revenue)
- Visual breakdown of appointment statuses
- Manage all appointments — update status (pending → confirmed → completed → cancelled)
- Add new doctors via form
- View registered patients
- One-click demo data seeder

### 🔐 Auth
- JWT-based authentication
- Role-based access (patient / admin)
- Protected routes on both frontend and backend

---

## 🛠️ Tech Stack

| Layer     | Technology              |
|-----------|------------------------|
| Frontend  | React 18, React Router v6 |
| Styling   | CSS Glassmorphism, Google Fonts (Sora + DM Sans) |
| Backend   | Node.js, Express.js     |
| Database  | MongoDB + Mongoose      |
| Auth      | JWT + bcryptjs          |
| Toasts    | react-hot-toast         |
| Date Util | moment.js, date-fns     |

---

## 📁 Project Structure

```
doctor-booking/
├── backend/
│   ├── models/
│   │   ├── User.js           # Patient/Admin user schema
│   │   ├── Doctor.js         # Doctor profile schema
│   │   └── Appointment.js    # Booking schema with slot index
│   ├── routes/
│   │   ├── auth.js           # Register, login, profile
│   │   ├── doctors.js        # CRUD for doctors
│   │   ├── appointments.js   # Book, list, cancel
│   │   ├── slots.js          # Available slot generation
│   │   └── admin.js          # Stats, seed, patient list
│   ├── middleware/
│   │   └── auth.js           # JWT protect + adminOnly
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.js / .css      # Animated logo, responsive nav
    │   │   └── DoctorCard.js / .css  # Doctor listing card
    │   ├── context/
    │   │   └── AuthContext.js        # Global auth state
    │   ├── pages/
    │   │   ├── Home.js / .css        # Landing with hero, stats, CTA
    │   │   ├── Doctors.js / .css     # Browse + filter page
    │   │   ├── DoctorDetail.js / .css # Slot booking flow
    │   │   ├── Login.js / Register.js / Auth.css
    │   │   ├── MyAppointments.js / .css # Patient history
    │   │   └── AdminPanel.js / .css  # Full admin UI
    │   ├── utils/
    │   │   └── api.js                # Axios with auto token + 401 handler
    │   ├── App.js
    │   ├── App.css                   # Global styles + design tokens
    │   └── index.js
    ├── .env.example
    └── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v16+ ([Download](https://nodejs.org))
- **MongoDB** running locally OR a MongoDB Atlas URI
- **npm** or **yarn**

---

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/your-username/doctor-booking.git
cd doctor-booking
```

---

### 2️⃣ Set Up the Backend

```bash
cd backend
npm install
```

Create your `.env` file:

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/doctor_booking
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
NODE_ENV=development
ADMIN_EMAIL=admin@medibook.com
ADMIN_PASSWORD=Admin@123
```

> 💡 For MongoDB Atlas: replace `MONGO_URI` with your Atlas connection string, e.g.:
> `mongodb+srv://username:password@cluster.mongodb.net/doctor_booking`

Start the backend:

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

You should see:
```
✅ MongoDB Connected
🚀 Server running on port 5000
```

---

### 3️⃣ Create the Admin User

Since there's no auto-seed for admin, manually insert one via MongoDB shell or Compass:

**Option A — Using mongosh:**
```bash
mongosh
use doctor_booking
db.users.insertOne({
  name: "Admin",
  email: "admin@medibook.com",
  password: "$2a$12$...",  # bcrypt hash of Admin@123
  role: "admin",
  createdAt: new Date()
})
```

**Option B — Register then update role:**
1. Register at `http://localhost:3000/register` with `admin@medibook.com`
2. In MongoDB: `db.users.updateOne({ email: "admin@medibook.com" }, { $set: { role: "admin" } })`

**Option C — Use the provided seed script:**
```bash
cd backend
node -e "
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();
mongoose.connect(process.env.MONGO_URI).then(async () => {
  const User = require('./models/User');
  const hash = await bcrypt.hash('Admin@123', 12);
  await User.findOneAndUpdate(
    { email: 'admin@medibook.com' },
    { name: 'Admin', email: 'admin@medibook.com', password: hash, role: 'admin' },
    { upsert: true }
  );
  console.log('Admin created!');
  process.exit(0);
});
"
```

---

### 4️⃣ Set Up the Frontend

```bash
cd ../frontend
npm install
```

Create your `.env` file:

```bash
cp .env.example .env
```

Edit `.env`:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm start
```

App opens at **http://localhost:3000** 🎉

---

### 5️⃣ Seed Demo Doctor Data

After logging in as admin:

1. Go to **Admin Panel** → click **"🌱 Seed Demo Doctors"**
2. 6 demo doctors (Cardiologist, Dermatologist, Orthopedic, Pediatrician, Neurologist, Gynecologist) will be added

---

## 🔌 REST API Reference

### Auth
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register patient | Public |
| POST | `/api/auth/login` | Login | Public |
| GET | `/api/auth/profile` | Get my profile | Patient |
| PUT | `/api/auth/profile` | Update profile | Patient |

### Doctors
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/doctors` | List all doctors (filter: specialty, search) | Public |
| GET | `/api/doctors/:id` | Get single doctor | Public |
| GET | `/api/doctors/meta/specialties` | All specialties | Public |
| POST | `/api/doctors` | Add doctor | Admin |
| PUT | `/api/doctors/:id` | Update doctor | Admin |
| DELETE | `/api/doctors/:id` | Deactivate doctor | Admin |

### Slots
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/slots/:doctorId?date=YYYY-MM-DD` | Get available slots | Public |

### Appointments
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/appointments` | Book appointment | Patient |
| GET | `/api/appointments/my` | My appointments | Patient |
| GET | `/api/appointments/:id` | Single appointment | Patient/Admin |
| PUT | `/api/appointments/:id/cancel` | Cancel | Patient/Admin |
| PUT | `/api/appointments/:id/status` | Update status | Admin |

### Admin
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/admin/stats` | Dashboard stats | Admin |
| GET | `/api/admin/appointments` | All appointments | Admin |
| GET | `/api/admin/patients` | All patients | Admin |
| POST | `/api/admin/seed` | Seed demo doctors | Admin |

---

## 🌐 Environment Variables

### Backend — `.env`

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `MONGO_URI` | MongoDB connection URI | `mongodb://localhost:27017/doctor_booking` |
| `JWT_SECRET` | JWT signing secret (keep this secret!) | `a_very_long_random_string` |
| `NODE_ENV` | Environment | `development` or `production` |

### Frontend — `.env`

| Variable | Description | Example |
|----------|-------------|---------|
| `REACT_APP_API_URL` | Backend API base URL | `http://localhost:5000/api` |

---

## 🎨 Design System

- **Theme**: Light glassmorphism with frosted glass cards
- **Primary Color**: `#2563EB` (Blue)
- **Accent**: `#06B6D4` (Cyan), `#8B5CF6` (Purple)
- **Fonts**: `Sora` (headings) + `DM Sans` (body)
- **Logo**: Animated floating + pulse ring effect
- **Cards**: `backdrop-filter: blur(20px)` with subtle borders

---

## 🛡️ Security Notes

- Passwords hashed with bcrypt (salt rounds: 12)
- JWT expires in 7 days
- Protected routes on both frontend and API
- Mongoose unique index prevents double booking
- Admin-only endpoints protected by role middleware

---

## 📦 Available Scripts

### Backend
```bash
npm run dev    # nodemon — auto reload on save
npm start      # production start
```

### Frontend
```bash
npm start      # dev server at localhost:3000
npm run build  # production build in /build
```

---

## 🔧 Troubleshooting

| Problem | Fix |
|---------|-----|
| `MongoDB connection error` | Check `MONGO_URI` in `.env`, ensure MongoDB is running |
| `401 Unauthorized` | Token expired — log out and log in again |
| `CORS error` | Confirm `REACT_APP_API_URL` points to backend and CORS allows `localhost:3000` |
| `Port already in use` | Change `PORT` in backend `.env` |
| Slots not showing | Ensure doctor's `availableDays` includes the selected day |
| Admin panel locked | Ensure user's `role` in DB is `"admin"` |

---

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit changes: `git commit -m 'Add your feature'`
4. Push: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📄 License

MIT License — free to use and modify.

---

**Built with ❤️ using React + Node.js + MongoDB**
