import { Injectable } from '@nestjs/common';
import { eq, and, gte, lte, sql } from 'drizzle-orm';
import { db } from '@/db';
import { doctors, appointments, visits } from '@/db/schema-multivendor';

@Injectable()
export class DoctorDashboardService {
    /**
     * Get doctor's personal dashboard stats
     */
    async getDashboardStats(doctorId: number) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        // Get today's appointments count
        const todayAppointments = await db
            .select({ count: sql<number>`count(*)` })
            .from(appointments)
            .where(
                and(
                    eq(appointments.doctorId, doctorId),
                    gte(appointments.scheduledAt, today),
                    lte(appointments.scheduledAt, tomorrow),
                ),
            );

        // Get pending visits (appointments completed but no visit record)
        const completedAppointments = await db
            .select({ count: sql<number>`count(*)` })
            .from(appointments)
            .where(
                and(
                    eq(appointments.doctorId, doctorId),
                    eq(appointments.status, 'COMPLETED'),
                ),
            );

        const totalVisits = await db
            .select({ count: sql<number>`count(*)` })
            .from(visits)
            .where(eq(visits.doctorId, doctorId));

        return {
            todayAppointments: todayAppointments[0]?.count || 0,
            pendingVisits: (completedAppointments[0]?.count || 0) - (totalVisits[0]?.count || 0),
            totalPatients: 0, // Would need to count unique patients
            totalVisits: totalVisits[0]?.count || 0,
        };
    }

    /**
     * Get today's appointments for doctor
     */
    async getTodayAppointments(doctorId: number) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const todayAppts = await db.query.appointments.findMany({
            where: and(
                eq(appointments.doctorId, doctorId),
                gte(appointments.scheduledAt, today),
                lte(appointments.scheduledAt, tomorrow),
            ),
            with: {
                contact: true,
            },
            orderBy: (appointments, { asc }) => [asc(appointments.scheduledAt)],
        });

        return todayAppts;
    }

    /**
     * Get upcoming appointments (next 7 days)
     */
    async getUpcomingAppointments(doctorId: number, days: number = 7) {
        const today = new Date();
        const future = new Date();
        future.setDate(future.getDate() + days);

        const upcoming = await db.query.appointments.findMany({
            where: and(
                eq(appointments.doctorId, doctorId),
                gte(appointments.scheduledAt, today),
                lte(appointments.scheduledAt, future),
            ),
            with: {
                contact: true,
            },
            orderBy: (appointments, { asc }) => [asc(appointments.scheduledAt)],
        });

        return upcoming;
    }
}
