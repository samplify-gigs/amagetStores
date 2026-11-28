import { Module } from '@nestjs/common';
import { AuthModule } from 'src/auth/auth-logic/auth.module';
import { PaymentService } from './payments.service';
import { PaymentController } from './payments.controller';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [AuthModule, ConfigModule],
  controllers: [PaymentController],
  providers: [PaymentService],
})
export class PaymentModule {}
