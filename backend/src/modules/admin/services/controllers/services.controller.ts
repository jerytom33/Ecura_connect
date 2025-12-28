import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ServicesService } from '../services/services.service';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/modules/auth/guards/roles.guard';
import { Roles } from '@/modules/auth/decorators/roles.decorator';

@Controller('admin/services')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN', 'CLINIC_ADMIN')
export class ServicesController {
    constructor(private readonly servicesService: ServicesService) { }

    // Service Categories
    @Get('categories')
    async getAllCategories(@Query('clinicId') clinicId?: string) {
        return this.servicesService.getAllCategories(clinicId ? parseInt(clinicId) : undefined);
    }

    @Get('categories/:id')
    async getCategoryById(@Param('id') id: string) {
        return this.servicesService.getCategoryById(parseInt(id));
    }

    @Post('categories')
    async createCategory(@Body() data: any) {
        return this.servicesService.createCategory(data);
    }

    @Put('categories/:id')
    async updateCategory(@Param('id') id: string, @Body() data: any) {
        return this.servicesService.updateCategory(parseInt(id), data);
    }

    @Delete('categories/:id')
    async deleteCategory(@Param('id') id: string) {
        return this.servicesService.deleteCategory(parseInt(id));
    }

    // Services
    @Get()
    async getAllServices(
        @Query('clinicId') clinicId?: string,
        @Query('categoryId') categoryId?: string,
    ) {
        return this.servicesService.getAllServices(
            clinicId ? parseInt(clinicId) : undefined,
            categoryId ? parseInt(categoryId) : undefined,
        );
    }

    @Get(':id')
    async getServiceById(@Param('id') id: string) {
        return this.servicesService.getServiceById(parseInt(id));
    }

    @Post()
    async createService(@Body() data: any) {
        return this.servicesService.createService(data);
    }

    @Put(':id')
    async updateService(@Param('id') id: string, @Body() data: any) {
        return this.servicesService.updateService(parseInt(id), data);
    }

    @Delete(':id')
    async deleteService(@Param('id') id: string) {
        return this.servicesService.deleteService(parseInt(id));
    }
}
