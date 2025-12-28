import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { initializeDb } from './db';
import { CrmCoreModule } from './modules/crm-core/crm-core.module';
import { BookingModule } from './modules/booking/booking.module';
import { WhatsappModule } from './modules/whatsapp/whatsapp.module';
import { AutomationModule } from './modules/automation/automation.module';

@Module({
    imports: [
        // Configuration
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '../.env',
        }),

        // Scheduler for automation workflows
        ScheduleModule.forRoot(),

        // Feature modules
        CrmCoreModule,
        BookingModule,
        WhatsappModule,
        AutomationModule,
    ],
    providers: [
        {
            provide: 'DB_CONNECTION',
            useFactory: (configService: ConfigService) => {
                const databaseUrl = configService.get<string>('DATABASE_URL');
                if (!databaseUrl) {
                    throw new Error('DATABASE_URL is not defined');
                }
                return initializeDb(databaseUrl);
            },
            inject: [ConfigService],
        },
    ],
    exports: ['DB_CONNECTION'],
})
export class AppModule { }
