import { Injectable } from '@nestjs/common';
import { eq, and } from 'drizzle-orm';
import { db } from '@/db';
import { doctorSchedules } from '@/db/schema-multivendor';

@Injectable()
export class SchedulesService {
    /**
     * Get all schedules for a doctor
     */
    async getDoctorSchedules(doctorId: number) {
        return db
            .select()
            .from(doctorSchedules)
            .where(eq(doctorSchedules.doctorId, doctorId));
    }

    /**
     * Get schedule by ID
     */
    async getScheduleById(id: number) {
        const result = await db
            .select()
            .from(doctorSchedules)
            .where(eq(doctorSchedules.id, id))
            .limit(1);
        return result[0] || null;
    }

    /**
     * Create single schedule slot
     */
    async createSchedule(data: {
        doctorId: number;
        clinicId: number;
        dayOfWeek: number; // 0-6
        startTime: string; // HH:MM
        endTime: string; // HH:MM
        slotDurationMinutes?: number;
        isAvailable?: boolean;
    }) {
        const newSchedule = await db
            .insert(doctorSchedules)
            .values({
                ...data,
                slotDurationMinutes: data.slotDurationMinutes || 30,
                isAvailable: data.isAvailable !== false,
            })
            .returning();
        return newSchedule[0];
    }

    /**
     * Bulk create weekly schedule
     * Example: Set Mon-Fri 9AM-5PM with 30-min slots
     */
    async createWeeklySchedule(data: {
        doctorId: number;
        clinicId: number;
        daysOfWeek: number[]; // [1,2,3,4,5] for Mon-Fri
        startTime: string;
        endTime: string;
        slotDurationMinutes?: number;
    }) {
        const schedules = data.daysOfWeek.map((day) => ({
            doctorId: data.doctorId,
            clinicId: data.clinicId,
            dayOfWeek: day,
            startTime: data.startTime,
            endTime: data.endTime,
            slotDurationMinutes: data.slotDurationMinutes || 30,
            isAvailable: true,
        }));

        const created = await db.insert(doctorSchedules).values(schedules).returning();
        return created;
    }

    /**
     * Update schedule
     */
    async updateSchedule(id: number, data: Partial<{
        dayOfWeek: number;
        startTime: string;
        endTime: string;
        slotDurationMinutes: number;
        isAvailable: boolean;
    }>) {
        const updated = await db
            .update(doctorSchedules)
            .set({
                ...data,
                updatedAt: new Date(),
            })
            .where(eq(doctorSchedules.id, id))
            .returning();
        return updated[0];
    }

    /**
     * Delete schedule (or set unavailable)
     */
    async deleteSchedule(id: number) {
        await db.delete(doctorSchedules).where(eq(doctorSchedules.id, id));
        return { message: 'Schedule deleted successfully' };
    }

    /**
     * Toggle availability
     */
    async toggleAvailability(id: number, isAvailable: boolean) {
        return this.updateSchedule(id, { isAvailable });
    }
}
