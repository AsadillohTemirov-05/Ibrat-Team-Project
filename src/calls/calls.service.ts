import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CallLog } from './schemas/log.schema';
import { LeadsService } from '../leads/leads.service';
import { AuthService } from '../auth/auth.service';
import  VoiceResponse  from 'twilio/lib/twiml/VoiceResponse';
import { Lead } from '../leads/schemas/lead.schema';
import twilio from "twilio";
@Injectable()
export class CallsService {
  private client: twilio.Twilio;
  private callQueue: Lead[] = [];
  private isProcessing = false;
  private currentSellerId: string;
  private wasAnswered = false;

  constructor(
    private leadsService: LeadsService,
    private authService: AuthService,
    @InjectModel(CallLog.name) private logModel: Model<CallLog>,
  ) {
    this.client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  }

  async startCalling(sellerId: string): Promise<void> {
    if (this.isProcessing) return;
    this.callQueue = await this.leadsService.getPendingLeads();
    this.currentSellerId = sellerId;
    this.isProcessing = true;
    await this.processNextCall();
  }



  private async processNextCall(): Promise<void> {
  if (this.callQueue.length === 0) {
    this.isProcessing = false;
    return;
  }

  const lead = this.callQueue.shift();
  if (!lead) {
    this.isProcessing = false; // Safely exit if lead is undefined
    return;
  }

  this.wasAnswered = false; // Reset answered flag for each call
  await this.leadsService.updateLeadStatus(lead._id.toString(), 'called'); // Now type-safe
  await this.logCall(lead.phone, 'called');

  // Validate environment variables
  const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;
  const appUrl = process.env.APP_URL;
  if (!twilioPhoneNumber || !appUrl) {
    await this.logCall(lead.phone, 'error: Missing Twilio phone number or app URL');
    setTimeout(() => this.processNextCall(), 30000); // Move to next lead after delay
    return;
  }

  try {
    await this.client.calls.create({
      to: lead.phone,
      from: twilioPhoneNumber,
      url: `${appUrl}/calls/webhook?sellerId=${this.currentSellerId}&leadPhone=${lead.phone}`,
      statusCallback: `${appUrl}/calls/status?leadPhone=${lead.phone}&sellerId=${this.currentSellerId}`,
      statusCallbackMethod: 'POST',
      statusCallbackEvent: ['initiated', 'ringing', 'answered', 'completed'],
      timeout: 30, // Ring for 30s as per MVP
      machineDetection: 'Enable',
    });
  } catch (err) {
    await this.logCall(lead.phone, `error: ${err.message}`);
    setTimeout(() => this.processNextCall(), 30000); // 30s delay on error
  }
}


  async handleWebhook(sellerId: string, leadPhone: string): Promise<string> {
    const sellerPhone = await this.authService.findSellerPhone(sellerId);
    const response = new VoiceResponse();
    if (sellerPhone) {
      response.dial(sellerPhone);
      await this.logCall(leadPhone, 'transferred', sellerPhone);
    }
    return response.toString();
  }

  async handleStatus(leadPhone: string, callStatus: string, sellerId: string): Promise<void> {
    await this.logCall(leadPhone, callStatus);
    if (callStatus === 'answered') {
      this.wasAnswered = true;
    }
    if (['no-answer', 'failed', 'busy'].includes(callStatus)) {
      setTimeout(() => this.processNextCall(), 30000);
    } else if (callStatus === 'completed') {
      if (this.wasAnswered) {
        this.processNextCall();
      }
    }
  }

  private async logCall(leadPhone: string, status: string, sellerPhone?: string): Promise<void> {
    await this.logModel.create({ leadPhone, status, sellerPhone });
    // Emit via gateway (see below)
  }
}