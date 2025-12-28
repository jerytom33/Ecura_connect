# Multi-Vendor Clinic CRM & WhatsApp Automation System

> **Production-ready multi-tenant clinic management platform** powered by Neon DB with WhatsApp integration, role-based access control, and comprehensive admin features.

## 🎯 System Overview

This system transforms a single-clinic WhatsApp CRM into a **complete multi-vendor platform** where:
- **Super Admins** manage multiple clinics, doctors, services, and content
- **Clinic Admins** manage their specific clinic
- **Doctors** manage their schedules, appointments, and patient visits
- **Patients** interact via WhatsApp (auto-lead creation, booking, reminders)

---

## ✨ Key Features

### **Multi-Tenancy**
- Complete data isolation per clinic (`clinic_id` on all tables)
- Subscription plan management (FREE, BASIC, PROFESSIONAL, ENTERPRISE)
- Clinic-specific settings (timezone, currency, working hours)

### **Role-Based Access Control**
- **SUPER_ADMIN**: Full platform access (all clinics)
- **CLINIC_ADMIN**: Single clinic management
- **DOCTOR**: Personal dashboard, schedule, visits only
- **STAFF**: Limited access (future)
- **PATIENT**: Patient portal (future)

### **Super Admin Panel** (26 Features)
- Dashboard with analytics
- Clinics CRUD
- Doctors management & assignment  
- Services & Categories
- Doctor Schedules (weekly configuration)
- Patients management
- Appointments oversight
- Visits tracking
- CMS: Sliders, FAQs, Testimonials, Pages
- Settings: Currencies, Countries, States, Cities
- Roles & Permissions

