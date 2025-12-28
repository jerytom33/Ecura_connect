import {
    pgTable,
    serial,
    varchar,
    text,
    timestamp,
    pgEnum,
    jsonb,
    integer,
    boolean,
    numeric,
    date,
    time,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// ========================================
// ENUMS
// ========================================

export const userRoleEnum = pgEnum('user_role', [
    'SUPER_ADMIN',
    'CLINIC_ADMIN',
    'DOCTOR',
    'STAFF',
    'PATIENT',
]);

export const clinicStatusEnum = pgEnum('clinic_status', ['ACTIVE', 'INACTIVE', 'SUSPENDED']);

export const subscriptionPlanEnum = pgEnum('subscription_plan', [
    'FREE',
    'BASIC',
    'PROFESSIONAL',
    'ENTERPRISE',
]);

export const enquiryStatusEnum = pgEnum('enquiry_status', [
    'NEW',
    'IN_PROGRESS',
    'RESOLVED',
    'CLOSED',
]);

// ========================================
// MULTI-TENANT CORE TABLES
// ========================================

/**
 * CLINICS - Multi-tenant foundation
 * Each clinic is a separate tenant with isolated data
 */
export const clinics = pgTable('clinics', {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 255 }).notNull(),
    slug: varchar('slug', { length: 255 }).notNull().unique(),
    email: varchar('email', { length: 255 }).notNull(),
    phone: varchar('phone', { length: 20 }),
    address: text('address'),
    city: varchar('city', { length: 100 }),
    state: varchar('state', { length: 100 }),
    country: varchar('country', { length: 100 }),
    postalCode: varchar('postal_code', { length: 20 }),

    // Branding
    logoUrl: varchar('logo_url', { length: 500 }),
    website: varchar('website', { length: 255 }),

    // Status & Subscription
    status: clinicStatusEnum('status').notNull().default('ACTIVE'),
    subscriptionPlan: subscriptionPlanEnum('subscription_plan').notNull().default('FREE'),
    subscriptionExpiresAt: timestamp('subscription_expires_at'),

    // Settings (JSONB for flexibility)
    settings: jsonb('settings').$type<{
        timezone?: string;
        currency?: string;
        language?: string;
        workingHours?: { start: string; end: string };
        allowOnlineBooking?: boolean;
    }>().default({}),

    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

/**
 * USERS - Unified authentication for all user types
 * Replaces contacts for staff/doctors, keeps contacts for patients
 */
export const users = pgTable('users', {
    id: serial('id').primaryKey(),
    email: varchar('email', { length: 255 }).notNull().unique(),
    passwordHash: varchar('password_hash', { length: 255 }).notNull(),

    name: varchar('name', { length: 255 }).notNull(),
    phone: varchar('phone', { length: 20 }),

    role: userRoleEnum('role').notNull().default('PATIENT'),

    // Clinic association (NULL for SUPER_ADMIN, required for others)
    clinicId: integer('clinic_id').references(() => clinics.id, { onDelete: 'cascade' }),

    // Profile
    avatarUrl: varchar('avatar_url', { length: 500 }),
    status: varchar('status', { length: 20 }).notNull().default('ACTIVE'),

    // Email verification
    emailVerifiedAt: timestamp('email_verified_at'),

    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

/**
 * ROLES - Custom roles with granular permissions
 */
export const roles = pgTable('roles', {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 100 }).notNull(),
    description: text('description'),

    // NULL for global roles (used across all clinics)
    clinicId: integer('clinic_id').references(() => clinics.id, { onDelete: 'cascade' }),

    // Array of permission strings
    permissions: jsonb('permissions').$type<string[]>().notNull().default([]),

    createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * SPECIALIZATIONS - Medical specialties for doctors
 */
export const specializations = pgTable('specializations', {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 100 }).notNull().unique(),
    description: text('description'),
    icon: varchar('icon', { length: 100 }), // Icon name or URL

    createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * DOCTORS - Extended profile for doctor users
 */
export const doctors = pgTable('doctors', {
    id: serial('id').primaryKey(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull().unique(),
    clinicId: integer('clinic_id').references(() => clinics.id, { onDelete: 'cascade' }).notNull(),

    specializationId: integer('specialization_id').references(() => specializations.id),

    // Professional details
    licenseNumber: varchar('license_number', { length: 100 }),
    biography: text('biography'),
    qualifications: jsonb('qualifications').$type<Array<{
        degree: string;
        institution: string;
        year: number;
    }>>().default([]),

    // Consultation
    consultationFee: numeric('consultation_fee', { precision: 10, scale: 2 }),
    experienceYears: integer('experience_years'),

    // Languages spoken
    languagesSpoken: jsonb('languages_spoken').$type<string[]>().default([]),

    status: varchar('status', { length: 20 }).notNull().default('ACTIVE'),

    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ========================================
// SERVICES & CATEGORIES
// ========================================

export const serviceCategories = pgTable('service_categories', {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 100 }).notNull(),
    description: text('description'),
    clinicId: integer('clinic_id').references(() => clinics.id, { onDelete: 'cascade' }),

    icon: varchar('icon', { length: 100 }),
    displayOrder: integer('display_order').notNull().default(0),

    createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const services = pgTable('services', {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 255 }).notNull(),
    description: text('description'),

    categoryId: integer('category_id').references(() => serviceCategories.id, { onDelete: 'set null' }),
    clinicId: integer('clinic_id').references(() => clinics.id, { onDelete: 'cascade' }).notNull(),

    price: numeric('price', { precision: 10, scale: 2 }),
    durationMinutes: integer('duration_minutes').notNull().default(30),

    isActive: boolean('is_active').notNull().default(true),

    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ========================================
// DOCTOR SCHEDULES
// ========================================

export const doctorSchedules = pgTable('doctor_schedules', {
    id: serial('id').primaryKey(),
    doctorId: integer('doctor_id').references(() => doctors.id, { onDelete: 'cascade' }).notNull(),
    clinicId: integer('clinic_id').references(() => clinics.id, { onDelete: 'cascade' }).notNull(),

    // Day of week (0 = Sunday, 6 = Saturday)
    dayOfWeek: integer('day_of_week').notNull(),

    startTime: time('start_time').notNull(),
    endTime: time('end_time').notNull(),

    slotDurationMinutes: integer('slot_duration_minutes').notNull().default(30),

    isAvailable: boolean('is_available').notNull().default(true),

    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ========================================
// VISITS - Detailed appointment records
// ========================================

export const visits = pgTable('visits', {
    id: serial('id').primaryKey(),
    appointmentId: integer('appointment_id').notNull(), // FK to existing appointments table
    doctorId: integer('doctor_id').references(() => doctors.id).notNull(),
    clinicId: integer('clinic_id').references(() => clinics.id, { onDelete: 'cascade' }).notNull(),
    patientId: integer('patient_id').references(() => users.id).notNull(),

    visitDate: timestamp('visit_date').notNull(),

    // Medical details
    symptoms: text('symptoms'),
    diagnosis: text('diagnosis'),
    treatmentPlan: text('treatment_plan'),
    followUpDate: date('follow_up_date'),

    // Additional notes and attachments
    visitNotes: jsonb('visit_notes').$type<{
        vitalSigns?: { bp?: string; temp?: number; pulse?: number; weight?: number };
        labTests?: string[];
        imaging?: string[];
        additionalNotes?: string;
    }>(),

    attachments: jsonb('attachments').$type<Array<{
        filename: string;
        url: string;
        type: string;
    }>>().default([]),

    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ========================================
// ENQUIRIES & SUBSCRIBERS
// ========================================

export const enquiries = pgTable('enquiries', {
    id: serial('id').primaryKey(),
    clinicId: integer('clinic_id').references(() => clinics.id, { onDelete: 'cascade' }),

    name: varchar('name', { length: 255 }).notNull(),
    email: varchar('email', { length: 255 }).notNull(),
    phone: varchar('phone', { length: 20 }),

    subject: varchar('subject', { length: 255 }),
    message: text('message').notNull(),

    status: enquiryStatusEnum('status').notNull().default('NEW'),

    createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const subscribers = pgTable('subscribers', {
    id: serial('id').primaryKey(),
    email: varchar('email', { length: 255 }).notNull(),
    clinicId: integer('clinic_id').references(() => clinics.id, { onDelete: 'cascade' }),

    subscribedAt: timestamp('subscribed_at').defaultNow().notNull(),
    unsubscribedAt: timestamp('unsubscribed_at'),
});

// ========================================
// CMS TABLES - Frontend content management
// ========================================

export const cmsPages = pgTable('cms_pages', {
    id: serial('id').primaryKey(),
    clinicId: integer('clinic_id').references(() => clinics.id, { onDelete: 'cascade' }),

    slug: varchar('slug', { length: 255 }).notNull(),
    title: varchar('title', { length: 255 }).notNull(),
    content: text('content').notNull(),

    metaTitle: varchar('meta_title', { length: 255 }),
    metaDescription: text('meta_description'),

    isPublished: boolean('is_published').notNull().default(false),

    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const cmsSliders = pgTable('cms_sliders', {
    id: serial('id').primaryKey(),
    clinicId: integer('clinic_id').references(() => clinics.id, { onDelete: 'cascade' }),

    title: varchar('title', { length: 255 }).notNull(),
    subtitle: text('subtitle'),
    imageUrl: varchar('image_url', { length: 500 }).notNull(),
    link: varchar('link', { length: 500 }),

    displayOrder: integer('display_order').notNull().default(0),
    isActive: boolean('is_active').notNull().default(true),

    createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const cmsFaqs = pgTable('cms_faqs', {
    id: serial('id').primaryKey(),
    clinicId: integer('clinic_id').references(() => clinics.id, { onDelete: 'cascade' }),

    question: varchar('question', { length: 500 }).notNull(),
    answer: text('answer').notNull(),
    category: varchar('category', { length: 100 }),

    displayOrder: integer('display_order').notNull().default(0),

    createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const cmsTestimonials = pgTable('cms_testimonials', {
    id: serial('id').primaryKey(),
    clinicId: integer('clinic_id').references(() => clinics.id, { onDelete: 'cascade' }),

    patientName: varchar('patient_name', { length: 255 }).notNull(),
    content: text('content').notNull(),
    rating: integer('rating').notNull().default(5),

    avatarUrl: varchar('avatar_url', { length: 500 }),
    isFeatured: boolean('is_featured').notNull().default(false),

    createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ========================================
// SETTINGS TABLES - Location & Currency
// ========================================

export const countries = pgTable('countries', {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 100 }).notNull().unique(),
    code: varchar('code', { length: 3 }).notNull().unique(), // ISO code
    flagIcon: varchar('flag_icon', { length: 500 }),
});

export const states = pgTable('states', {
    id: serial('id').primaryKey(),
    countryId: integer('country_id').references(() => countries.id, { onDelete: 'cascade' }).notNull(),
    name: varchar('name', { length: 100 }).notNull(),
    code: varchar('code', { length: 10 }),
});

export const cities = pgTable('cities', {
    id: serial('id').primaryKey(),
    stateId: integer('state_id').references(() => states.id, { onDelete: 'cascade' }).notNull(),
    name: varchar('name', { length: 100 }).notNull(),
});

export const currencies = pgTable('currencies', {
    id: serial('id').primaryKey(),
    code: varchar('code', { length: 3 }).notNull().unique(), // USD, EUR, INR
    name: varchar('name', { length: 100 }).notNull(),
    symbol: varchar('symbol', { length: 10 }).notNull(),
    exchangeRate: numeric('exchange_rate', { precision: 10, scale: 4 }).notNull().default('1.0000'),
});

// ========================================
// RELATIONS
// ========================================

export const clinicsRelations = relations(clinics, ({ many }) => ({
    users: many(users),
    doctors: many(doctors),
    services: many(services),
    appointments: many(appointments), // Will add FK to existing table
    enquiries: many(enquiries),
    subscribers: many(subscribers),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
    clinic: one(clinics, {
        fields: [users.clinicId],
        references: [clinics.id],
    }),
    doctorProfile: one(doctors),
    visits: many(visits),
}));

export const doctorsRelations = relations(doctors, ({ one, many }) => ({
    user: one(users, {
        fields: [doctors.userId],
        references: [users.id],
    }),
    clinic: one(clinics, {
        fields: [doctors.clinicId],
        references: [clinics.id],
    }),
    specialization: one(specializations, {
        fields: [doctors.specializationId],
        references: [specializations.id],
    }),
    schedules: many(doctorSchedules),
    visits: many(visits),
}));

export const servicesRelations = relations(services, ({ one }) => ({
    category: one(serviceCategories, {
        fields: [services.categoryId],
        references: [serviceCategories.id],
    }),
    clinic: one(clinics, {
        fields: [services.clinicId],
        references: [clinics.id],
    }),
}));

export const visitsRelations = relations(visits, ({ one }) => ({
    doctor: one(doctors, {
        fields: [visits.doctorId],
        references: [doctors.id],
    }),
    patient: one(users, {
        fields: [visits.patientId],
        references: [users.id],
    }),
    clinic: one(clinics, {
        fields: [visits.clinicId],
        references: [clinics.id],
    }),
}));

// Re-export from original schema (will need to add clinic_id to these)
export { appointments } from './schema';
