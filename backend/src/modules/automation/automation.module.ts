import { Module } from '@nestjs/common';
import { CrmCoreModule } from '../crm-core/crm-core.module';
import { BookingModule } from '../booking/booking.module';
import { WhatsappModule } from '../whatsapp/whatsapp.module';
import { NoShowWorkflowService } from './services/no-show-workflow.service';

@Module({
    imports: [CrmCoreModule, BookingModule, WhatsappModule],
    providers: [NoShowWorkflowService],
    exports: [NoShowWorkflowService],
})
export class AutomationModule { }
