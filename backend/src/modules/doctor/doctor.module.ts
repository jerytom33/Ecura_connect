import { Module } from '@nestjs/common';
import { DoctorDashboardService } from './services/doctor-dashboard.service';
import { DoctorDashboardController } from './controllers/doctor-dashboard.controller';
import { DoctorScheduleService } from './services/doctor-schedule.service';
import { DoctorScheduleController } from './controllers/doctor-schedule.controller';
import { DoctorVisitsService } from './services/doctor-visits.service';
import { DoctorVisitsController } from './controllers/doctor-visits.controller';

@Module({
    controllers: [
        DoctorDashboardController,
        DoctorScheduleController,
        DoctorVisitsController,
    ],
    providers: [
        DoctorDashboardService,
        DoctorScheduleService,
        DoctorVisitsService,
    ],
    exports: [
        DoctorDashboardService,
        DoctorScheduleService,
        DoctorVisitsController,
    ],
})
export class DoctorModule { }
