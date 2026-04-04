import { Injectable } from '@nestjs/common';
import { Customer, Track } from '@prisma/client';
import { PDFDocument } from 'pdf-lib';
import * as fs from 'fs';
import fontKit from '@pdf-lib/fontkit';

import { PrismaService } from '../prisma.service';

/*
  You don't need to change anything here unless you opted for Level 2.
*/

@Injectable()
export class CustomerService {
  robotoFont: Buffer;
  customerList: Customer[];

  private cachedPdf: Uint8Array | null = null;
  private pdfBuildInFlight: Promise<Uint8Array> | null = null;

  constructor(private readonly prismaService: PrismaService) {
    this.robotoFont = fs.readFileSync(`${process.cwd()}/Roboto-Regular.ttf`);
    // Loading customers from a JSON file instead from the database is by design.
    this.customerList = JSON.parse(
      fs.readFileSync(`${process.cwd()}/customers.json`, {
        encoding: 'utf-8',
      }),
    );
  }

  async getCustomerTracks(customerId: number): Promise<Track[]> {
    const lines = await this.prismaService.invoiceLine.findMany({
      where: {
        Invoice: {
          CustomerId: customerId,
        },
      },
      select: {
        Track: true,
      },
      orderBy: {
        InvoiceLineId: 'asc',
      },
    });
    return lines.map((line) => line.Track);
  }

  async getCustomersPdf(): Promise<Uint8Array> {
    if (this.cachedPdf) {
      return this.cachedPdf;
    }
    if (!this.pdfBuildInFlight) {
      this.pdfBuildInFlight = this.buildCustomersPdf()
        .then((bytes) => {
          this.cachedPdf = bytes;
          return bytes;
        })
        .finally(() => {
          this.pdfBuildInFlight = null;
        });
    }
    return this.pdfBuildInFlight;
  }

  private async buildCustomersPdf(): Promise<Uint8Array> {
    const pdfDoc = await PDFDocument.create();
    pdfDoc.registerFontkit(fontKit);

    const font = await pdfDoc.embedFont(this.robotoFont);
    const page = pdfDoc.addPage();
    const fontSize = 12;

    this.customerList.forEach((c, i) => {
      page.drawText(`${c.CustomerId} ${c.FirstName} ${c.LastName}`, {
        x: 5,
        y: i * fontSize * 2,
        size: fontSize,
        font,
      });
    });

    return pdfDoc.save();
  }
}