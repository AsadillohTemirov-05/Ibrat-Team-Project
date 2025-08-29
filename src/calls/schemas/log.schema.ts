import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class CallLog extends Document {
  @Prop({ required: true })
  leadPhone: string;

  @Prop()
  status: string;  // e.g., called, answered, no-answer, transferred

  @Prop()
  sellerPhone?: string;
}

export const CallLogSchema = SchemaFactory.createForClass(CallLog);