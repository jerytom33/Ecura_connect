import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { CMSService } from '../services/cms.service';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/modules/auth/guards/roles.guard';
import { Roles } from '@/modules/auth/decorators/roles.decorator';

@Controller('admin/cms')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN', 'CLINIC_ADMIN')
export class CMSController {
    constructor(private readonly cmsService: CMSService) { }

    // Sliders
    @Get('sliders')
    async getAllSliders(@Query('clinicId') clinicId?: string) {
        return this.cmsService.getAllSliders(clinicId ? parseInt(clinicId) : undefined);
    }

    @Post('sliders')
    async createSlider(@Body() data: any) {
        return this.cmsService.createSlider(data);
    }

    @Put('sliders/:id')
    async updateSlider(@Param('id') id: string, @Body() data: any) {
        return this.cmsService.updateSlider(parseInt(id), data);
    }

    @Delete('sliders/:id')
    async deleteSlider(@Param('id') id: string) {
        return this.cmsService.deleteSlider(parseInt(id));
    }

    // FAQs
    @Get('faqs')
    async getAllFaqs(@Query('clinicId') clinicId?: string) {
        return this.cmsService.getAllFaqs(clinicId ? parseInt(clinicId) : undefined);
    }

    @Post('faqs')
    async createFaq(@Body() data: any) {
        return this.cmsService.createFaq(data);
    }

    @Put('faqs/:id')
    async updateFaq(@Param('id') id: string, @Body() data: any) {
        return this.cmsService.updateFaq(parseInt(id), data);
    }

    @Delete('faqs/:id')
    async deleteFaq(@Param('id') id: string) {
        return this.cmsService.deleteFaq(parseInt(id));
    }

    // Testimonials
    @Get('testimonials')
    async getAllTestimonials(@Query('clinicId') clinicId?: string) {
        return this.cmsService.getAllTestimonials(clinicId ? parseInt(clinicId) : undefined);
    }

    @Post('testimonials')
    async createTestimonial(@Body() data: any) {
        return this.cmsService.createTestimonial(data);
    }

    @Put('testimonials/:id')
    async updateTestimonial(@Param('id') id: string, @Body() data: any) {
        return this.cmsService.updateTestimonial(parseInt(id), data);
    }

    @Delete('testimonials/:id')
    async deleteTestimonial(@Param('id') id: string) {
        return this.cmsService.deleteTestimonial(parseInt(id));
    }

    // Pages
    @Get('pages')
    async getAllPages(@Query('clinicId') clinicId?: string) {
        return this.cmsService.getAllPages(clinicId ? parseInt(clinicId) : undefined);
    }

    @Get('pages/slug/:slug')
    async getPageBySlug(@Param('slug') slug: string, @Query('clinicId') clinicId?: string) {
        return this.cmsService.getPageBySlug(slug, clinicId ? parseInt(clinicId) : undefined);
    }

    @Post('pages')
    async createPage(@Body() data: any) {
        return this.cmsService.createPage(data);
    }

    @Put('pages/:id')
    async updatePage(@Param('id') id: string, @Body() data: any) {
        return this.cmsService.updatePage(parseInt(id), data);
    }

    @Delete('pages/:id')
    async deletePage(@Param('id') id: string) {
        return this.cmsService.deletePage(parseInt(id));
    }
}
