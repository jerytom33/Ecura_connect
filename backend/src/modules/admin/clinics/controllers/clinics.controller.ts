import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ClinicsService } from '../services/clinics.service';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/modules/auth/guards/roles.guard';
import { Roles } from '@/modules/auth/decorators/roles.decorator';

@Controller('admin/clinics')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN')
export class ClinicsController {
    constructor(private readonly clinicsService: ClinicsService) { }

    @Get()
    async getAll() {
        return this.clinicsService.getAll();
    }

    @Get(':id')
    async getById(@Param('id') id: string) {
        return this.clinicsService.getById(parseInt(id));
    }

    @Get(':id/stats')
    async getStats(@Param('id') id: string) {
        return this.clinicsService.getStats(parseInt(id));
    }

    @Post()
    async create(
        @Body()
        data: {
            name: string;
            slug: string;
            email: string;
            phone?: string;
            address?: string;
            city?: string;
            state?: string;
            country?: string;
            logoUrl?: string;
            website?: string;
            subscriptionPlan?: 'FREE' | 'BASIC' | 'PROFESSIONAL' | 'ENTERPRISE';
        },
    ) {
        return this.clinicsService.create(data);
    }

    @Put(':id')
    async update(@Param('id') id: string, @Body() data: any) {
        return this.clinicsService.update(parseInt(id), data);
    }

    @Delete(':id')
    async deactivate(@Param('id') id: string) {
        return this.clinicsService.deactivate(parseInt(id));
    }
}
