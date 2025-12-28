import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { DoctorDashboardService } from '../services/doctor-dashboard.service';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/modules/auth/guards/roles.guard';
import { Roles } from '@/modules/auth/decorators/roles.decorator';
import { CurrentUser } from '@/modules/auth/decorators/current-user.decorator';

@Controller('doctor/dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('DOCTOR')
export class DoctorDashboardController {
    constructor(private readonly dashboardService: DoctorDashboardService) { }

    @Get('stats')
    async getStats(@CurrentUser() user: any) {
        // Get doctor ID from user (would need to join with doctors table)
        const doctorId = user.doctorId || 1; // Placeholder
        return this.dashboardService.getDashboardStats(doctorId);
    }

    @Get('today-appointments')
    async getTodayAppointments(@CurrentUser() user: any) {
        const doctorId = user.doctorId || 1;
        return this.dashboardService.getTodayAppointments(doctorId);
    }

    @Get('upcoming-appointments')
    async getUpcomingAppointments(@CurrentUser() user: any) {
        const doctorId = user.doctorId || 1;
        return this.dashboardService.getUpcomingAppointments(doctorId);
    }
}
