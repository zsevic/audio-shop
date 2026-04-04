import 'dotenv/config';

import { Module, Global } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { CustomerModule } from './customer/customer.module';
import { PrismaService } from './prisma.service';
import { TracksModule } from './tracks/tracks.module';

@Global()
@Module({
  imports: [CustomerModule, AuthModule, TracksModule],
  controllers: [AppController],
  providers: [AppService, PrismaService],
  exports: [PrismaService],
})
export class AppModule {}