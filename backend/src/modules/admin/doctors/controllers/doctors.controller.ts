import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { DoctorsService } from '../services/doctors.service';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/modules/auth/guards/roles.guard';
import { Roles } from '@/modules/auth/decorators/roles.decorator';

@Controller('admin/doctors')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN', 'CLINIC_ADMIN')
export class DoctorsController {
    constructor(private readonly doctorsService: DoctorsService) { }

    @Get()
    async getAll(@Query('clinicId') clinicId?: string) {
        return this.doctorsService.getAll(clinicId ? parseInt(clinicId) : undefined);
    }

    @Get(':id')
    async getById(@Param('id') id: string) {
        return this.doctorsService.getById(parseInt(id));
    }

    @Post()
    async create(@Body() data: any) {
        return this.doctorsService.create(data);
    }

    @Put(':id')
    async update(@Param('id') id: string, @Body() data: any) {
        return this.doctorsService.update(parseInt(id), data);
    }

    @Post(':id/assign-clinic')
    async assignToClinic(
        @Param('id') id: string,
        @Body('clinicId') clinicId: number,
    ) {
        return this.doctorsService.assignToClinic(parseInt(id), clinicId);
    }
}
