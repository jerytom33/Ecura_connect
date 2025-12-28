import { Module } from '@nestjs/common';
import { CrmCoreModule } from '../crm-core/crm-core.module';
import { AppointmentService } from './services/appointment.service';
import { AppointmentController } from './controllers/appointment.controller';

@Module({
    imports: [CrmCoreModule],
    controllers: [AppointmentController],
    providers: [AppointmentService],
    exports: [AppointmentService],
})
export class BookingModule { }
