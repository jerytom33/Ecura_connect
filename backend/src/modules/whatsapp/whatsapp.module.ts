import { Module } from '@nestjs/common';
import { CrmCoreModule } from '../crm-core/crm-core.module';
import { WhatsappService } from './services/whatsapp.service';
import { WebhookController } from './controllers/webhook.controller';

@Module({
    imports: [CrmCoreModule],
    controllers: [WebhookController],
    providers: [WhatsappService],
    exports: [WhatsappService],
})
export class WhatsappModule { }
