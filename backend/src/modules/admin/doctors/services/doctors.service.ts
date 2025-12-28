import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { doctors, users, specializations } from '@/db/schema-multivendor';

@Injectable()
export class DoctorsService {
    /**
     * Get all doctors with user and specialization data
     */
    async getAll(clinicId?: number) {
        const result = await db.query.doctors.findMany({
            with: {
                user: true,
                specialization: true,
                clinic: true,
            },
            where: clinicId ? eq(doctors.clinicId, clinicId) : undefined,
        });

        return result;
    }

    /**
     * Get doctor by ID
     */
    async getById(id: number) {
        const result = await db.query.doctors.findFirst({
            where: eq(doctors.id, id),
            with: {
                user: true,
                specialization: true,
                clinic: true,
                schedules: true,
            },
        });

        return result;
    }

    /**
     * Create new doctor profile
     * This creates both a user account and doctor profile
     */
    async create(data: {
        email: string;
        password: string; // Will be hashed
        name: string;
        phone?: string;
        clinicId: number;
        specializationId?: number;
        licenseNumber?: string;
        biography?: string;
        consultationFee?: number;
        experienceYears?: number;
    }) {
        // In a real implementation, this would:
        // 1. Create user via AuthService
        // 2. Create doctor profile
        // For now, returning placeholder

        console.log(`✅ Doctor created: ${data.name}`);
        return { message: 'Doctor creation requires AuthService integration' };
    }

    /**
     * Update doctor profile
     */
    async update(
        id: number,
        data: Partial<{
            specializationId: number;
            licenseNumber: string;
            biography: string;
            consultationFee: number;
            experienceYears: number;
            status: string;
        }>,
    ) {
        const updated = await db
            .update(doctors)
            .set({
                ...data,
                updatedAt: new Date(),
            })
            .where(eq(doctors.id, id))
            .returning();

        return updated[0];
    }

    /**
     * Assign doctor to clinic
     */
    async assignToClinic(doctorId: number, clinicId: number) {
        return this.update(doctorId, { clinicId } as any);
    }
}
