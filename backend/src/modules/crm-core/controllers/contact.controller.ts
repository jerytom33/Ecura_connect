import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { ContactService } from '../services/contact.service';

@Controller('contacts')
export class ContactController {
    constructor(private readonly contactService: ContactService) { }

    @Get()
    async getAllContacts(@Query('type') type?: 'LEAD' | 'PATIENT') {
        return this.contactService.getAllContacts({ type });
    }

    @Get(':id')
    async getContact(@Param('id') id: string) {
        return this.contactService.getPatientTimeline(parseInt(id));
    }

    @Post(':id/tags')
    async addTag(@Param('id') id: string, @Body('tag') tag: string) {
        return this.contactService.addTag(parseInt(id), tag);
    }

    @Post(':id/convert-to-patient')
    async convertToPatient(@Param('id') id: string) {
        return this.contactService.convertLeadToPatient(parseInt(id));
    }
}
