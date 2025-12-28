import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { SchedulesService } from '../services/schedules.service';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/modules/auth/guards/roles.guard';
import { Roles } from '@/modules/auth/decorators/roles.decorator';

@Controller('admin/schedules')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN', 'CLINIC_ADMIN')
export class SchedulesController {
    constructor(private readonly schedulesService: SchedulesService) { }

    @Get('doctor/:doctorId')
    async getDoctorSchedules(@Param('doctorId') doctorId: string) {
        return this.schedulesService.getDoctorSchedules(parseInt(doctorId));
    }

    @Get(':id')
    async getScheduleById(@Param('id') id: string) {
        return this.schedulesService.getScheduleById(parseInt(id));
    }

    @Post()
    async createSchedule(@Body() data: any) {
        return this.schedulesService.createSchedule(data);
    }

    @Post('bulk-weekly')
    async createWeeklySchedule(@Body() data: any) {
        return this.schedulesService.createWeeklySchedule(data);
    }

    @Put(':id')
    async updateSchedule(@Param('id') id: string, @Body() data: any) {
        return this.schedulesService.updateSchedule(parseInt(id), data);
    }

    @Put(':id/toggle-availability')
    async toggleAvailability(
        @Param('id') id: string,
        @Body('isAvailable') isAvailable: boolean,
    ) {
        return this.schedulesService.toggleAvailability(parseInt(id), isAvailable);
    }

    @Delete(':id')
    async deleteSchedule(@Param('id') id: string) {
        return this.schedulesService.deleteSchedule(parseInt(id));
    }
}
