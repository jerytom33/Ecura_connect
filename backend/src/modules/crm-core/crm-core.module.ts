import { Module } from '@nestjs/common';
import { ContactService } from './services/contact.service';
import { InteractionService } from './services/interaction.service';
import { ContactController } from './controllers/contact.controller';

@Module({
    controllers: [ContactController],
    providers: [ContactService, InteractionService],
    exports: [ContactService, InteractionService],
})
export class CrmCoreModule { }
