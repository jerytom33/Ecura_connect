import { Module } from '@nestjs/common';
import { ClinicsService } from './services/clinics.service';
import { ClinicsController } from './controllers/clinics.controller';

@Module({
    controllers: [ClinicsController],
    providers: [ClinicsService],
    exports: [ClinicsService],
})
export class ClinicsModule { }
