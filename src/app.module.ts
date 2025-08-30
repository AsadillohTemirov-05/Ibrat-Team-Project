import { Module } from '@nestjs/common';
// import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { LeadsModule } from './leads/leads.module';
import { CallsModule } from './calls/calls.module';

@Module({
  imports: [
    // ConfigModule.forRoot(),
    // MongooseModule.forRoot(process.env.MONGO_URI),
    AuthModule,
    LeadsModule,
    CallsModule,
  ],
})
export class AppModule {}