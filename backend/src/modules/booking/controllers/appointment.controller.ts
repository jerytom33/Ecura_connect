import { Controller, Get, Post, Put, Body, Param } from '@nestjs/common';
import { AppointmentService } from '../services/appointment.service';

@Controller('appointments')
export class AppointmentController {
    constructor(private readonly appointmentService: AppointmentService) { }

    @Get('today')
    async getTodaysAppointments() {
        return this.appointmentService.getTodaysAppointments();
    }

    @Get(':id')
    async getAppointment(@Param('id') id: string) {
        return this.appointmentService.getAppointmentById(parseInt(id));
    }

    @Post()
    async createAppointment(
        @Body()
        data: {
            contactId: number;
            scheduledAt: string;
            duration?: number;
            doctorName?: string;
            serviceType?: string;
        },
    ) {
        return this.appointmentService.createAppointment({
            ...data,
            scheduledAt: new Date(data.scheduledAt),
        });
    }

    @Put(':id/status')
    async updateStatus(
        @Param('id') id: string,
        @Body('status') status: 'SCHEDULED' | 'CHECKED_IN' | 'NO_SHOW' | 'COMPLETED' | 'FOLLOW_UP_REQ' | 'CANCELLED',
    ) {
        return this.appointmentService.updateAppointmentStatus(parseInt(id), status);
    }
}
