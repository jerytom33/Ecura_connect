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
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// ========================================
// ENUMS
// ========================================

export const contactTypeEnum = pgEnum('contact_type', ['LEAD', 'PATIENT']);

export const interactionChannelEnum = pgEnum('interaction_channel', [
    'WHATSAPP',
    'PHONE',
    'EMAIL',
    'IN_PERSON',
]);

export const interactionDirectionEnum = pgEnum('interaction_direction', [
    'INBOUND',
    'OUTBOUND',
]);

export const appointmentStatusEnum = pgEnum('appointment_status', [
    'SCHEDULED',
    'CHECKED_IN',
    'NO_SHOW',
    'COMPLETED',
    'FOLLOW_UP_REQ',
    'CANCELLED',
]);

export const taskStatusEnum = pgEnum('task_status', [
    'PENDING',
    'COMPLETED',
    'CANCELLED',
]);

// ========================================
// CORE TABLES
// ========================================

/**
 * CONTACTS - Unified identity table for Leads and Patients
 * The phone_number is the primary identifier (no separate registration)
 */
export const contacts = pgTable('contacts', {
    id: serial('id').primaryKey(),
    phoneNumber: varchar('phone_number', { length: 20 }).notNull().unique(),
    name: varchar('name', { length: 255 }),
    email: varchar('email', { length: 255 }),
    type: contactTypeEnum('type').notNull().default('LEAD'),

    // JSONB for flexible tagging: ["VIP", "diabetic", "missed-appt"]
    tags: jsonb('tags').$type<string[]>().default([]),

    // Additional profile data
    dateOfBirth: timestamp('date_of_birth'),
    gender: varchar('gender', { length: 10 }),
    address: text('address'),

    // Metadata
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
    lastInteractionAt: timestamp('last_interaction_at'),
});

/**
 * INTERACTIONS - Complete history log for timeline view
 * Every WhatsApp message, call, email gets logged here
 */
export const interactions = pgTable('interactions', {
    id: serial('id').primaryKey(),
    contactId: integer('contact_id')
        .references(() => contacts.id, { onDelete: 'cascade' })
        .notNull(),

    channel: interactionChannelEnum('channel').notNull().default('WHATSAPP'),
    direction: interactionDirectionEnum('direction').notNull(),

    // JSONB payload stores message content, media URLs, etc.
    contentPayload: jsonb('content_payload').$type<{
        text?: string;
        mediaUrl?: string;
        mediaType?: string;
        templateName?: string;
        metadata?: Record<string, any>;
    }>().notNull(),

    // For intent detection results
    detectedIntent: varchar('detected_intent', { length: 100 }),

    timestamp: timestamp('timestamp').defaultNow().notNull(),
});

/**
 * APPOINTMENTS - Enhanced with CRM lifecycle states
 */
export const appointments = pgTable('appointments', {
    id: serial('id').primaryKey(),
    contactId: integer('contact_id')
        .references(() => contacts.id, { onDelete: 'cascade' })
        .notNull(),

    scheduledAt: timestamp('scheduled_at').notNull(),
    duration: integer('duration').notNull().default(30), // minutes

    status: appointmentStatusEnum('status').notNull().default('SCHEDULED'),

    // Doctor/Service info
    doctorName: varchar('doctor_name', { length: 255 }),
    serviceType: varchar('service_type', { length: 100 }),

    // Notes from doctor
    notes: text('notes'),

    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

/**
 * PRESCRIPTIONS - Linked to appointments
 */
export const prescriptions = pgTable('prescriptions', {
    id: serial('id').primaryKey(),
    appointmentId: integer('appointment_id')
        .references(() => appointments.id, { onDelete: 'cascade' })
        .notNull(),
    contactId: integer('contact_id')
        .references(() => contacts.id, { onDelete: 'cascade' })
        .notNull(),

    medications: jsonb('medications').$type<
        Array<{
            name: string;
            dosage: string;
            frequency: string;
            duration: string; // e.g., "5 days" for recall automation
        }>
    >().notNull(),

    instructions: text('instructions'),

    createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * CLINICAL_NOTES - Doctor's observations per appointment
 */
export const clinicalNotes = pgTable('clinical_notes', {
    id: serial('id').primaryKey(),
    appointmentId: integer('appointment_id')
        .references(() => appointments.id, { onDelete: 'cascade' })
        .notNull(),
    contactId: integer('contact_id')
        .references(() => contacts.id, { onDelete: 'cascade' })
        .notNull(),

    diagnosis: text('diagnosis'),
    symptoms: text('symptoms'),
    vitalSigns: jsonb('vital_signs').$type<{
        bloodPressure?: string;
        heartRate?: number;
        temperature?: number;
        weight?: number;
    }>(),

    createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * CRM_TASKS - Automated follow-up tasks
 * Example: "Check patient recovery in 6 days"
 */
export const crmTasks = pgTable('crm_tasks', {
    id: serial('id').primaryKey(),
    contactId: integer('contact_id')
        .references(() => contacts.id, { onDelete: 'cascade' })
        .notNull(),

    title: varchar('title', { length: 255 }).notNull(),
    description: text('description'),

    status: taskStatusEnum('status').notNull().default('PENDING'),

    // When this task should be executed
    scheduledFor: timestamp('scheduled_for').notNull(),

    // What action to take (e.g., "SEND_WHATSAPP_TEMPLATE")
    actionType: varchar('action_type', { length: 100 }).notNull(),
    actionPayload: jsonb('action_payload').$type<{
        templateName?: string;
        messageText?: string;
        metadata?: Record<string, any>;
    }>(),

    createdAt: timestamp('created_at').defaultNow().notNull(),
    completedAt: timestamp('completed_at'),
});

// ========================================
// RELATIONS (for Drizzle ORM queries)
// ========================================

export const contactsRelations = relations(contacts, ({ many }) => ({
    interactions: many(interactions),
    appointments: many(appointments),
    prescriptions: many(prescriptions),
    clinicalNotes: many(clinicalNotes),
    crmTasks: many(crmTasks),
}));

export const interactionsRelations = relations(interactions, ({ one }) => ({
    contact: one(contacts, {
        fields: [interactions.contactId],
        references: [contacts.id],
    }),
}));

export const appointmentsRelations = relations(appointments, ({ one, many }) => ({
    contact: one(contacts, {
        fields: [appointments.contactId],
        references: [contacts.id],
    }),
    prescriptions: many(prescriptions),
    clinicalNotes: many(clinicalNotes),
}));

export const prescriptionsRelations = relations(prescriptions, ({ one }) => ({
    appointment: one(appointments, {
        fields: [prescriptions.appointmentId],
        references: [appointments.id],
    }),
    contact: one(contacts, {
        fields: [prescriptions.contactId],
        references: [contacts.id],
    }),
}));

export const clinicalNotesRelations = relations(clinicalNotes, ({ one }) => ({
    appointment: one(appointments, {
        fields: [clinicalNotes.appointmentId],
        references: [appointments.id],
    }),
    contact: one(contacts, {
        fields: [clinicalNotes.contactId],
        references: [contacts.id],
    }),
}));

export const crmTasksRelations = relations(crmTasks, ({ one }) => ({
    contact: one(contacts, {
        fields: [crmTasks.contactId],
        references: [contacts.id],
    }),
}));
