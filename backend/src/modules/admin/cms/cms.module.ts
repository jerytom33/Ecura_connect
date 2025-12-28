import { Module } from '@nestjs/common';
import { CMSService } from './services/cms.service';
import { CMSController } from './controllers/cms.controller';

@Module({
    controllers: [CMSController],
    providers: [CMSService],
    exports: [CMSService],
})
export class CMSModule { }
