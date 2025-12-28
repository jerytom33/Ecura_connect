import { Controller, Get, Post, Put, Body, Param, UseGuards } from '@nestjs/common';
import { DoctorVisitsService } from '../services/doctor-visits.service';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/modules/auth/guards/roles.guard';
import { Roles } from '@/modules/auth/decorators/roles.decorator';
import { CurrentUser } from '@/modules/auth/decorators/current-user.decorator';

@Controller('doctor/visits')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('DOCTOR')
export class DoctorVisitsController {
    constructor(private readonly visitsService: DoctorVisitsService) { }

    @Get()
    async getMyVisits(@CurrentUser() user: any) {
        const doctorId = user.doctorId || 1;
        return this.visitsService.getMyVisits(doctorId);
    }

    @Get(':id')
    async getVisitById(@CurrentUser() user: any, @Param('id') id: string) {
        const doctorId = user.doctorId || 1;
        return this.visitsService.getVisitById(doctorId, parseInt(id));
    }

    @Post()
    async createVisit(@CurrentUser() user: any, @Body() data: any) {
        const doctorId = user.doctorId || 1;
        return this.visitsService.createVisit(doctorId, data);
    }

    @Put(':id')
    async updateVisit(
        @CurrentUser() user: any,
        @Param('id') id: string,
        @Body() data: any,
    ) {
        const doctorId = user.doctorId || 1;
        return this.visitsService.updateVisit(doctorId, parseInt(id), data);
    }
}
