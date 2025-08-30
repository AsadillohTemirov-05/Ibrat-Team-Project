import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Lead } from './schemas/lead.schema';
import  csv from 'csv-parser';
import { Readable } from 'stream';

@Injectable()
export class LeadsService {

  constructor(@InjectModel(Lead.name) private leadModel: Model<Lead>) {}

  async uploadCsv(file: Express.Multer.File): Promise<{ message: string; count: number }> {
    let count = 0;
    const stream = Readable.from(file.buffer);
    return new Promise((resolve, reject) => {
      stream
        .pipe(csv())
        .on('data', async (row) => {
          if (row.phone) {
            await this.leadModel.create({ phone: row.phone });
            count++;
          }
        })
        .on('end', () => resolve({ message: 'Upload successful', count }))
        .on('error', reject);
    });
  }

  async getPendingLeads(): Promise<Lead[]> {
    return this.leadModel.find({ status: 'pending' }).exec();
  }

  async updateLeadStatus(id: string|unknown, status: string): Promise<void> {
    await this.leadModel.findByIdAndUpdate(id, { status });
  }
}