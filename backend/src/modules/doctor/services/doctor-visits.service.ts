import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { visits } from '@/db/schema-multivendor';

@Injectable()
export class DoctorVisitsService {
    /**
     * Get all my visits
     */
    async getMyVisits(doctorId: number) {
        const myVisits = await db.query.visits.findMany({
            where: eq(visits.doctorId, doctorId),
            with: {
                patient: true,
                clinic: true,
            },
            orderBy: (visits, { desc }) => [desc(visits.visitDate)],
        });

        return myVisits;
    }

    /**
     * Get visit by ID (must be mine)
     */
    async getVisitById(doctorId: number, visitId: number) {
        const visit = await db.query.visits.findFirst({
            where: eq(visits.id, visitId),
            with: {
                patient: true,
                clinic: true,
            },
        });

        if (!visit || visit.doctorId !== doctorId) {
            throw new Error('Unauthorized or visit not found');
        }

        return visit;
    }

    /**
     * Create visit record after appointment
     */
    async createVisit(doctorId: number, data: {
        appointmentId: number;
        clinicId: number;
        patientId: number;
        symptoms?: string;
        diagnosis?: string;
        treatmentPlan?: string;
        followUpDate?: string;
        visitNotes?: any;
        attachments?: any[];
    }) {
        const newVisit = await db
            .insert(visits)
            .values({
                ...data,
                doctorId,
                visitDate: new Date(),
                followUpDate: data.followUpDate ? new Date(data.followUpDate) : null,
            })
            .returning();

        console.log(`✅ Visit record created by Doctor ${doctorId}`);
        return newVisit[0];
    }

    /**
     * Update visit record
     */
    async updateVisit(doctorId: number, visitId: number, data: Partial<{
        symptoms: string;
        diagnosis: string;
        treatmentPlan: string;
        followUpDate: string;
        visitNotes: any;
        attachments: any[];
    }>) {
        // Verify ownership
        const visit = await this.getVisitById(doctorId, visitId);

        const updated = await db
            .update(visits)
            .set({
                ...data,
                followUpDate: data.followUpDate ? new Date(data.followUpDate) : undefined,
                updatedAt: new Date(),
            })
            .where(eq(visits.id, visitId))
            .returning();

        return updated[0];
    }
}
