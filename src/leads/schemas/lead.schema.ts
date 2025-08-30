import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document,Types } from 'mongoose';

@Schema({ timestamps: true })
export class Lead extends Document {
  @Prop({ required: true, unique: true })
  phone: string;

  @Prop({ default: 'pending' })
  status: string;

}

export const LeadSchema = SchemaFactory.createForClass(Lead);