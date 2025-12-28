import { Injectable } from '@nestjs/common';
import { eq, and, gte, lte } from 'drizzle-orm';
import { db } from '@/db';
import { appointments } from '@/db/schema';

@Injectable()
export class AppointmentService {
    /**
     * Create new appointment
     */
    async createAppointment(params: {
        contactId: number;
        scheduledAt: Date;
        duration?: number;
        doctorName?: string;
        serviceType?: string;
    }) {
        const appointment = await db
            .insert(appointments)
            .values({
                contactId: params.contactId,
                scheduledAt: params.scheduledAt,
                duration: params.duration || 30,
                doctorName: params.doctorName,
                serviceType: params.serviceType,
                status: 'SCHEDULED',
            })
            .returning();

        console.log(`📅 Appointment created for contact ${params.contactId}`);
        return appointment[0];
    }

    /**
     * Update appointment status
     */
    async updateAppointmentStatus(
        appointmentId: number,
        status: 'SCHEDULED' | 'CHECKED_IN' | 'NO_SHOW' | 'COMPLETED' | 'FOLLOW_UP_REQ' | 'CANCELLED',
    ) {
        const updated = await db
            .update(appointments)
            .set({
                status,
                updatedAt: new Date(),
            })
            .where(eq(appointments.id, appointmentId))
            .returning();

        return updated[0];
    }

    /**
     * Get appointments for a specific date range
     */
    async getAppointmentsByDateRange(startDate: Date, endDate: Date) {
        return db
            .select()
            .from(appointments)
            .where(
                and(
                    gte(appointments.scheduledAt, startDate),
                    lte(appointments.scheduledAt, endDate),
                ),
            );
    }

    /**
     * Get today's appointments
     */
    async getTodaysAppointments() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        return this.getAppointmentsByDateRange(today, tomorrow);
    }

    /**
     * Detect No-Shows (appointments > 1hr past scheduled time still in SCHEDULED status)
     */
    async detectNoShows() {
        const oneHourAgo = new Date();
        oneHourAgo.setHours(oneHourAgo.getHours() - 1);

        const potentialNoShows = await db
            .select()
            .from(appointments)
            .where(
                and(
                    eq(appointments.status, 'SCHEDULED'),
                    lte(appointments.scheduledAt, oneHourAgo),
                ),
            );

        console.log(`🔍 Found ${potentialNoShows.length} potential no-shows`);
        return potentialNoShows;
    }

    /**
     * Get appointment with full details
     */
    async getAppointmentById(id: number) {
        return db.query.appointments.findFirst({
            where: eq(appointments.id, id),
            with: {
                contact: true,
                prescriptions: true,
                clinicalNotes: true,
            },
        });
    }
}
