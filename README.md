# CampusHub 🎓
> *The Central Operating System for Campus Communities*

CampusHub is a modern, full-stack web application designed to streamline the management of student clubs, events, and campus communities. It bridges the gap between students, club leaders, and faculty administration.

## 🚀 Key Features

### 🏛️ Club Management
- **Digital Club Presence**: Dedicated pages for every club with banners, logos, and success stories.
- **Admin Dashboard**: Powerful tools for Club Presidents and Faculty to manage rosters and settings.
- **Role-Based Access Control (RBAC)**: Secure hierarchy (Student -> Club Admin -> Faculty -> Super Admin).

### 📅 Event Orchestration
- **Seamless Scheduling**: Create and manage events with ease.
- **RSVP System**: Smart attendance tracking with automated **Waiting Lists** when capacity is full.
- **Calendar Integration**: Visual timeline of upcoming campus activities.

### 👥 Membership & Growth
- **Digital Recruitment**: Students can apply to join clubs directly through the platform.
- **Application Workflow**: Leaders can review skills, accept, or reject membership requests.
- **Leadership Transfer**: Smooth tools for promoting members and transferring presidential duties.

---

## 🛠️ Technology Stack

- **Frontend**: React.js, TailwindCSS, Lucide Icons, Vite
- **Backend**: Node.js, Express.js
- **Database**: SQLite (Dev) / PostgreSQL (Prod), Prisma ORM
- **Authentication**: JWT, BCrypt

---

## 🏁 Getting Started

### Prerequisites
- Node.js (v18+)
- Git

### Installation

1. **Clone the Repository**
   ```bash
   git clone https://github.com/VedantVSonawane/CampusHub.git
   cd CampusHub
   ```

2. **Setup Server (Backend)**
   ```bash
   cd server
   npm install
   npx prisma migrate dev --name init  # Initialize Database
   node seed.js                        # (Optional) Seed with demo data
   npm run dev
   ```
   > Server runs on `http://localhost:3000`

3. **Setup Client (Frontend)**
   ```bash
   cd client
   npm install
   npm run dev
   ```
   > Client runs on `http://localhost:5173`

---

## 🔐 Default Demo Credentials

If you seeded the database, use these accounts to tour the platform:

| Role | Email | Password |
|------|-------|----------|
| **Faculty / Admin** | `admin@pcu.edu` | `admin123` |
| **Student** | `student@pcu.edu` | `student123` |

---

## 📸 Project Status
*Currently in active development for PCU.*
