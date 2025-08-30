import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CallsService } from './calls.service';
import { CallsController } from './calls.controller';
import { CallLog, CallLogSchema } from './schemas/log.schema';
import { LeadsModule } from '../leads/leads.module';
import { AuthModule } from '../auth/auth.module';
import { CallsGateway } from './calls.gateway';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: CallLog.name, schema: CallLogSchema }]),
    LeadsModule,
    AuthModule,
  ],
  controllers: [CallsController],
  providers: [CallsService, CallsGateway],
})
export class CallsModule {}