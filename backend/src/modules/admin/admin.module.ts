import { Module } from '@nestjs/common';
import { ClinicsModule } from './clinics/clinics.module';
import { DoctorsModule } from './doctors/doctors.module';

/**
 * Admin Module - Groups all Super Admin features
 */
@Module({
    imports: [
        ClinicsModule,
        DoctorsModule,
        // Will add: ServicesModule, CMSModule, SettingsModule, etc.
    ],
    exports: [ClinicsModule, DoctorsModule],
})
export class AdminModule { }
