import { Controller, Get, Post, Put, Body, Param, UseGuards } from '@nestjs/common';
import { DoctorScheduleService } from '../services/doctor-schedule.service';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/modules/auth/guards/roles.guard';
import { Roles } from '@/modules/auth/decorators/roles.decorator';
import { CurrentUser } from '@/modules/auth/decorators/current-user.decorator';

@Controller('doctor/schedule')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('DOCTOR')
export class DoctorScheduleController {
    constructor(private readonly scheduleService: DoctorScheduleService) { }

    @Get()
    async getMySchedules(@CurrentUser() user: any) {
        const doctorId = user.doctorId || 1;
        return this.scheduleService.getMySchedules(doctorId);
    }

    @Post()
    async createSchedule(@CurrentUser() user: any, @Body() data: any) {
        const doctorId = user.doctorId || 1;
        const clinicId = user.clinicId;
        return this.scheduleService.createMySchedule(doctorId, clinicId, data);
    }

    @Put(':id')
    async updateSchedule(
        @CurrentUser() user: any,
        @Param('id') id: string,
        @Body() data: any,
    ) {
        const doctorId = user.doctorId || 1;
        return this.scheduleService.updateMySchedule(doctorId, parseInt(id), data);
    }

    @Put(':id/toggle')
    async toggleAvailability(
        @CurrentUser() user: any,
        @Param('id') id: string,
        @Body('isAvailable') isAvailable: boolean,
    ) {
        const doctorId = user.doctorId || 1;
        return this.scheduleService.toggleMyAvailability(doctorId, parseInt(id), isAvailable);
    }
}
