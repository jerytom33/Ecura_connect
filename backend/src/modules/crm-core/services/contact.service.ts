import { Injectable } from '@nestjs/common';
import { eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import { contacts } from '@/db/schema';

@Injectable()
export class ContactService {
    /**
     * Get or create contact by phone number
     * This is the entry point for WhatsApp messages from unknown numbers
     */
    async getOrCreateContact(phoneNumber: string, name?: string) {
        // Check if contact exists
        const existing = await db
            .select()
            .from(contacts)
            .where(eq(contacts.phoneNumber, phoneNumber))
            .limit(1);

        if (existing.length > 0) {
            return existing[0];
        }

        // Auto-create as LEAD
        const newContact = await db
            .insert(contacts)
            .values({
                phoneNumber,
                name,
                type: 'LEAD',
                tags: [],
            })
            .returning();

        console.log(`✨ New Lead created: ${phoneNumber}`);
        return newContact[0];
    }

    /**
     * Convert Lead to Patient
     * Triggered when booking intent is detected
     */
    async convertLeadToPatient(contactId: number) {
        const updated = await db
            .update(contacts)
            .set({
                type: 'PATIENT',
                updatedAt: new Date(),
            })
            .where(eq(contacts.id, contactId))
            .returning();

        console.log(`🎯 Lead converted to Patient: ${contactId}`);
        return updated[0];
    }

    /**
     * Add tag to contact (e.g., "VIP", "diabetic", "missed-appt")
     */
    async addTag(contactId: number, tag: string) {
        const contact = await db
            .select()
            .from(contacts)
            .where(eq(contacts.id, contactId))
            .limit(1);

        if (!contact.length) {
            throw new Error('Contact not found');
        }

        const currentTags = (contact[0].tags as string[]) || [];
        if (currentTags.includes(tag)) {
            return contact[0]; // Already has tag
        }

        const updated = await db
            .update(contacts)
            .set({
                tags: [...currentTags, tag] as any,
                updatedAt: new Date(),
            })
            .where(eq(contacts.id, contactId))
            .returning();

        return updated[0];
    }

    /**
     * Remove tag from contact
     */
    async removeTag(contactId: number, tag: string) {
        const contact = await db
            .select()
            .from(contacts)
            .where(eq(contacts.id, contactId))
            .limit(1);

        if (!contact.length) {
            throw new Error('Contact not found');
        }

        const currentTags = (contact[0].tags as string[]) || [];
        const updated = await db
            .update(contacts)
            .set({
                tags: currentTags.filter((t) => t !== tag) as any,
                updatedAt: new Date(),
            })
            .where(eq(contacts.id, contactId))
            .returning();

        return updated[0];
    }

    /**
     * Get 360-degree patient timeline
     * Fetches all interactions, appointments, prescriptions, clinical notes
     */
    async getPatientTimeline(contactId: number) {
        const contact = await db.query.contacts.findFirst({
            where: eq(contacts.id, contactId),
            with: {
                interactions: {
                    orderBy: (interactions, { desc }) => [desc(interactions.timestamp)],
                },
                appointments: {
                    orderBy: (appointments, { desc }) => [desc(appointments.scheduledAt)],
                    with: {
                        prescriptions: true,
                        clinicalNotes: true,
                    },
                },
            },
        });

        return contact;
    }

    /**
     * Update last interaction timestamp
     */
    async updateLastInteraction(contactId: number) {
        await db
            .update(contacts)
            .set({
                lastInteractionAt: new Date(),
                updatedAt: new Date(),
            })
            .where(eq(contacts.id, contactId));
    }

    /**
     * Get all contacts with filters
     */
    async getAllContacts(filters?: {
        type?: 'LEAD' | 'PATIENT';
        tags?: string[];
    }) {
        let query = db.select().from(contacts);

        if (filters?.type) {
            query = query.where(eq(contacts.type, filters.type)) as any;
        }

        const results = await query;

        // Filter by tags if provided (JSONB contains check)
        if (filters?.tags && filters.tags.length > 0) {
            return results.filter((contact) => {
                const contactTags = (contact.tags as string[]) || [];
                return filters.tags!.some((tag) => contactTags.includes(tag));
            });
        }

        return results;
    }
}
