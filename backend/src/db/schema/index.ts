// Re-export all multi-vendor tables
export * from './schema-multivendor';

// Re-export original CRM tables (these will be updated to add clinic_id in migration)
export {
    contacts,
    contactTypeEnum,
    interactions,
    interactionChannelEnum,
    interactionDirectionEnum,
    appointments,
    appointmentStatusEnum,
    prescriptions,
    clinicalNotes,
    crmTasks,
    taskStatusEnum,
    // Relations
    contactsRelations,
    interactionsRelations,
    appointmentsRelations,
    prescriptionsRelations,
    clinicalNotesRelations,
    crmTasksRelations,
} from './schema';
