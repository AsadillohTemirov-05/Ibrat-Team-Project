import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { LeadsModule } from './leads/leads.module';
import { CallsModule } from './calls/calls.module';

@Module({
  imports: [AuthModule, LeadsModule, CallsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
