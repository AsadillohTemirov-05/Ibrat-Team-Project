import { Controller, Post, UseGuards, Req, Body, Get } from '@nestjs/common';
import { CallsService } from './calls.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import type { Request } from 'express';

@Controller('calls')
export class CallsController {
  constructor(private callsService: CallsService) {}

  @Post('start')
  @UseGuards(JwtAuthGuard)
  async start(@Req() req: Request) {
    const sellerId = req.user?.['userId']; // Use optional chaining for safety
    if (!sellerId) {
      throw new Error('Seller ID not found in request');
    }
    await this.callsService.startCalling(sellerId);
    return { message: 'Calling started' };
  }

  @Post('webhook')
  async webhook(@Body() body, @Req() req: Request) {
    const sellerId = req.query['sellerId'] as string;
    const leadPhone = req.query['leadPhone'] as string;
    return this.callsService.handleWebhook(sellerId, leadPhone);
  }

  @Post('status')
  async status(@Body() body, @Req() req: Request) {
    const leadPhone = req.query['leadPhone'] as string;
    const callStatus = body['CallStatus'];
    const sellerId = req.query['sellerId'] as string; // Pass if needed
    await this.callsService.handleStatus(leadPhone, callStatus, sellerId);
    return { message: 'Status received' };
  }

  @Get('logs')
  @UseGuards(JwtAuthGuard)
  async getLogs() {
    // Implement if needed: return this.logModel.find().exec();
  }
}