### **Doctor Panel** (5 Features)
- Personal dashboard (today's appointments, stats)
- My schedule management (set availability)
- Visits: Create detailed patient records (symptoms, diagnosis, treatment)
- Appointments list
- Google Calendar integration (future)

### **WhatsApp Integration** (Original Feature - Maintained)
- Direct Cloud API webhook integration
- Auto-create leads from unknown numbers
- Intent detection (booking keywords)
- Auto-convert leads to patients
- 360° patient timeline
- No-show detection & WhatsApp recall
- Prescription refill reminders

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────┐
│           Multi-Vendor Clinic CRM               │
├─────────────────────────────────────────────────┤
│                                                 │
│  Frontend (Next.js 14)                         │
│  ├── /login (role-based routing)              │
│  ├── /admin/* (Super Admin + Clinic Admin)    │
│  └── /doctor/* (Doctor Panel)                 │
│                                                 │
├─────────────────────────────────────────────────┤
│                                                 │
│  Backend (NestJS)                              │
│  ├── Auth Module (JWT + bcrypt)               │
│  ├── Admin Module                             │
│  │   ├── Clinics                              │
│  │   ├── Doctors                              │
│  │   ├── Services                             │
│  │   ├── Schedules                            │
│  │   └── CMS                                  │
│  ├── Doctor Module                            │
│  │   ├── Dashboard                            │
│  │   ├── Schedule                             │
│  │   └── Visits                               │
│  └── CRM Modules (Original)                   │
│      ├── WhatsApp                             │
│      ├── Booking                              │
│      └── Automation                           │
│                                                 │
├─────────────────────────────────────────────────┤
│                                                 │
│  Database (Neon PostgreSQL)                    │
│  ├── Multi-Vendor Tables (20+)                │
│  │   ├── clinics, users, roles                │
│  │   ├── doctors, specializations             │
│  │   ├── services, service_categories         │
│  │   ├── doctor_schedules, visits             │
│  │   ├── cms_* (4 tables)                     │
│  │   └── countries, states, cities, currencies│
│  └── Original CRM Tables (7)                  │
│      ├── contacts (LEAD/PATIENT)              │
│      ├── interactions (timeline)              │
│      ├── appointments (CRM states)            │
│      └── prescriptions, clinical_notes        │
│                                                 │
└─────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Neon DB account ([console.neon.tech](https://console.neon.tech))
- WhatsApp Cloud API credentials (optional)

### 1. Clone & Install

```bash
cd clinic-crm-neon
npm install
```

### 2. Environment Setup

Create `.env` file in root:

```env
# Neon DB (REQUIRED)
DATABASE_URL="postgresql://user:password@ep-xxx-pooler.neon.tech/neondb?sslmode=require"
DIRECT_URL="postgresql://user:password@ep-xxx.neon.tech/neondb?sslmode=require"

# Authentication
JWT_SECRET="your-super-secret-jwt-key-change-in-production"

# WhatsApp Cloud API (Optional - for WhatsApp features)
WHATSAPP_ACCESS_TOKEN="EAAxxxxx"
WHATSAPP_PHONE_NUMBER_ID="123456789"
WHATSAPP_WEBHOOK_VERIFY_TOKEN="your-webhook-secret"

# Application
NODE_ENV="development"
PORT=3001
NEXT_PUBLIC_API_URL="http://localhost:3001"
```

### 3. Database Setup

```bash
# Push schema to Neon DB
cd backend
npm run db:push

# Seed super admin user (create manually or via script)
# Will provide seeding script below
```

### 4. Run Development Servers

```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev
```

Access the application:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001

---

## 📊 Database Schema

### Multi-Vendor Core Tables

| Table | Description |
|-------|-------------|
| `clinics` | Tenant isolation, subscription management |
| `users` | Unified authentication (all user types) |
| `roles` | Custom permissions per clinic |
| `doctors` | Extended doctor profiles |
| `specializations` | Medical specialties |
| `services` | Clinic offerings & pricing |
| `service_categories` | Service organization |
| `doctor_schedules` | Weekly availability slots |
| `visits` | Detailed consultation records |
| `enquiries` | Website contact forms |
| `subscribers` | Newsletter signups |

### CMS Tables
- `cms_pages` - Dynamic website pages
- `cms_sliders` - Homepage banner slides
- `cms_faqs` - Frequently asked questions
- `cms_testimonials` - Patient reviews

### Settings Tables
- `countries`, `states`, `cities` - Location hierarchy
- `currencies` - Multi-currency support

### Original CRM Tables (Maintained)
- `contacts` - LEAD/PATIENT unified table
- `interactions` - Complete communication timeline
- `appointments` - Booking with CRM lifecycle states
- `prescriptions` - Medication records
- `clinical_notes` - Doctor observations
- `crm_tasks` - Automated follow-ups

---

## 🔐 Authentication Flow

1. User visits `/login`
2. Submits email + password
3. Backend validates & generates JWT with:
   ```json
   {
     "sub": userId,
     "email": "user@example.com",
     "role": "SUPER_ADMIN",
     "clinicId": 1
   }
   ```
4. Frontend stores token in localStorage
5. Auto-routes based on role:
   - `SUPER_ADMIN` | `CLINIC_ADMIN` → `/admin/dashboard`
   - `DOCTOR` → `/doctor/dashboard`
6. All API calls include: `Authorization: Bearer <token>`
7. Backend guards verify permissions

---

## 🎨 UI Walkthrough

### Admin Panel (`/admin/*`)

**Layout:**
- Dark sidebar (slate-900) with orange accents
- Two-column navigation grid (26 menu items)
- Role-based menu visibility

**Key Pages:**
- **Dashboard**: KPIs (clinics, doctors, patients, appointments)
- **Clinics**: Table view + Add modal
- **Doctors**: Full profile table with specializations
- **Services**: Service catalog with pricing
- **Schedules**: Weekly doctor availability
- **CMS/Sliders**: Homepage slider management

### Doctor Panel (`/doctor/*`)

**Layout:**
- Simplified sidebar (5 menu items)
- Clean, professional design

**Key Pages:**
- **Dashboard**: Today's appointments, personal stats
- **Schedule**: Weekly view with availability toggle
- **Visits**: Create detailed patient records (symptoms, diagnosis, treatment)

---

## 🔌 API Endpoints

### Authentication
```
POST /auth/login
POST /auth/register
POST /auth/change-password
```

### Admin - Clinics
```
GET    /admin/clinics
POST   /admin/clinics
GET    /admin/clinics/:id
PUT    /admin/clinics/:id
DELETE /admin/clinics/:id (soft delete)
GET    /admin/clinics/:id/stats
```

### Admin - Doctors
```
GET  /admin/doctors?clinicId=1
POST /admin/doctors
GET  /admin/doctors/:id
PUT  /admin/doctors/:id
POST /admin/doctors/:id/assign-clinic
```

### Admin - Services
```
GET    /admin/services
GET    /admin/services/categories
POST   /admin/services
POST   /admin/services/categories
```

### Admin - Schedules
```
GET  /admin/schedules/doctor/:doctorId
POST /admin/schedules
POST /admin/schedules/bulk-weekly
PUT  /admin/schedules/:id
```

### Admin - CMS
```
GET    /admin/cms/sliders
GET    /admin/cms/faqs
GET    /admin/cms/testimonials
GET    /admin/cms/pages
POST   /admin/cms/sliders
...
```

### Doctor Panel
```
GET  /doctor/dashboard/stats
GET  /doctor/dashboard/today-appointments
GET  /doctor/schedule
POST /doctor/schedule
PUT  /doctor/schedule/:id/toggle
GET  /doctor/visits
POST /doctor/visits
PUT  /doctor/visits/:id
```

### Original WhatsApp CRM
```
GET  /contacts
GET  /contacts/:id/timeline
POST /webhook (WhatsApp)
```

---

## 🧪 Testing

### Manual Testing Checklist

**Super Admin Flow:**
1. ✅ Login as super admin
2. ✅ Create a clinic
3. ✅ Add a doctor to clinic
4. ✅ Create services
5. ✅ Set doctor schedule
6. ✅ View dashboard analytics

**Doctor Flow:**
1. ✅ Login as doctor
2. ✅ View today's appointments
3. ✅ Update schedule availability
4. ✅ Create visit record

**WhatsApp Flow:**
1. Send message to WhatsApp number
2. Verify lead created in contacts
3. Send "book appointment" message
4. Verify lead converted to patient

### E2E Testing with Neon Branching

The system includes GitHub Actions workflow for E2E testing with database branching:

```yaml
# .github/workflows/neon-branching.yml
# Creates isolated DB branch per PR
# Runs migrations & tests
# Auto-cleanup on merge
```

---

## 🌐 Deployment

### Backend (NestJS) → Vercel/Railway

**Vercel:**
```bash
cd backend
vercel --prod
```

**Railway:**
```bash
# Connect GitHub repo
# Add environment variables
# Auto-deploy on push
```

**Environment Variables:**
```env
DATABASE_URL
DIRECT_URL
JWT_SECRET
WHATSAPP_ACCESS_TOKEN (optional)
WHATSAPP_PHONE_NUMBER_ID (optional)
```

### Frontend (Next.js) → Vercel

```bash
cd frontend
vercel --prod
```

**Environment Variables:**
```env
NEXT_PUBLIC_API_URL=https://your-backend.vercel.app
```

### Database Migrations

```bash
# Production deployment
npm run db:push

# Or use Drizzle migrations
npm run db:generate
npm run db:migrate
```

---

## 📈 Production Considerations

### Security
- [x] JWT authentication
- [x] Password hashing (bcrypt)
- [x] Role-based guards
- [ ] Rate limiting (add in production)
- [ ] CORS configuration (update for production domain)
- [ ] Environment variable validation

### Performance
- [x] Neon connection pooling
- [x] HTTP Keep-Alive for cold starts
- [ ] Database indexes (add for production)
- [ ] Query optimization
- [ ] CDN for static assets

### Monitoring
- [ ] Add Sentry for error tracking
- [ ] Set up logging (Winston/Pino)
- [ ] Enable Neon metrics dashboard
- [ ] Add application monitoring (New Relic/DataDog)

---

## 🛠️ Tech Stack

**Backend:**
- NestJS 10 - Modular Node.js framework
- Drizzle ORM 0.29 - Type-safe SQL
- @neondatabase/serverless - Neon DB driver
- Passport JWT - Authentication
- bcrypt - Password hashing
- @nestjs/schedule - Cron jobs

**Frontend:**
- Next.js 14 (App Router) - React framework
- Shadcn/UI - Component library
- Tailwind CSS - Styling
- Axios - HTTP client
- date-fns - Date formatting

**Database:**
- Neon PostgreSQL - Serverless database
- Database branching for CI/CD

**DevOps:**
- GitHub Actions - CI/CD
- Vercel - Hosting (recommended)
- Drizzle Kit - Schema management

---

## 📝 License

MIT License - Free for personal and commercial use

---

## 🤝 Contributing

This is a generated project. To extend:

1. **Add new admin features**: Create module in `backend/src/modules/admin/`
2. **Add doctor features**: Create module in `backend/src/modules/doctor/`
3. **Add frontend pages**: Create in `frontend/app/admin/` or `/doctor/`
4. **Database changes**: Update `backend/src/db/schema-multivendor.ts`

---

## 🎓 Support

For questions or issues:
1. Check the walkthrough documentation
2. Review the implementation plan
3. Test with provided `.env.example`

---

**Built with ❤️ for modern clinic management**
