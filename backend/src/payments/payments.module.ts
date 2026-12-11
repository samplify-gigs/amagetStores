import { Module } from '@nestjs/common';
import { AuthModule } from 'src/auth/auth-logic/auth.module';
import { PaymentService } from './payments.service';
import { PaymentController } from './payments.controller';
import { ConfigModule } from '@nestjs/config';
import { EmailModule } from 'src/email/email.module';

@Module({
  imports: [AuthModule, ConfigModule, EmailModule],
  controllers: [PaymentController],
  providers: [PaymentService],
})
export class PaymentModule {}
