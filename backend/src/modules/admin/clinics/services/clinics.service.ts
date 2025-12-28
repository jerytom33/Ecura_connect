import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { clinics } from '@/db/schema-multivendor';

@Injectable()
export class ClinicsService {
    /**
     * Get all clinics (Super Admin only)
     */
    async getAll() {
        return db.select().from(clinics);
    }

    /**
     * Get clinic by ID
     */
    async getById(id: number) {
        const result = await db
            .select()
            .from(clinics)
            .where(eq(clinics.id, id))
            .limit(1);

        return result[0] || null;
    }

    /**
     * Create new clinic
     */
    async create(data: {
        name: string;
        slug: string;
        email: string;
        phone?: string;
        address?: string;
        city?: string;
        state?: string;
        country?: string;
        logoUrl?: string;
        website?: string;
        subscriptionPlan?: 'FREE' | 'BASIC' | 'PROFESSIONAL' | 'ENTERPRISE';
    }) {
        const newClinic = await db
            .insert(clinics)
            .values({
                ...data,
                status: 'ACTIVE',
                subscriptionPlan: data.subscriptionPlan || 'FREE',
            })
            .returning();

        console.log(`✅ Clinic created: ${newClinic[0].name}`);
        return newClinic[0];
    }

    /**
     * Update clinic
     */
    async update(
        id: number,
        data: Partial<{
            name: string;
            email: string;
            phone: string;
            address: string;
            city: string;
            state: string;
            country: string;
            logoUrl: string;
            website: string;
            status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
            subscriptionPlan: 'FREE' | 'BASIC' | 'PROFESSIONAL' | 'ENTERPRISE';
        }>,
    ) {
        const updated = await db
            .update(clinics)
            .set({
                ...data,
                updatedAt: new Date(),
            })
            .where(eq(clinics.id, id))
            .returning();

        return updated[0];
    }

    /**
     * Deactivate clinic (soft delete)
     */
    async deactivate(id: number) {
        return this.update(id, { status: 'INACTIVE' });
    }

    /**
     * Get clinic statistics
     */
    async getStats(clinicId: number) {
        // This would aggregate data from appointments, patients, etc.
        // For now, returning placeholder
        return {
            totalPatients: 0,
            totalAppointments: 0,
            totalDoctors: 0,
            revenue: 0,
        };
    }
}
