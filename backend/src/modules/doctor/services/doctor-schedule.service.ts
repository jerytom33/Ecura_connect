import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { doctorSchedules } from '@/db/schema-multivendor';

@Injectable()
export class DoctorScheduleService {
    /**
     * Get my schedules
     */
    async getMySchedules(doctorId: number) {
        return db
            .select()
            .from(doctorSchedules)
            .where(eq(doctorSchedules.doctorId, doctorId));
    }

    /**
     * Update my schedule
     */
    async updateMySchedule(doctorId: number, scheduleId: number, data: any) {
        // Verify this schedule belongs to this doctor
        const schedule = await db
            .select()
            .from(doctorSchedules)
            .where(eq(doctorSchedules.id, scheduleId))
            .limit(1);

        if (!schedule[0] || schedule[0].doctorId !== doctorId) {
            throw new Error('Unauthorized');
        }

        const updated = await db
            .update(doctorSchedules)
            .set({
                ...data,
                updatedAt: new Date(),
            })
            .where(eq(doctorSchedules.id, scheduleId))
            .returning();

        return updated[0];
    }

    /**
     * Create my schedule slot
     */
    async createMySchedule(doctorId: number, clinicId: number, data: {
        dayOfWeek: number;
        startTime: string;
        endTime: string;
        slotDurationMinutes?: number;
    }) {
        const newSchedule = await db
            .insert(doctorSchedules)
            .values({
                doctorId,
                clinicId,
                ...data,
                slotDurationMinutes: data.slotDurationMinutes || 30,
                isAvailable: true,
            })
            .returning();

        return newSchedule[0];
    }

    /**
     * Toggle my availability
     */
    async toggleMyAvailability(doctorId: number, scheduleId: number, isAvailable: boolean) {
        return this.updateMySchedule(doctorId, scheduleId, { isAvailable });
    }
}
